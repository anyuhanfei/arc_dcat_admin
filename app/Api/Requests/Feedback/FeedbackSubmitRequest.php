<?php

namespace App\Api\Requests\Feedback;

use Illuminate\Foundation\Http\FormRequest;

class FeedbackSubmitRequest extends FormRequest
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
     */
    public function rules(): array
    {
        return [
            'title'         => ['required', 'string', 'max:200'],
            'content'       => ['required', 'string'],
            'images'        => ['nullable', 'array', 'max:9'],
            'images.*'      => [
                'string',
                'max:500',
                function (string $attribute, mixed $value, \Closure $fail) {
                    if (! is_string($value)) {
                        return;
                    }
                    $isUrl = filter_var($value, FILTER_VALIDATE_URL) !== false;
                    $isRelativePath = preg_match('#^/?[A-Za-z0-9_\-./]+$#', $value) === 1 && ! str_contains($value, '..');
                    if (! $isUrl && ! $isRelativePath) {
                        $fail('图片地址格式不正确');
                    }
                },
            ],
            'contact_name'  => ['required', 'string', 'max:50'],
            'contact_phone' => ['required', 'string', 'regex:/^1[3-9]\d{9}$/'],
        ];
    }
}
