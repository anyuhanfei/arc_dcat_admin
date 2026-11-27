---
name: verification-before-completion
description: 标记完成前必须真跑验证（php -l、route:list、接口实测、页面离线渲染）
---
# verification-before-completion

标记完成前必须跑验证：失败 → 修 → 重跑，才能说“完成”。子 Agent 编码时自带验证，主会话汇总后抽查关键项。

## 1. 语法

```bash
# 只查本次变更的 PHP 文件（子 Agent 通常不 git add，别用 --cached）
git diff --name-only | grep '\.php$' | xargs -I {} php -l {}
```

## 2. 路由

```bash
php artisan route:list --path=api
php artisan route:list --path=admin
```

## 3. 静态违规扫描（改到对应层时跑）

```bash
# Controller 禁止 try-catch
grep -rn 'try {' app/Api/Controllers/
# Service 不应直接 use App\Models
grep -rn 'use App\\Models' app/Api/Services/
# 禁止手写 SQL 操作表数据（事务控制除外）
grep -rnE 'DB::(table|select|insert|update|delete)' app/
# 调试残留
grep -rnE '\b(dd|dump|var_dump|ray)\(' app/ | grep -v vendor
```

## 4. 实际运行（这步不做等于没验证）

| 改了什么 | 怎么验 |
|---|---|
| API 接口 | curl / 内部请求实调，看返回结构、code、无 500 |
| 后台页面 | tinker 或反射离线构建 Grid/Form/Show 并渲染，确认 200、字段与级联正常 |
| 迁移/Model | `php artisan migrate` 真跑，核对表结构与字段注释 |
| 配置/路由 | `php artisan config:clear && php artisan route:clear` 后复查 |

**禁止用 GUI 操作真实浏览器**；select2 联动、点击显隐这类浏览器专属交互离线覆盖不到的，标「待用户自测」。

## 5. 测试（按需）

Bug 修复补一条回归测试：`php artisan test --filter=xxx`。
