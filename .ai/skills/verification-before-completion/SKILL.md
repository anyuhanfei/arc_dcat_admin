---
name: verification-before-completion
description: 标记完成前必须真跑验证（php -l、route:list、接口实测、页面离线渲染）
---
# verification-before-completion

标记完成前必须跑验证：失败 → 修 → 重跑，才能说“完成”。子 Agent 编码时自带验证，主会话汇总后抽查关键项。

## 1. 语法与代码风格

```bash
# 只查本次变更的 PHP 文件（子 Agent 通常不 git add，别用 --cached）
git diff --name-only | grep '\.php$' | xargs -I {} php -l {}
# 只格式化本次变更的 PHP 文件（快速、低 token，不碰无关文件）
./vendor/bin/pint --dirty
```

## 2. 路由

```bash
php artisan route:list --path=api
php artisan route:list --path=admin
```

## 3. 静态违规扫描（仅扫本次变更，避免存量误报）

```bash
# Controller 禁止 try-catch
grep -rn 'try {' app/Api/Controllers/
# Service 禁止直接 Model 静态读写（允许类型提示 use App\Models；排除常见 Facade/工具类、Enum 与注释行）
git diff -U0 -- 'app/Api/Services/*.php' | grep '^\+' | grep -vE '^\+\s*(\*|//)' | grep -vE '\b(Cache|DB|Log|Redis|Storage|Http|Str|Arr|Carbon|Schema|Queue|Event|Auth|Hash|File|Config|Validator)::' | grep -E '::(query|where|find|create|insert|update|delete|upsert|first|get|all|count|exists|pluck|value)\('
# 新增代码禁止手写原生 SQL / 绕过 Repository（只查本次新增行）
git diff -U0 -- 'app/*.php' | grep '^\+' | grep -E 'DB::(table|select|insert|update|delete)\('
# 调试残留
grep -rnE '\b(dd|dump|var_dump|ray)\(' app/ | grep -v vendor
```

> 说明：`app/Api/Controllers/` 使用 `OpenApi\Attributes` 多行 PHP 8 属性（`#[ \n OA\...]`），勿用单行 `#[OA\` grep 误判是否废弃。

## 4. Swagger 与实际运行（这步不做等于没验证）

| 改了什么 | 怎么验 |
|---|---|
| API 接口 / 注解 | `php artisan l5-swagger:generate` 并核查 `storage/api-docs/api-docs.json` 无空 `tags`/`summary`/`responses`、无 `/api/api/` 双前缀；curl / 内部请求实调看返回结构、code、无 500 |
| 后台页面 | tinker 或反射离线构建 Grid/Form/Show 并渲染，确认 200、字段与级联正常 |
| 迁移/Model | `php artisan migrate` 真跑，核对表结构与字段注释（`phpunit.xml` 使用 `sqlite :memory:`，与 MySQL 迁移特性有差异，不能替代真 migrate） |
| 配置/路由 | `php artisan config:clear && php artisan route:clear` 后复查 |

**验收/冒烟禁止用 GUI 操作真实浏览器**（经用户明确要求现场排查时除外）；select2 联动、点击显隐这类浏览器专属交互离线覆盖不到的，标「待用户自测」。

## 5. 测试（按需）

当前 `tests/` 仅含基础示例测试；核心流程优先用 `tmp/` 冒烟脚本覆盖，纯逻辑修复可补 PHPUnit：`php artisan test --filter=xxx`。
