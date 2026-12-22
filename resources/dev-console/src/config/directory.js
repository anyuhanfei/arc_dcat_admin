// 页面目录树（左侧导航）：所有页面按分组层级列出，详情类页面需要动态参数，点击先进入对应列表
export const PAGE_TREE = [
    {
        key: 'main',
        title: '主 Tab',
        children: [
            { key: 'home', title: '首页', path: '/' },
            { key: 'messages', title: '消息', path: '/messages' },
            { key: 'message-detail', title: '消息详情', path: '/messages', badge: '详情', note: '动态参数页：点击进入消息列表后选择一条消息' },
            { key: 'services', title: '服务', path: '/services' },
            { key: 'mine', title: '我的', path: '/mine' },
        ],
    },
    {
        key: 'auth',
        title: '登录与注册',
        children: [
            { key: 'login', title: '选择登录方式', path: '/login' },
            {
                key: 'login-basic',
                title: '账号与验证码',
                children: [
                    { key: 'login-password', title: '账号密码登录', path: '/login/password' },
                    { key: 'login-phone', title: '手机号验证码登录', path: '/login/phone' },
                    { key: 'login-email', title: '邮箱验证码登录', path: '/login/email' },
                ],
            },
            {
                key: 'login-third',
                title: '第三方登录',
                children: [
                    { key: 'login-wechat-mini', title: '微信小程序登录', path: '/login/wechat-mini' },
                    { key: 'login-wechat-mp', title: '微信公众号登录', path: '/login/wechat-mp' },
                    { key: 'login-wechat-app', title: '微信 App 登录', path: '/login/wechat-app' },
                    { key: 'login-apple', title: 'Apple 登录', path: '/login/apple' },
                ],
            },
            {
                key: 'login-onekey',
                title: '一键登录',
                children: [{ key: 'login-yidun', title: '网易易盾一键登录', path: '/login/yidun' }],
            },
            { key: 'register', title: '注册账号', path: '/register' },
            { key: 'forgot', title: '找回密码', path: '/forgot-password' },
        ],
    },
    {
        key: 'content',
        title: '内容与帮助',
        children: [
            { key: 'articles', title: '资讯列表', path: '/articles' },
            { key: 'article-detail', title: '资讯详情', path: '/articles', badge: '详情', note: '动态参数页：点击进入资讯列表后选择一篇资讯' },
            { key: 'notices', title: '公告列表', path: '/notices' },
            { key: 'notice-detail', title: '公告详情', path: '/notices', badge: '详情', note: '动态参数页：点击进入公告列表后选择一条公告' },
            { key: 'faq', title: '常见问题分类', path: '/faq' },
            { key: 'faq-questions', title: '问题列表', path: '/faq', badge: '详情', note: '动态参数页：点击进入分类后选择分类' },
            { key: 'agreements', title: '协议与政策', path: '/agreements' },
            { key: 'agreement-detail', title: '协议详情', path: '/agreements', badge: '详情', note: '动态参数页：点击进入协议列表后选择一份协议' },
        ],
    },
    {
        key: 'security',
        title: '账号安全',
        children: [
            { key: 'security', title: '账号安全', path: '/security' },
            {
                key: 'security-password',
                title: '修改密码',
                children: [
                    { key: 'sec-password-old-update', title: '旧密码 · 一步验证版', path: '/security/password/old-update' },
                    { key: 'sec-password-old-two-step', title: '旧密码 · 两步验证版', path: '/security/password/old-two-step' },
                    { key: 'sec-password-phone-update', title: '手机验证码 · 一步验证版', path: '/security/password/phone-update' },
                    { key: 'sec-password-phone-two-step', title: '手机验证码 · 两步验证版', path: '/security/password/phone-two-step' },
                    { key: 'sec-password-email-update', title: '邮箱验证码 · 一步验证版', path: '/security/password/email-update' },
                    { key: 'sec-password-email-two-step', title: '邮箱验证码 · 两步验证版', path: '/security/password/email-two-step' },
                ],
            },
            {
                key: 'security-phone',
                title: '换绑手机号',
                children: [
                    { key: 'sec-phone-update', title: '一步验证版', path: '/security/phone/update' },
                    { key: 'sec-phone-two-step', title: '两步验证版', path: '/security/phone/two-step' },
                    { key: 'sec-phone-update-new', title: '不验证旧手机号版', path: '/security/phone/update-new', badge: '不验证' },
                ],
            },
            {
                key: 'security-email',
                title: '换绑邮箱',
                children: [
                    { key: 'sec-email-update', title: '一步验证版', path: '/security/email/update' },
                    { key: 'sec-email-two-step', title: '两步验证版', path: '/security/email/two-step' },
                    { key: 'sec-email-update-new', title: '不验证旧邮箱版', path: '/security/email/update-new', badge: '不验证' },
                ],
            },
            { key: 'profile-edit', title: '编辑资料', path: '/profile/edit' },
            { key: 'security-cancel', title: '注销账号', path: '/security/cancel' },
        ],
    },
    {
        key: 'mine-services',
        title: '我的服务',
        children: [
            { key: 'feedback', title: '我的反馈', path: '/feedback' },
            { key: 'feedback-new', title: '提交反馈', path: '/feedback/new' },
            { key: 'feedback-detail', title: '反馈详情', path: '/feedback', badge: '详情', note: '动态参数页：点击进入反馈列表后选择一条反馈' },
        ],
    },
    {
        key: 'dev',
        title: '设置与开发者',
        children: [
            { key: 'configs', title: '系统配置', path: '/configs' },
            { key: 'docs', title: '对接须知', path: '/docs' },
            { key: 'app-version', title: 'App 版本', path: '/app-version' },
            { key: 'devtools', title: '全部接口调试', path: '/devtools' },
            { key: 'api-call', title: '接口调用调试', path: '/devtools', badge: '详情', note: '动态参数页：点击进入全部接口后选择一个接口' },
        ],
    },
];

// 统计目录中的页面节点数与分组 key
export function walkTree(nodes, fn, depth = 0) {
    nodes.forEach((n) => {
        fn(n, depth);
        if (Array.isArray(n.children)) walkTree(n.children, fn, depth + 1);
    });
}
