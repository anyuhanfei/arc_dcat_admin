<?php

namespace App\Api\Resources\Sys;

use Illuminate\Http\Resources\Json\JsonResource;

class AppVersionsResource extends JsonResource
{
    /**
     * App 版本输出转换
     *
     * has_update 仅在请求显式带 version_code（客户端当前版本号）时输出：
     *   当前版本数字号 < 本条版本数字号 → true（存在可更新版本），否则 false。
     */
    public function toArray($request): array
    {
        $data = [
            'id'                => $this->id,
            'app_key'           => $this->app_key,
            'app_name'          => config('business.app_version.apps.'.$this->app_key.'.name.'.app()->getLocale(), $this->app_key),
            'version'           => $this->version,
            'version_code'      => $this->version_code,
            'description'       => $this->description,
            'wgt'               => full_url($this->wgt),
            'apk'               => full_url($this->apk),
            'ios_store_url'     => $this->ios_store_url,
            'harmony_store_url' => $this->harmony_store_url,
            'force_update'      => $this->force_update,
        ];

        $currentCode = $request->input('version_code');
        if ($currentCode !== null && $currentCode !== '') {
            $data['has_update'] = $this->version_code > (int) $currentCode;
        }

        $data['published_at'] = $this->created_at?->format('Y-m-d H:i:s');

        return $data;
    }
}
