<script setup>
import { onUnmounted, ref } from 'vue';
import { showToast } from 'vant';
import { api } from '@/api';
import { isEmail, isPhone } from '@/utils/format';

const props = defineProps({
    type: { type: String, default: 'sms' }, // sms | email
    target: { type: String, default: '' },
});
const emit = defineEmits(['sent']);

const counting = ref(0);
const sending = ref(false);
let timer = null;

function tick() {
    timer = setTimeout(() => {
        counting.value -= 1;
        if (counting.value > 0) tick();
    }, 1000);
}

async function send() {
    if (sending.value || counting.value > 0) return;
    const t = String(props.target || '').trim();
    if (props.type === 'sms' && !isPhone(t)) return showToast('请输入正确的手机号');
    if (props.type === 'email' && !isEmail(t)) return showToast('请输入正确的邮箱');
    sending.value = true;
    try {
        const path = props.type === 'sms' ? '/api/sms/send' : '/api/email/send';
        const payload = await api.post(path, props.type === 'sms' ? { phone: t } : { email: t });
        showToast(payload.msg && payload.msg !== 'success' ? payload.msg : '验证码已发送');
        counting.value = 60;
        tick();
        emit('sent');
    } catch (e) {
        showToast(e.message || '发送失败');
    } finally {
        sending.value = false;
    }
}

onUnmounted(() => clearTimeout(timer));
</script>

<template>
    <van-button size="small" round plain type="primary" class="dc-code-btn" :disabled="counting > 0 || sending" :loading="sending" data-test="send-code" @click="send">
        {{ counting > 0 ? `${counting}s 后重发` : '获取验证码' }}
    </van-button>
</template>
