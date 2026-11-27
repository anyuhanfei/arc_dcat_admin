# AGENTS.md — 项目 AI 协作规则（跨工具通用层）

> Cursor / Codex / Copilot / Gemini CLI / Windsurf / OpenCode / Claude Code / Reasonix 等工具均自动读取本文件。
> 单一事实源：规则只改本文件；角色模板改 `.ai/agents/*`；技能改 `.ai/skills/*`；改完执行 `./sync_ai_config.sh`。
> 本文件只写"必须遵守的判断"；目录结构、命名、代码模板、命令清单在 `.ai/` 下按需查阅（见第三节）。

---

## 一、技术栈

PHP ^8.3 · Laravel ^13 · Dcat Admin 2.0 · MySQL。回复语言：**中文**。

---

## 二、强制规则

### 规则 0 · 尊重使用者的手动修改与删除（最高优先级）

你手动改过的代码、删掉的文件，我不改回、不恢复、不顺手"优化"；分不清是手动还是 AI 生成时先问，不擅自判断。

### 规则 1 · 边界模糊先追问

新需求、方案边界模糊或有多个可选做法时，先追问：一次只问一个问题并附推荐答案；能查代码库的先查再问。

追问顺序：先问影响架构的（鉴权方式、数据流向、存储方案、接口范围），再问实现细节（字段、文案、默认值）。

可直接做：明确的单文件修改、不改接口参数与返回结构的调整、指令无歧义、明确报错的 Bug。

### 规则 2 · 中间产物一律进 `tmp/`

对话产出的文档、SQL、交接稿、验证/调试脚本、导出数据，全部写项目根目录 `tmp/`，文件名带时间戳（`tmp/` 已 gitignore）；不写系统 `/tmp`、不写桌面。

### 规则 3 · 编码按规模决定谁动手，不按"是不是代码"决定

| 情况 | 谁做 |
| --- | --- |
| 单文件 · 改动约 ≤30 行 · 不新增文件 · 不改接口契约 | 主会话直接改 |
| 跨 2+ 文件 / 新增文件 / 新接口 / 新表 / 新页面 / 重构 | 必须派子 Agent |
| 一个需求里大小混在一起 | 大的派子 Agent，小的一并自己改，一次交付 |

- 用当前环境**最轻**的子 Agent 通道（Reasonix `task()`、Claude Code subagent、Codex agents、豆包 `create_agent` 等），不要为了"合规"启动重量级编排；环境确实没有子 Agent 能力时才自己写。
- 子 Agent 必须收到：任务、涉及文件、完成标准、必读路径（`AGENTS.md` + 对应 `.ai/agents/agent-*.md`）。
- 角色路由：`app/Api/`→agent-api；`app/Admin/`→agent-admin；`database/`、`app/Models/`→agent-database；`app/Integrations/`→agent-thirdparty；配置 / Artisan 命令 / Composer / 前端 / 其他→agent-default。
- 同模块按 database → api → admin 分波串行；跨模块可并行；同一波内不允许两个子 Agent 写同一个文件。

### 规则 4 · 不熟的 API 先读源码

任何不确定的框架/库方法（Dcat 组件、Laravel 方法、Composer 包），先 Read 源码或 Blade 模板确认签名与真实行为，再动手；主会话派发前先自查方案里的关键 API。子 Agent 发现方案有误立即停下反馈，不猜着改。

### 规则 5 · 交付前必须真跑，不许人工式点浏览器

`php -l` 通过不算完成。页面用 tinker/反射离线渲染或 curl 确认 200、无 500、关键结构存在；接口必须实际调用；数据库变更必须实际 migrate。**禁止用视觉方式操作真实浏览器验证**；本地页面可以用无头 Playwright 脚本点击 + 断言（`data-test` + `window.__events`，见 `.ai/skills/api-console`）。改了 API 必须同步 `public/dev-console/specs/app.json` 并跑一次冒烟；预览台默认保留（请求日志中文名、请求↔页面定位、场景录制/回放、环境/账号配置），有 UI/UE 时按参考图/HTML 逐屏对应布局与字段、不强求像素还原，无 UI/UE 时用四 Tab 通用 App。脚本覆盖不到的浏览器交互（select2 联动、点击显隐）标「待用户自测」，不宣称已验证。

---

## 三、细节层

| 需要 | 看 |
| --- | --- |
| 五层架构、目录结构、命名规则、PHP 8.3 约束、Model / API 规范、响应与分页格式、常见错误 | `.ai/开发速查表.md` |
| 各角色代码模板（Controller/Service/Repository/Resource/Request、Grid/Form/Show、迁移/Seeder、三方封装） | `.ai/agents/agent-api.md`、`agent-admin.md`、`agent-database.md`、`agent-thirdparty.md`、`agent-default.md` |
| 交付前检查、调试、交接、需求拆解 | `.ai/skills/` 下的 `verification-before-completion`、`systematic-debugging`、`handoff`、`writing-plans` |
| 接口链路可视化调试（手机视图 + 请求日志 + 冒烟） | `.ai/skills/api-console` |

git commit：`feat(模块): 中文描述`，一次提交只做一个目的。

---

## 四、本项目硬约束（都是踩过坑的，别重犯）

- **只改活着的接口**：API 方法只有带 `#[OA\...]` OpenApi 注解的才算在用；未标注 Swagger 的是废弃/未整理方法，改需求时不要理它。
- **响应统一走 `return_data()`**：Controller / Resource 不手拼结构。成功 `{code,msg,data}`；失败另加 `errors` 与 `error_flag`，由 helper 按 code 自动区分；`data` 里的 null 已递归转空串，Resource 不用再 `?? ''`。
- **Controller 不 try-catch**：收参 → Request 验证 → 调 Service → 返回；异常交给全局处理器。
- **文件只存相对路径**：DB 存相对路径，展示字段用 `full_url()` 补全，同时给 `xxx_raw` 供前端编辑回填，禁止完整 URL 入库。
- **固定状态/类型用 enum**：`app/Enums/` + Model `$casts`，不写 const + STATUS_MAP 数组。
- **后台文案进语言文件**：菜单、字段、列名走 `resources/lang/{zh_CN,en}/`，两语同步，不硬编码中文。
- **批量写用 `Model::upsert()`；关联条件查询用 `whereHas()`；耗时 IO（HTTP / 文件 / 三方回调）走 Queue；密钥与开关走 `config()`。**
