<script setup>
import { onMounted, ref } from 'vue';
import { showToast } from 'vant';
import { api } from '@/api';
import LoadError from '@/components/LoadError.vue';
import EmptyState from '@/components/EmptyState.vue';
import { pretty, copyText } from '@/utils/format';

const loading = ref(true);
const error = ref('');
const data = ref(null);

async function load() {
    loading.value = true;
    error.value = '';
    try {
        const payload = await api.post('/api/sys/configs', {});
        data.value = payload.data ?? null;
    } catch (e) {
        error.value = e.message || '加载失败';
    } finally {
        loading.value = false;
    }
}

function entries() {
    if (!data.value || typeof data.value !== 'object') return [];
    return Object.entries(data.value);
}

function display(v) {
    if (v === null || v === undefined) return '';
    if (typeof v === 'object') return JSON.stringify(v);
    return String(v);
}

async function copy() {
    await copyText(pretty(data.value));
    showToast('已复制');
}

onMounted(load);
</script>

<template>
    <div data-test="configs">
        <div class="dc-page">
            <LoadError v-if="error" :message="error" @retry="load" />
            <van-skeleton v-else-if="loading" title :row="5" />
            <EmptyState v-else-if="!data" text="暂无配置" />
            <template v-else>
                <div class="dc-list">
                    <div v-for="[k, v] in entries()" :key="k" class="dc-item" style="display: block">
                        <div class="dc-item-meta" style="margin: 0 0 4px">
                            <span class="dc-method" style="background: #eef2f6; color: #475467">配置</span>
                            <span style="font-family: ui-monospace, monospace; color: #344054">{{ k }}</span>
                        </div>
                        <div style="word-break: break-all; font-size: 14px; line-height: 1.6">{{ display(v) }}</div>
                    </div>
                </div>
                <div class="dc-pager">
                    <van-button size="small" round plain type="primary" @click="copy">复制 JSON</van-button>
                </div>
                <details class="dc-raw">
                    <summary class="dc-link">查看原始返回</summary>
                    <pre>{{ pretty(data) }}</pre>
                </details>
            </template>
        </div>
    </div>
</template>
