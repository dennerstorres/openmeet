import assert from "node:assert/strict";
import test from "node:test";
import { MeetingModel, MemorySessionVault, type ApiResult, type InstanceApi, type MeetingMedia } from "../src/index.js";

const roomId = "11111111-1111-4111-8111-111111111111";
const otherRoomId = "33333333-3333-4333-8333-333333333333";
const serverId = "44444444-4444-4444-8444-444444444444";
const userId = "22222222-2222-4222-8222-222222222222";
const STABLE_MS = 60_000;

type Drop = "lost" | "final";

/** Waits are held until the test releases them, so a timer never decides the result. */
function clock() {
  const waits: { ms: number; release: () => void }[] = [];
  return {
    waits,
    wait: (ms: number) => new Promise<void>((resolve) => waits.push({ ms, release: resolve })),
    async release(): Promise<number> {
      const next = waits.shift();
      assert.ok(next, "no wait is pending");
      next.release();
      await settle();
      return next.ms;
    },
  };
}

async function settle(): Promise<void> {
  for (let turn = 0; turn < 3; turn += 1) await new Promise((resolve) => setImmediate(resolve));
}

async function calling() {
  const joins: string[] = [];
  const media = {
    connects: [] as string[],
    disconnects: 0,
    restored: 0,
    connectFails: false,
    restoreFails: false,
    drop: null as ((kind: Drop) => void) | null,
    async connect(_url: string, token: string) {
      this.connects.push(token);
      if (this.connectFails) throw new Error("network");
    },
    async disconnect() {
      this.disconnects += 1;
    },
    onDrop(listener: (kind: Drop) => void) {
      this.drop = listener;
    },
    async restoreMicrophone() {
      this.restored += 1;
      if (this.restoreFails) throw new Error("NotFoundError");
    },
  };
  const server = { join: null as (() => Promise<ApiResult>) | null };
  const room = (id: string, name: string) => ({ id, name, slug: name.toLowerCase(), kind: "persistent", ended: false });
  const api: InstanceApi = {
    async request(_origin, method, path) {
      if (path === "/api/v1/instance") return { status: 200, body: { name: "Sala", apiVersion: "v1", bootstrapOpen: false, googleLogin: false } };
      if (path === "/api/v1/auth/login") {
        const user = { id: userId, username: "ada", displayName: "Ada", role: "participant" };
        return { status: 200, body: { accessToken: "access", refreshToken: "refresh", expiresIn: 600, user } };
      }
      if (path === "/api/v1/servers" && method === "GET") return { status: 200, body: [{ id: serverId, name: "Trabalho", role: "participant" }] };
      if (path === `/api/v1/servers/${serverId}/rooms`) return { status: 200, body: [room(roomId, "Sala"), room(otherRoomId, "Mesa")] };
      if (path.endsWith("/join")) {
        joins.push(path.includes(otherRoomId) ? "other" : "room");
        if (server.join !== null) return server.join();
        return { status: 200, body: { url: "wss://sfu.example", token: `header.${joins.length}.signature` } };
      }
      return { status: 204, body: null };
    },
  };
  const time = clock();
  const contract: MeetingMedia = media;
  const model = new MeetingModel(api, contract, new MemorySessionVault(), time.wait);
  await model.confirmInstance("https://meet.example");
  await model.submitAccount({ mode: "login", username: "ada", password: "correct-horse-battery", displayName: "", token: "" });
  await model.enterRoom(roomId, "");
  assert.equal(model.snapshot().step, "meeting");
  const drop = async (kind: Drop) => {
    assert.ok(media.drop, "the model listens to drops");
    media.drop(kind);
    await settle();
  };
  return { model, media, server, joins, time, drop };
}

test("a lost call comes back by itself with a new token and the microphone as it was", async () => {
  const { model, media, joins, time, drop } = await calling();
  await drop("lost");
  assert.deepEqual(model.snapshot().rejoin, { status: "waiting", attempt: 1, limit: 8 });
  assert.equal(model.snapshot().step, "meeting");
  assert.equal(joins.length, 1, "it waits before asking");

  await time.release();
  assert.equal(joins.length, 2);
  assert.deepEqual(media.connects, ["header.1.signature", "header.2.signature"]);
  assert.equal(media.restored, 1);
  assert.equal(model.snapshot().rejoin, null);
  assert.equal(model.snapshot().activeRoomId, roomId);
});

test("a final drop never comes back by itself", async () => {
  const { model, joins, time, drop } = await calling();
  await drop("final");
  assert.equal(model.snapshot().rejoin, null);
  assert.equal(time.waits.length, 0);
  assert.equal(joins.length, 1);
});

test("the waits grow, the attempts end, and the person can start again", async () => {
  const { model, media, joins, time, drop } = await calling();
  media.connectFails = true;
  await drop("lost");
  const waited: number[] = [];
  while (time.waits.length > 0) waited.push(await time.release());
  assert.equal(waited.length, 8);
  assert.deepEqual(
    waited,
    [...waited].sort((a, b) => a - b),
  );
  assert.ok(waited.reduce((sum, ms) => sum + ms, 0) >= 90_000, "the waits outlast a 60 s cut");
  assert.equal(joins.length, 9);
  assert.equal(new Set(media.connects).size, 9, "every attempt uses its own token");
  assert.deepEqual(model.snapshot().rejoin, { status: "failed", attempt: 8, limit: 8 });
  assert.equal(media.restored, 0);

  media.connectFails = false;
  await model.rejoinCall();
  assert.equal(joins.length, 10, "the manual attempt does not wait");
  assert.equal(model.snapshot().rejoin, null);
  assert.equal(media.restored, 1);
});

