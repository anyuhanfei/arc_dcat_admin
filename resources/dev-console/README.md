# App 预览台（Vue 3 + Vant H5）

本地开发用的 H5 App 预览台，源码在 `resources/dev-console`，构建产物输出到 `public/dev-console`。
桌面端展示「左侧页面目录 + 手机壳 + 右侧请求日志面板」，移动端全屏显示（目录与日志面板隐藏）。

- 访问地址：`http://<本地 APP_URL 的 host>/dev-console/index.html`
- 仅用于本地开发调试，不要暴露到生产环境。

## 常用命令

```bash
# 开发（5179 端口，代理 /api、/docs 到 http://local.dcat.admin）
npm run dev-console:dev

# 构建到 public/dev-console
npm run dev-console:build
```

## 目录结构

```
resources/dev-console/
├── index.html
└── src/
    ├── main.js                 # 入口：Pinia / Router / Vant 全量引入
    ├── App.vue                 # 外壳：顶栏、页面目录、手机壳、日志面板、Tabbar、环境弹窗
    ├── config/app.js           # App 名称、Slogan、文档地址、上传配置、消息类型（新项目先改这里）
    ├── config/directory.js     # 左侧页面目录树（分组 / 页面 / 动态详情页）
    ├── config/security.js      # 账号安全方法配置（一步 / 两步 / 不验证）
    ├── router/index.js         # hash 路由 + 登录守卫
    ├── api/http.js             # axios 封装：Bearer、日志记录、错误转换
    ├── api/index.js
    ├── stores/
    │   ├── config.js           # 多环境 API 根地址（localStorage: dc_envs / dc_env_current）
    │   ├── auth.js             # token / user（localStorage: dc_token）
    │   └── console.js          # 请求日志、Swagger 解析、window.__events
    ├── utils/error.js          # ApiError
    ├── utils/format.js         # 脱敏、curl、复制等
    ├── components/             # PageNav / PageDirectory / DirectoryNode / RequestBadge / RequestPanel / ConfigDialog / ImagePicker / CodeButton / SmartImage / EmptyState / LoadError
    ├── views/                  # 各页面
    └── styles/index.css
```

## 页面清单

| 路由 | 页面 | 说明 |
| --- | --- | --- |
| `/` | 首页 | 搜索、四入口、轮播、最新公告、精选资讯、常见问题 |
| `/messages`、`/messages/:id` | 消息 | 类型筛选、全部已读、分页、详情（需登录） |
| `/services` | 服务 | 内容 / 帮助与设置 / 开发者工具分组入口 |
| `/mine` | 我的 | 用户信息、我的服务、设置与关于、退出登录 |
| `/login` | 选择登录方式 | 列出全部登录方式：账号密码、手机验证码、邮箱验证码、微信小程序/公众号/App、Apple、易盾一键 |
| `/login/:method` | 登录表单 | method：`password`/`phone`/`email`/`wechat-mini`/`wechat-mp`/`wechat-app`/`apple`/`yidun`；三方登录未绑手机时引导绑定（可跳过） |
| `/register`、`/forgot-password` | 注册 / 找回密码 | 手机号与邮箱两种方式 |
| `/articles`、`/articles/:id` | 资讯 | 分类 tab、分页、详情 |
| `/notices`、`/notices/:id` | 公告 | 列表、详情 |
| `/faq`、`/faq/:categoryId` | 常见问题 | 分类、问答折叠 |
| `/agreements`、`/agreements/:id` | 协议与政策 | 列表、详情 |
| `/feedback`、`/feedback/new`、`/feedback/:id` | 意见反馈 | 列表、提交（图片上传）、详情（需登录） |
| `/profile/edit` | 编辑资料 | 头像上传 + 昵称/签名/性别/生日（需登录） |
| `/security` | 账号安全 | 列出改密、换绑手机号、换绑邮箱的全部版本（一步 / 两步 / 不验证旧方式）与注销、退出登录（需登录） |
| `/security/:group/:method` | 安全方法表单 | 由 `src/config/security.js` 驱动：一步版单表单、两步版先 verify 拿 `verify_token` 再下一步、不验证版标红提示（需登录） |
| `/security/cancel` | 注销账号 | 输入确认词「注销」（需登录） |
| `/configs` | 系统配置 | `POST /api/sys/configs` |
| `/docs` | 对接须知 | `GET /api/docs/introduction` |
| `/app-version` | App 版本 | `latest` + `list` |
| `/devtools`、`/devtools/call?method=&path=` | 全部接口调试 | 按 Swagger JSON 列出全部接口并真实发送 |

## 布局与页面目录

- **桌面端三栏**：左侧页面目录（默认 222px，1360px 以下 196px，1180px 以下 182px）→ 手机壳（390px）→ 右侧请求日志面板（弹性宽度 520~860px，最小 380px）。
- **页面目录**：所有页面按 6 个一级分组（主 Tab、登录与注册、内容与帮助、账号安全、我的服务、设置与开发者）分组展示，账号安全下再分密码 / 手机号 / 邮箱二级分组；默认全部展开，可点击分组折叠 / 展开，也可「收起 / 展开」全部；当前页自动高亮并滚动到可见位置，点击即跳转。
- **动态参数页**（如消息详情、资讯详情、接口调试）：目录中带「详情」标记，点击先进入对应列表页。
- 移动端（<1024px）不显示目录与日志面板，保持全屏 H5。

## 调试能力

- **请求日志**：所有请求自动记录到右侧面板（桌面）或悬浮「N 请求」按钮（移动/子页面），含入参（password/token 脱敏）、返回、耗时、curl、中文接口名。
- **定位**：日志条目「定位」按触发路由跳回页面，不重发请求。
- **环境 / 账号**：顶栏「环境/账号」可配置多环境 API 根地址与 Bearer Token，存 localStorage。
- **全部接口调试**：读取 `/docs?api-docs.json`（Swagger），搜索 / 分组 / 按模板预填请求体，直接发送。
- **无登录守卫**：需登录页面未登录时跳转 `/login?redirect=...`；响应 `error_flag=no_login` 自动清 token。
- **无流程演示 / 录制 / 回放**：旧版这套功能已删除，不再提供。

## 自动化约定

- 页面根节点带 `data-test="<页面标识>"`，关键按钮和输入框带 `data-test`。
- 每次请求追加到 `window.__events`：`{id,name,method,path,body,ms,code,ok,route}`。
- 冒烟脚本示例见 `tmp/smoke_dev_console_*.cjs`，用无头 Playwright 断言 `data-test` 与 `window.__events`。

## 新项目接入

1. 复制 `resources/dev-console/`、`vite.dev-console.config.js`，以及根 `package.json` 中的 `dev-console:dev` / `dev-console:build` 脚本与相关依赖。
2. 改 `src/config/app.js` 里的 App 名称、Slogan、接口文档地址、上传字段配置。
3. 有确定 UI/UE 时，按 UI 一页一 `views/*.vue` 复刻结构与字段；没有 UI 时直接用本模板四 Tab 壳。
4. 对接 App 时只按真实响应字段微调绑定，不要把已对齐 UI 的页面改回通用自设计页面。