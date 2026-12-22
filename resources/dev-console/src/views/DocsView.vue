<script setup>
import { onMounted, ref } from 'vue';
import { api } from '@/api';
import LoadError from '@/components/LoadError.vue';

const SECTION_TITLES = {
    response_format: '统一响应格式',
    auth: '登录凭证与鉴权',
    error_flags: '特殊错误标识 error_flag',
    pagination: '分页数据结构',
};

const loading = ref(true);
const error = ref('');
const data = ref(null);

async function load() {
    loading.value = true;
    error.value = '';
    try {
        const payload = await api.get('/api/docs/introduction');
        data.value = payload.data || {};
    } catch (e) {
        error.value = e.message || '加载失败';
    } finally {
        loading.value = false;
    }
}

function sections() {
    if (!data.value || typeof data.value !== 'object') return [];
    return Object.entries(data.value).map(([key, val]) => ({
        key,
        title: SECTION_TITLES[key] || key,
        val,
    }));
}

function isPlainObject(v) {
    return v !== null && typeof v === 'object' && !Array.isArray(v);
}

onMounted(load);
</script>

<template>
    <div data-test="api-docs">
        <div class="dc-page">
            <LoadError v-if="error" :message="error" @retry="load" />
            <van-skeleton v-else-if="loading" title :row="6" />
            <template v-else>
                <div class="dc-notice">
                    <div class="dc-notice-title">接入前必读</div>
                    <div class="dc-notice-body">内容来自 <code>GET /api/docs/introduction</code>，与后端接口文档保持同一份事实源；建议对接 App / 小程序前逐节阅读。</div>
                </div>
                <div v-for="s in sections()" :key="s.key" class="dc-card" style="margin-top: 12px; padding: 14px" :data-test="'docs-' + s.key">
                    <div class="dc-section-title">{{ s.title }}</div>
                    <p v-if="s.val && !isPlainObject(s.val) && !Array.isArray(s.val)" style="margin: 8px 0 0; font-size: 13px; line-height: 1.7">{{ s.val }}</p>
                    <template v-else-if="isPlainObject(s.val)">
                        <template v-for="(v, k) in s.val" :key="k">
                            <p v-if="typeof v !== 'object' || v === null" style="margin: 8px 0 0; font-size: 13px; line-height: 1.7">
                                <span class="dc-kv-key">{{ k }}</span>{{ v }}
                            </p>
                            <div v-else style="margin-top: 10px">
                                <div class="dc-kv-group">{{ k }}</div>
                                <p v-for="(sub, sk) in v" :key="sk" style="margin: 6px 0 0; font-size: 13px; line-height: 1.7">
                                    <span class="dc-kv-key">{{ sk }}</span>{{ sub }}
                                </p>
                            </div>
                        </template>
                    </template>
                </div>
            </template>
        </div>
    </div>
</template>
