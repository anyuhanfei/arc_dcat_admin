---
name: api-console
description: 维护 resources/dev-console 的 Vue 3 + Vant H5 预览台，并用无头 Playwright 跑冒烟
---
# api-console

App 预览台是 Vue 3 + Vant 4 的 H5 工程（`resources/dev-console`），构建产物在 `public/dev-console`，访问 `http://<本地 APP_URL 的 host>/dev-console/index.html`。桌面端左侧手机壳 + 右侧请求日志，移动端全屏。四个 Tab：首页 / 消息 / 服务 / 我的；零散接口在「我的 → 全部接口调试」。

## 什么时候必须做

- 新增 / 修改 API（Controller、Request、Resource、返回结构、参数名）→ 同步 `resources/dev-console/src/views/` 对应页面字段，`npm run dev-console:build`，跑冒烟再交付。
- 改了页面渲染 / 交互 → 至少跑一遍无头冒烟。
- 分页请求参数固定 `page` / `pagesize`，禁止 `per_page`。

## 目录

- `resources/dev-console/src/config/app.js`：APP_NAME / APP_SLOGAN / API_DOCS_URL / UPLOAD / MESSAGE_TYPES —— 新项目先改这里
- `views/`：一页一 Vue 文件；`router/index.js`（hash 路由）里 `meta.tab` 为 Tab 页、`meta.auth` 需登录
- `api/http.js`：axios 封装，自动注入 `Authorization: Bearer`、自动记录请求日志（入参脱敏、curl、耗时、路由快照）
- `stores/`：config（环境 / API 根地址）、auth（token / user）、console（日志、Swagger 解析、接口中文名）
- `components/`：PageNav、RequestBadge、RequestPanel（日志面板）、ConfigDialog、ImagePicker、CodeButton、SmartImage、EmptyState、LoadError
- 构建：`npm run dev-console:build`（`vite.dev-console.config.js`，outDir=`public/dev-console`）；开发：`npm run dev-console:dev`（5179 端口，代理 `/api`、`/docs` 到 `local.dcat.admin`）

## 页面规范（吸收正式项目教训）

- 预览台页面是真实 UI 的映射，不是 AI 即兴设计：正式项目有确定 UI 时，一页一 `views/*.vue` 复刻结构与字段，禁止用通用表单/列表模板替代「我的 / 设置 / 登录」等页面。
- 对接 App 时只按真实响应字段微调数据绑定，不允许把已对齐 UI 的页面改回通用自设计页面。
- 无 UI 时用本模板自带四 Tab H5 壳，禁止空等设计稿。
- 禁止流程演示 / 场景录制 / 回放（已删除，不要再加回来）。
- 页面根节点必须有 `data-test="<页面标识>"`，关键按钮/输入加 data-test；字段名以 Swagger JSON（`storage/api-docs/api-docs.json`）为准。

## 请求日志与定位

- 每次请求写入 store.logs 和 `window.__events`（`{id,name,method,path,body,ms,code,ok,route}`）；日志面板倒序，可展开入参/返回/curl、可复制。
- 日志「定位」按 `route.fullPath` 跳回触发页（不重发请求）；页面 RequestBadge 显示本页请求数，点击打开最近一条。
- 环境 / 账号弹窗：多环境 API 根地址 + token，存 localStorage（`dc_envs` / `dc_env_current` / `dc_token`），不写仓库。
- 登录态失效（`error_flag=no_login`）自动清 token 并提示重新登录。

## 冒烟

- 脚本放 `tmp/app_smoke_*.cjs`（项目 `package.json` 是 module，必须 `.cjs`）；可参考 `tmp/` 下现有 `smoke_*.cjs` 或按 `data-test` + `window.__events` 新建。
- 运行：通过本机已安装的 Playwright（如 `NODE_PATH="<playwright node_modules 路径>" node tmp/app_smoke_*.cjs` 或 `npx playwright`）执行，勿在文档中写死本机 npx 缓存哈希路径。
- 断言来源：`data-test` 节点文本 + `window.__events`，不靠截图判断；空数据页面用 `page.route` mock 接口响应，验证列表 → 详情渲染。
- 本地没有测试账号时用 tinker 建（`User::updateOrCreate`，`id` 非自增必须显式传入），测完删除。
- 改接口后先 `php artisan l5-swagger:generate`。

## 新项目默认带预览台

- 复制 `resources/dev-console/`、`vite.dev-console.config.js` 及 `package.json` 里的 `dev-console:*` 脚本和依赖，改 `src/config/app.js` 即可用。
- 有 UI/UE：按参考图/HTML 一页一 Vue 复刻；无 UI/UE：直接用四 Tab 通用 H5 模板。

## 硬性

1. 不为预览台改业务接口签名。
2. 预览台只服务本地开发，不暴露生产环境。
3. 冒烟脚本里的账号、token 用完即删，不写进仓库文件。
4. 正常流程优先走四个 Tab；不为了“看起来完整”造接口数据，空数据用设计空态。