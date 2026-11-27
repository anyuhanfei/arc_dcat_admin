<?php

namespace App\Api\Requests\Sys;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AppVersionsQueryRequest extends FormRequest
{
    /**
     * 确定用户是否有权发出此请求
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * 获取应用于请求的验证规则
     *
     * app_key：端标识，必须为 config('business.app_version.apps') 中已配置的 key（如 user/staff）；
     * version_code：可选，客户端当前本地版本的数字版本号，传入时接口会额外返回 has_update（是否需要更新）。
     */
    public function rules(): array
    {
        return [
            'app_key'      => ['required', 'string', Rule::in(array_keys(config('business.app_version.apps', [])))],
            'version_code' => ['nullable', 'integer', 'min:0'],
        ];
    }

    /**
     * 自定义校验消息
     */
    public function messages(): array
    {
        return [
            'app_key.required'      => '请传入端标识 app_key',
            'app_key.in'            => '端标识 app_key 不是已配置的端（可用值：'.implode('/', array_keys(config('business.app_version.apps', []))).'）',
            'version_code.integer'  => '当前版本号 version_code 必须为整数',
            'version_code.min'      => '当前版本号 version_code 不能小于 0',
        ];
    }
}
