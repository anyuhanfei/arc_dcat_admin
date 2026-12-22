<script setup>
import { onActivated, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '@/api';
import EmptyState from '@/components/EmptyState.vue';
import LoadError from '@/components/LoadError.vue';

const router = useRouter();
const list = ref([]);
const page = ref(1);
const lastPage = ref(1);
const total = ref(0);
const loading = ref(false);
const loaded = ref(false);
const error = ref('');

async function load(reset = false) {
    if (loading.value) return;
    if (reset) {
        page.value = 1;
        loaded.value = false;
        error.value = '';
    }
    loading.value = true;
    try {
        const payload = await api.post('/api/feedback/list', { page: page.value, pagesize: 10 });
        const data = payload.data || {};
        list.value = reset || page.value === 1 ? data.datas || [] : [...list.value, ...(data.datas || [])];
        lastPage.value = Number(data.lastPage) || 1;
        total.value = Number(data.total) || 0;
        loaded.value = true;
    } catch (e) {
        error.value = e.message || '加载失败';
    } finally {
        loading.value = false;
    }
}

function loadMore() {
    if (page.value >= lastPage.value) return;
    page.value += 1;
    load(false);
}

onMounted(() => load(true));
onActivated(() => {
    if (loaded.value) load(true);
});
</script>

<template>
    <div data-test="feedback-list">
        <div class="dc-page">
            <van-button block round type="primary" icon="plus" data-test="feedback-new" @click="router.push('/feedback/new')">提交反馈</van-button>

            <div style="margin-top: 12px">
                <LoadError v-if="error && !list.length" :message="error" @retry="load(true)" />
                <EmptyState v-else-if="loaded && !list.length" text="还没有反馈记录" action-text="提交第一条反馈" @action="router.push('/feedback/new')" />
                <div v-else class="dc-list">
                    <div v-for="f in list" :key="f.id" class="dc-item" :data-test="'feedback-' + f.id" @click="router.push(`/feedback/${f.id}`)">
                        <div class="dc-item-main">
                            <div class="dc-item-title">{{ f.title }}</div>
                            <div class="dc-item-meta">
                                <span class="dc-tag" :class="{ 'is-success': f.status_name === '已处理' }">{{ f.status_name }}</span>
                                <span>{{ f.created_at }}</span>
                            </div>
                        </div>
                        <van-icon name="arrow" color="#c0c6d4" style="margin-top: 4px" />
                    </div>
                    <van-loading v-if="loading" size="20" style="text-align: center; padding: 12px 0" />
                    <div v-if="!loading && list.length && page < lastPage" class="dc-pager">
                        <van-button size="small" round plain type="primary" data-test="load-more" @click="loadMore">加载更多</van-button>
                    </div>
                    <div v-else-if="list.length" class="dc-pager">共 {{ total }} 条，已全部加载</div>
                </div>
            </div>
        </div>
    </div>
</template>
