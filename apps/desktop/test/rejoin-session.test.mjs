import assert from "node:assert/strict";
import test from "node:test";
import { MeetingModel } from "@openmeet/shared";
import { createRenewal } from "../src/shell/renew.ts";
import { createWebSession } from "../src/web/session.ts";

const origin = "https://meet.example";
const roomId = "11111111-1111-4111-8111-111111111111";
const serverId = "44444444-4444-4444-8444-444444444444";
const user = { id: "22222222-2222-4222-8222-222222222222", username: "ada", displayName: "Ada", role: "participant" };
const session = { accessToken: "held", expiresIn: 900, user };

/** The instance, with an access token that expires on demand and a refresh the test decides. */
function instance() {
  const state = { expired: false, refresh: null, refreshes: 0, joins: 0, logouts: 0 };
  const answer = async (method, path) => {
    if (path === "/api/v1/auth/refresh") {
      state.refreshes += 1;
      const result = await state.refresh();
      if (result.status === 200) state.expired = false;
      return result;
    }
    if (path === "/api/v1/auth/logout") {
      state.logouts += 1;
      return { status: 204, body: null };
    }
    if (path === "/api/v1/auth/login") return { status: 200, body: session };
    if (path === "/api/v1/instance") return { status: 200, body: { name: "Sala", apiVersion: "v1", bootstrapOpen: false, googleLogin: false } };
    if (path.endsWith("/join")) state.joins += 1;
    if (state.expired) return { status: 401, body: { error: "unauthorized" } };
    if (path === "/api/v1/servers") return { status: 200, body: [{ id: serverId, name: "Trabalho", role: "participant" }] };
    if (path.endsWith("/rooms")) return { status: 200, body: [{ id: roomId, name: "Sala", slug: "sala", kind: "persistent", ended: false }] };
    if (path.endsWith("/join")) return { status: 200, body: { url: "wss://sfu.example", token: "a.b.c" } };
    return { status: 204, body: null };
  };
  return { state, answer };
}

const clients = {
  // The same renewal as native.ts, without the native process.
  exe(answer) {
    const renewal = createRenewal(() => answer("POST", "/api/v1/auth/refresh"));
    return {
      api: {
        request: (at, method, path, _body, token) => (token === null ? answer(method, path) : renewal.call(at, () => answer(method, path))),
      },
      broker: {
        start: () => answer("POST", "/api/v1/auth/login"),
        refresh: async () => null,
        logout: () => answer("POST", "/api/v1/auth/logout"),
      },
    };
  },
  web(answer) {
    const web = createWebSession(async (url, init) => {
      const result = await answer(init.method, new URL(url).pathname);
      return new Response(result.body === null ? null : JSON.stringify(result.body), { status: result.status });
    });
    return { api: web.api, broker: { ...web.broker, refresh: async () => null } };
  },
};

async function settle() {
  for (let turn = 0; turn < 10; turn += 1) await new Promise((resolve) => setImmediate(resolve));
}

async function droppedCall(client) {
  const { state, answer } = instance();
  const { api, broker } = clients[client](answer);
  const waits = [];
  let drop;
  const media = {
    connects: 0,
    async connect() {
      this.connects += 1;
    },
    async disconnect() {},
    onDrop: (listener) => (drop = listener),
  };
  const model = new MeetingModel(api, media, broker, () => new Promise((resolve) => waits.push(resolve)));
  await model.confirmInstance(origin);
  await model.submitAccount({ mode: "login", username: "ada", password: "correct-horse-battery", displayName: "", token: "" });
  await model.enterRoom(roomId, "");
  assert.equal(model.snapshot().step, "meeting");
  state.expired = true;
  drop("lost");
  const attempt = async () => {
    waits.shift()();
    await settle();
  };
  return { model, media, state, attempt };
}

const transient = {
  "no answer": async () => {
    throw new TypeError("Failed to fetch");
  },
  408: async () => ({ status: 408, body: null }),
  429: async () => ({ status: 429, body: { error: "rate_limited" } }),
  500: async () => ({ status: 500, body: { error: "auth_failed" } }),
  503: async () => ({ status: 503, body: { error: "auth_unconfigured" } }),
};

for (const client of Object.keys(clients)) {
  for (const [name, refresh] of Object.entries(transient)) {
    test(`${client}: a refresh that fails for now (${name}) costs one attempt, not the session`, async () => {
      const { model, media, state, attempt } = await droppedCall(client);
      state.refresh = refresh;
      await attempt();
      assert.equal(state.logouts, 0, "nobody is signed out");
      assert.equal(model.snapshot().step, "meeting");
      assert.equal(state.refreshes, 1);
      assert.deepEqual(model.snapshot().rejoin, { status: "waiting", attempt: 2, limit: 8 });

      state.refresh = async () => ({ status: 200, body: session });
      await attempt();
      assert.equal(model.snapshot().rejoin, null);
      assert.equal(media.connects, 2);
      assert.equal(state.logouts, 0);
    });
  }

  test(`${client}: a refused refresh still ends the session`, async () => {
    const { model, media, state, attempt } = await droppedCall(client);
    state.refresh = async () => ({ status: 401, body: { error: "invalid_session" } });
    await attempt();
    assert.equal(model.snapshot().step, "account");
    assert.equal(model.snapshot().error, "unauthorized");
    assert.equal(model.snapshot().rejoin, null);
    assert.equal(state.logouts, 1);
    assert.equal(media.connects, 1);
  });
}
