import type { StatLike } from "./stats.js";

/** F04-16: what the person is told about the call. `null` while there is nothing to measure. */
export type ConnectionQuality = "good" | "unstable" | "overloaded";

/** Reduces one round of getStats to what the notice needs. A field is null when this round cannot tell. */
export interface ConnectionSample {
  /** Worst of what arrives and what the server reports about what we send. */
  lossPercent: number | null;
  audioJitterMs: number | null;
  rttMs: number | null;
  /** Share of the interval (0 to 1) in which the encoder was held back. */
  cpuLimited: number | null;
  bandwidthLimited: number | null;
  availableOutgoingKbps: number | null;
}

interface StreamCounter {
  lost: number | null;
  received: number | null;
  cpuS: number | null;
  bandwidthS: number | null;
}

export interface ConnectionCounters {
  at: number;
  streams: Map<string, StreamCounter>;
}

/** Fewer packets than this in a round (silence sends almost none) make the percentage meaningless. */
const MIN_PACKETS = 50;
const LOSS_ENTER = 5;
const LOSS_LEAVE = 3;
const JITTER_ENTER_MS = 60;
const JITTER_LEAVE_MS = 40;
/** Distance alone is not a problem: only a rise over the best round trip of this same call counts. */
const RTT_RISE_ENTER_MS = 300;
const RTT_RISE_LEAVE_MS = 200;
const LIMITED_SHARE = 0.5;
/** Being held back by bandwidth is normal with room to spare; below this the picture really suffers. */
const LOW_OUTGOING_KBPS = 1_000;
const LOW_OUTGOING_LEAVE_KBPS = 1_300;

/** Equal readings in a row before the notice changes, so it does not blink. One round is about 5 s. */
export const ROUNDS_TO_WARN = 2;
export const ROUNDS_TO_CLEAR = 4;
const ROUNDS_TO_FORGET = 3;
const MIN_ROUND_MS = 1_000;

function max(values: (number | null | undefined)[]): number | null {
  const known = values.filter((value): value is number => typeof value === "number" && Number.isFinite(value));
  return known.length === 0 ? null : Math.max(...known);
}

function grown(next: number | null | undefined, previous: number | null | undefined): number | null {
  if (typeof next !== "number" || typeof previous !== "number" || next < previous) return null;
  return next - previous;
}

export function connectionSample(
  report: Iterable<StatLike>,
  now: number,
  previous: ConnectionCounters | null,
): { sample: ConnectionSample; counters: ConnectionCounters } {
  const streams = new Map<string, StreamCounter>();
  const seconds = previous && now > previous.at ? (now - previous.at) / 1000 : null;
  let lost = 0;
  let expected = 0;
  const sentLoss: number[] = [];
  const jitter: number[] = [];
  const rtt: number[] = [];
  const available: number[] = [];
  const cpu: number[] = [];
  const bandwidth: number[] = [];
  for (const stat of report) {
    if (stat.type === "candidate-pair" && stat.nominated === true) {
      if (typeof stat.currentRoundTripTime === "number") rtt.push(stat.currentRoundTripTime * 1000);
      if (typeof stat.availableOutgoingBitrate === "number") available.push(stat.availableOutgoingBitrate / 1000);
    }
    if (stat.type === "remote-inbound-rtp" && typeof stat.fractionLost === "number") sentLoss.push(stat.fractionLost * 100);
    const inbound = stat.type === "inbound-rtp";
    const outbound = stat.type === "outbound-rtp" && stat.kind !== "audio";
    if (!stat.id || (!inbound && !outbound)) continue;
    const counter: StreamCounter = {
      lost: stat.packetsLost ?? null,
      received: stat.packetsReceived ?? null,
      cpuS: stat.qualityLimitationCpuS ?? null,
      bandwidthS: stat.qualityLimitationBandwidthS ?? null,
    };
    streams.set(stat.id, counter);
    const before = previous?.streams.get(stat.id);
    if (inbound) {
      if (stat.kind === "audio" && typeof stat.jitter === "number") jitter.push(stat.jitter * 1000);
      const received = grown(counter.received, before?.received);
      if (received !== null) {
        const missing = grown(counter.lost, before?.lost) ?? 0;
        lost += missing;
        expected += received + missing;
      }
      continue;
    }
    // Firefox has no durations; there the reason of the moment stands for the whole round.
    const share = (total: number | null, earlier: number | null | undefined, reason: string) => {
      const limited = grown(total, earlier);
      if (limited !== null && seconds !== null) return Math.min(1, limited / seconds);
      return total === null && stat.qualityLimitationReason !== undefined ? Number(stat.qualityLimitationReason === reason) : null;
    };
    const byCpu = share(counter.cpuS, before?.cpuS, "cpu");
    const byBandwidth = share(counter.bandwidthS, before?.bandwidthS, "bandwidth");
    if (byCpu !== null) cpu.push(byCpu);
    if (byBandwidth !== null) bandwidth.push(byBandwidth);
  }
  return {
    sample: {
      lossPercent: max([expected >= MIN_PACKETS ? (lost / expected) * 100 : null, ...sentLoss]),
      audioJitterMs: max(jitter),
      rttMs: max(rtt),
      cpuLimited: max(cpu),
      bandwidthLimited: max(bandwidth),
      availableOutgoingKbps: available.length === 0 ? null : Math.min(...available),
    },
    counters: { at: now, streams },
  };
}

