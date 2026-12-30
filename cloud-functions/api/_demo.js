import { dateKeyInTz, hourInTz, shiftDate, siteKey, searchTermOf } from "./_core.js";
import { aggregate, aggKey, rawHourPrefix } from "./_agg.js";

/* 观潮 · 演示数据：为公开演示站点 demo 生成过去 14 天的日聚合与今天的实时明细（可重复执行）

   一键只读演示：demo 专用的固定只读令牌（不写入 meta/share，不出现在分享列表里，也不依赖重新 seed）。
   它在 stats / sessions / badge 中仅对 siteId === "demo" 生效，复用只读分享的读取路径与只读横幅，
   不能调用任何管理接口，也不能读取其他站点。该常量与 guanchao-demo/index.html 的
   「直接查看只读演示看板」链接保持一致；正式版不包含这段逻辑。 */
export const DEMO_SHARE_TOKEN = "st_demo7a1c9e2b4f6d8a0c3e5b";
export function isDemoShare(siteId, token) {
  return siteId === "demo" && String(token == null ? "" : token).trim() === DEMO_SHARE_TOKEN;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick(rng, table) {
  // table: [[value, weight], ...]
  let total = 0;
  for (const row of table) total += row[1];
  let r = rng() * total;
  for (const row of table) {
    r -= row[1];
    if (r <= 0) return row[0];
  }
  return table[table.length - 1][0];
}

const PAGES = [
  ["/", 32],
  ["/posts/2026-review", 12],
  ["/posts/weather-page", 11],
  ["/posts/edgeone-notes", 9],
  ["/posts/toolbox", 8],
  ["/posts/css-tricks", 6],
  ["/archive", 7],
  ["/tags/notes", 5],
  ["/tags/frontend", 4],
  ["/about", 4],
  ["/posts/reading-list", 3],
  // 站内搜索示例（带常见搜索参数 q，采集时会自动归到「站内搜索」）
  ["/search?q=EdgeOne 部署", 1],
  ["/search?q=天气组件", 1],
  ["/search?q=工具箱", 1],
];

// 页面标题（自动采集示例）：未设置别名的页面在看板里显示标题而不是路径
const TITLES = {
  "/": "观潮笔记 · 首页",
  "/posts/2026-review": "2026 年终回顾",
  "/posts/weather-page": "天气页实践：给静态站加一点实时感",
  "/posts/edgeone-notes": "用 EdgeOne Makers 部署静态站",
  "/posts/toolbox": "我的在线工具箱",
  "/posts/css-tricks": "几个顺手的 CSS 技巧",
  "/archive": "文章归档",
  "/tags/notes": "笔记 · 标签",
  "/tags/frontend": "前端 · 标签",
  "/about": "关于我",
  "/posts/reading-list": "在读清单",
  "/search?q=EdgeOne 部署": "搜索：EdgeOne 部署",
  "/search?q=天气组件": "搜索：天气组件",
  "/search?q=工具箱": "搜索：工具箱",
};

// 常见阅读路线：以 / 开头是页面，其余是事件名；示例站点漏斗为「/ → /posts/weather-page → 复制代码」
const FLOWS = [
  [["/", "/posts/weather-page", "复制代码"], 15],
  [["/", "/posts/weather-page"], 8],
  [["/", "/posts/2026-review"], 12],
  [["/", "/archive", "/posts/toolbox"], 9],
  [["/posts/weather-page", "复制代码"], 6],
  [["/", "/posts/edgeone-notes", "/posts/toolbox", "复制代码"], 5],
  [["/", "/posts/2026-review", "复制代码"], 5],
  [["/tags/frontend", "/posts/css-tricks"], 5],
  [["/", "/about"], 4],
];

const REFS = [
  ["", 44],
  ["baidu.com", 17],
  ["zhihu.com", 8],
  ["github.com", 8],
  ["cn.bing.com", 5],
  ["google.com", 4],
  ["mp.weixin.qq.com", 4],
  ["xiaohongshu.com", 3],
  ["juejin.cn", 3],
  ["blog.csdn.net", 2],
  ["sogou.com", 2],
  // AI 助手 / AI 搜索来源（示例样本，让看板「AI 引流」卡片有数据）
  ["chatgpt.com", 1],
  ["doubao.com", 1],
  ["kimi.moonshot.cn", 1],
  ["perplexity.ai", 1],
  ["deepseek.com", 1],
];

const CLIENTS = [
  [{ d: "desktop", b: "chrome", o: "windows" }, 30],
  [{ d: "desktop", b: "edge", o: "windows" }, 16],
  [{ d: "desktop", b: "chrome", o: "macos" }, 8],
  [{ d: "desktop", b: "safari", o: "macos" }, 6],
  [{ d: "desktop", b: "firefox", o: "windows" }, 3],
  [{ d: "desktop", b: "chrome", o: "linux" }, 2],
  [{ d: "mobile", b: "chrome", o: "android" }, 10],
  [{ d: "mobile", b: "wechat", o: "android" }, 5],
  [{ d: "mobile", b: "safari", o: "ios" }, 8],
  [{ d: "mobile", b: "wechat", o: "ios" }, 3],
  [{ d: "mobile", b: "chrome", o: "harmony" }, 2],
  [{ d: "tablet", b: "safari", o: "ios" }, 2],
  [{ d: "tablet", b: "chrome", o: "android" }, 2],
];

const COUNTRIES = [
  ["CN", 88],
  ["US", 4],
  ["SG", 2],
  ["JP", 2],
  ["HK", 1],
  ["TW", 1],
  ["GB", 1],
  ["DE", 1],
];

const HOUR_WEIGHTS = [0.2, 0.12, 0.08, 0.06, 0.08, 0.12, 0.3, 1.0, 2.4, 3.2, 4.2, 4.0, 3.2, 2.8, 3.6, 4.2, 4.0, 3.4, 2.6, 3.0, 4.0, 4.6, 3.8, 2.2];
const PV_COUNTS = [[1, 34], [2, 26], [3, 18], [4, 12], [5, 6], [6, 4]];
const EVENTS = [
  ["复制代码", 22],
  ["展开全文", 15],
  ["切换主题", 8],
  ["外链 · github.com", 6],
  ["下载 · 2026 年度报告.pdf", 5],
  ["下载 · 工具箱清单.txt", 3],
  // 表单提交自动事件示例（t.js 在表单 submit 时自动记为「表单提交 · 标识」，并带「表单」属性）
  ["表单提交 · 留言", 4],
];
const CAMPAIGNS = [
  ["", 74],
  ["wechat / social / 年终回顾", 9],
  ["zhihu / referral / 天气页实践", 5],
  ["xiaohongshu / social / 工具集", 4],
  ["baidu / cpc / 品牌词", 4],
  ["github / referral", 2],
];

const EVENT_PROPS = {
  "复制代码": [{ lang: "zh" }, { lang: "en" }],
  "展开全文": [{ section: "正文" }],
  "切换主题": [{ theme: "dark" }, { theme: "light" }],
  "表单提交 · 留言": [{ "表单": "留言" }],
};

const TZ = "Asia/Shanghai";
const TZ_OFFSET = 8 * 3600 * 1000;

// 浏览器语言与屏幕宽度档位：与访客所在地区、设备类型大致对应，让看板分布更真实
function clientSignals(client, country) {
  const lg = country === "US" || country === "GB" ? "en-us" : country === "JP" ? "ja-jp" : "zh-cn";
  const sb = client.d === "mobile" ? (country === "US" ? "sm" : "xs") : client.d === "tablet" ? "md" : client.o === "linux" ? "lg" : "xl";
  return { lg, sb };
}

function hexId(rng) {
  const chars = "0123456789abcdef";
  let s = "";
  for (let i = 0; i < 14; i++) s += chars[Math.floor(rng() * 16)];
  return s;
}

// 阅读与加载性能样本：约 80% 的会话上报一次滚动深度/阅读时长，约 55% 的页面加载上报一次性能
function addSignals(events, rng, vid, client, country, tStart, page) {
  if (rng() < 0.8) {
    const sd = pick(rng, [[100, 58], [75, 16], [50, 12], [25, 9], [10, 5]]);
    const ed = pick(rng, [[8, 10], [20, 18], [45, 22], [95, 20], [210, 18], [420, 12]]);
    const t = tStart + Math.max(5000, ed * 1000);
    events.push({ t, k: "g", p: page, r: "", d: client.d, b: client.b, o: client.o, h: hourInTz(t, TZ), v: vid, sd, ed });
  }
  if (rng() < 0.55) {
    const ttfb = Math.round(80 + rng() * rng() * 1600);
    const lcp = Math.round(ttfb + 350 + rng() * rng() * 5200);
    const load = Math.round(lcp + 250 + rng() * 2200);
    const dcl = Math.round(Math.min(load, ttfb + 200 + rng() * 900));
    const cls = Math.round(rng() * rng() * 0.32 * 1000) / 1000;
    const fcp = Math.min(lcp, Math.round(ttfb + 140 + rng() * 900));
    events.push({ t: tStart + 1500, k: "v", p: page, r: "", d: client.d, b: client.b, o: client.o, h: hourInTz(tStart + 1500, TZ), v: vid, ttfb, dcl, load, lcp, cls, fcp });
  }
}

function sessionsForDay(rng, dayIndex, visitors) {
  // 14 天里总体缓慢上涨，周末略低，带一点噪声，保证趋势图有起伏
  const growth = 168 + dayIndex * 17;
  const wave = Math.round(Math.sin(dayIndex * 1.15 + 0.7) * 26);
  const noise = Math.round((rng() - 0.5) * 30);
  const targetPv = Math.max(120, growth + wave + noise);
  const targetSessions = Math.max(40, Math.round(targetPv / 2.25));

  const events = [];
  for (let s = 0; s < targetSessions; s++) {
    // 约 65% 的会话来自 90 位常客，其余从整个访客池里抽
    const vid = rng() < 0.65 ? visitors[Math.floor(rng() * 90)] : visitors[Math.floor(rng() * visitors.length)];
    const hour = pick(rng, HOUR_WEIGHTS.map((w, i) => [i, w]));
    const min = Math.floor(rng() * 60);
    const sec = Math.floor(rng() * 60);
    let t = dayStartOf(dayIndex) + hour * 3600000 + min * 60000 + sec * 1000;
    const client = pick(rng, CLIENTS);
    const ref = pick(rng, REFS);
    const country = pick(rng, COUNTRIES);
    const campaign = pick(rng, CAMPAIGNS);
    const sig = clientSignals(client, country);

    // 约 56% 的会话走常见阅读路线，让漏斗与常见路径有稳定样本
    if (rng() < 0.56) {
      const flow = pick(rng, FLOWS);
      const tStart = t;
      let page = "/";
      for (let k = 0; k < flow.length; k++) {
        const step = flow[k];
        if (step.charAt(0) === "/") {
          page = step;
          const ev = {
            t, k: "p", p: page, r: k === 0 ? ref : "", d: client.d, b: client.b, o: client.o, c: country,
            h: hourInTz(t, TZ), v: vid,
          };
          if (TITLES[page]) ev.ti = TITLES[page];
          if (k === 0 && campaign) ev.u = campaign;
          const q = searchTermOf(page);
          if (q) ev.q = q;
          ev.lg = sig.lg;
          ev.sb = sig.sb;
          events.push(ev);
          t += Math.floor(45000 + rng() * 200000);
        } else {
          const evt = {
            t, k: "e", e: step, p: page, r: "", d: client.d, b: client.b, o: client.o, c: country,
            h: hourInTz(t, TZ), v: vid,
          };
          const props = EVENT_PROPS[step];
          if (props && rng() < 0.7) evt.a = props[Math.floor(rng() * props.length)];
          events.push(evt);
          t += Math.floor(12000 + rng() * 60000);
        }
      }
      addSignals(events, rng, vid, client, country, tStart, page);
      continue;
    }

    const tStart = t;
    const n = pick(rng, PV_COUNTS);
    let page = pick(rng, PAGES);
    for (let k = 0; k < n; k++) {
      const ev = {
        t, k: "p", p: page, r: k === 0 ? ref : "", d: client.d, b: client.b, o: client.o, c: country,
        h: hourInTz(t, TZ), v: vid,
      };
      if (TITLES[page]) ev.ti = TITLES[page];
      if (k === 0 && campaign) ev.u = campaign;
      const q = searchTermOf(page);
      if (q) ev.q = q;
      ev.lg = sig.lg;
      ev.sb = sig.sb;
      events.push(ev);
      page = pick(rng, PAGES);
      t += Math.floor(30000 + rng() * 240000);
    }
    if (rng() < 0.16) {
      const evName = pick(rng, EVENTS);
      const props = EVENT_PROPS[evName];
      const evt = {
        t: t + 4000, k: "e", e: evName, p: page, r: "", d: client.d, b: client.b, o: client.o, c: country,
        h: hourInTz(t + 4000, TZ), v: vid,
      };
      if (props && rng() < 0.7) evt.a = props[Math.floor(rng() * props.length)];
      events.push(evt);
    }
    addSignals(events, rng, vid, client, country, tStart, page);
  }

  // 脚本错误样本：每天几条，集中在一两个页面
  const errMsgs = [
    "TypeError: Cannot read properties of undefined (reading 'map')",
    "ReferenceError: gtag is not defined",
    "TypeError: Failed to fetch",
    "未处理的 Promise 拒绝 · 加载评论失败",
  ];
  const errPages = ["/posts/weather-page", "/posts/toolbox", "/"];
  const errCount = 2 + Math.floor(rng() * 4);
  for (let i = 0; i < errCount; i++) {
    const t = dayStartOf(dayIndex) + Math.floor(rng() * 20 + 2) * 3600000 + Math.floor(rng() * 60) * 60000;
    const msg = errMsgs[Math.floor(rng() * errMsgs.length)];
    const page = errPages[Math.floor(rng() * errPages.length)];
    events.push({
      t, k: "x", p: page, m: msg, r: "", d: "desktop", b: "chrome", o: "windows",
      rel: i % 3 === 0 ? "v2.17.4" : "v2.18.0", env: "production",
      h: hourInTz(t, TZ), v: visitors[Math.floor(rng() * visitors.length)],
    });
  }
  // 体验信号样本：每天 1–4 次连续快速点击，集中在几个按钮与链接上
  const rageEls = ["按钮 复制代码", "按钮 展开全文", "按钮 切换主题", "链接 返回顶部", "按钮 订阅更新"];
  const ragePages = ["/posts/weather-page", "/posts/toolbox", "/", "/posts/2026-review"];
  const rageCount = 1 + Math.floor(rng() * 4);
  for (let i = 0; i < rageCount; i++) {
    const t = dayStartOf(dayIndex) + Math.floor(rng() * 20 + 2) * 3600000 + Math.floor(rng() * 60) * 60000;
    events.push({
      t, k: "f", f: "rage", el: rageEls[Math.floor(rng() * rageEls.length)], p: ragePages[Math.floor(rng() * ragePages.length)],
      r: "", d: "desktop", b: "chrome", o: "windows", h: hourInTz(t, TZ), v: visitors[Math.floor(rng() * visitors.length)],
    });
  }
  return events;
}

let seedDayZero = 0;
function dayStartOf(dayIndex) {
  return seedDayZero + dayIndex * 86400000;
}

async function deletePrefix(db, prefix) {
  try {
    const { blobs } = await db.list({ prefix, consistency: "strong" });
    const keys = blobs.map((b) => b.key);
    for (let i = 0; i < keys.length; i += 20) {
      await Promise.all(keys.slice(i, i + 20).map((k) => db.delete(k).catch(() => null)));
    }
  } catch (err) {
    /* ignore */
  }
}

export async function seedDemo(db, now, { force = false } = {}) {
  const DEMO = "demo";
  const existing = await db.get(siteKey(DEMO), { type: "json", consistency: "strong" }).catch(() => null);
  const today = dateKeyInTz(now, TZ);
  const firstDate = shiftDate(today, -14);
  const existingAgg = await db.get(aggKey(DEMO, shiftDate(today, -1)), { type: "json", consistency: "strong" }).catch(() => null);
  if (existing && !existing.demo) {
    return { skipped: true, reason: "编号 demo 已被其他站点占用，跳过演示数据", site: DEMO };
  }
  if (existing && existing.demo && existingAgg && !force) {
    return { skipped: true, reason: "演示数据已经存在", site: DEMO };
  }
  if (force || !existing || !existing.demo) {
    await deletePrefix(db, `ev/${DEMO}/`);
    await deletePrefix(db, `hour/${DEMO}/`);
    await deletePrefix(db, `agg/${DEMO}/`);
  }

  const site = {
    id: DEMO,
    name: "示例站点",
    domains: ["demo.guanchao"],
    tz: TZ,
    public: false,
    demo: true,
    goal: "复制代码",
    goals: ["复制代码", "/posts/toolbox", "切换主题", "复制代码 lang=zh"],
    funnel: ["/", "/posts/weather-page", "复制代码"],
    // 弹性漏斗示例：只要求完成第一步与最后一步，中间的「/posts/weather-page」可选
    funnelMode: "flex",
    groups: [
      { p: "/posts", n: "文章" },
      { p: "/tags", n: "标签" },
      { p: "/archive", n: "归档" },
    ],
    notes: [
      { d: shiftDate(firstDate, 4), t: "发布「工具箱介绍」" },
      { d: shiftDate(firstDate, 10), t: "公众号发文 · 年终回顾" },
    ],
    labels: {
      "/": "首页",
      "/posts/2026-review": "2026 年终回顾",
      "/posts/weather-page": "天气页实践",
      "/posts/edgeone-notes": "EdgeOne 部署笔记",
      "/posts/toolbox": "工具箱介绍",
      "/archive": "归档",
    },
    // 保存的视图示例：点击看板标题下方的视图即可切换区间与对比区间
    views: [
      { name: "本周对比首周", days: 7, from: shiftDate(today, -6), to: today, cmpFrom: firstDate, cmpTo: shiftDate(firstDate, 6) },
      { name: "第二周对比首周", days: 7, from: shiftDate(firstDate, 7), to: shiftDate(firstDate, 13), cmpFrom: firstDate, cmpTo: shiftDate(firstDate, 6) },
    ],
    createdAt: now - 15 * 86400000,
    updatedAt: now,
  };
  await db.setJSON(siteKey(DEMO), site);

  const rng = mulberry32(20261224);
  const visitors = [];
  for (let i = 0; i < 260; i++) visitors.push(hexId(rng));

  // 今天 0 点（东八区）对应的时间戳：14 天前作为 dayIndex 0 的起点
  const todayStart = Math.floor((now + TZ_OFFSET) / 86400000) * 86400000 - TZ_OFFSET;
  seedDayZero = todayStart - 14 * 86400000;

  let writtenDays = 0;
  for (let i = 0; i < 14; i++) {
    const date = shiftDate(firstDate, i);
    const events = sessionsForDay(rng, i, visitors);
    const agg = aggregate(events, { siteId: DEMO, date, scope: "day" });
    agg.final = true;
    agg.closedAt = now;
    agg.demo = true;
    await db.setJSON(aggKey(DEMO, date), agg);
    writtenDays += 1;
  }

  // 今天：生成到此刻为止的明细事件（原始事件，供实时视图与当日 24 小时分布使用）
  const fullToday = sessionsForDay(rng, 14, visitors);
  const upToNow = fullToday.filter((e) => e.t <= now - 60000);
  let writtenEvents = 0;
  const BATCH = 16;
  for (let i = 0; i < upToNow.length; i += BATCH) {
    const slice = upToNow.slice(i, i + BATCH);
    await Promise.all(
      slice.map((ev, j) => {
        const hh = String(ev.h).padStart(2, "0");
        const key = `${rawHourPrefix(DEMO, today, ev.h)}${ev.t.toString(36).padStart(9, "0")}-${(i + j).toString(36).padStart(3, "0")}${Math.floor(rng() * 46656).toString(36).padStart(3, "0")}.json`;
        return db.setJSON(key, ev).catch(() => null);
      })
    );
    writtenEvents += slice.length;
  }

  return { skipped: false, site: DEMO, days: writtenDays, todayEvents: writtenEvents, today };
}
