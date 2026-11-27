<?php

namespace App\Api\Services\Sys;

use App\Api\Repositories\Sys\AppVersionsRepository;
use App\Models\Sys\SysAppVersions;
use Illuminate\Database\Eloquent\Collection;

class AppVersionsService
{
    public function __construct(
        protected AppVersionsRepository $repository,
    ) {}

    /**
     * 指定端最新已发布版本（无记录返回 null）
     */
    public function latest(string $appKey): ?SysAppVersions
    {
        return $this->repository->latestPublished($appKey);
    }

    /**
     * 指定端已发布版本列表
     */
    public function list(string $appKey): Collection
    {
        return $this->repository->listPublished($appKey);
    }
}
