# Dcat Admin 内置组件索引（2.0）

> 铁律：用户说出的组件名（规格筛选器、筛选器、快捷搜索、弹窗表单、表格选择器、行内编辑、列选择器、组合表头、联动、树形、详情面板、卡片、Tab…）都对应 Dcat 内置组件，**先用内置的，不要自写 HTML/CSS/JS/自定义表单仿一套**。
> 查法：本表命中 → 打开 `vendor/dcat/laravel-admin/src/{类}.php` 看 `public function` 签名（视图在 `vendor/dcat/laravel-admin/resources/views/{grid,form,show,widgets}/`）；本表没有 → `grep -rn "class 类名" vendor/dcat/laravel-admin/src`；仍找不到 → 问用户具体指什么，不猜着造。

## 一、Grid 表格（`Grid::make()` 回调内）

| 组件 | 写法 | 类 |
|---|---|---|
| 筛选器（条件筛选） | `$grid->filter(function (Grid\Filter $filter) { $filter->like('title', '标题'); $filter->equal('status', '状态')->select([...]); $filter->between('created_at', '时间')->datetime(); $filter->scope('trashed', '回收站')->onlyTrashed(); });` | `Grid\Filter` |
| 筛选器可用类型 | `equal` `notEqual` `like` `ilike` `startWith` `endWith` `gt` `lt` `ngt` `nlt` `between` `whereBetween` `in` `notIn` `where` `findInSet` `group` `date` `day` `month` `year` `hidden` `newline` `scope` | `Grid\Filter\*` |
| **规格筛选器**（淘宝式多选） | `$grid->selector(function (Grid\Tools\Selector $selector) { $selector->select('brand', '品牌', [1 => '华为', 2 => '小米']); });`；单选 `selectOne()`；第 4 参可传查询闭包 | `Grid\Tools\Selector` |
| 快捷搜索 | `$grid->quickSearch('title');` 或多个字段 `$grid->quickSearch('title', 'name');` | `Grid\Tools\QuickSearch` |
| 行选择器（勾选列） | 默认开启；自定义 `$grid->rowSelector()->click()->check(...)` | `Grid\Tools\RowSelector` |
| 列选择器（显隐列） | `$grid->showColumnSelector()` | `Grid\Tools\ColumnSelector` |
| 快捷创建（行内新增） | `$grid->quickCreate(function (Grid\Tools\QuickCreate $create) { $create->text('title')->required(); });` | `Grid\Tools\QuickCreate` |
| 批量操作 | `$grid->batchActions(fn (Grid\Tools\BatchActions $actions) => ...)`；默认带批量删除 | `Grid\Tools\BatchActions` |
| 组合表头 | `$grid->combine('info', ['name', 'email'], '信息');` | `Grid\Concerns\HasComplexHeaders` |
| 固定列 | `$grid->fixColumns(0, -1);` | `Grid\Concerns\CanFixColumns` |
| 树形表格 | `$grid->column('name')->tree(true, true);`（内部调 `$grid->model()->enableTree(...)`；独立树页面用 `Dcat\Admin\Tree`） | `Grid\Displayers\Tree` / `Grid\Concerns\HasTree` |
| 导出 | `$grid->export();` | `Grid\Concerns\HasExporter` |
| 工具栏自定义 | `$grid->tools(fn (Grid\Tools $tools) => ...)` | `Grid\Tools` |
| 行操作 | `$grid->actions(fn (Grid\Displayers\Actions $actions) => ...)`；自定义继承 `Grid\RowAction` / `Grid\BatchAction` | `Grid\Actions\*` |
| 弹窗新增/编辑 | `$grid->enableDialogCreate()`（本项目 bootstrap 已全局开启） | `Grid` |

**列显示（`$grid->column('field')->xxx()`，`Grid\Column::$displayers` 映射）：**
`image($server, $w, $h)`、`label($style)`、`badge()`、`switch()`、`switchGroup()`、`select($options, $refresh)`、`radio($options)`、`checkbox($options)`、`editable($options)`、`input()`、`textarea()`、`progressBar()`、`qrcode()`、`downloadable()`、`copyable()`、`orderable()`、`limit($n)`、`table($titles)`、`expand($callback)`、`modal($callback)`、`link($href)`、`button($style)`、`tree()`、`showTreeInDialog()`、`using([...])`、`display(fn ($v) => ...)`。全部类在 `src/Grid/Displayers/`。

## 二、Form 表单

**基础字段（`$form->{方法}(字段, 标题)`，方法名即 `Form::$availableFields` 的 key）：**

| 场景 | 方法 |
|---|---|
| 文本 | `text` `textarea` `editor` `markdown` `password` `email` `mobile` `tel` `url` `ip` `hidden` `color` `icon` |
| 选择 | `select` `multipleSelect` `radio` `checkbox` `switch` `listbox` `autocomplete` `tags` `rate` `slider` `range` |
| 日期时间 | `date` `datetime` `time` `dateRange` `datetimeRange` `timeRange` `year` `month` `timezone` |
| 数字/金额 | `number` `decimal` `currency` |
| 文件/图片 | `image` `multipleImage` `file` `multipleFile`（本项目上传一律用下面「项目自定义字段」） |
| 关联/嵌套 | `hasMany` `table` `embeds` `keyValue` `array` `list` `tree` `selectTable` `multipleSelectTable` |
| 其他 | `divider` `display` `html` `button` `map` `captcha` `id` |

