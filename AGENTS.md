# AGENTS.md — 项目 AI 协作规则

PHP ^8.4 · Laravel ^13 · Dcat Admin 2.0 · MySQL。中文回复。

单一事实源：规则只改本文件；角色模板 `.ai/agents/*`；技能 `.ai/skills/*`；改完跑 `./sync_ai_config.sh`。

## 强制规则

0. 用户手动改过或删掉的不改回、不恢复；分不清先问。
1. 边界模糊先追问（一次一个问题，附推荐答案；先问架构/数据流再问细节；能查代码先查）；明确单文件修改、无歧义指令、报错 Bug 直接做。
2. 文档 / SQL / 调试脚本等中间产物一律写 `tmp/`，文件名带时间戳（`tmp/` 已 gitignore）。
3. 单文件且 ≤30 行、不新增文件、不改接口契约 → 主会话改；跨 2+ 文件 / 新增文件 / 新接口 / 新表 / 新页面 / 重构 → 派最轻子 Agent（交底：任务、涉及文件、完成标准、必读角色文件）。角色路由：`app/Api`→agent-api，`app/Admin`→agent-admin，`database/`+`app/Models`→agent-database，`app/Integrations`→agent-thirdparty，其余→agent-default。无子 Agent 通道时自己写；同模块按 database→api→admin 串行；同波不得两个子 Agent 写同一文件。
4. 不熟的 API 先读 `vendor/` 源码；**Dcat 组件不自造**：用户说的组件名（如「规格筛选器」）就是内置组件，先查 `.ai/dcat-admin-components.md` 或 `vendor/dcat/laravel-admin/src`，查不到先追问，禁止自写 HTML/JS 仿造。
5. 交付前真跑（curl / tinker / 实际 migrate / 无头 Playwright 冒烟，`data-test` + `window.__events` 见 `.ai/skills/api-console`），禁止用视觉方式点真实浏览器；改 API 必须同步 `resources/dev-console` 对应页面并 `npm run dev-console:build` 后跑冒烟；预览台页面按真实 UI 复刻、禁止自设计、禁止流程演示/录制/回放；脚本测不到的交互标「待用户自测」；页面须 200、无 500。
6. 先复用再自写：先查现有代码、Dcat 内置组件、框架/标准库和已装依赖，能复用不新造；只写任务所需最少代码，不为单次使用或未提需求加抽象、配置、容错；校验、错误处理、安全、权限、无障碍不省略。
7. 最小改动：只改与任务直接相关的代码，不顺手重构、不格式化无关文件、不删旧代码/注释；只清理本次改动产生的无用引用，发现无关问题只提示不处理。
8. 改动后自审并验证：检查改动及直接调用方是否有 bug、回归、安全或漏测，有问题直接修；新增分支、循环、金额、权限、安全逻辑必须有测试或冒烟覆盖；回复末尾说明未验证项或风险。

## 细节层（按需读）

- 架构、目录、命名、PHP 8.4 约束、Model/API 规范、常见错误：`.ai/开发速查表.md`
- 角色模板 `.ai/agents/agent-*.md` · Dcat 内置组件索引 `.ai/dcat-admin-components.md` · 流程技能 `.ai/skills/`（api-console、verification-before-completion、systematic-debugging、handoff、writing-plans）
- Laravel 文档 / 表结构 / 路由 / 日志先查 Boost：MCP 工具 `search-docs`、`database-schema`、`database-query`、`read-log-entries`（`.mcp.json` 已配）；无 MCP 时 `php artisan boost:execute-tool '<工具类>' <base64-json>`

git commit：`feat(模块): 中文描述`，一次提交只做一个目的。

## 硬约束（踩过坑）

- 只改带 `#[OA\...]` 注解的活接口，未标注的视为废弃。
- 响应统一 `return_data()` / `success()`，`data` 中 null 已转空串；失败另带 `errors` 与 `error_flag`；Controller/Resource 不手拼。
- Controller 不 try-catch。
- 文件只存相对路径，展示用 `full_url()`，另给 `xxx_raw` 回填。
- 固定状态 / 类型用 `app/Enums` + Model `$casts`。
- 后台文案放 `resources/lang/{zh_CN,en}/`，两语同步。
- 批量写 `upsert()`；关联条件 `whereHas()`；耗时 IO 走 Queue；密钥 / 开关走 `config()`。