/** One reading, without memory of the notice except for the easier thresholds that keep it on. */
export function readConnection(sample: ConnectionSample, bestRttMs: number | null, current: ConnectionQuality | null): ConnectionQuality | null {
  if (Object.values(sample).every((value) => value === null)) return null;
  const on = current === "unstable";
  const over = (value: number | null, enter: number, leave: number) => value !== null && value >= (on ? leave : enter);
  const rise = sample.rttMs !== null && bestRttMs !== null ? sample.rttMs - bestRttMs : null;
  const starved =
    (sample.bandwidthLimited ?? 0) >= LIMITED_SHARE &&
    sample.availableOutgoingKbps !== null &&
    sample.availableOutgoingKbps < (on ? LOW_OUTGOING_LEAVE_KBPS : LOW_OUTGOING_KBPS);
  if (
    over(sample.lossPercent, LOSS_ENTER, LOSS_LEAVE) ||
    over(sample.audioJitterMs, JITTER_ENTER_MS, JITTER_LEAVE_MS) ||
    over(rise, RTT_RISE_ENTER_MS, RTT_RISE_LEAVE_MS) ||
    starved
  ) {
    return "unstable";
  }
  return (sample.cpuLimited ?? 0) >= LIMITED_SHARE ? "overloaded" : "good";
}

/** Follows one call. A new call takes a new monitor. */
export class ConnectionMonitor {
  private counters: ConnectionCounters | null = null;
  private bestRttMs: number | null = null;
  private candidate: ConnectionQuality | null = null;
  private rounds = 0;
  private shown: ConnectionQuality | null = null;

  get quality(): ConnectionQuality | null {
    return this.shown;
  }

  push(report: Iterable<StatLike>, now: number): ConnectionQuality | null {
    // Two reads almost together would turn a handful of packets into a percentage.
    if (this.counters && now - this.counters.at < MIN_ROUND_MS) return this.shown;
    const { sample, counters } = connectionSample(report, now, this.counters);
    this.counters = counters;
    return this.observe(sample);
  }

  observe(sample: ConnectionSample): ConnectionQuality | null {
    if (sample.rttMs !== null) this.bestRttMs = Math.min(this.bestRttMs ?? sample.rttMs, sample.rttMs);
    const reading = readConnection(sample, this.bestRttMs, this.shown);
    this.rounds = reading === this.candidate ? this.rounds + 1 : 1;
    this.candidate = reading;
    if (reading !== this.shown && this.rounds >= this.needed(reading)) this.shown = reading;
    return this.shown;
  }

  private needed(reading: ConnectionQuality | null): number {
    if (reading === null) return ROUNDS_TO_FORGET;
    if (reading !== "good") return ROUNDS_TO_WARN;
    return this.shown === null ? 1 : ROUNDS_TO_CLEAR;
  }
}
