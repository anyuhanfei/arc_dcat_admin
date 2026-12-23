<script setup>
import { computed, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { showToast } from 'vant';
import { api } from '@/api';
import { useAuthStore } from '@/stores/auth';
import { findSecurityMethod } from '@/config/security';
import CodeButton from '@/components/CodeButton.vue';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

const matched = computed(() => findSecurityMethod(route.params.group, route.params.method));
const group = computed(() => matched.value?.group || null);
const method = computed(() => matched.value?.method || null);
const steps = computed(() => method.value?.steps || []);
const stepIndex = ref(0);
const step = computed(() => steps.value[stepIndex.value] || null);
const fields = computed(() => step.value?.fields || []);
const endpoint = computed(() => step.value?.endpoint || method.value?.endpoint || '');
const isLast = computed(() => stepIndex.value === steps.value.length - 1);

const form = reactive({});
const submitting = ref(false);
const errorMsg = ref('');

function initForm() {
    Object.keys(form).forEach((k) => delete form[k]);
    stepIndex.value = 0;
    errorMsg.value = '';
    const user = auth.user || {};
    steps.value.forEach((s) => {
        s.fields.forEach((fl) => {
            if (fl.defaultFrom && user[fl.defaultFrom]) form[fl.name] = String(user[fl.defaultFrom]);
            else form[fl.name] = '';
        });
    });
}

watch(
    () => [route.params.group, route.params.method],
    () => {
        if (route.name !== 'security-method') return;
        if (!matched.value) {
            router.replace('/security');
            return;
        }
        route.meta.title = method.value.label;
        document.title = `${method.value.label} · App 预览台`;
        initForm();
        if (!auth.user) {
            auth.fetchUser()
                .then((user) => {
                    if (!user) return;
                    steps.value.forEach((st) => {
                        st.fields.forEach((fl) => {
                            if (fl.defaultFrom && !form[fl.name] && user[fl.defaultFrom]) form[fl.name] = String(user[fl.defaultFrom]);
                        });
                    });
                })
                .catch(() => {});
        }
    },
    { immediate: true }
);

function validate() {
    for (const fl of fields.value) {
        if (fl.readonly) continue;
        const val = String(form[fl.name] ?? '').trim();
        if (fl.required && !val) return `请填写${fl.label}`;
    }
    const hasPwd = fields.value.some((x) => x.name === 'password');
    if (hasPwd && form.password !== form.password_confirmation) return '两次输入的新密码不一致';
    return '';
}

async function submit() {
    errorMsg.value = '';
    const msg = validate();
    if (msg) return showToast(msg);
    const payload = {};
    fields.value.forEach((fl) => {
        const raw = form[fl.name] ?? '';
        payload[fl.name] = fl.type === 'password' ? raw : String(raw).trim();
    });
    submitting.value = true;
    try {
        const res = await api.post(endpoint.value, payload);
        if (isLast.value) {
            showToast(res.msg && res.msg !== 'success' ? res.msg : '操作成功');
            auth.fetchUser(true).catch(() => {});
            if (window.history.state && window.history.state.back) router.back();
            else router.replace('/security');
            return;
        }
        const token = res.data?.verify_token;
        if (!token) {
            errorMsg.value = '接口未返回 verify_token，无法继续下一步';
            return;
        }
        form.verify_token = token;
        stepIndex.value += 1;
        showToast('验证通过，请继续下一步');
        window.scrollTo({ top: 0 });
    } catch (e) {
        errorMsg.value = e.message + (e.firstError() ? `：${e.firstError()}` : '');
        showToast(e.message);
    } finally {
        submitting.value = false;
    }
}
</script>

<template>
    <div data-test="security-method" v-if="method">
        <div class="dc-form-wrap">
            <div class="dc-card" style="padding: 14px">
                <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap">
                    <span class="dc-tag">{{ group.title }}</span>
                    <span style="font-size: 14px; font-weight: 700">{{ method.label }}</span>
                    <span v-if="method.danger" class="dc-tag is-danger">不验证旧方式</span>
                </div>
                <p style="margin: 8px 0 0; font-size: 12px; color: #667085; line-height: 1.6">{{ method.desc }}</p>
                <p style="margin: 6px 0 0; font-size: 12px; color: #98a2b3; line-height: 1.6">
                    接口：<code class="dc-kv-key">{{ endpoint }}</code>
                </p>
            </div>

            <van-notice-bar
                v-if="steps.length > 1"
                wrapable
                :scrollable="false"
                style="margin-top: 12px; border-radius: 10px"
                color="#1d4ed8"
                background="#eef4ff"
                :text="`两步验证 · 第 ${stepIndex + 1} / ${steps.length} 步：${step.title}`"
                data-test="sm-step"
            />

            <van-cell-group inset style="margin-top: 12px">
                <van-field
                    v-for="fl in fields"
                    :key="stepIndex + '-' + fl.name"
                    v-model="form[fl.name]"
                    :type="fl.type === 'password' ? 'password' : fl.type"
                    :label="fl.label"
                    :placeholder="fl.placeholder"
                    :readonly="fl.readonly"
                    :clearable="!fl.readonly && !fl.code"
                    :data-test="'sm-' + (fl.test || fl.name)"
                >
                    <template v-if="fl.code" #button>
                        <CodeButton :type="fl.code" :target="form[fl.codeTarget] || ''" />
                    </template>
                </van-field>
            </van-cell-group>

            <p v-if="fields.some((x) => x.tip)" class="dc-form-tip">
                <template v-for="fl in fields.filter((x) => x.tip)" :key="fl.name">{{ fl.tip }} </template>
            </p>
            <p v-if="errorMsg" class="dc-form-tip" style="color: #f04438" data-test="form-error">{{ errorMsg }}</p>

            <div class="dc-form-submit">
                <van-button block round type="primary" :loading="submitting" data-test="sm-submit" @click="submit">
                    {{ isLast ? '确认提交' : '下一步' }}
                </van-button>
            </div>
            <div class="dc-form-links">
                <span @click="router.replace('/security')">返回账号安全</span>
            </div>
        </div>
    </div>
</template>
