<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { showToast } from 'vant';
import { api } from '@/api';
import CodeButton from '@/components/CodeButton.vue';

const router = useRouter();
const submitting = ref(false);
const errorMsg = ref('');
const form = reactive({ old_phone: '', old_code: '', new_phone: '', new_code: '' });

async function submit() {
    errorMsg.value = '';
    if (!form.old_phone || !form.old_code) return showToast('请填写旧手机号和验证码');
    if (!form.new_phone || !form.new_code) return showToast('请填写新手机号和验证码');
    submitting.value = true;
    try {
        await api.post('/api/user/phone/update', { ...form });
        showToast('手机号已换绑');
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
    <div data-test="change-phone">
        <div class="dc-form-wrap">
            <van-cell-group inset title="旧手机号">
                <van-field v-model="form.old_phone" type="tel" label="手机号" placeholder="当前绑定的手机号" clearable data-test="cph-old" />
                <van-field v-model="form.old_code" label="验证码" placeholder="旧手机验证码" data-test="cph-old-code">
                    <template #button><CodeButton type="sms" :target="form.old_phone" /></template>
                </van-field>
            </van-cell-group>
            <van-cell-group inset title="新手机号" style="margin-top: 12px">
                <van-field v-model="form.new_phone" type="tel" label="手机号" placeholder="要绑定的新手机号" clearable data-test="cph-new" />
                <van-field v-model="form.new_code" label="验证码" placeholder="新手机验证码" data-test="cph-new-code">
                    <template #button><CodeButton type="sms" :target="form.new_phone" /></template>
                </van-field>
            </van-cell-group>
            <p class="dc-form-tip">接口：/api/user/phone/update（旧手机 + 新手机一步验证版）。</p>
            <p v-if="errorMsg" class="dc-form-tip" style="color: #f04438" data-test="form-error">{{ errorMsg }}</p>
            <div class="dc-form-submit">
                <van-button block round type="primary" :loading="submitting" data-test="cph-submit" @click="submit">换绑手机号</van-button>
            </div>
        </div>
    </div>
</template>
