# App 预览台（本地开发用）

一套完整的手机 App 原型，不是一个接口一个模块地拼。左边是可点击的 App，右边是它发出的每一次请求（URL / 入参 / 返回 / curl，最新一条自动展开）。

- 四个 Tab：**首页 / 消息 / 服务 / 我的**
- 共 67 个页面、覆盖 Swagger 全部 60 个接口；正常用户流程走 App，零散接口收在「我的 → 开发者工具 → 全部接口」
- 纯静态、无依赖、无构建，和 API 同源，没有 CORS

## 打开

```
http://local.dcat.admin/dev-console/index.html
```

需要本地 lnmp（nginx + php-fpm）已启动。仅本地开发使用，不要带到生产环境。

## 页面结构

| Tab | 内容 |
| --- | --- |
| 首页 | 品牌头图、搜索、四个快捷入口、轮播（空则显示设计占位）、最新公告、精选资讯、常见问题 |
| 消息 | 消息列表（类型筛选）、消息详情；未登录显示登录引导 |
| 服务 | 常见问题、公告、协议与隐私、意见反馈、账号安全、接口文档、系统配置、开发者工具 |
| 我的 | 登录/未登录态、头像资料、反馈/消息/安全快捷入口、编辑资料、协议、文档、配置、退出登录 |

登录后 token 自动写入顶部输入框和 `localStorage`，所有请求自动带 `Authorization: Bearer`。退出登录会清空 token 并回到未登录态。

## 文件

| 文件 | 作用 |
| --- | --- |
| `index.html` | 页面壳：手机框 + 请求日志 + 顶部工具栏 |
| `console.js` | spec 驱动的 App 渲染、请求、导航、错误兜底 |
| `specs/app.json` | 唯一入口 spec：67 个页面 + 清理配置 |
| `specs/index.json` | 模块下拉（当前只有「通用模板 App」） |

## spec 结构

```jsonc
{
  "name": "通用模板 App",
  "upload": { "path": "/api/sys/upload", "fileKey": "file", "resultPath": "data.path", "resultUrl": "data.url" },
  "apiDocs": "/docs?api-docs.json",
  "cleanup": [ { "screen": "feedbackNew", "table": "user_feedbacks" } ],
  "screens": [ /* 67 个页面 */ ]
}
```

`apiDocs` 指向 Swagger JSON；预览台启动时把它读成 `METHOD path → 中文名称`，显示在右侧每条请求路径后面。没有 JSON 时退回页面标题。


### 顶部级配置：上传与自动演示

```jsonc
{
  "upload": { "path": "/api/sys/upload", "fileKey": "file", "resultPath": "data.path", "resultUrl": "data.url" },
  "tour": [
    { "label": "打开首页", "goto": "home", "wait": 800 },
    { "label": "点击「公告」快捷入口", "click": "[data-test=\"entry-notices\"]", "wait": 900 }
  ]
}
```

- 表单字段 `type:"image"`：选择图片后立刻按 `upload` 配置上传，预览用 `resultUrl`，表单只提交 `resultPath`（相对路径）。已有值不想改时留空即可，不会覆盖原字段。
- `type:"file"` 且带 `upload` 时同样走“先上传、再提交路径”；独立上传屏把 `multipart:true` 留给表单自己提交。
- `tour` 是自动演示脚本：`goto` 跳页面、`click` 点某个 `data-test` 元素、`wait` 停留毫秒。启动后顶部出现演示条（步骤/标签/轨迹/暂停/速度/停止），点击前目标会高亮，避免“跑完不知道点了什么”。
- 没有 UI/UE 的模板项目默认用四个 Tab；有 UI/UE 时按参考图/HTML 一屏一 `screen`，字段和接口对应即可，不强求像素还原。

通用字段：`id`、`type`、`title`、`tab`/`tabTitle`/`icon`、`bare`（隐藏导航栏）、`loginRequired`（未登录先显示登录引导）、`note`、`variant`。

### type = home

```jsonc
{
  "id": "home", "type": "home", "tab": true, "icon": "home", "bare": true,
  "hero": { "eyebrow": "GENERAL TEMPLATE", "title": "通用模板", "subtitle": "内容 · 消息 · 服务 · 我的" },
  "search": { "placeholder": "搜索文章、公告、问题", "goto": "articles" },
  "entries": [
    { "label": "公告", "desc": "平台动态", "icon": "bell", "color": "#FF8A3D", "goto": "notices" }
  ],
  "blocks": [
    { "id": "banner", "type": "banner", "api": { "path": "/api/sys/banners/list", "body": { "position": "home" } },
      "itemsPath": "data", "item": { "id": "id", "title": "position_name", "image": "image" },
      "onTap": { "goto": "articles" } },
    { "id": "articles", "type": "articles", "title": "精选资讯",
      "more": { "label": "更多", "goto": "articles" },
      "api": { "path": "/api/sys/articles/list", "body": { "page": 1, "pagesize": 3 } },
      "itemsPath": "data.datas",
      "item": { "id": "id", "title": "title", "subtitle": "category_name", "image": "image", "meta": "published_at" },
      "onTap": { "goto": "detail", "param": "id" } }
  ]
}
```

`blocks[].type`：`banner`（横向卡片，空则渲染品牌占位）、`notice`（单条最新公告）、`articles`（资讯卡片）、`faqChips`（问题列表）。`single: true` 表示返回的 `data` 是对象而不是列表。所有 block 请求都会出现在右侧日志。

### type = profile