**项目自定义字段（`app/Admin/routes.php` 注册）：** `adminImage`（单图上传）、`adminMultipleImage`（多图上传）、`adminFile`（文件上传）、`richEditor`（wangEditor v5 富文本）。`mediaSelector` 已注册但零使用，别用。

**布局与交互：**

| 组件 | 写法 | 类 |
|---|---|---|
| 行/列布局 | `$form->row(fn (Form\Row $row) => $row->width(6)->text('name', '名称'));` 或 `$form->column(6, fn (Form $form) => ...);` | `Form\Row` / `Form\Concerns\HasLayout` |
| 分组框 | `$form->fieldset('基本信息', function (Form $form) { ... });` | `Form\Field\Fieldset` |
| Tab 切换 | `$form->tab('基础', function (Form $form) { ... });`（项目 UsersController 已用） | `Form\Concerns\HasTabs` |
| 字段联动 | `$form->radio('type')->options([...])->when(1, function (Form $form) { $form->text('x', 'X'); });`（Radio/Select/Checkbox 支持，`when($operator, $value, $closure)` 可省 operator）；下拉动态加载 `$form->select('city')->depends(['province'])` | `Form\Field\CanCascadeFields` / `HasDepends` |
| 弹窗表单 | `new Dcat\Admin\Widgets\DialogForm('标题', $url)` + `->click('#btn')` + `->saved(...)` | `Widgets\DialogForm` |
| 表格选择器 | `$form->selectTable('user_id', '用户')->from(renderable)->title('选择用户');` | `Form\Field\SelectTable` |
| 表单事件 | `$form->saving(fn (Form $form) => ...)`、`$form->saved(...)`、`$form->submitted(...)`、`$form->deleting(...)` | `Form` |

## 三、Show 详情

| 组件 | 写法 | 类 |
|---|---|---|
| 面板 | `$show->panel()->title('标题')->tools(fn (Show\Tools $tools) => ...)` | `Show\Panel` |
| 字段 | `$show->field('content', '内容')->unescape();` | `Show\Field` |
| 字段转换 | `image()` `file()` `link()` `label()` `dot()` `badge()` `using([...])` `json()` `bool()` `as(fn)` `unescape()` `prepend()` `append()` `explode()` | `Show\Field` |
| 关联详情 | `$show->relation('items', '明细', function ($model) { return Show::make($model->id, new Item(), function (Show $show) { ... }); });`（回调收到父模型，返回 `Show` 或 `Grid`）；等价简写 `$show->items('明细', function ($model) { ... });` | `Show::relation()` / `Show\Relation` |
| 多列布局 | `$show->row(function (Show\Row $row) { $row->width(6)->name; });` | `Show\Row` |
| 分隔/HTML | `$show->divider();` `$show->html('...');` | `Show\Divider` / `Show\Html` |

## 四、页面容器与 Widget（`Dcat\Admin\Widgets\*`）

| 组件 | 写法 |
|---|---|
| 卡片 | `new Card('标题', $content)` + `->tool(...)` |
| 信息框 / 警告 | `new Alert('内容', '标题', 'danger')`、`new Callout('内容', '标题', 'info')` |
| Tab | `(new Tab())->add('标题', $content)`（页面级 Tab，区别 `$form->tab()`） |
| 表格 | `new Table($headers, $rows)` |
| 弹窗 | `new Modal('标题', $content)`、`Widgets\DialogForm`、`Widgets\DialogTable` |
| 图表 | `Widgets\ApexCharts\Chart`（目录 `src/Widgets/ApexCharts`） |
| 下拉/提示 | `new Dropdown(...)`、`new Tooltip(...)` |
| 指标卡 | `Dcat\Admin\Widgets\Metrics\*`（首页统计用，项目 `app/Admin/Metrics/Examples/` 有样例） |
| 弹窗表格 | `Widgets\DialogTable::make($title, $lazyRenderable)`（`LazyRenderable` 见 `Grid\LazyRenderable`） |

## 五、Layout 页面布局（`Dcat\Admin\Layout\*`）

`Content`（`$content->body(...)` / `$content->row(...)` / `$content->column($width, ...)`）、`Row`、`Column`（`$column->row(...)`）。项目首页 `HomeController` 可作样例。

## 六、把组件用于本项目时

- 标签一律 `admin_trans_field('field')` / `__('模块.labels.xxx')`，文案进 `resources/lang/{zh_CN,en}/`。
- 组件回调返回的仍是 `Grid`/`Form`/`Show`，不要在里面写业务逻辑（复杂逻辑放 Service 或独立 Action 类、Repository）。
- 不确定参数顺序或默认行为：读 `vendor/dcat/laravel-admin/src/{类}.php` 或对应 `resources/views/`，不要凭印象写。