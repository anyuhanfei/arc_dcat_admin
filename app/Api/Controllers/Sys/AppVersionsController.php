<?php

namespace App\Api\Controllers\Sys;

use App\Api\Requests\Sys\AppVersionsQueryRequest;
use App\Api\Resources\Sys\AppVersionsResource;
use App\Api\Services\Sys\AppVersionsService;
use Illuminate\Http\JsonResponse;
use OpenApi\Attributes as OA;

class AppVersionsController extends \Illuminate\Routing\Controller
{
    public function __construct(
        protected AppVersionsService $service,
    ) {}

    #[
        OA\Post(
            path: '/api/sys/app-versions/latest',
            summary: '获取最新 App 版本',
            description: '按端（app_key）返回已发布（is_show=1）的最新版本；传 version_code（客户端当前版本号）时额外返回 has_update 表示是否需要更新。',
            tags: ['公共接口/APP版本'],
            requestBody: new OA\RequestBody(
                required: true,
                content: new OA\JsonContent(
                    required: ['app_key'],
                    properties: [
                        new OA\Property(property: 'app_key', type: 'string', description: '端标识（config/business.php 的 app_version.apps key）', example: 'user'),
                        new OA\Property(property: 'version_code', type: 'integer', description: '客户端当前版本号（数字），可选', example: 100),
                    ]
                )
            ),
            responses: [
                new OA\Response(
                    response: 200,
                    description: '成功（无已发布版本时 data 为空数组）',
                    content: new OA\JsonContent(
                        properties: [
                            new OA\Property(property: 'code', type: 'integer', example: 1),
                            new OA\Property(property: 'msg', type: 'string', example: 'success'),
                            new OA\Property(property: 'data', type: 'object',
                                properties: [
                                    new OA\Property(property: 'id', type: 'integer', description: '版本ID', example: 1),
                                    new OA\Property(property: 'app_key', type: 'string', description: '端标识', example: 'user'),
                                    new OA\Property(property: 'app_name', type: 'string', description: '端名称', example: '用户端'),
                                    new OA\Property(property: 'version', type: 'string', description: '版本号（文本）', example: '1.2.3'),
                                    new OA\Property(property: 'version_code', type: 'integer', description: '版本号（数字）', example: 123),
                                    new OA\Property(property: 'description', type: 'string', description: '版本说明（HTML 富文本）', example: '<p>修复已知问题</p>'),
                                    new OA\Property(property: 'wgt', type: 'string', description: 'wgt 热更新包完整地址（无则空字符串）', example: 'https://example.com/uploads/xxx.wgt'),
                                    new OA\Property(property: 'apk', type: 'string', description: '安卓安装包完整地址（无则空字符串）', example: 'https://example.com/uploads/xxx.apk'),
                                    new OA\Property(property: 'ios_store_url', type: 'string', description: 'App Store 链接（无则空字符串）', example: ''),
                                    new OA\Property(property: 'harmony_store_url', type: 'string', description: '华为应用市场链接（无则空字符串）', example: ''),
                                    new OA\Property(property: 'force_update', type: 'boolean', description: '是否强制更新', example: true),
                                    new OA\Property(property: 'has_update', type: 'boolean', description: '是否需要更新（仅传 version_code 时返回）', example: true),
                                    new OA\Property(property: 'published_at', type: 'string', description: '发布时间', example: '2026-11-27 10:00:00'),
                                ]
                            ),
                        ]
                    )
                ),
            ]
        ),
    ]
    public function latest(AppVersionsQueryRequest $request): JsonResponse
    {
        $version = $this->service->latest($request->input('app_key'));

        if ($version === null) {
            return success('暂无可更新版本', []);
        }

        return success('success', (new AppVersionsResource($version))->toArray($request));
    }

    #[
        OA\Post(
            path: '/api/sys/app-versions/list',
            summary: 'App 版本列表',
            description: '按端（app_key）返回全部已发布版本，按数字版本号倒序（最新在前）。',
            tags: ['公共接口/APP版本'],
            requestBody: new OA\RequestBody(
                required: true,
                content: new OA\JsonContent(
                    required: ['app_key'],
                    properties: [
                        new OA\Property(property: 'app_key', type: 'string', description: '端标识（config/business.php 的 app_version.apps key）', example: 'user'),
                    ]
                )
            ),
            responses: [
                new OA\Response(
                    response: 200,
                    description: '成功（无已发布版本时返回空数组）',
                    content: new OA\JsonContent(
                        properties: [
                            new OA\Property(property: 'code', type: 'integer', example: 1),
                            new OA\Property(property: 'msg', type: 'string', example: 'success'),
                            new OA\Property(property: 'data', type: 'array', items: new OA\Items(
                                properties: [
                                    new OA\Property(property: 'id', type: 'integer', description: '版本ID', example: 1),
                                    new OA\Property(property: 'app_key', type: 'string', description: '端标识', example: 'user'),
                                    new OA\Property(property: 'app_name', type: 'string', description: '端名称', example: '用户端'),
                                    new OA\Property(property: 'version', type: 'string', description: '版本号（文本）', example: '1.2.3'),
                                    new OA\Property(property: 'version_code', type: 'integer', description: '版本号（数字）', example: 123),
                                    new OA\Property(property: 'description', type: 'string', description: '版本说明（HTML 富文本）', example: '<p>修复已知问题</p>'),
                                    new OA\Property(property: 'wgt', type: 'string', description: 'wgt 热更新包完整地址', example: ''),
                                    new OA\Property(property: 'apk', type: 'string', description: '安卓安装包完整地址', example: 'https://example.com/uploads/xxx.apk'),
                                    new OA\Property(property: 'ios_store_url', type: 'string', description: 'App Store 链接', example: ''),
                                    new OA\Property(property: 'harmony_store_url', type: 'string', description: '华为应用市场链接', example: ''),
                                    new OA\Property(property: 'force_update', type: 'boolean', description: '是否强制更新', example: false),
                                    new OA\Property(property: 'published_at', type: 'string', description: '发布时间', example: '2026-11-27 10:00:00'),
                                ],
                                type: 'object'
                            )),
                        ]
                    )
                ),
            ]
        ),
    ]
    public function index(AppVersionsQueryRequest $request): JsonResponse
    {
        $list = $this->service->list($request->input('app_key'));

        return success('success', AppVersionsResource::collection($list)->toArray($request));
    }
}
