// 账号安全接口清单：修改密码 / 换绑手机号 / 换绑邮箱 的全部版本（一步验证 / 两步验证 / 不验证旧方式）

const f = (name, label, opts = {}) => ({
    name,
    label,
    type: 'text',
    placeholder: '',
    required: true,
    ...opts,
});

const verifyTokenField = f('verify_token', '验证标识', {
    readonly: true,
    placeholder: '第一步验证成功后自动填入',
    tip: '第一步接口返回的 data.verify_token，原样提交',
});

const newPasswordFields = [
    f('password', '新密码', { type: 'password', placeholder: '至少 6 位', test: 'new-password' }),
    f('password_confirmation', '确认新密码', { type: 'password', placeholder: '再次输入新密码', test: 'confirm-password' }),
];

export const SECURITY_GROUPS = [
    {
        key: 'password',
        title: '修改密码',
        items: [
            {
                key: 'old-update',
                label: '旧密码 · 一步验证版',
                desc: '旧密码 + 新密码，一次请求完成',
                endpoint: '/api/user/password/old/update',
                steps: [{ title: '填写旧密码与新密码', fields: [f('old_password', '旧密码', { type: 'password', test: 'old-password' }), ...newPasswordFields] }],
            },
            {
                key: 'old-two-step',
                label: '旧密码 · 两步验证版',
                desc: '先验证旧密码拿 verify_token，再提交新密码',
                steps: [
                    { title: '第一步：验证旧密码', endpoint: '/api/user/password/old/verify', fields: [f('old_password', '旧密码', { type: 'password', test: 'old-password' })] },
                    { title: '第二步：设置新密码', endpoint: '/api/user/password/old/change', fields: [verifyTokenField, ...newPasswordFields] },
                ],
            },
            {
                key: 'phone-update',
                label: '手机验证码 · 一步验证版',
                desc: '手机验证码 + 新密码，一次请求完成',
                endpoint: '/api/user/password/phone/update',
                steps: [
                    {
                        title: '填写手机验证码与新密码',
                        fields: [
                            f('phone', '手机号', { type: 'tel', defaultFrom: 'phone', placeholder: '默认当前账号手机号', code: 'sms', codeTarget: 'phone' }),
                            f('code', '验证码', { placeholder: '短信验证码', test: 'code' }),
                            ...newPasswordFields,
                        ],
                    },
                ],
            },
            {
                key: 'phone-two-step',
                label: '手机验证码 · 两步验证版',
                desc: '先验证手机验证码，再用 verify_token 设置新密码',
                steps: [
                    {
                        title: '第一步：验证手机号',
                        endpoint: '/api/user/password/phone/verify',
                        fields: [
                            f('phone', '手机号', { type: 'tel', defaultFrom: 'phone', placeholder: '默认当前账号手机号', code: 'sms', codeTarget: 'phone' }),
                            f('code', '验证码', { placeholder: '短信验证码', test: 'code' }),
                        ],
                    },
                    { title: '第二步：设置新密码', endpoint: '/api/user/password/phone/change', fields: [verifyTokenField, ...newPasswordFields] },
                ],
            },
            {
                key: 'email-update',
                label: '邮箱验证码 · 一步验证版',
                desc: '邮箱验证码 + 新密码，一次请求完成',
                endpoint: '/api/user/password/email/update',
                steps: [
                    {
                        title: '填写邮箱验证码与新密码',
                        fields: [
                            f('email', '邮箱', { type: 'email', defaultFrom: 'email', placeholder: '默认当前账号邮箱', code: 'email', codeTarget: 'email' }),
                            f('code', '验证码', { placeholder: '邮箱验证码', test: 'code' }),
                            ...newPasswordFields,
                        ],
                    },
                ],
            },
            {
                key: 'email-two-step',
                label: '邮箱验证码 · 两步验证版',
                desc: '先验证邮箱验证码，再用 verify_token 设置新密码',
                steps: [
                    {
                        title: '第一步：验证邮箱',
                        endpoint: '/api/user/password/email/verify',
                        fields: [
                            f('email', '邮箱', { type: 'email', defaultFrom: 'email', placeholder: '默认当前账号邮箱', code: 'email', codeTarget: 'email' }),
                            f('code', '验证码', { placeholder: '邮箱验证码', test: 'code' }),
                        ],
                    },
                    { title: '第二步：设置新密码', endpoint: '/api/user/password/email/change', fields: [verifyTokenField, ...newPasswordFields] },
                ],
            },
        ],
    },
    {
        key: 'phone',
        title: '换绑手机号',
        items: [
            {
                key: 'update',
                label: '一步验证版',
                desc: '旧手机号验证码 + 新手机号验证码，一次请求完成',
                endpoint: '/api/user/phone/update',
                steps: [
                    {
                        title: '填写旧手机号与新手机号',
                        fields: [
                            f('old_phone', '旧手机号', { type: 'tel', defaultFrom: 'phone', placeholder: '当前绑定的手机号', code: 'sms', codeTarget: 'old_phone' }),
                            f('old_code', '旧手机验证码', { placeholder: '旧手机验证码', test: 'old-code' }),
                            f('new_phone', '新手机号', { type: 'tel', placeholder: '要绑定的新手机号', code: 'sms', codeTarget: 'new_phone' }),
                            f('new_code', '新手机验证码', { placeholder: '新手机验证码', test: 'new-code' }),
                        ],
                    },
                ],
            },
            {
                key: 'two-step',
                label: '两步验证版',
                desc: '先验证旧手机号拿 verify_token，再提交新手机号',
                steps: [
                    {
                        title: '第一步：验证旧手机号',
                        endpoint: '/api/user/phone/verify-old',
                        fields: [
                            f('old_phone', '旧手机号', { type: 'tel', defaultFrom: 'phone', placeholder: '当前绑定的手机号', code: 'sms', codeTarget: 'old_phone' }),
                            f('old_code', '旧手机验证码', { placeholder: '旧手机验证码', test: 'old-code' }),
                        ],
                    },
                    {
                        title: '第二步：提交新手机号',
                        endpoint: '/api/user/phone/change',
                        fields: [
                            verifyTokenField,
                            f('new_phone', '新手机号', { type: 'tel', placeholder: '要绑定的新手机号', code: 'sms', codeTarget: 'new_phone' }),
                            f('new_code', '新手机验证码', { placeholder: '新手机验证码', test: 'new-code' }),
                        ],
                    },
                ],
            },
            {
                key: 'update-new',
                label: '不验证旧手机号版',
                desc: '只验证新手机号即可换绑，不校验旧手机号',
                danger: true,
                endpoint: '/api/user/phone/update-new',
                steps: [
                    {
                        title: '填写新手机号',
                        fields: [
                            f('new_phone', '新手机号', { type: 'tel', placeholder: '要绑定的新手机号', code: 'sms', codeTarget: 'new_phone' }),
                            f('new_code', '新手机验证码', { placeholder: '新手机验证码', test: 'new-code' }),
                        ],
                    },
                ],
            },
        ],
    },
    {
        key: 'email',
        title: '换绑邮箱',
        items: [
            {
                key: 'update',
                label: '一步验证版',
                desc: '旧邮箱验证码 + 新邮箱验证码，一次请求完成',
                endpoint: '/api/user/email/update',
                steps: [
                    {
                        title: '填写旧邮箱与新邮箱',
                        fields: [
                            f('old_email', '旧邮箱', { type: 'email', defaultFrom: 'email', placeholder: '当前绑定的邮箱', code: 'email', codeTarget: 'old_email' }),
                            f('old_code', '旧邮箱验证码', { placeholder: '旧邮箱验证码', test: 'old-code' }),
                            f('new_email', '新邮箱', { type: 'email', placeholder: '要绑定的新邮箱', code: 'email', codeTarget: 'new_email' }),
                            f('new_code', '新邮箱验证码', { placeholder: '新邮箱验证码', test: 'new-code' }),
                        ],
                    },
                ],
            },
            {
                key: 'two-step',
                label: '两步验证版',
                desc: '先验证旧邮箱拿 verify_token，再提交新邮箱',
                steps: [
                    {
                        title: '第一步：验证旧邮箱',
                        endpoint: '/api/user/email/verify-old',
                        fields: [
                            f('old_email', '旧邮箱', { type: 'email', defaultFrom: 'email', placeholder: '当前绑定的邮箱', code: 'email', codeTarget: 'old_email' }),
                            f('old_code', '旧邮箱验证码', { placeholder: '旧邮箱验证码', test: 'old-code' }),
                        ],
                    },
                    {
                        title: '第二步：提交新邮箱',
                        endpoint: '/api/user/email/change',
                        fields: [
                            verifyTokenField,
                            f('new_email', '新邮箱', { type: 'email', placeholder: '要绑定的新邮箱', code: 'email', codeTarget: 'new_email' }),
                            f('new_code', '新邮箱验证码', { placeholder: '新邮箱验证码', test: 'new-code' }),
                        ],
                    },
                ],
            },
            {
                key: 'update-new',
                label: '不验证旧邮箱版',
                desc: '只验证新邮箱即可换绑，不校验旧邮箱',
                danger: true,
                endpoint: '/api/user/email/update-new',
                steps: [
                    {
                        title: '填写新邮箱',
                        fields: [
                            f('new_email', '新邮箱', { type: 'email', placeholder: '要绑定的新邮箱', code: 'email', codeTarget: 'new_email' }),
                            f('new_code', '新邮箱验证码', { placeholder: '新邮箱验证码', test: 'new-code' }),
                        ],
                    },
                ],
            },
        ],
    },
];

export function findSecurityGroup(key) {
    return SECURITY_GROUPS.find((g) => g.key === key) || null;
}

export function findSecurityMethod(groupKey, methodKey) {
    const group = findSecurityGroup(groupKey);
    if (!group) return null;
    const method = group.items.find((i) => i.key === methodKey);
    return method ? { group, method } : null;
}
