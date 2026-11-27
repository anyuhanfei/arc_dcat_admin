<?php

namespace App\Api\Repositories\Sys;

use App\Models\Sys\SysAppVersions;
use Illuminate\Database\Eloquent\Collection;

class AppVersionsRepository
{
    /**
     * 指定端最新已发布版本（is_show=1，数字版本号最大）
     */
    public function latestPublished(string $appKey): ?SysAppVersions
    {
        return SysAppVersions::where('app_key', $appKey)
            ->where('is_show', 1)
            ->orderBy('version_code', 'desc')
            ->first();
    }

    /**
     * 指定端已发布版本列表（is_show=1，数字版本号倒序）
     */
    public function listPublished(string $appKey): Collection
    {
        return SysAppVersions::where('app_key', $appKey)
            ->where('is_show', 1)
            ->orderBy('version_code', 'desc')
            ->get();
    }
}
