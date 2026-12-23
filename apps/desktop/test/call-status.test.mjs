import assert from "node:assert/strict";
import test from "node:test";
import { callStatus, connectionNotice } from "../src/meeting/call-status.ts";

const rejoin = (status, attempt = 2) => ({ status, attempt, limit: 8 });

test("a healthy or changing call shows nothing", () => {
  for (const phase of ["idle", "connecting", "connected", "reconnecting"]) assert.equal(callStatus(null, phase, null, false), null, phase);
  assert.equal(callStatus(null, "disconnected", "CLIENT_INITIATED", true), null, "changing rooms");
});

test("waiting and joining read the same, so a screen reader hears each attempt once", () => {
  const waiting = callStatus(rejoin("waiting"), "fatal", null, false);
  assert.equal(waiting.returning, true);
  assert.equal(waiting.retry, false);
  assert.match(waiting.text, /tentativa 2 de 8/);
  assert.deepEqual(callStatus(rejoin("joining"), "connecting", null, false), waiting);
});

test("only the end of the attempts offers the manual action", () => {
  const failed = callStatus(rejoin("failed", 8), "fatal", null, false);
  assert.equal(failed.retry, true);
  assert.equal(failed.returning, false);
  assert.equal(callStatus(rejoin("refused"), "fatal", null, false).retry, false);
});

test("each final reason has its own words and no raw code", () => {
  const texts = ["DUPLICATE_IDENTITY", "PARTICIPANT_REMOVED", "ROOM_DELETED"].map((reason) => {
    const status = callStatus(null, "fatal", reason, false);
    assert.equal(status.retry, false);
    assert.equal(status.returning, false);
    assert.equal(status.text.includes("_"), false);
    return status.text;
  });
  assert.match(texts[0], /outro aparelho/);
  assert.equal(new Set(texts).size, 3);
  assert.ok(callStatus(null, "disconnected", "CLIENT_INITIATED", false).text.length > 0);
});

test("the connection notice speaks plain Portuguese and names no metric", () => {
  assert.equal(connectionNotice("good", "connected", false).label, "Conexão boa");
  assert.equal(connectionNotice("unstable", "connected", false).label, "Conexão instável");
  assert.equal(connectionNotice("overloaded", "connected", false).label, "PC sobrecarregado");
  assert.equal(connectionNotice("overloaded", "connected", true).label, "Aparelho sobrecarregado");
  for (const quality of ["unstable", "overloaded"]) {
    const { label, detail } = connectionNotice(quality, "connected", false);
    assert.notEqual(detail, "");
    assert.doesNotMatch(label + detail, /jitter|RTT|perda de pacotes|kbps|ms\b/i);
  }
});

test("the connection notice is silent without data and while the call drops or returns", () => {
  assert.equal(connectionNotice(null, "connected", false), null);
  for (const phase of ["idle", "connecting", "reconnecting", "disconnected", "fatal"]) assert.equal(connectionNotice("unstable", phase, false), null, phase);
});
