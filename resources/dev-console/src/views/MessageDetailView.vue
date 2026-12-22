<script setup>
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { api } from '@/api';
import SmartImage from '@/components/SmartImage.vue';
import LoadError from '@/components/LoadError.vue';

const route = useRoute();
const loading = ref(true);
const error = ref('');
const data = ref(null);

async function load() {
    loading.value = true;
    error.value = '';
    try {
        const payload = await api.post(`/api/messages/${route.params.id}`, {});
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
    <div data-test="message-detail">
        <LoadError v-if="error" :message="error" @retry="load" />
        <div v-else-if="loading" class="dc-page"><van-skeleton title :row="5" /></div>
        <div v-else-if="data" class="dc-detail">
            <h1>{{ data.title }}</h1>
            <div class="dc-detail-meta">
                <span class="dc-tag">{{ data.type_label }}</span>
                <span>{{ data.created_at }}</span>
            </div>
            <div v-if="data.image" class="dc-detail-cover"><SmartImage :src="data.image" /></div>
            <div class="dc-html" v-html="data.content"></div>
        </div>
    </div>
</template>
