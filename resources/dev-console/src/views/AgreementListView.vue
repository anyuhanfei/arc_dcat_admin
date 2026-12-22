<script setup>
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '@/api';
import EmptyState from '@/components/EmptyState.vue';
import LoadError from '@/components/LoadError.vue';

const router = useRouter();
const loading = ref(true);
const error = ref('');
const list = ref([]);

async function load() {
    loading.value = true;
    error.value = '';
    try {
        const payload = await api.post('/api/sys/agreements/list', {});
        list.value = Array.isArray(payload.data) ? payload.data : [];
    } catch (e) {
        error.value = e.message || '加载失败';
    } finally {
        loading.value = false;
    }
}

onMounted(load);
</script>

<template>
    <div data-test="agreements">
        <div class="dc-page">
            <LoadError v-if="error" :message="error" @retry="load" />
            <van-skeleton v-else-if="loading" title :row="4" />
            <EmptyState v-else-if="!list.length" text="暂无协议" />
            <div v-else class="dc-list">
                <div v-for="a in list" :key="a.id" class="dc-item" style="align-items: center" :data-test="'agreement-' + a.id" @click="router.push(`/agreements/${a.id}`)">
                    <span class="mine-cell-ico" style="background: #eef0ff; color: #6366f1; margin-right: 0; width: 34px; height: 34px; font-size: 17px">
                        <van-icon name="description" />
                    </span>
                    <div class="dc-item-main">
                        <div class="dc-item-title">{{ a.title }}</div>
                    </div>
                    <van-icon name="arrow" color="#c0c6d4" />
                </div>
            </div>
        </div>
    </div>
</template>
