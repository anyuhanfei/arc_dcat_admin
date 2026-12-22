<script setup>
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { api } from '@/api';
import LoadError from '@/components/LoadError.vue';
import { pretty } from '@/utils/format';

const route = useRoute();
const loading = ref(true);
const error = ref('');
const data = ref(null);

async function load() {
    loading.value = true;
    error.value = '';
    try {
        const payload = await api.post('/api/sys/agreements/detail', { id: route.params.id });
        data.value = payload.data || {};
    } catch (e) {
        error.value = e.message || '加载失败';
    } finally {
        loading.value = false;
    }
}

onMounted(load);
</script>

<template>
    <div data-test="agreement-detail">
        <LoadError v-if="error" :message="error" @retry="load" />
        <div v-else-if="loading" class="dc-page"><van-skeleton title :row="6" /></div>
        <template v-else-if="data">
            <div class="dc-detail">
                <h1>{{ data.title }}</h1>
                <div class="dc-html" v-html="data.content"></div>
            </div>
            <details class="dc-raw">
                <summary class="dc-link">查看原始返回</summary>
                <pre>{{ pretty(data) }}</pre>
            </details>
        </template>
    </div>
</template>
