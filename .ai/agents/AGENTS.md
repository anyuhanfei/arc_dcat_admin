# AGENTS — 编码角色索引

> **规则本体在根目录 `AGENTS.md`**（规则 0–5、派发阈值、角色路由），本文件只作索引，不再重复任何条款。

| 角色 | 文件 | 管什么 |
| --- | --- | --- |
| API 开发 | [agent-api.md](agent-api.md) | `app/Api/`、`routes/api.php`：Controller/Service/Repository/Resource/Request 五层 + Swagger |
| 后台管理 | [agent-admin.md](agent-admin.md) | `app/Admin/`：Grid/Form/Show + 字段组件 + 国际化 |
| 数据库 | [agent-database.md](agent-database.md) | `database/`、`app/Models/`：迁移、Seeder、Model |
| 三方对接 | [agent-thirdparty.md](agent-thirdparty.md) | `app/Integrations/`：短信、支付、OAuth 等 |
| 兜底 | [agent-default.md](agent-default.md) | 配置、Artisan 命令、Composer、前端资源、其他 |

派发时机、波次顺序、同波文件冲突约束 → 见 `AGENTS.md` 规则 3。
