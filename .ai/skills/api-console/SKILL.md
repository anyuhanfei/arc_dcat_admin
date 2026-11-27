---
name: api-console
description: 维护 public/dev-console 的统一 App 预览台（67 屏 / 60 接口），并用无头 Playwright 跑全流程冒烟与覆盖检查
---
# api-console

本地 App 预览台：左边是一个完整的手机 App（首页 / 消息 / 服务 / 我的），右边是每次请求的 URL、入参、返回、curl。它不是按模块拆开的接口列表；零散接口收在「我的 → 开发者工具 → 全部接口」。

## 什么时候必须做

- 新增 / 修改 API（Controller、Request、Resource、返回结构、参数名）→ 同步 `public/dev-console/specs/app.json`，跑一次冒烟再交付。
- 分页请求参数固定 `page` / `pagesize`，禁止 `per_page`。
- 改了页面渲染 / 交互 → 至少跑一遍 App 全流程冒烟，不能只看 curl。

## 目录与访问

- `public/dev-console/index.html` 页面壳（手机框 + 请求日志）、`console.js` 渲染、`README.md` 字段说明
- `specs/app.json` 唯一入口，`specs/index.json` 只有「通用模板 App」
- 访问：`http://<本地 APP_URL 的 host>/dev-console/index.html`

## 页面与 spec 要点（完整字段见 README）

- 四个 Tab 页：`home`（type home，多块并行请求）、`messagesList`（list，loginRequired）、`services`（links）、`userInfo`（type profile）
- `type`：`home` / `profile` / `list` / `detail` / `form` / `links` / `local`
- `home.blocks[].type`：`banner` / `notice` / `articles` / `faqChips`；每个 block 一个 api，空数据渲染设计占位
- `profile`：有 token 才请求 `user/info`，失败按未登录处理；`menu[].loginOnly` 控制登录后可见
- `list`：`variant` 控制卡片形态（article / notice / faq / message / feedback / doc）；空列表渲染空态，`total=0` 不显示分页
- `detail`：空字段自动隐藏，破图自动移除封面
- `form`：`variant:"auth"` 渲染登录头；`links` 放底部辅助入口；`loginRequired` 的页面未登录先显示登录引导
- 表单字段 `type:"image"` 自动按顶层 `upload` 配置上传，表单只提交返回的 `data.path`；`type:"file"` 带 `upload` 同理；独立上传屏用 `multipart:true`
- 顶层 `tour`：自动演示的 `goto` / `click` / `wait` 脚本，播放时高亮目标并显示步骤条，不能再用“连点两个 item”的假流程
- 顶层 `apiDocs`：Swagger JSON 地址；启动时构建 `METHOD path → summary`，每条日志路径后显示中文接口名，带 `{id}` 的路径要按模板匹配
- 请求 ↔ 页面：日志保存 `screen/screenParams`，日志「定位」恢复触发页；页面「n 请求」反向打开最近日志（子页面在导航栏、无导航页用右下悬浮按钮），不能重发请求
- 环境/账号：`state.env.base` 是唯一 API 根地址，`send`/curl 必须共用 `apiUrl()`，禁止 curl 写死 `location.origin`；配置存 localStorage，不写仓库
- 场景录制/回放：录制 `goto`/`click`/`fill`，复用 `playSteps` 的步骤条与暂停/调速；场景存 `localStorage.devConsoleScenario`，上传文件选择不录制
- `links`：分组卡片菜单；开发者工具页列出全部接口调试页，新增屏要保证能从某个入口 `goto` 到
- `capture`：返回字段存全局变量（`verify_token` 两步流程）
- 写操作：spec 顶层 `cleanup` 配 `{screen,table}` 或 `{screen,api}`；顶部「清理」生成 DELETE 或调删除接口

## 错误兜底（必须保留）

- 请求 15 秒超时；渲染异常 `try/catch` 到可重试错误页；20 秒仍“加载中”判超时
- 登录态失效（`error_flag=no_login`）自动清 token，回到未登录态
- 不允许出现永久“加载中…”或空白页

## 新项目默认带预览台

- 新项目复制 `public/dev-console/`（`index.html` + `console.js` + `README.md` + `specs/app.json`），保留请求/日志/token/定位/录制回放/环境账号这套引擎，只改 spec 和必要的页面类型，不要每接一个接口重新造一个预览台。
- 有 UI/UE：按参考图/HTML 一屏一 `screen`，布局和数据字段与 UI 对应，不强求像素还原；参考素材放项目内可访问的 `public/dev-console/refs/`。
- 无 UI/UE：直接用四 Tab 通用 App 模板，不要空等设计稿。
- 接口新增或改字段，必须同步 `specs/app.json` 并跑一遍 `tmp/app_smoke_*.cjs`；预览台不是可选的“加分项”。

## 冒烟与覆盖

- 脚本放 `tmp/app_*.cjs`（项目 `package.json` 是 module，必须 `.cjs`）
- 运行：`NODE_PATH="$HOME/.npm/_npx/e41f203b7505f1fb/node_modules" node tmp/app_smoke_20261127.cjs`
- 断言来源：`window.__events`（含 `id/name/screen/screenParams`）、`window.__created`、`window.__cleanup`、`window.__recording`；不靠截图判断
- 覆盖检查：`node tmp/app_coverage_20261127.cjs`，要求 Swagger 接口 100% 覆盖、全部屏幕可从 Tab 到达
- 覆盖脚本会读取 `storage/api-docs/api-docs.json`，改接口后先 `php artisan l5-swagger:generate`
- 写操作必须收尾：删除测试账号、测试反馈、上传文件；不把数据留在库里或对象存储

## 硬性

1. 不为预览台改业务接口签名；spec 按真实参数写，接口改了 spec 跟着改。
2. 页面只服务本地开发，不要暴露到生产环境。
3. 冒烟脚本里的测试账号、token 用完即删，不写进仓库文件。
4. 正常用户流程优先走四个 Tab；不要为了“看起来完整”造接口数据，空数据用设计空态。
