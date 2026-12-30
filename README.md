# 观潮 · 演示版

> 看见每一次到访，不打扰每一位访客。

观潮的演示 / 预览版，内置示例站点 `demo`。登录页提供**一键只读演示**，无需登录与验证码；也可以使用演示账号登录体验。**本仓库仅用于演示，不要 Fork 它去部署。**

[在线演示](https://guanchao-demo.imotao.com/) · [界面版部署教程](https://guanchao-demo.imotao.com/#/deploy) · [部署模板](https://github.com/motao123/guanchao-template) · [与正式版的差别](#与正式版的差别) · [功能](#功能) · [本地开发](#本地开发) · [数据处理说明](privacy.html) · [更新记录](CHANGELOG.md) · [许可证](LICENSE)

![观潮演示版看板：示例站点的核心指标、访问趋势与设备分布](docs/images/dashboard.png)

- 演示地址：https://guanchao-demo.imotao.com/
- **一键只读演示**：打开登录页点击「直接查看只读演示看板」（无需登录、无需验证码）；或直接访问 `https://guanchao-demo.imotao.com/#/site/demo?share=st_demo7a1c9e2b4f6d8a0c3e5b&days=7`。链接使用该站点固定只读分享令牌，只能读取 `demo` 站点统计，不能调用任何管理接口。
- 演示账号：`demo` / `guanchao-demo`（只读；登录需手动输入账号、密码和图形验证码，不自动登录、不预填表单）
- 界面版部署教程：https://guanchao-demo.imotao.com/#/deploy （未登录可看）
- 一键部署请用公开模板：[guanchao-template](https://github.com/motao123/guanchao-template)（GitHub「Use this template」或 CNB `code_free/guanchao-template`）
- 正式版源码（私有）：CNB `code_free/guanchao` · GitHub `motao123/guanchao`；线上实例 https://chao.imotao.com/ （**正式版登录页不提供任何演示入口**）
- 本仓库：GitHub https://github.com/motao123/guanchao-demo （与 CNB `code_free/guanchao-demo` 同步，Makers 项目 `guanchao-demo`）

## 与正式版的差别

- 多了 `cloud-functions/api/_demo.js`，管理员可用 `POST /api/admin {"action":"seed","force":true}` 生成 / 重置示例站点 `demo`（14 天合成日聚合 + 今日明细，`public: false` 且标记 `demo: true`）。文件同时导出 demo 专用固定只读令牌 `st_demo7a1c9e2b4f6d8a0c3e5b`（不写入 `meta/share`、不出现在分享列表，不依赖重新 seed）。
- 多了只读演示账号、登录页一键只读演示入口与「部署教程」页（`#/deploy`）；`stats` / `sessions` / `badge` 对 `demo` 站点接受上述固定只读令牌（不要求先重新 seed）。固定令牌只对 `demo` 站点生效，不授予管理权限，也不能用于其他站点。
- 示例数据只覆盖生成当天，隔天想让演示保持最新可重新 seed；**不要对线上正式实例执行 seed**。
- 其余功能、接口、隐私口径、LICENSE（MIT）与正式版一致；看板、首次接入、无障碍等 v1.2.0 改动同步。

## 演示账号、只读限制与一键演示

- **一键只读演示**：登录页的「直接查看只读演示看板」链接不经过登录，使用固定只读分享令牌读取 `demo` 站点；只读横幅显示「分享看板 · 只读查看」，不显示管理、编辑、分享、推广链接与配置入口。
- **演示账号**：`demo` / `guanchao-demo`（公开展示在登录页；管理员账号仅用于维护示例数据，不对外展示）。
- **登录**：`POST /api/auth {"action":"login","username":"demo","password":"guanchao-demo","captchaId":"…","captchaAnswer":"…"}` 返回 `{ ok, token, username: "demo", role: "demo" }`；演示会话 token 载荷 `r: "demo"`，有效期 7 天。
- **服务端限制**：演示会话调用 `/api/admin` 一律返回 401「演示账号仅支持只读查看。」；`/api/auth` 的 `change-password` 返回 401；`/api/stats` 仅允许读取 `site=demo`，其他站点返回 401；`demo` 站点的采集上报在 `/api/collect` 直接丢弃（204，不写入）。只读分享令牌同样无法调用 `/api/admin`（管理接口只接受管理员会话 token）。
- **前端限制**：演示会话只渲染示例看板，直接访问 `#/`、`#/sites`、`#/settings`、`#/deploy`、其他站点等路由会回到 `#/site/demo`；隐藏管理导航、新建 / 编辑 / 删除、分享、推广链接、导出与周报按钮，不显示异常提醒条；保留周期、自定义日期区间、维度、刷新与退出登录等只读交互。未登录时带 `share=` 参数访问 `#/site/demo` 走只读分享校验，无 `share` 参数仍显示登录页。
- **示例数据维护**：管理员登录后可用 `POST /api/admin {"action":"seed","force":true}` 重新生成示例数据（部署流程：本地提交 → `git push origin main` → `.cnb.yml` 通知 EdgeOne Makers 重新部署）。

## 功能

与正式版共用同一套功能，演示版可直接体验（管理、导出等按钮在演示账号下隐藏）：

- **首次接入与看板**：新建站点自动生成编号、高级设置折叠；创建后直达接入页，空数据看板提供复制按钮与等待首条数据自检；默认首屏顺序为「核心指标 → 访问趋势 / 设备分布 → 转化目标 → 实时动态 → 数据解读 → 页面与来源 → 转化漏斗与浏览路径」，其余进阶卡片收在「更多分析」折叠区。
- **看板与趋势**：核心指标、访问趋势（可对比上期 / 自定义对比区间）与可展开数据表、24 小时分布、设备分布、新老访客、实时动态、数据解读、事件标注。
- **页面与来源**：页面（热门 / 入口 / 退出 / 表现 / 分组 / 别名 / 标题）、来源域名、渠道归类（含 AI 助手）、utm 推广、站内搜索词、外链与下载。
- **转化与路径**：最多 5 个转化目标、2–6 步转化漏斗（按顺序 / 弹性 / 严格连续）、分群拆解、常见路径、页面流向、事件 / 页面 / 目标详情。
- **访客与留存**：分群表现（设备、渠道、设备 × 渠道）、活跃时段热力图、8 周回访留存、到访天数与回访间隔、最近会话、体验信号。
- **内容与性能**：内容阅读、加载性能（LCP / FCP / TTFB / CLS）、脚本错误。
- **报告与提醒**：数据解读、周报 / 月报、异常提醒（昨日无访问、流量骤增骤降、收集中断、目标下滑）与 Webhook 推送。
- **分享与集成**：分享链接、只读 API 密钥、跨域白名单、公开数据徽标、iframe 嵌入、配置备份与恢复。
- **多站点与账号**：多站点总览与站点对比、两步验证（TOTP 与恢复码）、登录记录、数据保留期。
- **演示版专属**：`#/deploy` 部署教程（无需登录）、登录页一键只读演示、demo 专用固定只读令牌。

完整功能说明见 [docs/features.md](docs/features.md)，接口与接入见 [docs/api.md](docs/api.md)，存储与隐私口径见 [docs/storage.md](docs/storage.md)，已知边界见 [docs/limits.md](docs/limits.md)，公开数据处理说明见 [privacy.html](privacy.html)。

## 本地开发

```bash
npm install            # 仅首次，安装 @edgeone/pages-blob（测试用内存 Blob，不访问线上数据）
npm test               # 比正式版多演示只读、示例数据与固定分享令牌相关测试
npm run preview        # 本地预览（使用 _demo.js 生成示例站点 demo，http://127.0.0.1:8099）
npm run e2e            # 浏览器冒烟测试（需先启动 preview；默认 --site demo）
npm run a11y           # axe 可访问性检查（需先启动 preview；默认检查 demo 登录页与只读看板）
npm run build:app      # 修改 src/app/*.js 后重新生成 app.js
npm run build:script   # 修改 t.src.js 后用 terser 重新生成 t.js
npm run bench          # 统计读取成本基准
```

## 目录结构

```
cloud-functions/api/   云函数（比正式版多 _demo.js：示例站点数据与固定只读演示令牌）
src/app/               前端源码（15 个按功能拆分的文件，含演示只读账号与一键演示逻辑）
app.js / style.css     前端产物与样式
privacy.html           公开《数据处理说明》（与正式版一致）
t.src.js / t.js        统计脚本源码与压缩产物
index.html             控制台单页（登录 / 一键只读演示 / 总览 / 看板 / 站点 / 接入指南 / 部署教程 / 设置）
scripts/               preview.mjs 本地预览 · build-app.mjs 前端合并 · bench.mjs 读取成本基准
tests/                 自动化测试与 e2e（另有演示只读、固定分享与示例数据测试）
docs/                  详细文档（功能详解 / 接口与接入 / 存储与隐私 / 已知边界）与预览图 docs/images
LICENSE / CHANGELOG.md MIT 许可证与演示版变更记录
brand/                 图标与分享封面
```

## 数据处理、隐私与许可

- 访客侧无 Cookie、不写 localStorage、不保存访客原始 IP；访客标识为 `HMAC-SHA256(站点盐, 年月|站点编号|原始IP|User-Agent)` 前 14 位十六进制（站点盐固定，年月参与 HMAC；同月内可跨天去重，次月自动换新；历史聚合中的旧哈希保留至保留期结束）。完整字段、边界、存储与删除方式见 [privacy.html](privacy.html)。
- 本仓库与正式版公开内容以 [MIT License](LICENSE) 发布。
- 演示站数据是合成数据，`demo` 站点的真实上报会被丢弃；演示站与正式实例使用独立 Blob store，互不相通。
