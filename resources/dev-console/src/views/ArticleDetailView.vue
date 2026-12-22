<script setup>
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { api } from '@/api';
import SmartImage from '@/components/SmartImage.vue';
import LoadError from '@/components/LoadError.vue';
import { pretty } from '@/utils/format';

const route = useRoute();
const loading = ref(true);
const error = ref('');
const data = ref(null);
const showRaw = ref(false);

async function load() {
    loading.value = true;
    error.value = '';
    try {
        const payload = await api.post('/api/sys/articles/detail', { id: route.params.id });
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
    <div data-test="article-detail">
        <LoadError v-if="error" :message="error" @retry="load" />
        <div v-else-if="loading" class="dc-page"><van-skeleton title :row="6" /></div>
        <template v-else-if="data">
            <div class="dc-detail">
                <h1>{{ data.title }}</h1>
                <div class="dc-detail-meta">
                    <span v-if="data.category_name" class="dc-tag">{{ data.category_name }}</span>
                    <span v-if="data.author">作者：{{ data.author }}</span>
                    <span v-if="data.published_at">{{ data.published_at }}</span>
                </div>
                <div v-if="data.image" class="dc-detail-cover"><SmartImage :src="data.image" /></div>
                <div v-if="data.summary" class="dc-detail-block" style="margin-top: 0; border-top: none; padding-top: 0">
                    <div class="dc-detail-label">摘要</div>
                    <div>{{ data.summary }}</div>
                </div>
                <div v-if="data.keywords && data.keywords.length" style="display: flex; flex-wrap: wrap; gap: 6px; margin: 10px 0">
                    <span v-for="k in data.keywords" :key="k" class="dc-tag is-gray"># {{ k }}</span>
                </div>
                <div class="dc-article-content" v-html="data.content"></div>
            </div>
            <details class="dc-raw" @toggle="showRaw = $event.target.open">
                <summary class="dc-link">查看原始返回</summary>
                <pre v-if="showRaw">{{ pretty(data) }}</pre>
            </details>
        </template>
    </div>
</template>
