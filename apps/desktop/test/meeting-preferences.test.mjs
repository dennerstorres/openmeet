import assert from "node:assert/strict";
import test from "node:test";
import { playbackKey, readPlayback, savePlayback, storedBlurEnabled, saveBlurEnabled } from "../src/meeting/meeting-preferences.ts";

test("meeting preferences survive rereading and isolate participant, instance and account", () => {
  const entries = new Map();
  const storage = {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
  };
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: storage });
  const key = playbackKey("https://meet.example", "me", "person:peer");
  assert.equal(readPlayback(key), undefined);
  savePlayback(key, { heard: false, volume: 0.35 });
  assert.deepEqual(readPlayback(key), { heard: false, volume: 0.35 });
  assert.equal(readPlayback(playbackKey("https://another.example", "me", "person:peer")), undefined);
  assert.equal(readPlayback(playbackKey("https://meet.example", "another", "person:peer")), undefined);
  assert.equal(readPlayback(playbackKey("https://meet.example", "me", "person:other")), undefined);
  savePlayback(key, { heard: true, volume: 0.35 });
  assert.deepEqual(readPlayback(key), { heard: true, volume: 0.35 });
  storage.setItem(key, '{"heard":false,"volume":2}');
  assert.equal(readPlayback(key), undefined);
  storage.setItem(key, "{invalid");
  assert.equal(readPlayback(key), undefined);
  assert.equal(storedBlurEnabled(), false);
  saveBlurEnabled(true);
  assert.equal(storedBlurEnabled(), true);
  saveBlurEnabled(false);
  assert.equal(storedBlurEnabled(), false);
});

test("unavailable storage falls back without interrupting meetings", () => {
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    get() {
      throw new Error("unavailable");
    },
  });
  assert.equal(readPlayback("key"), undefined);
  assert.equal(storedBlurEnabled(), false);
  assert.doesNotThrow(() => savePlayback("key", { heard: false, volume: 1 }));
  assert.doesNotThrow(() => saveBlurEnabled(true));
});
