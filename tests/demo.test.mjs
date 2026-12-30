/* 观潮 · 演示数据生成测试（仅演示版） */
import test from "node:test";
import assert from "node:assert/strict";
import { memoryDb } from "./helpers.mjs";
import { seedDemo, DEMO_SHARE_TOKEN } from "../cloud-functions/api/_demo.js";
import { buildStats, dropLiveCache } from "../cloud-functions/api/_agg.js";

test("演示数据包含推广渠道与入口/退出，且重复调用安全", async () => {
  dropLiveCache();
  const db = memoryDb();
  const now = Date.UTC(2026, 11, 25, 6, 0, 0); // 北京时间 14:00
  const r = await seedDemo(db, now);
  assert.equal(r.skipped, false);
  assert.equal(r.days, 14);
  assert.ok(r.todayEvents > 0);

  const again = await seedDemo(db, now);
  assert.equal(again.skipped, true);

  const site = await db.get("meta/site/demo.json", { type: "json" });
  assert.equal(site.public, false);
  assert.equal(site.demo, true);
  assert.equal(site.goal, "复制代码");
  // 一键只读演示：固定只读令牌是 demo 专用的静态能力，不写入分享记录（不会出现在分享列表里）
  assert.equal(await db.get(`meta/share/${DEMO_SHARE_TOKEN}.json`, { type: "json" }), null);
  assert.ok(DEMO_SHARE_TOKEN.startsWith("st_") && DEMO_SHARE_TOKEN.length === 27);
  assert.deepEqual(site.funnel, ["/", "/posts/weather-page", "复制代码"]);
  assert.equal(site.funnelMode, "flex");
  assert.ok(site.labels["/"] && site.labels["/posts/2026-review"]);
  const stats = await buildStats(db, site, 7, now, { fresh: true });
  const camp = Object.fromEntries(stats.range.campaigns);
  assert.ok(camp["wechat / social / 年终回顾"] > 0, JSON.stringify(stats.range.campaigns));
  assert.ok(stats.range.campaigns.length >= 2);
  assert.ok(stats.range.entries.length >= 3);
  assert.ok(stats.range.exits.length >= 3);
  assert.ok(stats.range.sessions > 0);
  assert.ok(stats.recent.length > 0 && stats.recent.length <= 15);
  assert.equal("v" in stats.recent[0], false);
  assert.equal(stats.range.newUv + stats.range.returningUv, stats.range.uv);
  assert.ok(stats.range.returningUv > 0);
  assert.equal(stats.range.goal.name, "复制代码");
  assert.ok(stats.range.goal.conversions > 0, JSON.stringify(stats.range.goal));
  assert.ok(stats.range.goal.rate > 0);
  assert.ok(stats.range.props.length > 0);
  assert.ok(stats.range.props.some(([k, v]) => k.startsWith("复制代码 · lang=") && v > 0), JSON.stringify(stats.range.props));
  // 漏斗、常见路径、标题与热力图
  assert.equal(stats.range.funnel.entered > 0, true);
  assert.equal(stats.range.funnel.completed > 0, true);
  assert.equal(stats.range.funnel.steps.length, 3);
  assert.ok(stats.range.journeys.length > 0);
  assert.ok(stats.range.journeys.some(([seq]) => seq.join(">") === "/>/posts/weather-page"), JSON.stringify(stats.range.journeys));
  assert.equal(stats.range.titles["/posts/css-tricks"], "几个顺手的 CSS 技巧");
  assert.equal(stats.range.heat.length, 7);
  assert.ok(stats.range.heat.flat().some((v) => v > 0));
  assert.equal(stats.range.durHist.reduce((a, b) => a + b, 0) > 0, true);
  assert.equal(stats.range.depthHist.reduce((a, b) => a + b, 0) > 0, true);
  // 内容阅读、加载性能、页面流向与留存表
  assert.ok(stats.range.read && stats.range.read.n > 0, JSON.stringify(stats.range.read));
  assert.ok(stats.range.read.avgDepth > 0 && stats.range.read.avgSec > 0);
  assert.ok(stats.range.read.sdHist.reduce((a, b) => a + b, 0) > 0);
  assert.ok(stats.range.perf && stats.range.perf.n > 0, JSON.stringify(stats.range.perf));
  assert.ok(stats.range.perf.lcp > 0 && stats.range.perf.ttfb > 0);
  assert.ok(stats.range.flows.length > 0);
  assert.ok(stats.range.flows.some(([a, b]) => a === "/" && b === "/posts/weather-page"), JSON.stringify(stats.range.flows));
  assert.equal(stats.range.retention, null);
  const month = await buildStats(db, site, 30, now, { fresh: true });
  assert.ok(month.range.retention && month.range.retention.rows.length >= 2, JSON.stringify(month.range.retention));
  assert.equal(month.range.retention.rows[0].rates[0], 100);
  // 语言、屏幕尺寸、页面阅读与慢页面明细、事件标注
  assert.ok(stats.range.languages.length >= 2, JSON.stringify(stats.range.languages));
  assert.ok(stats.range.screens.length >= 2, JSON.stringify(stats.range.screens));
  assert.ok(stats.range.read.pages.length > 0, JSON.stringify(stats.range.read.pages));
  assert.ok(stats.range.perf.pages.length > 0, JSON.stringify(stats.range.perf.pages));
  assert.ok(stats.notes.length >= 1, JSON.stringify(stats.notes));
  // 多转化目标、渠道归类、转化来源归因、上期序列与实时分钟序列
  assert.deepEqual(stats.range.goals.map((g) => g.name), ["复制代码", "/posts/toolbox", "切换主题", "复制代码 lang=zh"]);
  assert.ok(stats.range.goals[0].conversions > 0);
  assert.ok(stats.range.goals[0].sources.length > 0, JSON.stringify(stats.range.goals[0].sources));
  // 带属性条件的目标（v27）：只统计 lang=zh 的复制代码，不统计来源
  assert.equal(stats.range.goals[3].type, "prop");
  assert.ok(stats.range.goals[3].conversions > 0, JSON.stringify(stats.range.goals[3]));
  assert.ok(stats.range.goals[3].conversions < stats.range.goals[0].conversions);
  assert.deepEqual(stats.range.goals[3].sources, []);
  // 表单提交自动事件示例（v27）
  assert.ok(stats.range.events.some(([n]) => n === "表单提交 · 留言"), JSON.stringify(stats.range.events));
  assert.ok(stats.range.props.some(([k, v]) => k === "表单提交 · 留言 · 表单=留言" && v > 0), JSON.stringify(stats.range.props));
  assert.ok(stats.range.channels.length >= 2, JSON.stringify(stats.range.channels));
  const chSum = stats.range.channels.reduce((a, b) => a + b[1], 0);
  assert.ok(chSum > 0 && chSum <= stats.range.sessions);
  assert.equal(stats.range.funnel.flex, true);
  assert.equal(stats.range.funnel.mode, "flex");
  assert.ok(stats.range.funnel.completed > 0);
  assert.ok(stats.range.funnel.sources.length > 0, JSON.stringify(stats.range.funnel.sources));
  assert.ok(stats.range.funnel.sourceTotal >= stats.range.funnel.sources.reduce((a, b) => a + b[1], 0));
  // 目标与漏斗分群拆解（v33）
  assert.ok(stats.range.goals[0].sessions > 0, JSON.stringify(stats.range.goals[0]));
  assert.ok(stats.range.goals[0].repeat >= 1);
  assert.ok(stats.range.goals[0].breakdown && stats.range.goals[0].breakdown.devices.length >= 2, JSON.stringify(stats.range.goals[0].breakdown));
  assert.ok(stats.range.goals[0].breakdown.channels.some(([k, c]) => c > 0), JSON.stringify(stats.range.goals[0].breakdown.channels));
  assert.equal(stats.range.goals[3].breakdown, null);
  assert.ok(stats.range.funnel.breakdown && stats.range.funnel.breakdown.devices.length >= 2, JSON.stringify(stats.range.funnel.breakdown));
  // 页面流转、事件拆解与目标经过页面（v34）
  assert.ok(stats.range.pageDetail.some((x) => Array.isArray(x.next) && x.next.length > 0 && Array.isArray(x.prev) && x.prev.length > 0), JSON.stringify(stats.range.pageDetail.slice(0, 2)));
  assert.ok(stats.range.eventDetail.some((x) => x.devices.length > 0 && x.channels.length > 0 && x.pages.length > 0), JSON.stringify(stats.range.eventDetail.slice(0, 2)));
  assert.ok(stats.range.goals[0].pages.length > 0 && stats.range.goals[0].pages.every((x) => x.length === 2), JSON.stringify(stats.range.goals[0].pages));
  // FCP 与回访间隔（v34）
  assert.ok(stats.range.perf.fcp > 0 && stats.range.perf.fcpN > 0 && stats.range.perf.fcpHist.reduce((a, b) => a + b, 0) === stats.range.perf.fcpN, JSON.stringify({ fcp: stats.range.perf.fcp, n: stats.range.perf.fcpN }));
  assert.ok(Array.isArray(stats.range.returnGaps) && stats.range.returnGaps.length === 5 && stats.range.returnGaps.reduce((a, b) => a + b, 0) > 0, JSON.stringify(stats.range.returnGaps));
  assert.ok(stats.range.funnel.breakdown.devices.every((row) => row.length === stats.range.funnel.steps.length + 2), JSON.stringify(stats.range.funnel.breakdown.devices));
  assert.equal(stats.prevSeries.length, stats.series.length);
  // 保存的视图与自定义对比区间（v36）
  assert.ok(Array.isArray(site.views) && site.views.length === 2, JSON.stringify(site.views));
  assert.equal(stats.cmp, false);
  const v0 = site.views[0];
  const stCmp = await buildStats(db, site, 7, now, { fresh: true, from: v0.from, to: v0.to, cmpFrom: v0.cmpFrom, cmpTo: v0.cmpTo });
  assert.equal(stCmp.cmp, true);
  assert.equal(stCmp.cmpFrom, v0.cmpFrom);
  assert.equal(stCmp.cmpTo, v0.cmpTo);
  assert.equal(stCmp.prevDays, 7);
  assert.ok(stCmp.prev.pv > 0, JSON.stringify(stCmp.prev));
  assert.equal(stCmp.prevSeries.length, stCmp.days);
  assert.ok(stCmp.prevSeries.every((x) => x.d && x.pv >= 0));
  assert.ok(stats.realtime.minutes.length === 30 || stats.realtime.minutes.length === 0);
  assert.ok(Array.isArray(stats.realtime.pages));
  // 页面表现（每页访问次数 / 跳出 / 平均停留）与脚本错误
  assert.ok(stats.range.pageStats.length > 0, JSON.stringify(stats.range.pageStats));
  const ps = stats.range.pageStats[0];
  assert.equal(ps.length, 5);
  assert.ok(ps[1] >= ps[2] && ps[2] >= ps[3]);
  assert.ok(stats.range.errors.length > 0, JSON.stringify(stats.range.errors));
  assert.ok(stats.range.errorPages.length > 0, JSON.stringify(stats.range.errorPages));
  // 脚本错误的版本 / 环境标注（v33）
  assert.ok(stats.range.errorMeta.release.length >= 2, JSON.stringify(stats.range.errorMeta.release));
  assert.ok(stats.range.errorMeta.release.some(([k]) => k === "v2.18.0"));
  assert.ok(stats.range.errorMeta.env.length === 1 && stats.range.errorMeta.env[0][0] === "production" && stats.range.errorMeta.env[0][1] > 0, JSON.stringify(stats.range.errorMeta.env));
  assert.equal(stats.range.goals[0].series.length, stats.series.length);
  assert.equal(stats.prevSeries[0].sessions, stats.prevSeries[0].sessions | 0);
  // 新老访客逐日、事件/页面分析明细、漏斗每日完成与推广明细
  assert.equal(typeof stats.series[0].newUv, "number");
  assert.equal(typeof stats.series[0].returningUv, "number");
  assert.deepEqual(stats.range.funnel.series.length, stats.series.length);
  assert.ok(stats.range.funnel.series.reduce((a, b) => a + b, 0) > 0);
  assert.ok(stats.range.utms.length > 0, JSON.stringify(stats.range.utms));
  assert.ok(stats.range.utms[0].length === 5);
  assert.ok(stats.range.utms[0][0] && stats.range.utms[0][3] > 0);
  assert.ok(stats.range.utms.some((u) => u[4]), JSON.stringify(stats.range.utms));
  // AI 引流、体验信号与到访天数分布
  assert.ok(stats.range.ai && stats.range.ai.pv > 0, JSON.stringify(stats.range.ai));
  assert.ok(stats.range.ai.sources.length >= 3, JSON.stringify(stats.range.ai.sources));
  assert.ok(stats.range.ai.pages.length > 0);
  assert.ok(stats.range.frust && stats.range.frust.rage > 0, JSON.stringify(stats.range.frust));
  assert.ok(stats.range.frust.els.length > 0 && stats.range.frust.pages.length > 0);
  const vdSum = (stats.range.visitDays || []).reduce((a, b) => a + b, 0);
  assert.ok(vdSum > 0 && vdSum <= stats.range.uv);
  assert.ok((stats.range.visitDays || []).slice(0, 2).every((n) => n > 0), JSON.stringify(stats.range.visitDays));
  assert.ok(stats.range.eventDetail.length > 0, JSON.stringify(stats.range.eventDetail.map((x) => x.name)));
  const evd = stats.range.eventDetail[0];
  assert.equal(evd.series.length, stats.series.length);
  assert.ok(evd.props.length >= 0);
  assert.ok(stats.range.pageDetail.length > 0, JSON.stringify(stats.range.pageDetail.map((x) => x.page)));
  const pd = stats.range.pageDetail[0];
  assert.equal(pd.series.length, stats.series.length);
  assert.ok(pd.pv >= pd.sessions && pd.sessions >= pd.bounces);
  // 分群表现、页面分组与单日对比昨日
  assert.ok(stats.range.segments.devices.length >= 2, JSON.stringify(stats.range.segments.devices));
  assert.ok(stats.range.segments.channels.length >= 2, JSON.stringify(stats.range.segments.channels));
  const segSum = stats.range.segments.devices.reduce((a, b) => a + b[1], 0);
  assert.equal(segSum, stats.range.pv);
  // 设备 × 渠道交叉分群（v28）
  assert.ok(Array.isArray(stats.range.segments.cross) && stats.range.segments.cross.length >= 3, JSON.stringify(stats.range.segments.cross));
  assert.ok(stats.range.segments.cross.every((x) => x.length === 6 && x[2] > 0 && x[3] > 0));
  assert.ok(stats.range.pageGroups.length >= 2, JSON.stringify(stats.range.pageGroups));
  assert.ok(stats.range.pageGroups.some((g) => g[0] === "文章" && g[1] > 0));
  const oneDay = await buildStats(db, site, 1, now, { fresh: true });
  assert.equal(oneDay.prevHours.length, 24);
  assert.ok(oneDay.prevHours.reduce((a, b) => a + b, 0) > 0);
});
