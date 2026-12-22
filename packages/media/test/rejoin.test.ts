import assert from "node:assert/strict";
import test from "node:test";
import { DisconnectReason, Room, RoomEvent } from "livekit-client";
import { LiveKitPocSession } from "../src/session.js";

async function joined() {
  const room = new Room();
  room.connect = (async () => undefined) as Room["connect"];
  room.disconnect = (async () => undefined) as Room["disconnect"];
  const asked: boolean[] = [];
  const state = { fails: false };
  // A publication without a track takes the plain setMicrophoneEnabled path for "off".
  room.localParticipant.setMicrophoneEnabled = (async (enabled: boolean) => {
    asked.push(enabled);
    return undefined;
  }) as typeof room.localParticipant.setMicrophoneEnabled;
  room.localParticipant.createTracks = async () => {
    asked.push(true);
    if (state.fails) throw new Error("capture failed");
    return [];
  };
  const session = new LiveKitPocSession({ room });
  const drops: string[] = [];
  session.setDropListener((kind) => drops.push(kind));
  await session.connect("ws://127.0.0.1:7880", "unit-test-token");
  return { room, session, drops, asked, state };
}

/** What the person chose is kept even though this fake never publishes a real microphone. */
async function chooseMicrophone(session: LiveKitPocSession, enabled: boolean): Promise<void> {
  session.setMicrophoneOnReturn(enabled);
}

const LOST: (DisconnectReason | undefined)[] = [
  undefined, // the SDK gave up reconnecting
  DisconnectReason.UNKNOWN_REASON,
  DisconnectReason.SERVER_SHUTDOWN,
  DisconnectReason.STATE_MISMATCH,
  DisconnectReason.JOIN_FAILURE,
  DisconnectReason.MIGRATION,
  DisconnectReason.SIGNAL_CLOSE,
  DisconnectReason.CONNECTION_TIMEOUT,
  DisconnectReason.MEDIA_FAILURE,
];

test("every reason is either a network or server loss, or final", async () => {
  const reasons = Object.values(DisconnectReason).filter((value): value is DisconnectReason => typeof value === "number");
  for (const reason of [undefined, ...reasons]) {
    const { room, drops, session } = await joined();
    room.emit(RoomEvent.Disconnected, reason);
    const name = reason === undefined ? "none" : DisconnectReason[reason];
    if (reason === DisconnectReason.CLIENT_INITIATED) assert.deepEqual(drops, [], name);
    else assert.deepEqual(drops, [LOST.includes(reason) ? "lost" : "final"], name);
    assert.equal(session.snapshot().phase, reason === DisconnectReason.CLIENT_INITIATED ? "disconnected" : "fatal", name);
  }
});

test("removal, closed room and duplicate identity are final", async () => {
  for (const reason of [
    DisconnectReason.PARTICIPANT_REMOVED,
    DisconnectReason.ROOM_DELETED,
    DisconnectReason.ROOM_CLOSED,
    DisconnectReason.DUPLICATE_IDENTITY,
  ]) {
    const { room, drops } = await joined();
    room.emit(RoomEvent.Disconnected, reason);
    assert.deepEqual(drops, ["final"], DisconnectReason[reason]);
  }
});

test("leaving on purpose is not a drop, whatever reason arrives", async () => {
  const { room, session, drops } = await joined();
  room.disconnect = (async () => {
    room.emit(RoomEvent.Disconnected, DisconnectReason.SIGNAL_CLOSE);
  }) as Room["disconnect"];
  await session.disconnect();
  assert.deepEqual(drops, []);
});

test("a connection that never completed is not a drop", async () => {
  const { room, session, drops } = await joined();
  room.emit(RoomEvent.Disconnected, undefined);
  room.connect = (async () => {
    room.emit(RoomEvent.Disconnected, undefined);
    throw new Error("could not establish signal connection");
  }) as Room["connect"];
  await assert.rejects(session.connect("ws://127.0.0.1:7880", "second-token"));
  assert.deepEqual(drops, ["lost"]);
});

test("the microphone comes back open only if it was open", async () => {
  const open = await joined();
  await chooseMicrophone(open.session, true);
  open.room.emit(RoomEvent.Disconnected, undefined);
  assert.equal(open.session.snapshot().microphoneOnReturn, true);
  await open.session.connect("ws://127.0.0.1:7880", "second-token");
  await open.session.restoreMicrophone().catch(() => undefined);
  assert.deepEqual(open.asked, [true]);

  const muted = await joined();
  await chooseMicrophone(muted.session, true);
  await muted.session.setMicrophone(false);
  muted.asked.length = 0;
  muted.room.emit(RoomEvent.Disconnected, undefined);
  assert.equal(muted.session.snapshot().microphoneOnReturn, false);
  await muted.session.connect("ws://127.0.0.1:7880", "second-token");
  await muted.session.restoreMicrophone();
  assert.deepEqual(muted.asked, [], "a muted microphone is not even opened");
});

test("camera and screen are never turned on by a return", async () => {
  const { room, session } = await joined();
  const touched: string[] = [];
  room.localParticipant.setCameraEnabled = (async () => void touched.push("camera")) as never;
  room.localParticipant.setScreenShareEnabled = (async () => void touched.push("screen")) as never;
  await chooseMicrophone(session, true);
  room.emit(RoomEvent.Disconnected, undefined);
  await session.connect("ws://127.0.0.1:7880", "second-token");
  await session.restoreMicrophone().catch(() => undefined);
  assert.deepEqual(touched, []);
});

test("muting during the wait wins over the state before the drop", async () => {
  const { room, session, asked } = await joined();
  await chooseMicrophone(session, true);
  room.emit(RoomEvent.Disconnected, undefined);
  session.setMicrophoneOnReturn(false);
  await session.connect("ws://127.0.0.1:7880", "second-token");
  await session.restoreMicrophone();
  assert.deepEqual(asked, []);
});

test("muting while the microphone reopens closes it again", async () => {
  const { room, session, asked } = await joined();
  session.setMicrophone = async (enabled: boolean) => {
    asked.push(enabled);
    session.setMicrophoneOnReturn(enabled);
    if (enabled) session.setMicrophoneOnReturn(false); // the person clicks before it is open
  };
  await chooseMicrophone(session, true);
  room.emit(RoomEvent.Disconnected, undefined);
  await session.connect("ws://127.0.0.1:7880", "second-token");
  await session.restoreMicrophone();
  assert.deepEqual(asked, [true, false]);
});

test("leaving or a final drop forgets the microphone for the next call", async () => {
  const left = await joined();
  await chooseMicrophone(left.session, true);
  await left.session.disconnect();
  assert.equal(left.session.snapshot().microphoneOnReturn, false);

  const removed = await joined();
  await chooseMicrophone(removed.session, true);
  removed.room.emit(RoomEvent.Disconnected, DisconnectReason.PARTICIPANT_REMOVED);
  assert.equal(removed.session.snapshot().microphoneOnReturn, false);
});

test("a microphone cut short by another drop is still wanted; one that failed in the call is not", async () => {
  const cut = await joined();
  cut.room.localParticipant.createTracks = async () => {
    cut.room.emit(RoomEvent.Disconnected, undefined);
    throw new Error("publication cut");
  };
  await assert.rejects(cut.session.setMicrophone(true));
  assert.equal(cut.session.snapshot().microphoneOnReturn, true);

  const broken = await joined();
  broken.state.fails = true;
  await assert.rejects(broken.session.setMicrophone(true));
  assert.equal(broken.session.snapshot().microphoneOnReturn, false);
});
