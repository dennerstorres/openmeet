import assert from "node:assert/strict";
import test from "node:test";
import { ConnectionMonitor, ROUNDS_TO_CLEAR, ROUNDS_TO_WARN, connectionSample, type ConnectionSample } from "../src/connection-quality.js";
import { toStatLike, type StatLike } from "../src/stats.js";

const calm: ConnectionSample = { lossPercent: 0, audioJitterMs: 8, rttMs: 250, cpuLimited: 0, bandwidthLimited: 0, availableOutgoingKbps: 5_200 };

function run(monitor: ConnectionMonitor, patch: Partial<ConnectionSample>, rounds: number) {
  return Array.from({ length: rounds }, () => monitor.observe({ ...calm, ...patch }));
}

test("a server far away is still a good connection", () => {
  for (const rttMs of [250, 280, 400]) {
    assert.deepEqual(new Set(run(new ConnectionMonitor(), { rttMs }, 20)), new Set(["good"]));
  }
});

test("a round trip that rises well over the call's own best is unstable", () => {
  const monitor = new ConnectionMonitor();
  run(monitor, {}, 3);
  assert.equal(run(monitor, { rttMs: 400 }, 5).at(-1), "good");
  assert.equal(run(monitor, { rttMs: 700 }, ROUNDS_TO_WARN).at(-1), "unstable");
});

for (const [name, patch] of [
  ["loss", { lossPercent: 8 }],
  ["audio jitter", { audioJitterMs: 90 }],
  ["little bandwidth", { bandwidthLimited: 0.9, availableOutgoingKbps: 700 }],
] as [string, Partial<ConnectionSample>][]) {
  test(`sustained ${name} is unstable`, () => {
    const monitor = new ConnectionMonitor();
    run(monitor, {}, 1);
    assert.deepEqual(run(monitor, patch, ROUNDS_TO_WARN), [...Array<string>(ROUNDS_TO_WARN - 1).fill("good"), "unstable"]);
  });
}

test("limited by bandwidth with plenty available is good", () => {
  assert.equal(run(new ConnectionMonitor(), { bandwidthLimited: 1 }, 10).at(-1), "good");
});

test("an encoder held back by the processor is an overloaded PC, and the network comes first", () => {
  const monitor = new ConnectionMonitor();
  assert.equal(run(monitor, { cpuLimited: 0.9 }, ROUNDS_TO_WARN).at(-1), "overloaded");
  assert.equal(run(monitor, { cpuLimited: 0.9, lossPercent: 10 }, ROUNDS_TO_WARN).at(-1), "unstable");
});

test("does not blink: a single bad round, or bad and good in turns, changes nothing", () => {
  const monitor = new ConnectionMonitor();
  run(monitor, {}, 1);
  const shown = Array.from({ length: 20 }, (_, index) => monitor.observe({ ...calm, lossPercent: index % 2 === 0 ? 20 : 0 }));
  assert.deepEqual(new Set(shown), new Set(["good"]));
});

test("clears only after a sustained recovery, and hovering at the limit keeps the notice", () => {
  const monitor = new ConnectionMonitor();
  run(monitor, { lossPercent: 8 }, ROUNDS_TO_WARN);
  assert.equal(run(monitor, { lossPercent: 4 }, 10).at(-1), "unstable");
  const back = run(monitor, {}, ROUNDS_TO_CLEAR);
  assert.ok(back.slice(0, -1).every((value) => value === "unstable"));
  assert.equal(back.at(-1), "good");
});

test("says nothing without data, and one failed read does not erase the notice", () => {
  const empty: ConnectionSample = {
    lossPercent: null,
    audioJitterMs: null,
    rttMs: null,
    cpuLimited: null,
    bandwidthLimited: null,
    availableOutgoingKbps: null,
  };
  const monitor = new ConnectionMonitor();
  assert.equal(monitor.observe(empty), null);
  run(monitor, {}, 1);
  assert.equal(monitor.observe(empty), "good");
  monitor.observe(empty);
  assert.equal(monitor.observe(empty), null);
});

const inbound = (packetsReceived: number, packetsLost: number, id = "in"): StatLike => ({
  type: "inbound-rtp",
  kind: "audio",
  id,
  packetsReceived,
  packetsLost,
  jitter: 0.012,
});

test("measures loss between two rounds, not since the call began", () => {
  const first = connectionSample([inbound(1_000, 500)], 0, null);
  assert.equal(first.sample.lossPercent, null);
  assert.equal(Math.round((connectionSample([inbound(1_190, 510)], 5_000, first.counters).sample.lossPercent ?? 0) * 100) / 100, 5);
});

test("ignores the percentage of a silent round and of a stream that just arrived", () => {
  const first = connectionSample([inbound(1_000, 0)], 0, null);
  assert.equal(connectionSample([inbound(1_010, 5)], 5_000, first.counters).sample.lossPercent, null);
  assert.equal(connectionSample([inbound(900, 300, "other")], 5_000, first.counters).sample.lossPercent, null);
});

test("reads what the server lost from us, and the time held back by the processor", () => {
  const send = (cpu: number) => [
    toStatLike({ type: "outbound-rtp", id: "out", kind: "video", qualityLimitationReason: "cpu", qualityLimitationDurations: { cpu, bandwidth: 0 } }),
    toStatLike({ type: "remote-inbound-rtp", id: "remote", kind: "video", fractionLost: 0.07 }),
    toStatLike({ type: "candidate-pair", id: "pair", nominated: true, currentRoundTripTime: 0.25, availableOutgoingBitrate: 5_000_000 }),
  ];
  const first = connectionSample(send(10), 0, null);
  const { sample } = connectionSample(send(14), 5_000, first.counters);
  assert.equal(Math.round((sample.lossPercent ?? 0) * 100) / 100, 7);
  assert.equal(Math.round((sample.cpuLimited ?? 0) * 100) / 100, 0.8);
  assert.equal(sample.bandwidthLimited, 0);
  assert.equal(sample.rttMs, 250);
  assert.equal(sample.availableOutgoingKbps, 5_000);
});

test("two reads almost together count as one round", () => {
  const monitor = new ConnectionMonitor();
  monitor.push([inbound(1_000, 0)], 0);
  monitor.push([inbound(1_100, 100)], 5_000);
  assert.equal(monitor.push([inbound(1_200, 200)], 5_100), "good");
  assert.equal(monitor.push([inbound(1_200, 200)], 10_000), "unstable");
});
