<script setup>
import { onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { showToast } from 'vant';
import { api } from '@/api';
import { useAuthStore } from '@/stores/auth';
import ImagePicker from '@/components/ImagePicker.vue';
import LoadError from '@/components/LoadError.vue';

const router = useRouter();
const auth = useAuthStore();

const loading = ref(true);
const error = ref('');
const saving = ref(false);
const errorMsg = ref('');
const avatar = ref([]);
const avatarChanged = ref(false);
const showGender = ref(false);
const genderCols = [
    { text: '不修改', value: '' },
    { text: '男', value: '1' },
    { text: '女', value: '2' },
];
const form = reactive({ nickname: '', signature: '', gender: '', birthday: '' });
const orig = reactive({ nickname: '', signature: '', gender: '', birthday: '' });

function genderText(v) {
    if (v === '1') return '男';
    if (v === '2') return '女';
    return '不修改';
}

function fill(user) {
    form.nickname = user.nickname || '';
    form.signature = user.signature || '';
    form.birthday = user.birthday || '';
    form.gender = user.gender === '男' ? '1' : user.gender === '女' ? '2' : '';
    Object.assign(orig, { ...form });
    avatar.value = user.avatar ? [{ path: '', url: user.avatar }] : [];
    avatarChanged.value = false;
}

async function load() {
    loading.value = true;
    error.value = '';
    try {
        const user = await auth.fetchUser(true);
        fill(user || {});
    } catch (e) {
        error.value = e.message || '加载失败';
    } finally {
        loading.value = false;
    }
}

function onAvatar(val) {
    avatar.value = val;
    avatarChanged.value = true;
}

function onGender({ selectedOptions }) {
    form.gender = selectedOptions[0]?.value ?? '';
    showGender.value = false;
}

async function submit() {
    errorMsg.value = '';
    const payload = {};
    if (avatarChanged.value && avatar.value.length && avatar.value[0].path) payload.avatar = avatar.value[0].path;
    if (form.nickname !== orig.nickname) payload.nickname = form.nickname;
    if (form.signature !== orig.signature) payload.signature = form.signature;
    if (form.gender !== orig.gender) payload.gender = Number(form.gender);
    if (form.birthday !== orig.birthday) payload.birthday = form.birthday;
    if (!Object.keys(payload).length) return showToast('没有修改内容');
    saving.value = true;
    try {
        await api.post('/api/user/update', payload);
        await auth.fetchUser(true).catch(() => {});
        showToast('已保存');
        router.back();
    } catch (e) {
        errorMsg.value = e.message + (e.firstError() ? `：${e.firstError()}` : '');
        showToast(e.message);
    } finally {
        saving.value = false;
    }
}

onMounted(load);
</script>

<template>
    <div data-test="profile-edit">
        <LoadError v-if="error" :message="error" @retry="load" />
        <div v-else-if="loading" class="dc-page"><van-skeleton title :row="5" /></div>
        <div v-else class="dc-form-wrap">
            <van-cell-group inset>
                <van-field label="头像" :border="false">
                    <template #input>
                        <ImagePicker :model-value="avatar" :max="1" @update:model-value="onAvatar" />
                    </template>
                </van-field>
                <van-field v-model="form.nickname" label="昵称" placeholder="请输入昵称" clearable maxlength="50" data-test="pf-nickname" />
                <van-field v-model="form.signature" label="个性签名" placeholder="一句话介绍自己" clearable maxlength="255" data-test="pf-signature" />
                <van-field :model-value="genderText(form.gender)" label="性别" is-link readonly placeholder="不修改" data-test="pf-gender" @click="showGender = true" />
                <van-field v-model="form.birthday" label="生日" placeholder="YYYY-MM-DD，如 1998-06-15" clearable data-test="pf-birthday" />
            </van-cell-group>
            <p class="dc-form-tip">只提交改动过的字段；头像上传后只提交相对路径。</p>
            <p v-if="errorMsg" class="dc-form-tip" style="color: #f04438" data-test="form-error">{{ errorMsg }}</p>
            <div class="dc-form-submit">
                <van-button block round type="primary" :loading="saving" data-test="pf-submit" @click="submit">保存</van-button>
            </div>
            <van-popup v-model:show="showGender" position="bottom" round>
                <van-picker :columns="genderCols" :model-value="form.gender ? [form.gender] : []" @confirm="onGender" @cancel="showGender = false" />
            </van-popup>
        </div>
    </div>
</template>
