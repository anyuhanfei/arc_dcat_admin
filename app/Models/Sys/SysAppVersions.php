<?php

namespace App\Models\Sys;

use Dcat\Admin\Traits\HasDateTimeFormatter;
use Illuminate\Database\Eloquent\Model;

/**
 * App 版本管理
 *
 * 表列：app_key（端，对应 config('business.app_version.apps') 的 key）、version（文本版本号）、
 * version_code（数字版本号，同端唯一）、description、wgt、apk、ios_store_url、harmony_store_url、
 * force_update、is_show
 */
class SysAppVersions extends Model
{
    use HasDateTimeFormatter;

    protected $table = 'sys_app_versions';

    protected $fillable = [
        'app_key',
        'version',
        'version_code',
        'description',
        'wgt',
        'apk',
        'ios_store_url',
        'harmony_store_url',
        'force_update',
        'is_show',
    ];

    protected function casts(): array
    {
        return [
            'version_code' => 'integer',
            'force_update' => 'boolean',
            'is_show' => 'boolean',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }
}
