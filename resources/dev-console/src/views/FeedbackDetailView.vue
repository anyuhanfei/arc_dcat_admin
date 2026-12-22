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
        const payload = await api.post('/api/feedback/detail', { id: route.params.id });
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
    <div data-test="feedback-detail">
        <LoadError v-if="error" :message="error" @retry="load" />
        <div v-else-if="loading" class="dc-page"><van-skeleton title :row="5" /></div>
        <template v-else-if="data">
            <div class="dc-detail">
                <h1>{{ data.title }}</h1>
                <div class="dc-detail-meta">
                    <span class="dc-tag" :class="{ 'is-success': data.status_name === '已处理' }">{{ data.status_name }}</span>
                    <span>{{ data.created_at }}</span>
                </div>
                <div class="dc-detail-block" style="margin-top: 0; border-top: none; padding-top: 0">
                    <div class="dc-detail-label">反馈内容</div>
                    <div style="white-space: pre-wrap; line-height: 1.75">{{ data.content }}</div>
                </div>
                <div v-if="data.images && data.images.length" class="dc-detail-block">
                    <div class="dc-detail-label">图片</div>
                    <div class="dc-detail-images">
                        <img v-for="(img, i) in data.images" :key="i" :src="img" alt="" />
                    </div>
                </div>
                <div class="dc-detail-block">
                    <div class="dc-detail-label">联系方式</div>
                    <div>{{ data.contact_name }} · {{ data.contact_phone }}</div>
                </div>
                <div v-if="data.reply" class="dc-detail-block">
                    <div class="dc-detail-label">客服回复{{ data.replied_at ? `（${data.replied_at}）` : '' }}</div>
                    <div style="white-space: pre-wrap; line-height: 1.75">{{ data.reply }}</div>
                </div>
            </div>
            <details class="dc-raw">
                <summary class="dc-link">查看原始返回</summary>
                <pre>{{ pretty(data) }}</pre>
            </details>
        </template>
    </div>
</template>