```jsonc
{
  "id": "userInfo", "type": "profile", "tab": true, "icon": "user", "bare": true,
  "api": { "path": "/api/user/info", "body": {} },
  "menu": [
    { "header": "我的服务", "items": [
      { "label": "我的反馈", "desc": "查看提交记录与处理进度", "icon": "edit", "goto": "feedbackList" }
    ] },
    { "header": "会话", "loginOnly": true, "items": [
      { "label": "退出登录", "icon": "logout", "goto": "logout" }
    ] }
  ]
}
```

有 token 才请求 `user/info`；失败按未登录处理，不渲染红色报错。`loginOnly` 的菜单组只登录后显示。

### type = list / detail / form / links / local

- `list`：`api`、`itemsPath`、`item`、`filters`、`pagination`、`fab`、`onTap`、`variant`（`article` / `notice` / `faq` / `message` / `feedback` / `doc`）。空列表自动渲染插画空态，有 `emptyAction` 时带按钮；`total=0` 不显示分页。
- `detail`：`fields[{label,path,type(text|html|image),asTitle,inSub}]`；空字段自动隐藏，破图自动移除封面占位。
- `form`：`fields[{key,label,type(text|password|textarea|select|file),required,default,match}]`、`links`（登录页底部入口）、`onSuccess{goto,toast,clearToken}`、`api.type:"multipart"`、`showRaw`。`variant:"auth"` 渲染品牌登录头。
- `links`：`items[{header,label,desc,icon,goto}]`，渲染为分组卡片菜单。
- `local`：从 `state.vars.localItem` 取数据，不发请求（FAQ 答案等）。

### 变量捕获 / 两步流程

```jsonc
"capture": { "verify_token": "data.verify_token" }
```

返回字段存进全局变量，后续 `{{verify_token}}` 可用。

### 写操作清理

```jsonc
"cleanup": [
  { "screen": "feedbackNew", "table": "user_feedbacks" },
  { "screen": "cancel", "api": { "path": "/api/user/cancel", "body": {} } }
]
```

顶部「清理」：有清理接口就调用；没有就按 `table + id` 生成 `DELETE ... WHERE id = ...;`，写完 SQL 复制执行。


## 请求日志：中文名、双向定位

- 每条日志路径后带接口中文名，名称来自 `spec.apiDocs` 的 Swagger `summary`；带 `{id}` 的路径会按模板匹配。
- 日志右侧「定位」按钮回到触发这条请求的页面与参数；页面上的「n 请求」反向打开该页最近一条日志：有导航栏时在右上角，首页/我的等无导航页是右下角悬浮按钮。
- 点「定位」不会重发请求，只恢复页面上下文；跨页面排查时不用自己记 URL。

## 环境 / 账号配置

顶部「环境/账号」打开配置弹窗，数据只在本机 `localStorage`，不写仓库：

- 环境：名称 + API 根地址（本地留空，远程填 `https://...`）。应用后刷新，`send` 与 curl 共用同一个 base，不会一个走相对路径、一个写死域名。
- 账号：保存当前 `Bearer token` 或直接粘贴新 token；应用后刷新，顶部的 token 输入框同步。
- 环境、账号都可用「删除」清理；至少保留一个环境。

## 场景录制 / 回放

- 顶部「录制」开始记录：初始页面、点击、输入/选择都会进场景；按钮变为「停止录制 (n)」。
- 停止后场景存到 `localStorage.devConsoleScenario`，「回放 (n)」按顺序复现；回放复用自动演示的步骤条、高亮、暂停、慢/正常/快、停止。
- 录制起点会先写一条 `goto`（含当前页面参数），所以回放不依赖录制时停留在哪一页。
- 上传文件选择本身不录制（文件句柄无法复现）；需要测上传时单独用表单的上传控件。

## 错误兜底（这次修的两类「卡加载」）

- 每个请求 15 秒超时；失败进入可点「重试」的错误页，不再永久停在“加载中…”
- 页面渲染异常统一 `try/catch`；20 秒仍未渲染出内容则显示超时错误
- 登录态返回 `error_flag=no_login` 时自动清 token，回到未登录态
- 返回空数组 / 空对象 / 空字段分别做了空态和隐藏，不会出现空白行或错位封面

## 自动化怎么点

交互元素都带 `data-test`：`item-<id>`、`entry-<goto>`、`more-<goto>`、`link-<goto>`、`menu-<goto>`、`tab-<screen>`、`back`、`field-<key>`、`upload-<key>`、`form-submit`、`form-error`、`gate-login`、`profile-login`、`fab`、`cleanup-sql`、`raw-json`；请求/页面：`page-req`（子页面导航栏）、`page-req-float`（首页/我的等无导航页）、`locate-<id>`；配置：`config`、`cfg-mask`、`cfg-env`、`cfg-account` 等；录制/回放：`record`、`replay`；演示条：`run-flow`、`tour-step`、`tour-label`、`tour-trail`、`tour-pause`、`tour-speed`、`tour-stop`。
断言来源：`window.__events`（每次请求 path/body/ms/code）、`window.__created`（写操作）、`window.__cleanup`（清理 SQL）。

```bash
NODE_PATH="$HOME/.npm/_npx/e41f203b7505f1fb/node_modules" node tmp/app_smoke_20261127.cjs
node tmp/app_coverage_20261127.cjs      # Swagger 60 vs App 覆盖、67 屏可达性
```

两个脚本在项目根执行，`tmp/` 是临时脚本（已 gitignore）。Playwright headless + 本机 Chrome。

## HTTP 请求怎么发

JSON 默认 `application/json`，上传用 `FormData`，GET 不带 body，有 token 时带 `Authorization: Bearer`。密码/secret/token 入参在日志里自动打码成 `***`。
