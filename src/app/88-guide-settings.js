  /* ================= 接入指南 ================= */

  function renderGuide() {
    markNav("guide");
    const sites = state.token ? (state.sites || []) : [];
    const defaultId = sites.length ? sites[0].id : "你的站点编号";
    const snip = (id) => `<script defer src="${BASE}/t.js" data-site="${id}"><\/script>`;
    const eventSnip = `<button onclick="guanchao.track('复制代码')">复制代码</button>`;
    const declSnip = `<button data-gc-event="复制代码" data-gc-prop-lang="zh">复制代码</button>`;
    const selector = sites.length > 1
      ? `<label class="guide-pick"><span>站点</span><select id="guideSite" class="guide-select">${sites.map((s) => `<option value="${esc(s.id)}">${esc(s.name)}（${esc(s.id)}）</option>`).join("")}</select></label>`
      : "";

    $("#view").innerHTML = `<div class="page-head">
        <div><h1 class="page-title">接入指南</h1><p class="page-sub">四步把观潮接到你的站点上，全程不用改后端。</p></div>
      </div>
      <div class="guide-wrap">
        <div class="guide-steps">
          <div class="card guide-step">
            <div class="step-head"><span class="step-no">1</span><h2>新建站点，拿到站点编号</h2></div>
            <p>到「站点」页新建站点，填写站点名称和允许的域名（例如 <span class="ic">tools.imotao.com</span>）。每个站点有一个短编号（例如 <span class="ic">tools</span>），统计脚本靠它区分数据；不想统计的页面（如 <span class="ic">/admin</span>）可以填进「忽略路径」。</p>
          </div>
          <div class="card guide-step">
            <div class="step-head"><span class="step-no">2</span><h2>把统计脚本放进网页</h2>${selector}</div>
            <p>把下面这段代码放到网页的 <span class="ic">&lt;/head&gt;</span> 前或 <span class="ic">&lt;/body&gt;</span> 前。<span class="ic">defer</span> 会让它异步加载，不阻塞首屏。</p>
            <div class="code-block">
              <pre id="guideSnip">${esc(snip(defaultId))}</pre>
              <button class="code-copy" type="button" data-copy="${esc(snip(defaultId))}" title="复制代码" aria-label="复制代码">${icon("copy")}</button>
            </div>
            <p class="muted" style="font-size:12.5px">脚本约 8.3 KB（terser 压缩后，gzip 传输约 3.4 KB），只统计 http / https 页面；本地 localhost、file:// 打开不会上报。</p>
          </div>
          <div class="card guide-step">
            <div class="step-head"><span class="step-no">3</span><h2>记录自定义事件（可选）</h2></div>
            <p>外链点击与常见文件下载（pdf、zip、docx 等）会由脚本自动记为事件，例如 <span class="ic">外链 · github.com</span>、<span class="ic">下载 · report.pdf</span>，不需要额外代码；给 script 标签加 <span class="ic">data-clicks="off"</span> 可关闭，给单个链接加 <span class="ic">data-no-track</span> 可跳过。</p>
            <p>想统计「复制代码」按钮被点了多少次，调用 <span class="ic">guanchao.track("事件名")</span> 即可，事件名 40 字以内；还可以传第二个参数附上最多 5 个属性，例如 <span class="ic">guanchao.track(&quot;复制代码&quot;, { lang: &quot;zh&quot; })</span>：</p>
            <div class="code-block">
              <pre>${esc(eventSnip)}</pre>
              <button class="code-copy" type="button" data-copy="${esc(eventSnip)}" title="复制代码" aria-label="复制代码">${icon("copy")}</button>
            </div>
            <p>也可以完全不写 JS：给任意元素加 <span class="ic">data-gc-event="事件名"</span>，点击时自动上报；还能用 <span class="ic">data-gc-prop-键="值"</span> 带最多 5 个属性：</p>
            <div class="code-block">
              <pre>${esc(declSnip)}</pre>
              <button class="code-copy" type="button" data-copy="${esc(declSnip)}" title="复制代码" aria-label="复制代码">${icon("copy")}</button>
            </div>
            <p class="muted" style="font-size:12.5px">单页应用里路由切换会自动补发浏览量，无需额外代码；最近会话弹窗里也能看到每次会话中发生的自定义事件。</p>
          </div>
          <div class="card guide-step">
            <div class="step-head"><span class="step-no">4</span><h2>打开看板确认</h2></div>
            <p>新建站点后会自动进入该站点的接入页：空数据时看板会显示接入代码与「等待首条数据」自检，每 4 秒自动检测一次，也可以点「立即检测」。收到第一条访问后会自动切换到看板。</p>
            <p>如果一直提示还没有数据，先看接入页里的排查清单：脚本是否被广告拦截插件挡住、允许域名是否与实际访问域名一致（<span class="ic">www.</span> 前缀最容易漏）、浏览器是否开启 Do Not Track、页面是否被「忽略路径」排除。服务端会拒绝不在白名单里的域名，而浏览器端不会弹出报错。</p>
          </div>
        </div>
        <aside class="guide-side">
          <div class="card">
            <h2>${icon("check")}采集了什么</h2>
            <ul>
              <li>${icon("check")}<span>页面路径（自动去掉 utm 等跟踪参数）与页面标题（最多 80 字，用于页面排行显示）</span></li>
              <li>${icon("check")}<span>来源域名（站外引荐，站内跳转不算）</span></li>
              <li>${icon("check")}<span>推广渠道（链接里的 utm_source / utm_medium / utm_campaign）</span></li>
              <li>${icon("check")}<span>设备类型、浏览器、操作系统（按浏览器标识判断）、浏览器语言与屏幕宽度档位</span></li>
              <li>${icon("check")}<span>访问时间（以服务器时间为准）</span></li>
              <li>${icon("check")}<span>国家或地区（平台提供时）</span></li>
              <li>${icon("check")}<span>自定义事件名与事件属性（含自动记录的外链点击、文件下载）</span></li>
              <li>${icon("check")}<span>页面滚动深度、可见阅读时长与加载性能（首屏 LCP、首次内容绘制 FCP、TTFB、布局偏移 CLS，仅用于分布统计）</span></li>
            </ul>
            <p class="privacy-note">完整采集字段、访客标识 HMAC 公式、按月作用域边界、存储位置与保留期见 <a class="privacy-link" href="./privacy.html" target="_blank" rel="noopener">数据处理说明</a>。</p>
          </div>
          <div class="card">
            <h2>${icon("shield")}不采集什么</h2>
            <ul>
              <li class="off">${icon("shield")}<span>不用 Cookie，不写浏览器本地存储</span></li>
              <li class="off">${icon("shield")}<span>不保存访客原始 IP（原始 IP 只参与按年月作用域的 HMAC 与内存限流，随后丢弃）</span></li>
              <li class="off">${icon("shield")}<span>不记录鼠标轨迹、不录屏、不跨站追踪</span></li>
              <li class="off">${icon("shield")}<span>访客开启「请勿追踪」时不上报；同月内可跨天去重，次月自动换新，旧哈希保留至保留期结束</span></li>
            </ul>
          </div>
          <div class="card">
            <h2>${icon("wave")}小提示</h2>
            <ul>
              <li>${icon("check")}<span>站点页的复制按钮能直接拿到接入代码</span></li>
              <li>${icon("check")}<span>打开「公开看板」后可以把看板地址分享给别人</span></li>
              <li>${icon("check")}<span>数据按自然日切分，历史明细会自动汇总成日统计</span></li>
              <li>${icon("check")}<span>站点设置里可以填转化目标、页面别名、忽略路径、事件标注与异常提醒 Webhook；看板上可以设置转化漏斗；脚本错误会自动汇总到看板（可在 script 标签加 data-release / data-environment 标注版本与环境）</span></li>
              <li>${icon("check")}<span>看板右上角可以选自定义日期区间、生成带 utm 参数的推广链接；总览页有跨站点趋势与站点排行</span></li>
              <li>${icon("check")}<span>看板顶部有实时动态（近 30 分钟每分钟浏览与正在浏览的页面）；访问趋势可开启「对比上期」</span></li>
              <li>${icon("check")}<span>来源卡片支持按搜索引擎 / 社交媒体 / 付费推广等渠道归类；可设置最多 5 个转化目标并查看完成来源</span></li>
              <li>${icon("check")}<span>看板还提供页面表现（跳出率 / 平均停留）、趋势指标切换、浏览路径、活跃时段热力图、内容阅读、加载性能、慢页面与回访留存</span></li>
              <li>${icon("check")}<span>私有看板可在右上角生成分享链接或只读 API 令牌，支持过期与撤销</span></li>
            </ul>
          </div>
        </aside>
      </div>`;

    const sel = $("#guideSite");
    if (sel) {
      sel.addEventListener("change", () => {
        const id = sel.value;
        const pre = $("#guideSnip");
        const btn = $(".guide-step .code-copy");
        pre.textContent = `<script defer src="${BASE}/t.js" data-site="${id}"><\/script>`;
        btn.setAttribute("data-copy", `<script defer src="${BASE}/t.js" data-site="${id}"><\/script>`);
      });
    }
  }

  /* ================= 部署教程 ================= */

  function renderDeploy() {
    $("#view").innerHTML = `<div class="page-head">
        <div><h1 class="page-title">部署教程</h1><p class="page-sub">把观潮部署到自己的 EdgeOne Makers 账号：复制仓库、创建项目、部署上线，打开域名设置管理员账号即可。</p></div>
        <a class="btn btn-soft btn-sm" href="#/guide">${icon("book")}接入指南</a>
      </div>
      <div class="deploy-flow">
        <span><b>1</b>复制仓库</span>
        <span><b>2</b>创建项目</span>
        <span><b>3</b>开始部署</span>
        <span><b>4</b>绑定域名</span>
        <span><b>5</b>设置管理员</span>
        <span><b>6</b>接入站点</span>
      </div>
      <div class="guide-wrap">
        <div class="guide-steps">
          <div class="card guide-step">
            <div class="step-head"><span class="step-no">1</span><h2>准备账号与域名</h2></div>
            <ul class="deploy-list">
              <li><span><b>腾讯云账号</b>：打开 EdgeOne Makers 控制台（<a class="ic" href="https://console.cloud.tencent.com/edgeone/makers" target="_blank" rel="noopener">console.cloud.tencent.com/edgeone/makers</a>），首次进入按提示开通服务。</span></li>
              <li><span><b>Git 账号</b>：CNB、Gitee、GitHub 任选一个，用来存放代码并触发自动部署。</span></li>
              <li><span><b>一个域名</b>（建议）：平台临时预览链接只有 3 小时有效期，长期使用要绑定自己的域名。加速区域选「含中国大陆」时，域名需要已完成 ICP 备案。</span></li>
            </ul>
          </div>
          <div class="card guide-step">
            <div class="step-head"><span class="step-no">2</span><h2>复制一份自己的代码</h2></div>
            <p>打开模板仓库 <a class="ic" href="https://cnb.cool/code_free/guanchao-template" target="_blank" rel="noopener">cnb.cool/code_free/guanchao-template</a> 或 GitHub 上的 <a class="ic" href="https://github.com/motao123/guanchao-template" target="_blank" rel="noopener">github.com/motao123/guanchao-template</a>，登录后点右上角「Fork」（GitHub 为「Use this template」），复制到自己的命名空间；也可以在 Gitee 等平台新建空仓库后导入或下载 ZIP 上传同一份代码。模板仓库是正式版代码，不含示例看板与演示数据。</p>
            <p>仓库已经包含控制台页面、云函数和统计脚本 <span class="ic">t.js</span>，不需要本地构建。用 CNB 时请保留根目录的 <span class="ic">.cnb.yml</span>，它负责在推送代码后通知 Makers 重新部署；用 Gitee 或 GitHub 时由平台集成触发，保留也没关系。</p>
          </div>
          <div class="card guide-step">
            <div class="step-head"><span class="step-no">3</span><h2>在 Makers 控制台创建项目并部署</h2></div>
            <p>进入控制台点「创建项目」→「导入 Git 仓库」，选择 Git 平台并完成授权，选中自己的仓库和 <span class="ic">main</span> 分支。配置按下表填写，<b>不需要配置任何环境变量</b>：</p>
            <div class="kv-grid">
              <div><span>项目名称</span><em>任意，例如 guanchao</em></div>
              <div><span>加速区域</span><em>域名已备案选「全球可用区（含中国大陆）」，否则选「全球可用区（不含中国大陆）」</em></div>
              <div><span>根目录</span><em class="mono">/</em></div>
              <div><span>生产分支</span><em class="mono">main</em></div>
              <div><span>构建命令</span><em>留空，纯静态页面加云函数，不需要构建</em></div>
            </div>
            <p>点「开始部署」，等待 1~3 分钟。部署成功后可点右上角「预览」拿临时链接，或按下一步绑定自己的域名。</p>
          </div>
          <div class="card guide-step">
            <div class="step-head"><span class="step-no">4</span><h2>绑定自己的域名</h2></div>
            <p>进入项目的「域名管理」→「添加自定义域名」，按提示到域名解析控制台添加 CNAME 记录；再到 HTTPS 配置里申请免费证书（自动续签）。解析和证书生效后，用 <span class="ic">https://你的域名</span> 打开。</p>
            <p class="muted" style="font-size:12.5px">打不开或提示证书错误，通常是解析或证书还在签发，过几分钟再刷新试试。</p>
          </div>
          <div class="card guide-step">
            <div class="step-head"><span class="step-no">5</span><h2>首次打开：设置管理员账号</h2></div>
            <p>打开自己的域名，页面会提示「设置管理员账号」：填一个账号、密码（至少 6 位）和验证码就完成了，以后用它们登录控制台。账号、密码和访客哈希盐都保存在这个站点自己的数据里，<b>不用配置任何环境变量</b>。</p>
          </div>
          <div class="card guide-step">
            <div class="step-head"><span class="step-no">6</span><h2>登录控制台，新建站点</h2></div>
            <p>用账号密码登录控制台，到「站点」页新建站点：填站点名称和允许的域名（例如 <span class="ic">tools.example.com</span>），拿到站点编号。再按「接入指南」把一行统计脚本放到自己网站的 <span class="ic">&lt;/body&gt;</span> 前，看板出现数据，整条链路就通了。</p>
          </div>
          <div class="card guide-step">
            <div class="step-head"><span class="step-no">7</span><h2>之后：改密码与更新代码</h2></div>
            <ul class="deploy-list">
              <li><span><b>修改密码</b>：控制台「设置」页里输入当前密码、新密码和验证码即可；改完后其他设备需重新登录。</span></li>
              <li><span><b>忘记密码</b>：EdgeOne Makers 在控制台删除 Blob 中的 <span class="ic">meta/auth.json</span>；Docker / 自托管删除数据卷里的 <span class="ic">meta/auth.json</span> 并重启容器。刷新站点后重新设置管理员账号，已统计的数据不受影响。</span></li>
              <li><span><b>更新代码</b>：向仓库 <span class="ic">main</span> 分支推送提交就会自动重新部署；使用 CNB 时不要删除 <span class="ic">.cnb.yml</span>。</span></li>
            </ul>
          </div>
        </div>
        <aside class="guide-side">
          <div class="card">
            <h2>${icon("check")}部署前准备</h2>
            <ul>
              <li>${icon("check")}<span>腾讯云账号，并开通 EdgeOne Makers</span></li>
              <li>${icon("check")}<span>CNB / Gitee / GitHub 任一账号</span></li>
              <li>${icon("check")}<span>一个域名（建议，用于长期访问）</span></li>
              <li>${icon("check")}<span>全程大约 5~10 分钟</span></li>
            </ul>
          </div>
          <div class="card">
            <h2>${icon("shield")}账号与数据</h2>
            <ul>
              <li class="off">${icon("shield")}<span>管理员账号密码存在你自己的站点数据里，密码只保存为加盐哈希</span></li>
              <li class="off">${icon("shield")}<span>数据存在你自己的 Makers 项目里，与演示站互不相通</span></li>
              <li><span>模板仓库即正式版，部署后是零数据的干净控制台；采集字段与保留边界见 <a class="privacy-link" href="./privacy.html" target="_blank" rel="noopener">数据处理说明</a></span></li>
            </ul>
          </div>
          <div class="card">
            <h2>${icon("wave")}常见问题</h2>
            <ul>
              <li>${icon("check")}<span>首次打开要求设置管理员账号：正常现象，按页面提示设置账号、密码和验证码即可</span></li>
              <li>${icon("check")}<span>登录页有验证码：4 位数字图形验证码，看不清点一下图片换一张</span></li>
              <li>${icon("check")}<span>接入后看板没数据：站点里登记的允许域名要和网站实际访问的域名一致</span></li>
            </ul>
          </div>
        </aside>
      </div>`;
    window.scrollTo(0, 0);
  }

  /* ================= 设置 ================= */

  function renderSettings() {
    markNav("settings");
    const user = state.user || "管理员";
    $("#view").innerHTML = `<div class="page-head">
        <div><h1 class="page-title">设置</h1><p class="page-sub">管理登录账号与密码。</p></div>
      </div>
      <div class="guide-wrap">
        <div class="guide-steps">
          <div class="card guide-step">
            <div class="step-head"><span class="step-no">1</span><h2>登录账号</h2></div>
            <p>当前账号：<span class="ic">${esc(user)}</span></p>
            <p class="muted" style="font-size:12.5px">登录有效期为 7 天；修改密码后，其他设备上的登录状态会立即失效。</p>
          </div>
          <div class="card guide-step">
            <div class="step-head"><span class="step-no">2</span><h2>修改密码</h2></div>
            <form id="pwdForm" class="settings-form" novalidate>
              <label class="field" for="pwdOld"><span class="field-label">当前密码</span><input id="pwdOld" type="password" autocomplete="current-password" placeholder="请输入当前密码"></label>
              <label class="field" for="pwdNew"><span class="field-label">新密码</span><input id="pwdNew" type="password" autocomplete="new-password" placeholder="至少 6 位"></label>
              <label class="field" for="pwdNew2"><span class="field-label">确认新密码</span><input id="pwdNew2" type="password" autocomplete="new-password" placeholder="再输入一次新密码"></label>
              <label class="field" for="pwdCaptcha"><span class="field-label">验证码</span>
                <div class="captcha-row"><input id="pwdCaptcha" type="text" inputmode="numeric" maxlength="4" placeholder="输入右侧 4 位数字" autocomplete="off" spellcheck="false"><button type="button" class="captcha-img" id="pwdCaptchaImg" title="看不清？点击换一张" aria-label="图形验证码"></button></div>
              </label>
              <p id="pwdError" class="form-error" role="alert" hidden></p>
              <div class="settings-actions"><button type="submit" class="btn btn-primary" id="pwdBtn">保存新密码</button></div>
            </form>
          </div>
          <div class="card guide-step">
            <div class="step-head"><span class="step-no">3</span><h2>两步验证</h2></div>
            <div id="totpBox"><p class="muted" style="font-size:12.5px">读取两步验证状态…</p></div>
          </div>
          <div class="card guide-step">
            <div class="step-head"><span class="step-no">4</span><h2>最近登录</h2></div>
            <div id="loginLogBox"><p class="muted" style="font-size:12.5px">读取登录记录…</p></div>
          </div>
        </div>
        <aside class="guide-side">
          <div class="card">
            <h2>${icon("shield")}安全提示</h2>
            <ul>
              <li>${icon("check")}<span>密码只保存为加盐哈希，任何页面和接口都读不回原文</span></li>
              <li>${icon("check")}<span>登录状态 7 天有效，修改密码后其他设备立即失效</span></li>
              <li>${icon("check")}<span>忘记密码：EdgeOne Makers 在 Blob 存储删除 <span class="ic">meta/auth.json</span>；Docker / 自托管删除数据卷里的 <span class="ic">meta/auth.json</span> 并重启容器，然后重新设置。已统计的数据不受影响</span></li>
              <li>${icon("check")}<span>可开启两步验证（TOTP），用手机验证器生成 6 位动态码</span></li>
            </ul>
          </div>
          <div class="card">
            <h2>${icon("shield")}数据与隐私</h2>
            <ul>
              <li>${icon("check")}<span>访客侧无 Cookie、原始 IP 不落库；访客标识按年月作用域做 HMAC，同月内可跨天去重，次月换新</span></li>
              <li>${icon("check")}<span>数据保留期在站点设置里配置（默认永久保留）；过期数据在读取看板或保存设置时清理</span></li>
            </ul>
            <p class="privacy-note">采集字段、HMAC 公式、跨天关联边界、存储与删除方式见 <a class="privacy-link" href="./privacy.html" target="_blank" rel="noopener">数据处理说明</a>。</p>
          </div>
          <div class="card">
            <h2>${icon("logout")}退出登录</h2>
            <ul><li>${icon("check")}<span>在公共设备上用完建议退出，并考虑修改密码</span></li></ul>
            <button class="btn btn-soft btn-block" id="settingsLogout" type="button" style="margin-top:12px">退出登录</button>
          </div>
        </aside>
      </div>`;

    let pwdCaptchaId = "";
    const capBtn = $("#pwdCaptchaImg");
    const loadPwdCaptcha = async () => {
      if (!capBtn) return;
      capBtn.innerHTML = `<span class="captcha-loading">加载中</span>`;
      try {
        const res = await fetch("/api/captcha", { cache: "no-store" });
        const data = await res.json();
        if (!data || !data.ok || !data.svg) throw new Error("bad");
        pwdCaptchaId = data.id;
        capBtn.innerHTML = data.svg;
      } catch (err) {
        pwdCaptchaId = "";
        capBtn.innerHTML = `<span class="captcha-loading">点击重试</span>`;
      }
    };
    if (capBtn) capBtn.addEventListener("click", loadPwdCaptcha);
    loadPwdCaptcha();

    const form = $("#pwdForm");
    const pwdErr = $("#pwdError");
    const pwdFail = (msg, sel) => { if (pwdErr) { pwdErr.textContent = msg; pwdErr.hidden = false; } if (sel) { const el = $(sel); if (el) el.focus(); } };
    if (form) {
      form.addEventListener("submit", async (ev) => {
        ev.preventDefault();
        if (pwdErr) pwdErr.hidden = true;
        const oldPwd = $("#pwdOld").value;
        const newPwd = $("#pwdNew").value;
        const newPwd2 = $("#pwdNew2").value;
        const cap = $("#pwdCaptcha").value.trim();
        if (!oldPwd) { pwdFail("请输入当前密码。", "#pwdOld"); return; }
        if (newPwd.length < 6) { pwdFail("新密码至少 6 位。", "#pwdNew"); return; }
        if (newPwd !== newPwd2) { pwdFail("两次输入的新密码不一致。", "#pwdNew2"); return; }
        if (!/^\d{4}$/.test(cap)) { pwdFail("请输入验证码图片上的 4 位数字。", "#pwdCaptcha"); return; }
        if (!pwdCaptchaId) { pwdFail("验证码还没加载出来，点一下验证码图片重试。"); return; }
        const btn = $("#pwdBtn");
        if (btn) { btn.disabled = true; btn.textContent = "正在保存…"; }
        try {
          const res = await api("/api/auth", { method: "POST", token: state.token, body: { action: "change-password", oldPassword: oldPwd, newPassword: newPwd, captchaId: pwdCaptchaId, captchaAnswer: cap } });
          saveSession(res.token, res.username || state.user);
          toast("密码已修改，其他设备需重新登录");
          renderSettings();
        } catch (ex) {
          if (btn) { btn.disabled = false; btn.textContent = "保存新密码"; }
          if (ex.status === 401) { clearToken(); showLogin("登录已过期，请重新登录。"); return; }
          pwdFail(ex.message || "保存失败，请稍后再试。");
          const ci = $("#pwdCaptcha");
          if (ci) ci.value = "";
          loadPwdCaptcha();
        }
      });
    }
    const out = $("#settingsLogout");
    if (out) out.addEventListener("click", onLogout);
    state.totpSetup = null;
    loadTotpState();
    loadLoginLogs();
  }

  async function loadLoginLogs() {
    const box = $("#loginLogBox");
    if (!box) return;
    try {
      const res = await api("/api/auth", { method: "POST", token: state.token, body: { action: "login-log" } });
      const list = Array.isArray(res.logins) ? res.logins : [];
      if (!list.length) {
        box.innerHTML = `<p class="muted" style="font-size:12.5px">暂无登录记录：下次登录后会在这里显示时间、结果与设备。</p>`;
        return;
      }
      const viaText = { password: "密码", totp: "动态码", recovery: "恢复码" };
      box.innerHTML = `<div class="log-list">${list.map((x) => {
        const dt = new Date(x.t);
        const valid = !Number.isNaN(dt.getTime());
        const when = valid ? `${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())} ${pad2(dt.getHours())}:${pad2(dt.getMinutes())}` : "—";
        const dev = [BROWSER_NAMES[x.b] || x.b || "", OS_NAMES[x.o] || x.o || ""].filter(Boolean).join(" · ");
        return `<div class="log-row">
            <span class="log-time">${when}</span>
            <span class="${x.ok ? "log-ok" : "log-bad"}">${x.ok ? "成功" : "失败"}</span>
            <span class="log-via">${esc(viaText[x.via] || x.via || "密码")}</span>
            <span class="log-dev" title="${esc(dev || "未知设备")}">${esc(dev || "未知设备")}</span>
            ${x.ok ? "" : `<span class="log-note">${esc(x.note || "登录失败")}</span>`}
          </div>`;
      }).join("")}</div>
      <p class="ps-note">保留最近 20 次登录尝试（含失败），最新在上；只记录时间、结果、验证方式与浏览器 / 系统，不记录 IP 地址。</p>`;
    } catch (err) {
      box.innerHTML = `<p class="muted" style="font-size:12.5px">读取登录记录失败，请稍后刷新重试。</p>`;
    }
  }

  async function loadTotpState() {
    let on = false;
    let left = 0;
    try {
      const res = await api("/api/auth", { method: "POST", body: { action: "status" } });
      on = !!res.totp;
      left = Number(res.recoveryLeft) || 0;
    } catch (err) {
      on = false;
    }
    state.totpLeft = left;
    if (!on) state.totpRecovery = null;
    renderTotpBox(on);
  }

  function renderTotpBox(on) {
    const box = $("#totpBox");
    if (!box) return;
    const showMsg = (text) => {
      const m = $("#totpMsg");
      if (m) { m.textContent = text; m.hidden = false; }
    };
    // 刚开启或重新生成后：一次性展示恢复码（离开本页后不再显示原文）
    if (state.totpRecovery && state.totpRecovery.length) {
      const codes = state.totpRecovery.slice();
      box.innerHTML = `<p class="totp-state">${icon("check")} 恢复码已生成，请立即保存：每个恢复码只能使用一次，离开本页后不再显示。</p>
        <div class="totp-codes" id="totpCodes">${codes.map((c) => `<code>${esc(c)}</code>`).join("")}</div>
        <div class="settings-actions">
          <button class="btn btn-soft btn-sm" type="button" id="totpRecoveryCopy">${icon("copy")}<span>复制全部</span></button>
          <button class="btn btn-primary btn-sm" type="button" id="totpRecoveryDone">我已保存</button>
        </div>
        <p class="muted" style="font-size:12.5px">忘记带手机无法接收动态码时，在登录页「动态验证码」处输入其中一个恢复码即可登录。</p>`;
      const cp = $("#totpRecoveryCopy");
      if (cp) cp.addEventListener("click", async () => {
        const ok = await copyText(codes.join("\n"));
        toast(ok ? "恢复码已复制" : "复制失败，请手动选择复制");
      });
      const dn = $("#totpRecoveryDone");
      if (dn) dn.addEventListener("click", () => {
        state.totpRecovery = null;
        renderTotpBox(on);
      });
      return;
    }
    if (on) {
      box.innerHTML = `<p class="totp-state">${icon("check")} 两步验证已开启：登录时除账号密码外，还需输入手机验证器里的 6 位动态码。</p>
        <p class="totp-state">${icon("check")} 备用恢复码：${state.totpLeft ? `剩余 ${state.totpLeft} 个` : "未生成或已用完"}（忘记带手机时可在登录页输入恢复码登录）。</p>
        <div class="settings-actions"><button type="button" class="btn btn-soft btn-sm" id="totpRegenBtn">重新生成恢复码</button></div>
        <form id="totpRecoveryForm" class="settings-form" novalidate hidden>
          <label class="field" for="totpRecoverPwd"><span class="field-label">当前密码</span><input id="totpRecoverPwd" type="password" autocomplete="current-password" placeholder="输入当前密码后生成新的恢复码（旧的会全部作废）"></label>
          <div class="settings-actions"><button type="submit" class="btn btn-primary btn-sm" id="totpRecoverBtn">生成新恢复码</button><button type="button" class="btn btn-soft btn-sm" id="totpRecoverCancel">取消</button></div>
        </form>
        <form id="totpDisableForm" class="settings-form" novalidate>
          <label class="field" for="totpDisablePwd"><span class="field-label">当前密码</span><input id="totpDisablePwd" type="password" autocomplete="current-password" placeholder="输入当前密码后关闭两步验证"></label>
          <div class="settings-actions"><button type="submit" class="btn btn-soft" id="totpDisableBtn">关闭两步验证</button></div>
        </form>
        <p id="totpMsg" class="form-error" role="alert" hidden></p>`;
      const regenBtn = $("#totpRegenBtn");
      const recForm = $("#totpRecoveryForm");
      if (regenBtn && recForm) regenBtn.addEventListener("click", () => {
        recForm.hidden = !recForm.hidden;
        if (!recForm.hidden) { const inp = $("#totpRecoverPwd"); if (inp) inp.focus(); }
      });
      const recCancel = $("#totpRecoverCancel");
      if (recCancel && recForm) recCancel.addEventListener("click", () => { recForm.hidden = true; });
      if (recForm) recForm.addEventListener("submit", async (ev) => {
        ev.preventDefault();
        const pwdEl = $("#totpRecoverPwd");
        const pwd = pwdEl ? pwdEl.value : "";
        if (!pwd) { showMsg("请输入当前密码。"); return; }
        const rb = $("#totpRecoverBtn");
        if (rb) { rb.disabled = true; rb.textContent = "生成中…"; }
        try {
          const res = await api("/api/auth", { method: "POST", token: state.token, body: { action: "totp-recovery", password: pwd } });
          state.totpRecovery = Array.isArray(res.recovery) ? res.recovery : null;
          state.totpLeft = state.totpRecovery ? state.totpRecovery.length : 0;
          toast("恢复码已重新生成");
          renderTotpBox(true);
        } catch (ex) {
          if (rb) { rb.disabled = false; rb.textContent = "生成新恢复码"; }
          if (ex.status === 401) { clearToken(); showLogin("登录已过期，请重新登录。"); return; }
          showMsg(ex.message || "生成失败，请稍后再试。");
        }
      });
      const f = $("#totpDisableForm");
      if (f) f.addEventListener("submit", async (ev) => {
        ev.preventDefault();
        const pwd = $("#totpDisablePwd").value;
        if (!pwd) { showMsg("请输入当前密码。"); return; }
        const btn = $("#totpDisableBtn");
        btn.disabled = true;
        btn.textContent = "正在关闭…";
        try {
          await api("/api/auth", { method: "POST", token: state.token, body: { action: "totp-disable", password: pwd } });
          state.totpSetup = null;
          state.totpRecovery = null;
          state.totpLeft = 0;
          toast("两步验证已关闭");
          renderTotpBox(false);
        } catch (ex) {
          btn.disabled = false;
          btn.textContent = "关闭两步验证";
          if (ex.status === 401) { clearToken(); showLogin("登录已过期，请重新登录。"); return; }
          showMsg(ex.message || "关闭失败，请稍后再试。");
        }
      });
      return;
    }
    if (state.totpSetup && state.totpSetup.secret) {
      const { secret, uri } = state.totpSetup;
      box.innerHTML = `<p>用手机上的验证器（Google Authenticator、Microsoft Authenticator、腾讯身份验证器等）手动添加账号，或打开下面的链接：</p>
        <div class="totp-secret"><span class="field-label">密钥（手动输入）</span><code id="totpSecret">${esc(secret)}</code><button class="btn btn-ghost btn-sm" type="button" id="totpCopy">复制</button></div>
        <p class="muted" style="font-size:12.5px"><a href="${esc(uri)}">在验证器应用中打开</a> · 账号名 ${esc(state.user || "admin")} · 每 30 秒刷新一次动态码</p>
        <form id="totpEnableForm" class="settings-form" novalidate>
          <label class="field" for="totpCode"><span class="field-label">输入验证器里的 6 位动态码</span><input id="totpCode" type="text" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="例如 123456"></label>
          <div class="settings-actions"><button type="submit" class="btn btn-primary" id="totpEnableBtn">确认开启</button><button type="button" class="btn btn-soft" id="totpCancelBtn">取消</button></div>
        </form>
        <p id="totpMsg" class="form-error" role="alert" hidden></p>`;
      const copyBtn = $("#totpCopy");
      if (copyBtn) copyBtn.addEventListener("click", async () => {
        const ok = await copyText(secret);
        toast(ok ? "密钥已复制" : "复制失败，请手动选择复制");
      });
      const cancelBtn = $("#totpCancelBtn");
      if (cancelBtn) cancelBtn.addEventListener("click", () => { state.totpSetup = null; loadTotpState(); });
      const ef = $("#totpEnableForm");
      if (ef) ef.addEventListener("submit", async (ev) => {
        ev.preventDefault();
        const code = $("#totpCode").value.replace(/\s+/g, "");
        if (!/^\d{6}$/.test(code)) { showMsg("请输入验证器里的 6 位数字。"); return; }
        const btn = $("#totpEnableBtn");
        btn.disabled = true;
        btn.textContent = "正在开启…";
        try {
          const res = await api("/api/auth", { method: "POST", token: state.token, body: { action: "totp-enable", totpCode: code } });
          state.totpSetup = null;
          state.totpRecovery = Array.isArray(res.recovery) ? res.recovery : null;
          state.totpLeft = state.totpRecovery ? state.totpRecovery.length : 0;
          toast("两步验证已开启");
          renderTotpBox(true);
        } catch (ex) {
          btn.disabled = false;
          btn.textContent = "确认开启";
          showMsg(ex.message || "开启失败，请稍后再试。");
        }
      });
      return;
    }
    box.innerHTML = `<p>开启后，登录时除账号密码外还要输入验证器生成的 6 位动态码；验证器可以是 Google Authenticator、Microsoft Authenticator、腾讯身份验证器等，不需要短信或邮件。</p>
      <div class="settings-actions"><button class="btn btn-primary" type="button" id="totpSetupBtn">开启两步验证</button></div>
      <p id="totpMsg" class="form-error" role="alert" hidden></p>`;
    const sb = $("#totpSetupBtn");
    if (sb) sb.addEventListener("click", async () => {
      sb.disabled = true;
      sb.textContent = "正在生成密钥…";
      try {
        const res = await api("/api/auth", { method: "POST", token: state.token, body: { action: "totp-setup" } });
        state.totpSetup = { secret: res.secret, uri: res.uri };
        renderTotpBox(false);
      } catch (ex) {
        sb.disabled = false;
        sb.textContent = "开启两步验证";
        if (ex.status === 401) { clearToken(); showLogin("登录已过期，请重新登录。"); return; }
        showMsg(ex.message || "生成密钥失败，请稍后再试。");
      }
    });
  }

