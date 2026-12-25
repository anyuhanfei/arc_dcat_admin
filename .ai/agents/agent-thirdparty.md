# Agent：三方对接

负责 `app/Integrations/` 下的外部服务封装（短信、支付、在线合同、OAuth 等）。规则见根目录 `AGENTS.md`。

## 放哪、怎么命名

`app/Integrations/{功能域}/{公司PascalCase}.php`（接口少）或 `app/Integrations/{功能域}/{公司}/`（接口多，按动作拆文件）。

例：`Sms/AliyunSms.php`、`Pay/WechatPay/{Pay,Refund,Transfer}.php`、`Contract/Esign/{Auth,Sign}.php`。
namespace 跟路径一致；类名=文件名；方法名用动词（`sendCode` / `createSign`）。

## 封装骨架

```php
class AliyunSms
{
    public function __construct(
        protected string $accessKey,
        protected string $signName,
    ) {}

    public static function make(): static
    {
        return new static(config('services.alisms.access_key'), config('services.alisms.sign_name'));
    }

    public function sendCode(string $phone, string $code): array
    {
        $response = Http::baseUrl('https://dysmsapi.aliyuncs.com')
            ->timeout(5)
            ->post('/send', ['phone' => $phone, 'signName' => $this->signName, 'code' => $code]);

        return ['success' => $response->successful(), 'data' => $response->json()];
    }
}
```

业务层调用：`$result = AliyunSms::make()->sendCode($phone, $code);`，`success` 为 false 时由业务层抛 `throwBusinessException()`。

## 硬性 6 条

1. 只用 Laravel `Http::`，不裸用 Guzzle；每次外呼必须 `->timeout()`；幂等只读接口加 `->retry(2, 100)`（发短信、一次性 OAuth `code` 换 token 等非幂等请求禁止重试）。
2. 密钥/端点走 `config('services.xxx')` ← `env()`，代码里不出现密钥、token。
3. 封装层只做「拼参 → 签名 → 请求 → 解析」，返回数组；不写业务、不包 HTTP 响应格式。
4. 异常统一 `throwBusinessException()` 或自定义异常抛出，由调用方处理。
5. 外呼日志必须脱敏：不记密钥、token、验证码、完整手机号。
6. Controller / Service 里禁止直接 `Http::` 调三方，必须经 `app/Integrations/` 封装。
