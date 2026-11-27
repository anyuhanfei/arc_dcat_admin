# Agent：API 开发

负责 `app/Api/` 与 `routes/api.php`。规则见根目录 `AGENTS.md`；本文件只写「出什么文件 + 骨架 + 硬条款」，响应/分页/安全细节见 `.ai/开发速查表.md`。

## 出这些文件

| 层 | 路径 | 干什么 |
|---|---|---|
| Controller | `app/Api/Controllers/{模块}/{功能}Controller.php` | 收参 → 调 Service → 返回 |
| Service | `app/Api/Services/{模块}/{功能}Service.php` | 业务逻辑，只调 Repository |
| Repository | `app/Api/Repositories/{模块}/{功能}Repository.php` | 本表 CRUD + 复杂查询 |
| Resource | `app/Api/Resources/{模块}/{功能}Resource.php` | 输出字段转换 |
| Request | `app/Api/Requests/{模块}/{方法}Request.php` | 每个方法一个文件 |
| 路由 | `routes/api.php` | POST，公开/鉴权两组 |

## 骨架

Controller（Swagger 注解必须有；`path` 含 `/api` 前缀，路由注册不带）：

```php
class {功能}Controller extends Controller
{
    public function __construct(protected {功能}Service $service) {}

    #[OA\Post(
        path: '/api/{模块}/{功能}/{方法}',
        summary: '一句话说明',
        tags: ['{模块中文名}'],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(properties: [
            new OA\Property(property: 'id', type: 'integer', description: '主键'),
        ])),
        responses: [new OA\Response(response: 200, description: '成功', content: new OA\JsonContent(properties: [
            new OA\Property(property: 'code', type: 'integer', example: 1),
            new OA\Property(property: 'msg', type: 'string', example: 'success'),
            new OA\Property(property: 'data', type: 'object', properties: [
                new OA\Property(property: 'id', type: 'integer', description: '主键'),
            ]),
        ]))]
    )]
    public function {方法}({方法}Request $request): JsonResponse
    {
        return success('success', (new {功能}Resource($this->service->{方法}($request->input())))->toArray($request));
    }
}
```

Service（分页统一走全局函数）：

```php
class {功能}Service
{
    public function __construct(protected {功能}Repository $repository) {}

    public function list(int $page, int $pagesize): array
    {
        return format_paginated_datas(
            $this->repository->paginate($page, $pagesize),
            ['*'],
            fn ($item) => ['id' => $item->id, 'title' => $item->title],
        );
    }

    public function detail(int $id): {模型}
    {
        try {
            return $this->repository->findById($id);
        } catch (ModelNotFoundException) {
            throwBusinessException('记录不存在');
        }
    }
}
```

Repository（多步写入用事务）：

```php
class {功能}Repository
{
    public function paginate(int $page, int $size): LengthAwarePaginator
    {
        return {模型}::query()->orderByDesc('id')->paginate($size, ['*'], 'page', $page);
    }

    public function store(array $data): {模型}
    {
        return DB::transaction(fn () => {模型}::create($data));
    }
}
```

Resource / Request：

```php
// Resource：只暴露业务字段；时间 Y-m-d H:i:s；枚举返回原始值，label 交前端
public function toArray($request): array
{
    return [
        'id'         => $this->id,
        'status'     => $this->status,
        'created_at' => $this->created_at?->format('Y-m-d H:i:s'),
    ];
}

// Request：authorize 固定 true（鉴权在路由中间件做），rules + 中文 messages
public function authorize(): bool { return true; }
```

路由（只按这两组写，不散放单条）：

```php
Route::post('sys/agreement/show', [AgreementsController::class, 'show']);                      // 公开
Route::middleware('auth:sanctum')->post('user/profile', [ProfileController::class, 'show']);   // 需登录
```

## 硬性 10 条

1. 全部 POST + JSON body，参数一律 `$request->input('key')`，禁止路由参数绑定。
2. 严格五层：Controller 只收参/返回，不写业务、不查库。
3. Controller 禁 try-catch；错误用 `throwBusinessException()`，由全局处理器转失败响应。
4. Service 不碰 `Model::`，全部经 Repository；Repository 不做业务判断。
5. 禁止 `return $model` / `return $collection`，必须过 Resource。
6. 响应只调 `success()` / `return_data()`，不手拼结构；Resource 必须 `->toArray($request)` 再传（`success()` 不接受 JsonResource）。
7. 枚举返回原始值，不返回 label；接口/后台都不硬编码中文映射数组。
8. 错误码常量（`NO_LOGIN` 等）在 `app/helpers.php`，新增前先 grep 是否已存在。
9. 分页只用 `format_paginated_datas()`，不自己拼 total/datas；请求参数固定 `page` / `pagesize`。
10. Swagger 每个方法都写；参数和返回字段都带 `description`，枚举字段列全「值=含义」；无注解的方法视为废弃，不要参照。

## 越权与限流 2 条

- 私有数据（表里有 `user_id`）查询必须带 `user_id` 条件，禁止只按 id 查。
- 写入类接口加 `throttle`；富文本输出做净化。
