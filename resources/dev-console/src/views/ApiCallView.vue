<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { showToast } from 'vant';
import { api } from '@/api';
import { useConsoleStore } from '@/stores/console';
import { pretty } from '@/utils/format';

const route = useRoute();
const store = useConsoleStore();
const method = computed(() => String(route.query.method || 'POST').toUpperCase());
const path = computed(() => String(route.query.path || ''));
const info = computed(() => store.apiInfo(method.value, path.value));

const ready = ref(false);
const bodyText = ref('{}');
const sending = ref(false);
const errorMsg = ref('');
const resultOk = ref(null);
const resultData = ref(null);
const resultMsg = ref('');
const resultErrors = ref({});

async function init() {
    if (!store.apiDocs.loaded) await store.loadDocs();
    const info0 = info.value;
    bodyText.value = pretty(method.value === 'GET' ? {} : store.sampleBody(info0));
    ready.value = true;
}

async function send() {
    errorMsg.value = '';
    let parsed = {};
    if (method.value !== 'GET' && bodyText.value.trim()) {
        try {
            parsed = JSON.parse(bodyText.value);
        } catch (e) {
            return showToast('请求体不是合法 JSON');
        }
    }
    sending.value = true;
    resultOk.value = null;
    resultData.value = null;
    resultMsg.value = '';
    resultErrors.value = {};
    try {
        const payload = method.value === 'GET' ? await api.get(path.value) : await api.post(path.value, parsed);
        resultOk.value = true;
        resultData.value = payload.data;
        resultMsg.value = payload.msg || 'success';
    } catch (e) {
        resultOk.value = false;
        resultMsg.value = e.message || '请求失败';
        resultErrors.value = e.errors || {};
        resultData.value = e.raw || null;
        errorMsg.value = e.message || '请求失败';
    } finally {
        sending.value = false;
    }
}

function back() {
    window.history.length > 1 ? history.back() : null;
}

onMounted(init);
</script>

<template>
    <div data-test="api-call">
        <div class="dc-page">
            <div class="dc-card" style="padding: 14px">
                <div style="display: flex; align-items: center; gap: 8px">
                    <span class="dc-method" :class="'is-' + method.toLowerCase()">{{ method }}</span>
                    <span style="font-weight: 600; font-size: 14px">{{ info?.summary || '未知接口' }}</span>
                </div>
                <div class="dc-item-path" style="margin-top: 6px">{{ path }}</div>
                <p v-if="info?.description" style="margin: 8px 0 0; font-size: 12px; color: #667085; line-height: 1.6">{{ info.description }}</p>
            </div>

            <van-skeleton v-if="!ready" title :row="4" style="margin-top: 12px" />
            <template v-else>
                <div class="dc-section-title" style="margin: 14px 4px 8px">请求参数（JSON）</div>
                <van-field v-model="bodyText" type="textarea" rows="6" autosize class="dc-code-field" :disabled="method === 'GET'" :placeholder="method === 'GET' ? 'GET 接口无需请求体' : '{}'" data-test="call-body" />
                <div v-if="info?.props?.length" class="dc-kv-list">
                    <p v-for="p in info.props" :key="p.name" style="margin: 4px 0 0; font-size: 12px; color: #667085; line-height: 1.6">
                        <code class="dc-kv-key">{{ p.name }}</code>
                        <span v-if="info.required.includes(p.name)" style="color: #f04438"> *</span>
                        <span v-if="p.description"> {{ p.description }}</span>
                    </p>
                </div>
                <div class="dc-form-submit">
                    <van-button block round type="primary" :loading="sending" data-test="call-send" @click="send">发送请求</van-button>
                </div>

                <template v-if="resultOk !== null">
                    <div class="dc-section-title" style="margin: 16px 4px 8px">
                        <span style="display: inline-flex; align-items: center; gap: 6px">
                            <van-icon :name="resultOk ? 'passed' : 'close'" :color="resultOk ? '#10b981' : '#f04438'" />
                            {{ resultOk ? '请求成功' : '请求失败' }}
                        </span>
                    </div>
                    <div class="dc-card" style="padding: 12px 14px" data-test="call-result">
                        <div class="dc-item-meta" style="margin-top: 0"><span :style="{ color: resultOk ? '#10b981' : '#f04438' }">{{ resultMsg }}</span></div>
                        <div v-if="Object.keys(resultErrors).length" style="margin-top: 8px; font-size: 12px; color: #f04438">
                            <div v-for="(errs, field) in resultErrors" :key="field">{{ field }}：{{ Array.isArray(errs) ? errs.join('；') : errs }}</div>
                        </div>
                        <details style="margin-top: 8px">
                            <summary class="dc-link">返回数据 data</summary>
                            <pre class="dc-raw-pre">{{ pretty(resultData) }}</pre>
                        </details>
                    </div>
                </template>
            </template>
        </div>
    </div>
</template>
