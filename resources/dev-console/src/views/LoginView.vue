<script setup>
import { computed, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { showToast } from 'vant';
import { api } from '@/api';
import { useAuthStore } from '@/stores/auth';
import CodeButton from '@/components/CodeButton.vue';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

// 与后端 /api/login/* 一一对应的登录方式
const METHODS = {
    password: { title: '账号密码登录', sub: '账号 / 手机号 / 邮箱 + 密码', mode: 'password', endpoint: '/api/login/password/login' },
    phone: { title: '手机号验证码登录', sub: '未注册手机号将自动注册', mode: 'phone', endpoint: '/api/login/phone/login' },
    email: { title: '邮箱验证码登录', sub: '未注册邮箱将自动注册', mode: 'email', endpoint: '/api/login/email/login' },
    'wechat-mini': {
        title: '微信小程序登录',
        sub: 'wx.login 获取的 code 换取登录态',
        mode: 'third',
        fieldLabel: 'wx.login code',
        fieldPlaceholder: 'wx.login 获取的 code',
        endpoint: '/api/login/wechat-mini/login',
        bindEndpoint: '/api/login/wechat-mini/bind-phone',
        thirdParty: true,
    },
    'wechat-mp': {
        title: '微信公众号登录',
        sub: '网页授权回调带回的 code',
        mode: 'third',
        fieldLabel: '网页授权 code',
        fieldPlaceholder: '网页授权获取的 code',
        endpoint: '/api/login/wechat-mp/login',
        bindEndpoint: '/api/login/wechat-mp/bind-phone',
        thirdParty: true,
    },
    'wechat-app': {
        title: '微信 App 登录',
        sub: '微信 SDK 登录回调的 code',
        mode: 'third',
        fieldLabel: '微信 SDK code',
        fieldPlaceholder: '微信 SDK 登录返回的 code',
        endpoint: '/api/login/wechat-app/login',
        bindEndpoint: '/api/login/wechat-app/bind-phone',
        thirdParty: true,
    },
    apple: {
        title: 'Apple 登录',
        sub: 'Apple 返回的 identity_token',
        mode: 'third',
        fieldLabel: 'identity_token',
        fieldPlaceholder: 'Apple 返回的身份令牌（未注册将自动注册）',
        endpoint: '/api/login/apple/login',
        bindEndpoint: '/api/login/apple/bind-phone',
        thirdParty: true,
    },
    yidun: {
        title: '网易易盾一键登录',
        sub: '易盾客户端 SDK 返回的 token 与 accessToken',
        mode: 'yidun',
        endpoint: '/api/login/yidun/login',
        thirdParty: true,
    },
};

const method = computed(() => METHODS[route.params.method] || null);
const submitting = ref(false);
const errorMsg = ref('');
const form = reactive({ account: '', password: '', phone: '', email: '', code: '', third: '', token: '', access_token: '' });
const pendingBind = ref(false);
const bindForm = reactive({ phone: '', code: '' });
const binding = ref(false);

watch(
    () => route.params.method,
    () => {
        if (route.name !== 'login-method') return;
        if (!method.value) {
            router.replace({ name: 'login', query: route.query });
            return;
        }
        route.meta.title = method.value.title;
        document.title = `${method.value.title} · App 预览台`;
        errorMsg.value = '';
        pendingBind.value = false;
        bindForm.phone = '';
        bindForm.code = '';
        Object.keys(form).forEach((k) => (form[k] = ''));
    },
    { immediate: true }
);

function redirectAfterLogin() {
    const r = typeof route.query.redirect === 'string' && route.query.redirect ? route.query.redirect : '/mine';
    router.replace(r);
}

async function finish(data) {
    auth.setLogin(data || {});
    if (method.value.thirdParty && !data?.user?.phone) {
        pendingBind.value = true;
        showToast('登录成功，建议绑定手机号');
        return;
    }
    showToast('登录成功');
    redirectAfterLogin();
}

async function submit() {
    errorMsg.value = '';
    const m = method.value;
    if (!m) return;
    let body = {};
    if (m.mode === 'password') {
        if (!form.account.trim() || !form.password) return showToast('请输入账号和密码');
        body = { account: form.account.trim(), password: form.password };
    } else if (m.mode === 'phone') {
        if (!form.phone.trim()) return showToast('请输入手机号');
        if (!form.code.trim()) return showToast('请输入验证码');
        body = { phone: form.phone.trim(), code: form.code.trim() };
    } else if (m.mode === 'email') {
        if (!form.email.trim()) return showToast('请输入邮箱');
        if (!form.code.trim()) return showToast('请输入验证码');
        body = { email: form.email.trim(), code: form.code.trim() };
    } else if (m.mode === 'third') {
        if (!form.third.trim()) return showToast(`请输入${m.fieldLabel}`);
        body = route.params.method === 'apple' ? { identity_token: form.third.trim() } : { code: form.third.trim() };
    } else if (m.mode === 'yidun') {
        if (!form.token.trim() || !form.access_token.trim()) return showToast('请输入 token 和 accessToken');
        body = { token: form.token.trim(), access_token: form.access_token.trim() };
    }
    submitting.value = true;
    try {
        const payload = await api.post(m.endpoint, body);
        await finish(payload.data);
    } catch (e) {
        errorMsg.value = e.message + (e.firstError() ? `：${e.firstError()}` : '');
        showToast(e.message);
    } finally {
        submitting.value = false;
    }
}

async function submitBind() {
    errorMsg.value = '';
    if (!bindForm.phone.trim()) return showToast('请输入手机号');
    if (!bindForm.code.trim()) return showToast('请输入验证码');
    binding.value = true;
    try {
        const payload = await api.post(method.value.bindEndpoint, { phone: bindForm.phone.trim(), code: bindForm.code.trim() });
        auth.setLogin(payload.data || {});
        showToast('手机号绑定成功');
        pendingBind.value = false;
        redirectAfterLogin();
    } catch (e) {
        errorMsg.value = e.message + (e.firstError() ? `：${e.firstError()}` : '');
        showToast(e.message);
    } finally {
        binding.value = false;
    }
}

function skipBind() {
    pendingBind.value = false;
    redirectAfterLogin();
}

function go(path) {
    router.push({ path, query: route.query });
}
</script>

<template>
    <div data-test="login-form" v-if="method">
        <div class="dc-auth-hero">
            <div class="logo"><van-icon name="logistics" /></div>
            <h2>{{ method.title }}</h2>
            <p>{{ method.sub }}</p>
        </div>

        <!-- 三方登录成功但未绑手机号：引导绑定（可跳过） -->
        <template v-if="pendingBind">
            <van-notice-bar
                wrapable
                :scrollable="false"
                color="#1d4ed8"
                background="#eef4ff"
                text="该账号尚未绑定手机号，绑定后可跨设备登录；也可以先跳过进入 App。"
                data-test="bind-notice"
            />
            <van-cell-group inset style="margin-top: 12px">
                <van-field v-model="bindForm.phone" type="tel" label="手机号" placeholder="请输入要绑定的手机号" clearable data-test="bind-phone" />
                <van-field v-model="bindForm.code" label="验证码" placeholder="短信验证码" data-test="bind-code">
                    <template #button><CodeButton type="sms" :target="bindForm.phone" /></template>
                </van-field>
            </van-cell-group>
            <p v-if="errorMsg" class="dc-form-tip" style="color: #f04438" data-test="form-error">{{ errorMsg }}</p>
            <div class="dc-form-submit">
                <van-button block round type="primary" :loading="binding" data-test="bind-submit" @click="submitBind">绑定手机号</van-button>
            </div>
            <div class="dc-form-links">
                <span data-test="bind-skip" @click="skipBind">暂不绑定，直接进入</span>
            </div>
        </template>

        <template v-else>
            <van-cell-group inset>
                <template v-if="method.mode === 'password'">
                    <van-field v-model="form.account" label="账号" placeholder="手机号 / 邮箱 / 账号" clearable data-test="login-account" />
                    <van-field v-model="form.password" type="password" label="密码" placeholder="请输入密码" data-test="login-password" />
                </template>
                <template v-else-if="method.mode === 'phone'">
                    <van-field v-model="form.phone" type="tel" label="手机号" placeholder="未注册手机号自动注册" clearable data-test="login-phone" />
                    <van-field v-model="form.code" label="验证码" placeholder="短信验证码" data-test="login-code">
                        <template #button><CodeButton type="sms" :target="form.phone" /></template>
                    </van-field>
                </template>
                <template v-else-if="method.mode === 'email'">
                    <van-field v-model="form.email" type="email" label="邮箱" placeholder="请输入邮箱" clearable data-test="login-email" />
                    <van-field v-model="form.code" label="验证码" placeholder="邮箱验证码" data-test="login-code">
                        <template #button><CodeButton type="email" :target="form.email" /></template>
                    </van-field>
                </template>
                <template v-else-if="method.mode === 'third'">
                    <van-field v-model="form.third" :label="method.fieldLabel" :placeholder="method.fieldPlaceholder" clearable data-test="login-third-code" />
                </template>
                <template v-else-if="method.mode === 'yidun'">
                    <van-field v-model="form.token" label="token" placeholder="易盾 SDK 返回的 token" clearable data-test="login-yidun-token" />
                    <van-field v-model="form.access_token" label="accessToken" placeholder="易盾 SDK 返回的 accessToken" clearable data-test="login-yidun-access" />
                </template>
            </van-cell-group>

            <p class="dc-form-tip">接口：<code class="dc-kv-key">{{ method.endpoint }}</code></p>
            <p v-if="errorMsg" class="dc-form-tip" style="color: #f04438" data-test="form-error">{{ errorMsg }}</p>
            <div class="dc-form-submit">
                <van-button block round type="primary" :loading="submitting" data-test="login-submit" @click="submit">
                    {{ method.mode === 'phone' || method.mode === 'email' ? '登录 / 注册' : '登录' }}
                </van-button>
            </div>
        </template>

        <div class="dc-form-links">
            <span data-test="back-login-methods" @click="router.replace({ name: 'login', query: route.query })">切换其他登录方式</span>
            <span data-test="go-register" @click="go('/register')">注册账号</span>
            <span data-test="go-forgot" @click="go('/forgot-password')">忘记密码</span>
        </div>
    </div>
</template>
