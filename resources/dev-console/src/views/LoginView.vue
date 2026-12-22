<script setup>
import { reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { showToast } from 'vant';
import { api } from '@/api';
import { useAuthStore } from '@/stores/auth';
import { APP_NAME } from '@/config/app';
import CodeButton from '@/components/CodeButton.vue';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

const tab = ref('password');
const mode = ref('phone');
const submitting = ref(false);
const errorMsg = ref('');
const form = reactive({ account: '', password: '', phone: '', email: '', code: '' });

function finish(data) {
    auth.setLogin(data || {});
    showToast('登录成功');
    const redirect = typeof route.query.redirect === 'string' && route.query.redirect ? route.query.redirect : '/mine';
    router.replace(redirect);
}

async function submitPassword() {
    errorMsg.value = '';
    if (!form.account.trim() || !form.password) return showToast('请输入账号和密码');
    submitting.value = true;
    try {
        const payload = await api.post('/api/login/password/login', { account: form.account.trim(), password: form.password });
        finish(payload.data);
    } catch (e) {
        errorMsg.value = e.message;
        showToast(e.message);
    } finally {
        submitting.value = false;
    }
}

async function submitCode() {
    errorMsg.value = '';
    const target = mode.value === 'phone' ? form.phone.trim() : form.email.trim();
    if (!target) return showToast(mode.value === 'phone' ? '请输入手机号' : '请输入邮箱');
    if (!form.code.trim()) return showToast('请输入验证码');
    submitting.value = true;
    try {
        const body = mode.value === 'phone' ? { phone: target, code: form.code.trim() } : { email: target, code: form.code.trim() };
        const path = mode.value === 'phone' ? '/api/login/phone/login' : '/api/login/email/login';
        const payload = await api.post(path, body);
        finish(payload.data);
    } catch (e) {
        errorMsg.value = e.message;
        showToast(e.message);
    } finally {
        submitting.value = false;
    }
}
</script>

<template>
    <div data-test="login">
        <div class="dc-auth-hero">
            <div class="logo"><van-icon name="logistics" /></div>
            <h2>{{ APP_NAME }}</h2>
            <p>欢迎回来，登录后继续</p>
        </div>

        <van-tabs v-model:active="tab" color="#2b6cf6" title-active-color="#2b6cf6" line-width="24">
            <van-tab title="密码登录" name="password">
                <van-cell-group inset style="margin-top: 12px">
                    <van-field v-model="form.account" label="账号" placeholder="手机号 / 邮箱 / 账号" clearable data-test="login-account" />
                    <van-field v-model="form.password" type="password" label="密码" placeholder="请输入密码" data-test="login-password" />
                </van-cell-group>
                <p v-if="errorMsg" class="dc-form-tip" style="color: #f04438" data-test="form-error">{{ errorMsg }}</p>
                <div class="dc-form-submit">
                    <van-button block round type="primary" :loading="submitting" data-test="login-submit" @click="submitPassword">登录</van-button>
                </div>
            </van-tab>

            <van-tab title="验证码登录" name="code">
                <div class="dc-filter-tabs">
                    <button type="button" class="dc-filter-tab" :class="{ active: mode === 'phone' }" @click="mode = 'phone'">手机号</button>
                    <button type="button" class="dc-filter-tab" :class="{ active: mode === 'email' }" @click="mode = 'email'">邮箱</button>
                </div>
                <van-cell-group inset>
                    <van-field v-if="mode === 'phone'" v-model="form.phone" label="手机号" placeholder="未注册手机号自动注册" clearable data-test="login-phone" />
                    <van-field v-else v-model="form.email" label="邮箱" placeholder="请输入邮箱" clearable data-test="login-email" />
                    <van-field v-model="form.code" label="验证码" placeholder="请输入验证码" data-test="login-code">
                        <template #button>
                            <CodeButton :type="mode" :target="mode === 'phone' ? form.phone : form.email" />
                        </template>
                    </van-field>
                </van-cell-group>
                <p v-if="errorMsg" class="dc-form-tip" style="color: #f04438" data-test="form-error">{{ errorMsg }}</p>
                <div class="dc-form-submit">
                    <van-button block round type="primary" :loading="submitting" data-test="login-submit" @click="submitCode">登录 / 注册</van-button>
                </div>
            </van-tab>
        </van-tabs>

        <div class="dc-form-links">
            <span data-test="go-register" @click="router.push('/register')">注册账号</span>
            <span data-test="go-forgot" @click="router.push('/forgot-password')">忘记密码</span>
        </div>
    </div>
</template>
