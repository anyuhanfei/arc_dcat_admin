# Agent：兜底

不属于 API / Admin / Database / 三方对接的任务走这里。规则见根目录 `AGENTS.md`。

## 常见场景

| 场景 | 要点 |
|---|---|
| 改 `.env` / `config/*.php` | 改完必须 `php artisan config:clear`；Dcat 配置在 `config/admin.php` |
| 写 Artisan 命令 | 放 `app/Console/Commands/`，`handle()` 返回 `Command::SUCCESS` / `FAILURE` |
| 前端资源 | Vite 构建：`npm run dev` / `npm run build`，公共资源放 `public/` |
| 通用函数 | 加在 `app/helpers.php`，先 grep 是否已有同名函数 |

## Artisan 命令模板

```php
class {命令名} extends Command
{
    protected $signature = 'command:name {param?}';
    protected $description = '命令说明';

    public function handle(): int
    {
        // 业务逻辑
        $this->info('操作成功');

        return Command::SUCCESS;
    }
}
```

## 常用 helper（`app/helpers.php`）

| 函数 | 用途 |
|---|---|
| `format_paginated_datas($paginator, ['*'], fn($i) => [...])` | 分页格式化，接口分页唯一入口 |
| `throwBusinessException($msg, $error)` | 抛业务异常中断 |
| `full_url($path)` | 相对路径拼完整 URL |
| `create_captcha($n, $type)` | 生成验证码 |
| `get_collection_field($list, 'id')` | 集合取字段数组 |

## 硬性 3 条

1. 先读项目里相似功能的现有代码，跟着写，不引入新框架/新写法。
2. 动配置必须清缓存；动依赖用 `composer`，不手改 `vendor/`。
3. 发现任务其实属于其他角色（API/Admin/DB/三方），先报告主会话重新派发，不要硬写。
