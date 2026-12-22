<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { showToast } from 'vant';
import { api } from '@/api';

const router = useRouter();
const submitting = ref(false);
const errorMsg = ref('');
const form = reactive({ old_password: '', password: '', password_confirmation: '' });

async function submit() {
    errorMsg.value = '';
    if (!form.old_password) return showToast('请输入旧密码');
    if (!form.password) return showToast('请输入新密码');
    if (form.password !== form.password_confirmation) return showToast('两次输入的新密码不一致');
    submitting.value = true;
    try {
        await api.post('/api/user/password/old/update', { ...form });
        showToast('密码已修改');
        router.back();
    } catch (e) {
        errorMsg.value = e.message + (e.firstError() ? `：${e.firstError()}` : '');
        showToast(e.message);
    } finally {
        submitting.value = false;
    }
}
</script>

<template>
    <div data-test="change-password">
        <div class="dc-form-wrap">
            <van-cell-group inset>
                <van-field v-model="form.old_password" type="password" label="旧密码" placeholder="请输入旧密码" data-test="cp-old" />
                <van-field v-model="form.password" type="password" label="新密码" placeholder="请输入新密码" data-test="cp-new" />
                <van-field v-model="form.password_confirmation" type="password" label="确认新密码" placeholder="再次输入新密码" data-test="cp-confirm" />
            </van-cell-group>
            <p class="dc-form-tip">接口：/api/user/password/old/update（旧密码一步验证版）。</p>
            <p v-if="errorMsg" class="dc-form-tip" style="color: #f04438" data-test="form-error">{{ errorMsg }}</p>
            <div class="dc-form-submit">
                <van-button block round type="primary" :loading="submitting" data-test="cp-submit" @click="submit">修改密码</van-button>
            </div>
        </div>
    </div>
</template>
