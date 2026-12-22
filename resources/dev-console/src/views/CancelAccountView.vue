<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { showToast } from 'vant';
import { api } from '@/api';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const auth = useAuthStore();
const confirmText = ref('');
const submitting = ref(false);
const errorMsg = ref('');

async function submit() {
    errorMsg.value = '';
    if (confirmText.value.trim() !== '注销') return showToast('请输入「注销」两个字确认');
    submitting.value = true;
    try {
        await api.post('/api/user/cancel', {});
        auth.clearToken();
        showToast('账号已注销');
        router.replace('/login');
    } catch (e) {
        errorMsg.value = e.message || '注销失败';
        showToast(e.message || '注销失败');
    } finally {
        submitting.value = false;
    }
}
</script>

<template>
    <div data-test="cancel-account">
        <div class="dc-form-wrap">
            <van-notice-bar wrapable :scrollable="false" color="#f04438" background="#feeceb" text="不可恢复：注销后账号数据与登录态都会失效，只在测试账号上操作。" />
            <van-cell-group inset style="margin-top: 12px">
                <van-field v-model="confirmText" label="确认词" placeholder="输入「注销」两个字" data-test="cancel-text" />
            </van-cell-group>
            <p v-if="errorMsg" class="dc-form-tip" style="color: #f04438" data-test="form-error">{{ errorMsg }}</p>
            <div class="dc-form-submit">
                <van-button block round type="danger" :loading="submitting" data-test="cancel-submit" @click="submit">永久注销</van-button>
            </div>
        </div>
    </div>
</template>
