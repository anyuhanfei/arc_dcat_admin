<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { showToast } from 'vant';
import { api } from '@/api';
import CodeButton from '@/components/CodeButton.vue';

const router = useRouter();
const mode = ref('phone');
const submitting = ref(false);
const errorMsg = ref('');
const form = reactive({ phone: '', email: '', code: '', password: '', password_confirmation: '' });

async function submit() {
    errorMsg.value = '';
    const target = mode.value === 'phone' ? form.phone.trim() : form.email.trim();
    if (!target) return showToast(mode.value === 'phone' ? '请输入手机号' : '请输入邮箱');
    if (!form.code.trim()) return showToast('请输入验证码');
    if (!form.password) return showToast('请输入新密码');
    if (form.password !== form.password_confirmation) return showToast('两次输入的密码不一致');
    submitting.value = true;
    try {
        const path = mode.value === 'phone' ? '/api/login/forgot-password/phone' : '/api/login/forgot-password/email';
        const body =
            mode.value === 'phone'
                ? { phone: target, code: form.code.trim(), password: form.password, password_confirmation: form.password_confirmation }
                : { email: target, code: form.code.trim(), password: form.password, password_confirmation: form.password_confirmation };
        await api.post(path, body);
        showToast('密码已重置，请重新登录');
        router.replace('/login');
    } catch (e) {
        errorMsg.value = e.message + (e.firstError() ? `：${e.firstError()}` : '');
        showToast(e.message);
    } finally {
        submitting.value = false;
    }
}
</script>

<template>
    <div data-test="forgot">
        <div class="dc-auth-hero" style="padding-bottom: 6px">
            <h2 style="margin-top: 0">找回密码</h2>
            <p>通过手机号或邮箱验证码重置密码</p>
        </div>
        <div class="dc-filter-tabs">
            <button type="button" class="dc-filter-tab" :class="{ active: mode === 'phone' }" @click="mode = 'phone'">手机号</button>
            <button type="button" class="dc-filter-tab" :class="{ active: mode === 'email' }" @click="mode = 'email'">邮箱</button>
        </div>
        <van-cell-group inset>
            <van-field v-if="mode === 'phone'" v-model="form.phone" label="手机号" placeholder="请输入手机号" clearable data-test="forgot-phone" />
            <van-field v-else v-model="form.email" label="邮箱" placeholder="请输入邮箱" clearable data-test="forgot-email" />
            <van-field v-model="form.code" label="验证码" placeholder="请输入验证码" data-test="forgot-code">
                <template #button>
                    <CodeButton :type="mode" :target="mode === 'phone' ? form.phone : form.email" />
                </template>
            </van-field>
            <van-field v-model="form.password" type="password" label="新密码" placeholder="请输入新密码" data-test="forgot-password" />
            <van-field v-model="form.password_confirmation" type="password" label="确认密码" placeholder="再次输入新密码" data-test="forgot-password2" />
        </van-cell-group>
        <p v-if="errorMsg" class="dc-form-tip" style="color: #f04438" data-test="form-error">{{ errorMsg }}</p>
        <div class="dc-form-submit">
            <van-button block round type="primary" :loading="submitting" data-test="forgot-submit" @click="submit">重置密码</van-button>
        </div>
        <div class="dc-form-links">
            <span @click="router.replace('/login')">返回登录</span>
        </div>
    </div>
</template>
