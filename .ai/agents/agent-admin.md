# Agent：后台管理

负责 `app/Admin/` 的 Dcat-Admin CRUD。规则见根目录 `AGENTS.md`。**用户说到的组件名一律先查 `.ai/dcat-admin-components.md`（Dcat 内置组件索引），用内置组件，禁止自写 HTML/JS/自定义表单仿造。**

## 出这些文件

| 层 | 路径 | 干什么 |
|---|---|---|
| Controller | `app/Admin/Controllers/{模块}/{功能}Controller.php` | 继承 `AdminController`，写 grid/detail/form |
| Repository | `app/Admin/Repositories/{模块}/{功能}.php` | 继承 `EloquentRepository`，只声明 `$eloquentClass` |
| 路由 | `app/Admin/routes.php` | `$router->resource('{模块}/{资源}', XxxController::class)` |

## 骨架

`Grid::make()/Show::make()/Form::make()` 的参数都是 **Repository 实例**：

```php
class {功能}Controller extends AdminController
{
    protected function grid(): Grid
    {
        return Grid::make(new {功能}(), function (Grid $grid) {
            $grid->column('id', admin_trans_field('id'))->sortable();
            $grid->column('title', admin_trans_field('title'));
            $grid->column('image', admin_trans_field('image'))->image('', 60, 60);
            $grid->column('is_show', admin_trans_field('is_show'))->using(__('{模块}.enums.is_show'))->label([0 => 'default', 1 => 'success']);
            $grid->column('created_at', admin_trans_field('created_at'))->sortable();

            $grid->filter(function (Grid\Filter $filter) {
                $filter->like('title', admin_trans_field('title'));
                $filter->equal('is_show', admin_trans_field('is_show'))->select(__('{模块}.enums.is_show'));
                $filter->between('created_at', admin_trans_field('created_at'))->datetime();
            });
        });
    }

    protected function detail($id): Show
    {
        return Show::make($id, new {功能}(), function (Show $show) {
            $show->field('id', admin_trans_field('id'));
            $show->field('image', admin_trans_field('image'))->image('', 60, 60);
            $show->field('content', admin_trans_field('content'))->unescape();
            $show->field('is_show', admin_trans_field('is_show'))->using(__('{模块}.enums.is_show'));
        });
    }

    protected function form(): Form
    {
        return Form::make(new {功能}(), function (Form $form) {
            $form->text('title', admin_trans_field('title'))->required();
            $form->adminImage('image', admin_trans_field('image'));
            $form->richEditor('content', admin_trans_field('content'));
            $form->radio('is_show', admin_trans_field('is_show'))->options(__('{模块}.enums.is_show'))->default(1);
        });
    }
}
```

## 组件真值表（按现有代码，照这个写）

| 场景 | 表单 | 列表 / 详情 |
|---|---|---|
| 单图 | `$form->adminImage('field', label)` | `->image('', 60, 60)` |
| 单文件 | `$form->adminFile('field', label)` | `$grid->column('file')` |
| 富文本 | `$form->richEditor('field', label)` | `->limit(50)`；详情必须 `->unescape()` |
| 纯长文本 | `$form->textarea('field', label)` | — |
| 枚举（≤4 值） | `$form->radio(...)->options(__('{模块}.enums.field'))` | `->using(__('{模块}.enums.field'))->label([...])` |
| 枚举（多值） | `$form->select(...)->options(...)` | `->using(__('{模块}.enums.field'))` |
| 二值开关 | `$form->switch('is_show')->default(1)` | `->switch()` |
| 日期时间 | `$form->datetime('field', label)` | `->sortable()` |
| 数字 | `$form->number('sort', label)->default(0)` | `->sortable()->editable()` |

> 不要用 `$form->mediaSelector()`（类存在但后台控制器零使用）；**不要用 `$form->ueditor()`（项目未安装该插件，调用会报方法不存在）**。上传落盘由 `AdminImage` / `HasMediaUpload` 经 `StorageManager` 处理，字段里不要自己写 `move()`。
>
> 筛选：普通条件筛选 `$grid->filter()`（`like`/`equal`/`between`/`scope`…）；**规格筛选器**（淘宝式多选）`$grid->selector(fn (Grid\Tools\Selector $s) => $s->select('brand', '品牌', [...]))`（项目 `UserWalletRecordsController` 已用）。其余内置组件（快捷搜索、列选择器、树形、弹窗表单、表格选择器、字段联动、Tab、卡片、Widget…）见 `.ai/dcat-admin-components.md`，先查再写。

## 展示函数

- 金额/数字输入：`$form->text('price', label)->pipe(fn ($v) => admin_form_number_field($v, '0.01'))`（**当前唯一在用的展示 helper**）。
- `app/helpers.php` 另有 `admin_grid_user_field()` / `admin_grid_content()` / `admin_form_media_selector_field()`，当前零使用，需要时再确认。

计算列用 `->display(function () { ... })`，闭包内 `$this->relation` 取关联；**display 只做展示**，不改库、不调外部接口；关联列在 Repository 里 `with()` 预加载，避免 N+1。

## 动作按钮

状态流转 / 审核 / 批量操作用 Action 类，不塞进 `grid()` 回调：

```php
class {动作名} extends RowAction   // 批量用 BatchAction
{
    protected $title = '{按钮文本}';

    public function handle(Request $request): Response
    {
        // $this->getKey() 取行 ID；业务逻辑调 Model 方法或独立 Action 类
        return $this->response()->success('操作成功')->refresh();
    }

    public function confirm(): string { return '确认执行此操作？'; }
}
```

注册：`$grid->actions(fn (Grid\Displayers\Actions $actions) => $actions->append(new {动作名}()));`
危险操作（删除、终态变更）必须写 `confirm()`。

## 硬性 9 条

1. 所有标签用 `admin_trans_field('field')`，不写裸中文；模块标题用 `admin_trans_label()`。
2. 文案进 `resources/lang/{zh_CN,en}/{模块}.php`，三键：`labels` / `fields` / `enums`，两语同步补齐。
3. 枚举展示与选项一律取语言文件，列表不得直接显示原始数字。
4. 枚举值定义在 `app/Enums/`（`agent-database.md` 管），后台只负责取文案。
5. 禁止 `DB::` 直接查询，数据操作走 Repository/Model。
6. Model 复用 `app/Models/`，不为后台单建 Model（框架自带 `app/Admin/Models/` 的 `Menu`/`Permission`/`Role` 除外）。
7. 路由写 `app/Admin/routes.php`，不写 `routes/web.php`。
8. 新模块建好后，提示用户到后台「菜单管理」添加菜单。
9. 表结构缺字段/Model 时，先按 `agent-database.md` 建迁移与 Model，再回来写后台。