test("the manual action does nothing while the attempts are running", async () => {
  const { model, joins, time, drop } = await calling();
  await model.rejoinCall();
  await drop("lost");
  await model.rejoinCall();
  assert.equal(joins.length, 1);
  assert.equal(time.waits.length, 1);
});

test("a network failure and a 503 are tried again; a refusal is not", async () => {
  const { model, server, joins, time, drop } = await calling();
  await drop("lost");
  server.join = async () => {
    throw new TypeError("Failed to fetch");
  };
  await time.release();
  assert.equal(model.snapshot().rejoin?.attempt, 2);
  server.join = async () => ({ status: 503, body: { error: "room_unconfigured" } });
  await time.release();
  assert.equal(model.snapshot().rejoin?.attempt, 3);
  server.join = async () => ({ status: 410, body: { error: "room_ended" } });
  await time.release();
  assert.equal(joins.length, 4);
  assert.equal(time.waits.length, 0);
  assert.equal(model.snapshot().rejoin?.status, "refused");
  assert.equal(model.snapshot().error, "room_ended");
  await model.rejoinCall();
  assert.equal(joins.length, 4);
});

test("an expired session ends the attempts at the account step", async () => {
  const { model, server, time, drop } = await calling();
  await drop("lost");
  server.join = async () => ({ status: 401, body: { error: "unauthorized" } });
  await time.release();
  assert.equal(model.snapshot().step, "account");
  assert.equal(model.snapshot().error, "unauthorized");
  assert.equal(model.snapshot().rejoin, null);
  assert.equal(time.waits.length, 0);
});

test("leaving, signing out or changing instance during the wait cancels it", async () => {
  for (const end of ["leaveRoom", "signOut", "changeInstance"] as const) {
    const { model, joins, time, drop } = await calling();
    await drop("lost");
    await model[end]();
    assert.equal(model.snapshot().rejoin, null, end);
    await time.release();
    assert.equal(joins.length, 1, end);
    assert.equal(model.snapshot().activeRoomId, null, end);
  }
});

test("changing rooms during the wait cancels it and keeps only the new call", async () => {
  const { model, joins, time, drop } = await calling();
  await drop("lost");
  await model.enterRoom(otherRoomId, "");
  assert.equal(model.snapshot().rejoin, null);
  await time.release();
  assert.deepEqual(joins, ["room", "other"]);
  assert.equal(model.snapshot().activeRoomId, otherRoomId);
});

test("a failed change of rooms leaves the manual way back", async () => {
  const { model, media, joins, time, drop } = await calling();
  await drop("lost");
  media.connectFails = true;
  await model.enterRoom(otherRoomId, "");
  assert.equal(model.snapshot().error, "connect_failed");
  assert.equal(model.snapshot().rejoin?.status, "failed");
  await time.release();
  assert.deepEqual(joins, ["room", "other"]);
  media.connectFails = false;
  await model.rejoinCall();
  assert.deepEqual(joins, ["room", "other", "room"]);
  assert.equal(model.snapshot().rejoin, null);
});

test("leaving while the join is on its way never connects", async () => {
  const { model, media, server, time, drop } = await calling();
  await drop("lost");
  let answer: (result: ApiResult) => void = () => undefined;
  server.join = () => new Promise((resolve) => (answer = resolve));
  await time.release();
  assert.equal(model.snapshot().rejoin?.status, "joining");
  model.leaveRoom();
  answer({ status: 200, body: { url: "wss://sfu.example", token: "late.payload.signature" } });
  await settle();
  assert.equal(media.connects.length, 1);
  assert.equal(media.restored, 0);
  assert.equal(model.snapshot().step, "rooms");
});

test("other work on the screen does not cancel the wait", async () => {
  const { model, joins, time, drop } = await calling();
  await drop("lost");
  await model.reloadRooms();
  assert.equal(model.snapshot().rejoin?.status, "waiting");
  await time.release();
  assert.equal(joins.length, 2);
  assert.equal(model.snapshot().rejoin, null);
});

test("a call that keeps dropping right after coming back still reaches the limit", async () => {
  const { model, joins, time, drop } = await calling();
  for (let round = 1; round <= 8; round += 1) {
    await drop("lost");
    assert.equal(model.snapshot().rejoin?.attempt, round);
    const index = time.waits.findIndex((item) => item.ms !== STABLE_MS);
    time.waits.unshift(...time.waits.splice(index, 1));
    await time.release();
    assert.equal(model.snapshot().rejoin, null);
  }
  await drop("lost");
  assert.equal(joins.length, 9);
  assert.equal(model.snapshot().rejoin?.status, "failed");
});

test("a call that stayed up gets all the attempts back", async () => {
  const { model, time, drop } = await calling();
  await drop("lost");
  await time.release();
  assert.equal(await time.release(), STABLE_MS);
  await drop("lost");
  assert.equal(model.snapshot().rejoin?.attempt, 1);
});

test("the return ends only after the microphone opened, and a drop meanwhile starts another attempt", async () => {
  const { model, media, time, drop } = await calling();
  let opened: () => void = () => undefined;
  media.restoreMicrophone = () => new Promise<void>((resolve) => (opened = resolve));
  await drop("lost");
  await time.release();
  assert.equal(model.snapshot().rejoin?.status, "joining");
  await drop("lost");
  opened();
  await settle();
  assert.deepEqual(model.snapshot().rejoin, { status: "waiting", attempt: 2, limit: 8 });
});

test("a microphone that does not reopen does not end the call", async () => {
  const { model, media, time, drop } = await calling();
  media.restoreFails = true;
  await drop("lost");
  await time.release();
  assert.equal(model.snapshot().rejoin, null);
  assert.equal(model.snapshot().step, "meeting");
  assert.equal(model.snapshot().error, "microphone_not_restored");
});
