/* 观潮 · 演示站只读演示账号测试（仅演示版） */
import test from "node:test";
import assert from "node:assert/strict";
import { memoryDb, makeRequest, UA_CHROME } from "./helpers.mjs";

const db = memoryDb();
globalThis.__GC_TEST_DB = db;
const env = {};

const { onRequestPost: authPost } = await import("../cloud-functions/api/auth.js");
const { onRequestPost: adminPost } = await import("../cloud-functions/api/admin.js");
const { onRequestPost: collectPost } = await import("../cloud-functions/api/collect.js");
const { onRequestGet: statsGet } = await import("../cloud-functions/api/stats.js");
const { dropLiveCache } = await import("../cloud-functions/api/_agg.js");
const { makeCaptcha, baseSecret, readAuth, DEMO_USER, DEMO_PASSWORD } = await import("../cloud-functions/api/_auth.js");

let ipSeq = 100;
async function freshCaptcha() {
  const auth = await readAuth(db, { refresh: true });
  const c = makeCaptcha(baseSecret(env, auth), Date.now());
  return { id: c.id, answer: c.answer };
}
async function authCall(body, { token } = {}) {
  const res = await authPost({ request: makeRequest("https://demo.test/api/auth", { body, token, ip: `10.8.0.${(ipSeq += 1) % 240 + 1}` }), env });
  return { status: res.status, data: await res.json() };
}
async function adminCall(body, { token } = {}) {
  const res = await adminPost({ request: makeRequest("https://demo.test/api/admin", { body, token, ip: `10.8.1.${(ipSeq += 1) % 240 + 1}` }), env });
  return { status: res.status, data: await res.json() };
}
async function statsCall(id, { token } = {}) {
  const res = await statsGet({ request: makeRequest(`https://demo.test/api/stats?site=${id}&days=1&fresh=1`, { method: "GET", token, ip: `10.8.2.${(ipSeq += 1) % 240 + 1}` }), env });
  return { status: res.status, data: await res.json() };
}
function collect(payload, { origin = "https://demo.test" } = {}) {
  return collectPost({
    request: makeRequest("https://demo.test/api/collect", {
      body: JSON.stringify(payload),
      headers: { "content-type": "text/plain;charset=UTF-8", origin, "user-agent": UA_CHROME },
      ip: "4.4.4.4",
    }),
    env,
  });
}
function evKeys() {
  return [...db.store.keys()].filter((k) => k.startsWith("ev/")).sort();
}

let adminToken = "";
let demoToken = "";

test("演示版准备：初始化管理员并生成示例站点（非公开、标记 demo）", async () => {
  let c = await freshCaptcha();
  let r = await authCall({ action: "setup", username: "admin", password: "DemoAdmin-2026", captchaId: c.id, captchaAnswer: c.answer });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  assert.equal(r.data.role, "admin");
  adminToken = r.data.token;
  dropLiveCache();
  r = await adminCall({ action: "seed", force: true }, { token: adminToken });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  const site = JSON.parse(db.store.get("meta/site/demo.json"));
  assert.equal(site.public, false);
  assert.equal(site.demo, true);
  assert.equal(site.goal, "复制代码");
});

test("演示账号登录：需验证码，返回 role=demo，密码错误被拒", async () => {
  let c = await freshCaptcha();
  let r = await authCall({ action: "login", username: DEMO_USER, password: "wrong-pass", captchaId: c.id, captchaAnswer: c.answer });
  assert.equal(r.status, 401);
  r = await authCall({ action: "login", username: DEMO_USER, password: DEMO_PASSWORD, captchaId: "bad", captchaAnswer: "0000" });
  assert.equal(r.status, 400);
  c = await freshCaptcha();
  r = await authCall({ action: "login", username: DEMO_USER, password: DEMO_PASSWORD, captchaId: c.id, captchaAnswer: c.answer });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  assert.equal(r.data.role, "demo");
  assert.equal(r.data.username, DEMO_USER);
  assert.ok(r.data.token);
  demoToken = r.data.token;

  // 管理员登录仍然可用且是 admin 角色
  c = await freshCaptcha();
  const ar = await authCall({ action: "login", username: "admin", password: "DemoAdmin-2026", captchaId: c.id, captchaAnswer: c.answer });
  assert.equal(ar.status, 200);
  assert.equal(ar.data.role, "admin");
});

test("演示账号只读：可读 demo 统计，未登录被拒，其他站点被拒", async () => {
  let r = await statsCall("demo");
  assert.equal(r.status, 401);
  r = await statsCall("demo", { token: demoToken });
  assert.equal(r.status, 200);
  assert.equal(r.data.ok, true);
  assert.ok(r.data.range.pv > 0);
  assert.ok(r.data.range.goal && r.data.range.goal.name === "复制代码");

  r = await adminCall({ action: "sites.create", id: "other", name: "另一个站", domains: "other.test" }, { token: adminToken });
  assert.equal(r.status, 200);
  r = await statsCall("other", { token: demoToken });
  assert.equal(r.status, 401);
  assert.match(r.data.error, /只读/);
});

test("演示账号无法调用任何管理接口或修改密码", async () => {
  const before = db.store.size;
  for (const body of [
    { action: "sites.list" },
    { action: "sites.create", id: "hack", name: "非法", domains: "demo.guanchao" },
    { action: "sites.update", id: "demo", name: "改名" },
    { action: "sites.delete", id: "demo" },
    { action: "shares.list", site: "demo" },
    { action: "shares.create", site: "demo", days: 7 },
    { action: "seed", force: true },
    { action: "debug" },
  ]) {
    const r = await adminCall(body, { token: demoToken });
    assert.equal(r.status, 401, JSON.stringify(body));
    assert.match(r.data.error, /只读/);
  }
  assert.equal(db.store.size, before);
  const site = JSON.parse(db.store.get("meta/site/demo.json"));
  assert.equal(site.name, "示例站点");

  const c = await freshCaptcha();
  const r = await authCall({ action: "change-password", oldPassword: DEMO_PASSWORD, newPassword: "Hacked-2026", captchaId: c.id, captchaAnswer: c.answer }, { token: demoToken });
  assert.equal(r.status, 401);
  assert.match(r.data.error, /只读/);

  // 管理员仍可管理
  const ok = await adminCall({ action: "sites.list" }, { token: adminToken });
  assert.equal(ok.status, 200);
  assert.ok(ok.data.sites.some((s) => s.id === "demo" && s.public === false));
});

test("示例站点拒绝外部上报写入（collect 对 demo 站点直接丢弃）", async () => {
  const before = evKeys().length;
  const res = await collect({ s: "demo", k: "p", p: "/hack", z: "Asia/Shanghai" }, { origin: "https://demo.guanchao" });
  assert.equal(res.status, 204);
  assert.equal(evKeys().length, before);
  // 管理员仍可重新生成示例数据
  const seeded = await adminCall({ action: "seed", force: true }, { token: adminToken });
  assert.equal(seeded.status, 200);
  assert.equal(seeded.data.skipped, false);
});
