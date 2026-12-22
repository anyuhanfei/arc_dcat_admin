<script setup>
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { api } from '@/api';
import EmptyState from '@/components/EmptyState.vue';
import LoadError from '@/components/LoadError.vue';

const route = useRoute();
const list = ref([]);
const page = ref(1);
const lastPage = ref(1);
const total = ref(0);
const loading = ref(false);
const loaded = ref(false);
const error = ref('');
const openId = ref(null);

async function load(reset = false) {
    if (loading.value) return;
    if (reset) {
        page.value = 1;
        loaded.value = false;
        error.value = '';
    }
    loading.value = true;
    try {
        const payload = await api.post('/api/sys/faq/questions', {
            category_id: route.params.categoryId,
            page: page.value,
            pagesize: 10,
        });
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

function toggle(id) {
    openId.value = openId.value === id ? null : id;
}

onMounted(() => load(true));
</script>

<template>
    <div data-test="faq-questions">
        <div class="dc-page">
            <LoadError v-if="error && !list.length" :message="error" @retry="load(true)" />
            <EmptyState v-else-if="loaded && !list.length" text="暂无问题" />
            <div v-else class="dc-list">
                <div v-for="q in list" :key="q.id" class="dc-card" style="padding: 12px 14px; cursor: pointer" :data-test="'faq-q-' + q.id" @click="toggle(q.id)">
                    <div style="display: flex; align-items: flex-start; gap: 8px">
                        <span class="dc-tag" style="margin-top: 2px">Q</span>
                        <div style="flex: 1; font-size: 14px; font-weight: 600; line-height: 1.5">{{ q.question }}</div>
                        <van-icon :name="openId === q.id ? 'arrow-up' : 'arrow-down'" color="#98a2b3" style="margin-top: 4px" />
                    </div>
                    <div v-if="openId === q.id" class="dc-html" style="margin-top: 10px; padding-top: 10px; border-top: 1px dashed var(--dc-line)" v-html="q.answer"></div>
                </div>
                <van-loading v-if="loading" size="20" style="text-align: center; padding: 12px 0" />
                <div v-if="!loading && list.length && page < lastPage" class="dc-pager">
                    <van-button size="small" round plain type="primary" data-test="load-more" @click="loadMore">加载更多</van-button>
                </div>
                <div v-else-if="list.length" class="dc-pager">共 {{ total }} 条，已全部加载</div>
            </div>
        </div>
    </div>
</template>
