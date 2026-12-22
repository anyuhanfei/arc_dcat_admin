<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { showToast } from 'vant';
import { api } from '@/api';
import { useAuthStore } from '@/stores/auth';
import CodeButton from '@/components/CodeButton.vue';

const router = useRouter();
const auth = useAuthStore();

const mode = ref('phone');
const submitting = ref(false);
const errorMsg = ref('');
const form = reactive({ account: '', password: '', password_confirmation: '', phone: '', email: '', code: '' });

async function submit() {
    errorMsg.value = '';
    if (!form.account.trim() || !form.password) return showToast('请输入账号和密码');
    if (form.password !== form.password_confirmation) return showToast('两次输入的密码不一致');
    if (mode.value === 'phone' && !form.phone.trim()) return showToast('请输入手机号');
    if (mode.value === 'email' && !form.email.trim()) return showToast('请输入邮箱');
    if (!form.code.trim()) return showToast('请输入验证码');
    submitting.value = true;
    try {
        const path = mode.value === 'phone' ? '/api/login/password/register-by-phone' : '/api/login/password/register-by-email';
        const body =
            mode.value === 'phone'
                ? { account: form.account.trim(), password: form.password, password_confirmation: form.password_confirmation, phone: form.phone.trim(), code: form.code.trim() }
                : { account: form.account.trim(), password: form.password, password_confirmation: form.password_confirmation, email: form.email.trim(), code: form.code.trim() };
        const payload = await api.post(path, body);
        auth.setLogin(payload.data || {});
        showToast('注册成功，已自动登录');
        router.replace('/mine');
    } catch (e) {
        errorMsg.value = e.message + (e.firstError() ? `：${e.firstError()}` : '');
        showToast(e.message);
    } finally {
        submitting.value = false;
    }
}
</script>

<template>
    <div data-test="register">
        <div class="dc-auth-hero" style="padding-bottom: 6px">
            <h2 style="margin-top: 0">注册账号</h2>
            <p>注册成功后直接返回 token，自动登录</p>
        </div>
        <div class="dc-filter-tabs">
            <button type="button" class="dc-filter-tab" :class="{ active: mode === 'phone' }" @click="mode = 'phone'">手机号注册</button>
            <button type="button" class="dc-filter-tab" :class="{ active: mode === 'email' }" @click="mode = 'email'">邮箱注册</button>
        </div>
        <van-cell-group inset>
            <van-field v-model="form.account" label="账号" placeholder="字母开头，4-20 位" clearable data-test="reg-account" />
            <van-field v-model="form.password" type="password" label="密码" placeholder="请输入密码" data-test="reg-password" />
            <van-field v-model="form.password_confirmation" type="password" label="确认密码" placeholder="再次输入密码" data-test="reg-password2" />
            <van-field v-if="mode === 'phone'" v-model="form.phone" label="手机号" placeholder="请输入手机号" clearable data-test="reg-phone" />
            <van-field v-else v-model="form.email" label="邮箱" placeholder="请输入邮箱" clearable data-test="reg-email" />
            <van-field v-model="form.code" label="验证码" placeholder="请输入验证码" data-test="reg-code">
                <template #button>
                    <CodeButton :type="mode" :target="mode === 'phone' ? form.phone : form.email" />
                </template>
            </van-field>
        </van-cell-group>
        <p v-if="errorMsg" class="dc-form-tip" style="color: #f04438" data-test="form-error">{{ errorMsg }}</p>
        <div class="dc-form-submit">
            <van-button block round type="primary" :loading="submitting" data-test="reg-submit" @click="submit">注册</van-button>
        </div>
        <div class="dc-form-links">
            <span @click="router.replace('/login')">已有账号，去登录</span>
        </div>
    </div>
</template>
