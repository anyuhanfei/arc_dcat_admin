<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { showToast } from 'vant';
import { api } from '@/api';
import CodeButton from '@/components/CodeButton.vue';

const router = useRouter();
const submitting = ref(false);
const errorMsg = ref('');
const form = reactive({ old_email: '', old_code: '', new_email: '', new_code: '' });

async function submit() {
    errorMsg.value = '';
    if (!form.old_email || !form.old_code) return showToast('请填写旧邮箱和验证码');
    if (!form.new_email || !form.new_code) return showToast('请填写新邮箱和验证码');
    submitting.value = true;
    try {
        await api.post('/api/user/email/update', { ...form });
        showToast('邮箱已换绑');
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
    <div data-test="change-email">
        <div class="dc-form-wrap">
            <van-cell-group inset title="旧邮箱">
                <van-field v-model="form.old_email" label="邮箱" placeholder="当前绑定的邮箱" clearable data-test="cem-old" />
                <van-field v-model="form.old_code" label="验证码" placeholder="旧邮箱验证码" data-test="cem-old-code">
                    <template #button><CodeButton type="email" :target="form.old_email" /></template>
                </van-field>
            </van-cell-group>
            <van-cell-group inset title="新邮箱" style="margin-top: 12px">
                <van-field v-model="form.new_email" label="邮箱" placeholder="要绑定的新邮箱" clearable data-test="cem-new" />
                <van-field v-model="form.new_code" label="验证码" placeholder="新邮箱验证码" data-test="cem-new-code">
                    <template #button><CodeButton type="email" :target="form.new_email" /></template>
                </van-field>
            </van-cell-group>
            <p class="dc-form-tip">接口：/api/user/email/update（旧邮箱 + 新邮箱一步验证版）。</p>
            <p v-if="errorMsg" class="dc-form-tip" style="color: #f04438" data-test="form-error">{{ errorMsg }}</p>
            <div class="dc-form-submit">
                <van-button block round type="primary" :loading="submitting" data-test="cem-submit" @click="submit">换绑邮箱</van-button>
            </div>
        </div>
    </div>
</template>
