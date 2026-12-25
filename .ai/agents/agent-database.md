# Agent：数据库与 Model

负责 `database/` 与 `app/Models/`。规则见根目录 `AGENTS.md`；本文件只给模板和必须遵守的字段约定。

## 出这些文件

| 场景 | 路径 |
|---|---|
| 现有表结构 | `database/schema/mysql-schema.sql`（历史迁移已合并，查表也可走 Boost `database-schema`） |
| 新建表 | `database/migrations/{时间戳}_create_{表名}_table.php`（按需创建） |
| 改表 | `database/migrations/{时间戳}_alter_{表名}_table.php` |
| 填充 | `database/seeders/{表名PascalCase}Seeder.php`（建好后在 `DatabaseSeeder` 里 `$this->call()`） |
| Model | `app/Models/{模块}/{模型名}.php`（表变更必须同步） |

## 建表模板

```php
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('{表名}', function (Blueprint $table) {
            $table->increments('id')->comment('ID');
            $table->string('title', 255)->default('')->comment('标题');
            $table->longText('content')->nullable()->comment('内容');
            $table->tinyInteger('status')->default(0)->comment('状态：0=关闭 1=启用');
            $table->timestamps();
            $table->softDeletes();

            $table->comment('{表说明}');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('{表名}');
    }
};
```

字段类型只用这 7 种：

| 用法 | 写法 |
|---|---|
| 主键 | `$table->increments('id')` |
| 短文本 | `$table->string('col', 255)->default('')` |
| 长文本 | `$table->text('col')->nullable()` / `longText` |
| 整数 / 状态 | `$table->integer('col')->default(0)` / `tinyInteger` |
| 金额 | `$table->decimal('col', 10, 2)->default(0)` |
| 时间 | `$table->timestamp('col')->nullable()` |
| JSON 数组 | `$table->json('col')->nullable()` + Model `casts => 'array'` |

每个字段必须 `->comment('中文说明')`；状态字段在 comment 里写全取值含义。

## 改表模板（必须幂等）

```php
public function up(): void
{
    Schema::table('{表名}', function (Blueprint $table) {
        if (! Schema::hasColumn('{表名}', 'new_field')) {
            $table->string('new_field', 255)->default('')->comment('新字段');
        }
    });
}
```

`down()` 必须能反向回滚 `up()` 的变更。

## 枚举字段（强制）

固定状态/类型一律：**数据库 `tinyInteger`（或 string）+ PHP enum 类 + Model `casts()`**，禁止 `$table->enum()`，禁止 const + STATUS_MAP。

```php
enum PublishStatus: int
{
    case Off = 0;
    case On  = 1;

    public function label(): string
    {
        return match ($this) {
            self::Off => '关闭',
            self::On  => '启用',
        };
    }
}
```

后台展示文案仍取语言文件（见 `agent-admin.md`），enum 的 `label()` 只作补充。

## Model 模板

```php
class SysArticles extends Model
{
    use HasDateTimeFormatter;
    use SoftDeletes;

    protected $table = 'sys_articles';

    protected $fillable = ['title', 'content', 'status'];

    protected function casts(): array
    {
        return [
            'status'     => PublishStatus::class,  // 枚举类
            'extra'      => 'array',
            'created_at' => 'datetime',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(SysArticleCategories::class, 'category_id');
    }
}
```

- 关联方法名小驼峰 + 声明返回类型（`BelongsTo` / `HasMany` / `BelongsToMany` / `MorphTo`）。
- 通用查询条件写成 scope（`scopeIsShow` / `scopeOrdered`），业务组合查询放 Repository。
- `softDeletes`：业务数据（订单/反馈/消息/评论）用；配置、字典、日志表不用。
- 图片/附件：单张存 `string`（路径）；≤3 张用 `json` + `casts => 'array'`；更多或需单独管理才建关联表。

## 硬性 8 条

1. 迁移文件用匿名类，不用具名类。
2. 每个字段必须有中文 `->comment()`，表要有 `->comment()`。
3. 改表必须 `Schema::hasColumn` 幂等保护，`down()` 可回滚。
4. 表结构变了，同一次任务里必须同步更新 Model。
5. Seeder 用 Model 写入，不写裸 SQL；建完在 `DatabaseSeeder` 注册。
6. Model 必须声明可填充字段与 `casts()`（Laravel 13 规范：`protected $fillable` 或 `#[Fillable]` 属性均可；不新增 `protected $casts`），禁止裸 Model、禁止 `unguarded()`。
7. 状态/类型字段必须配 `app/Enums/` 的 enum 类，Model `casts()` 声明。
8. 有状态流转的模块，流转规则放 Model 方法或 `app/Actions/`，前后台共用，不在 Controller 各写一套。
9. **`User` / `Users` 主键非自增**（`app/Models/User.php`、`app/Models/User/Users.php`：`public $incrementing = false;`），Seeder/测试造用户数据时必须显式传入 `id`。
