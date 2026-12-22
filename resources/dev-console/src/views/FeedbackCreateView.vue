<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { showToast } from 'vant';
import { api } from '@/api';
import ImagePicker from '@/components/ImagePicker.vue';

const router = useRouter();
const submitting = ref(false);
const errorMsg = ref('');
const images = ref([]);
const form = reactive({ title: '', content: '', contact_name: '', contact_phone: '' });

async function submit() {
    errorMsg.value = '';
    if (!form.title.trim()) return showToast('请输入标题');
    if (!form.content.trim()) return showToast('请输入反馈内容');
    if (!form.contact_name.trim()) return showToast('请输入联系人');
    if (!form.contact_phone.trim()) return showToast('请输入联系手机号');
    submitting.value = true;
    try {
        await api.post('/api/feedback/submit', {
            title: form.title.trim(),
            content: form.content.trim(),
            images: images.value.map((i) => i.path).filter(Boolean),
            contact_name: form.contact_name.trim(),
            contact_phone: form.contact_phone.trim(),
        });
        showToast('提交成功');
        router.replace('/feedback');
    } catch (e) {
        errorMsg.value = e.message + (e.firstError() ? `：${e.firstError()}` : '');
        showToast(e.message);
    } finally {
        submitting.value = false;
    }
}
</script>

<template>
    <div data-test="feedback-create">
        <div class="dc-form-wrap">
            <van-cell-group inset>
                <van-field v-model="form.title" label="标题" placeholder="一句话描述问题" required clearable data-test="fb-title" />
                <van-field v-model="form.content" type="textarea" rows="4" autosize label="内容" placeholder="详细描述遇到的问题或建议" required data-test="fb-content" />
                <van-field label="图片" :border="false">
                    <template #input>
                        <ImagePicker v-model="images" :max="3" />
                    </template>
                </van-field>
                <van-field v-model="form.contact_name" label="联系人" placeholder="请输入联系人" required clearable data-test="fb-name" />
                <van-field v-model="form.contact_phone" type="tel" label="联系手机" placeholder="请输入手机号" required clearable data-test="fb-phone" />
            </van-cell-group>
            <p v-if="errorMsg" class="dc-form-tip" style="color: #f04438" data-test="form-error">{{ errorMsg }}</p>
            <div class="dc-form-submit">
                <van-button block round type="primary" :loading="submitting" data-test="fb-submit" @click="submit">提交</van-button>
            </div>
        </div>
    </div>
</template>
