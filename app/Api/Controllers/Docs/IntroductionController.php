<?php

namespace App\Api\Controllers\Docs;

use Illuminate\Http\JsonResponse;
use Illuminate\Routing\Controller;
use OpenApi\Attributes as OA;

class IntroductionController extends Controller
{
    #[
        OA\Get(
            path: '/api/docs/introduction',
            summary: 'API 对接须知',
            description: '返回统一响应格式、鉴权方式、错误标识与分页结构等对接约定。',
            tags: ['公共接口'],
            responses: [
                new OA\Response(
                    response: 200,
                    description: '成功',
                    content: new OA\JsonContent(
                        properties: [
                            new OA\Property(property: 'code', type: 'integer', example: 1),
                            new OA\Property(property: 'msg', type: 'string', example: 'success'),
                            new OA\Property(property: 'data', type: 'object',
                                properties: [
                                    new OA\Property(property: 'response_format', type: 'object', description: '统一响应格式说明',
                                        properties: [
                                            new OA\Property(property: 'common', type: 'string', example: 'HTTP 状态码恒为 200，业务结果看 code 字段：1=成功，0=业务错误'),
                                            new OA\Property(property: 'success', type: 'object',
                                                properties: [
                                                    new OA\Property(property: 'code', type: 'string', example: 'int，恒为 1'),
                                                    new OA\Property(property: 'msg', type: 'string', example: 'string，整体提示文案，前端可直接弹框展示；成功时一般为 "success"'),
                                                    new OA\Property(property: 'data', type: 'string', example: 'mixed，业务数据；其中的 null 值已由后端递归转为空字符串 ""，前端无需再判空'),
                                                ]
                                            ),
                                            new OA\Property(property: 'failure', type: 'object',
                                                properties: [
                                                    new OA\Property(property: 'code', type: 'string', example: 'int，恒为 0'),
                                                    new OA\Property(property: 'msg', type: 'string', example: 'string，整体错误提示文案'),
                                                    new OA\Property(property: 'errors', type: 'string', example: 'object，字段级错误明细，键为字段名、值为错误信息数组（如 {"phone":["手机号格式错误"]}）；无字段错误时为 {}（空对象，不是 null 也不是 []）'),
                                                    new OA\Property(property: 'data', type: 'string', example: 'mixed，附加数据，一般为空数组 []'),
                                                    new OA\Property(property: 'error_flag', type: 'string', example: 'string，特殊错误标识，普通业务错误为空字符串 ""；用于区分需要前端特殊处理的场景（如未登录、未绑定微信等，见 error_flags 一节）'),
                                                ]
                                            ),
                                        ]
                                    ),
                                    new OA\Property(property: 'auth', type: 'object', description: '鉴权方式与 Token 规范',
                                        properties: [
                                            new OA\Property(property: 'type', type: 'string', example: 'Bearer Token（Laravel Sanctum）'),
                                            new OA\Property(property: 'header', type: 'string', example: 'Authorization: Bearer {token}'),
                                            new OA\Property(property: 'how_to_get', type: 'string', example: '调用登录接口取 data.token（手机验证码 /api/login/phone/login、密码 /api/login/password/login、邮箱验证码 /api/login/email/login、微信小程序 /api/login/wechat-mini/login、微信公众号 /api/login/wechat-mp/login、微信 App /api/login/wechat-app/login、Apple /api/login/apple/login、易盾 /api/login/yidun/login）；注册接口不返回 token'),
                                            new OA\Property(property: 'token_format', type: 'string', example: 'Sanctum 明文 token 本形为 {id}|{hash}，接口返回的 data.token 已去掉 {id}| 前缀，直接作为 Bearer 值使用；不要自行拼接 id 前缀，也不要重复加 Bearer'),
                                            new OA\Property(property: 'expiration', type: 'string', example: '长期有效（config/sanctum.php 中 expiration=null，无自动过期与续期）；每次登录签发独立 token（令牌名 api），多端登录互不顶号'),
                                            new OA\Property(property: 'logout', type: 'string', example: 'POST /api/user/logout 删除当前请求携带的这条 token（其他端不受影响）；POST /api/user/cancel 注销账号后该账号全部 token 立即失效'),
                                            new OA\Property(property: 'storage_tips', type: 'string', example: 'token 存客户端本地安全存储（App Keychain / 小程序 Storage），随请求注入 header；不要放进 URL 参数、日志或埋点'),
                                            new OA\Property(property: 'no_login_behavior', type: 'string', example: '当响应 error_flag="no_login" 时，表示未登录或 token 已过期/失效，前端应清除本地 token 并跳转登录页；此时 code=0'),
                                            new OA\Property(property: 'request_example', type: 'string', example: 'Headers: { "Authorization": "Bearer {data.token 原样}", "Accept": "application/json" }'),
                                        ]
                                    ),
                                    new OA\Property(property: 'error_flags', type: 'object', description: '特殊业务错误标识字典',
                                        properties: [
                                            new OA\Property(property: 'no_login', type: 'string', example: '未登录或登录已过期'),
                                            new OA\Property(property: 'no_bind_wx', type: 'string', example: '当前账号未绑定微信'),
                                            new OA\Property(property: 'no_bind_alipay', type: 'string', example: '当前账号未绑定支付宝'),
                                            new OA\Property(property: 'no_bind_phone', type: 'string', example: '当前账号未绑定手机号'),
                                        ]
                                    ),
                                    new OA\Property(property: 'pagination', type: 'object', description: '分页请求与响应结构说明',
                                        properties: [
                                            new OA\Property(property: 'description', type: 'string', example: '分页列表接口的 data 字段统一结构'),
                                            new OA\Property(property: 'fields', type: 'object',
                                                properties: [
                                                    new OA\Property(property: 'total', type: 'string', example: 'int，符合条件的总记录数'),
                                                    new OA\Property(property: 'count', type: 'string', example: 'int，当前页返回的记录数'),
                                                    new OA\Property(property: 'perPage', type: 'string', example: 'int，每页条数'),
                                                    new OA\Property(property: 'currentPage', type: 'string', example: 'int，当前页码'),
                                                    new OA\Property(property: 'lastPage', type: 'string', example: 'int，最后一页页码'),
                                                    new OA\Property(property: 'firstItem', type: 'string', example: 'int，当前页第一条序号'),
                                                    new OA\Property(property: 'lastItem', type: 'string', example: 'int，当前页最后一条序号'),
                                                    new OA\Property(property: 'datas', type: 'string', example: 'array，当前页数据列表'),
                                                ]
                                            ),
                                            new OA\Property(property: 'request_params', type: 'object',
                                                properties: [
                                                    new OA\Property(property: 'page', type: 'string', example: 'int，页码，默认 1'),
                                                    new OA\Property(property: 'pagesize', type: 'string', example: 'int，每页条数，默认 15'),
                                                ]
                                            ),
                                        ]
                                    ),
                                ]
                            ),
                        ]
                    )
                ),
            ]
        ),
    ]
    public function index(): JsonResponse
    {
        $notice = [
            'response_format' => [
                'common' => 'HTTP 状态码恒为 200，业务结果看 code 字段：1=成功，0=业务错误；成功与失败响应结构不同，errors/error_flag 仅在失败时返回',
                'success' => [
                    'code' => 'int，恒为 1',
                    'msg' => 'string，整体提示文案，前端可直接弹框展示；成功时一般为 "success"',
                    'data' => 'mixed，业务数据，结构随接口而定；其中的 null 值已由后端递归转为空字符串 ""，前端无需再判空',
                ],
                'failure' => [
                    'code' => 'int，恒为 0',
                    'msg' => 'string，整体错误提示文案',
                    'errors' => 'object，字段级错误明细，键为字段名、值为错误信息数组（如 {"phone": ["手机号格式错误"]}）；无字段错误时为 {}（空对象，不是 null 也不是 []）',
                    'data' => 'mixed，附加数据，一般为空数组 []',
                    'error_flag' => 'string，特殊错误标识，普通业务错误为空字符串 ""；用于区分需要前端特殊处理的场景（如未登录、未绑定微信等，见 error_flags 一节）',
                ],
            ],
            'auth' => [
                'type' => 'Bearer Token（Laravel Sanctum）',
                'header' => 'Authorization: Bearer {token}',
                'how_to_get' => '调用登录接口成功后取 data.token。手机验证码 POST /api/login/phone/login；账号密码 POST /api/login/password/login；邮箱验证码 POST /api/login/email/login；微信小程序 POST /api/login/wechat-mini/login；微信公众号 POST /api/login/wechat-mp/login；微信 App POST /api/login/wechat-app/login；Apple POST /api/login/apple/login；易盾一键 POST /api/login/yidun/login。注意 /api/login/password/register-by-phone 与 register-by-email 是注册接口，只返回用户信息、不返回 token，注册后需再调登录接口',
                'token_format' => 'Sanctum 明文 token 本形为 "{id}|{hash}"，接口返回的 data.token 已去掉 "{id}|" 前缀，直接作为 Bearer 值使用即可；不要自行拼接 id 前缀，也不要重复加 "Bearer"',
                'expiration' => '长期有效：config/sanctum.php 中 expiration=null，不会自动过期，也没有自动续期机制；每次登录签发一条独立 token（令牌名 api），多端登录各自持有、互不顶号',
                'logout' => 'POST /api/user/logout 删除当前请求携带的这条 token，其他端的 token 不受影响；POST /api/user/cancel 注销账号（软删除）后，该账号名下所有 token 立即失效',
                'storage_tips' => 'token 存客户端本地安全存储（App Keychain / 小程序 Storage），随请求注入 header；不要拼进 URL 参数，也不要打印到日志或上报埋点，避免凭证泄露',
                'no_login_behavior' => '当响应 error_flag="no_login" 时，表示未登录或 token 已过期/失效，前端应清除本地 token 并跳转登录页；此时 code=0，HTTP 状态码仍为 200',
                'request_example' => 'Headers: { "Authorization": "Bearer {data.token 原样}", "Accept": "application/json" }',
            ],
            'error_flags' => [
                'no_login' => '未登录或登录已过期（常量 NO_LOGIN）',
                'no_bind_wx' => '当前账号未绑定微信，需先走微信绑定流程（常量 NO_BIND_WX）',
                'no_bind_alipay' => '当前账号未绑定支付宝（常量 NO_BIND_ALIPAY）',
                'no_bind_phone' => '当前账号未绑定手机号（常量 NO_BIND_PHONE）',
            ],
            'pagination' => [
                'description' => '分页列表接口的 data 字段统一为以下结构（参照文章列表 POST /api/sys/articles/list 的实际返回）：',
                'fields' => [
                    'total' => 'int，符合条件的总记录数',
                    'count' => 'int，当前页返回的记录数',
                    'perPage' => 'int，每页条数（请求参数名为 pagesize，默认 15）',
                    'currentPage' => 'int，当前页码（请求参数名为 page，默认 1）',
                    'lastPage' => 'int，最后一页页码；当 currentPage >= lastPage 表示已到最后一页',
                    'firstItem' => 'int，当前页第一条记录在全量结果中的序号（从 1 开始）',
                    'lastItem' => 'int，当前页最后一条记录在全量结果中的序号',
                    'datas' => 'array，当前页数据列表，元素结构随业务接口而定（注意字段名是 datas，不是 list 也不是 data）',
                ],
                'request_params' => [
                    'page' => 'int，页码，默认 1',
                    'pagesize' => 'int，每页条数，默认 15',
                ],
            ],
        ];

        return success('success', $notice);
    }
}
