<script setup>
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '@/api';
import SmartImage from '@/components/SmartImage.vue';
import EmptyState from '@/components/EmptyState.vue';
import LoadError from '@/components/LoadError.vue';

const router = useRouter();
const categories = ref([]);
const categoryId = ref('');
const list = ref([]);
const page = ref(1);
const lastPage = ref(1);
const total = ref(0);
const loading = ref(false);
const loaded = ref(false);
const error = ref('');

async function loadCategories() {
    try {
        const payload = await api.post('/api/sys/articles/categories', {});
        categories.value = Array.isArray(payload.data) ? payload.data : [];
    } catch (e) {
        categories.value = [];
    }
}

async function load(reset = false) {
    if (loading.value) return;
    if (reset) {
        page.value = 1;
        loaded.value = false;
        error.value = '';
    }
    loading.value = true;
    try {
        const payload = await api.post('/api/sys/articles/list', { category_id: categoryId.value, page: page.value, pagesize: 10 });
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

function switchCategory(id) {
    if (categoryId.value === id) return;
    categoryId.value = id;
    load(true);
}

function loadMore() {
    if (page.value >= lastPage.value) return;
    page.value += 1;
    load(false);
}

onMounted(() => {
    loadCategories();
    load(true);
});
</script>

<template>
    <div data-test="articles">
        <div class="dc-filter-tabs">
            <button type="button" class="dc-filter-tab" :class="{ active: categoryId === '' }" data-test="cat-all" @click="switchCategory('')">全部</button>
            <button
                v-for="c in categories"
                :key="c.id"
                type="button"
                class="dc-filter-tab"
                :class="{ active: categoryId === c.id }"
                :data-test="'cat-' + c.id"
                @click="switchCategory(c.id)"
            >
                {{ c.name }}
            </button>
        </div>

        <div class="dc-page">
            <LoadError v-if="error && !list.length" :message="error" @retry="load(true)" />
            <EmptyState v-else-if="loaded && !list.length" text="暂无资讯" />
            <div v-else class="dc-list">
                <div v-for="a in list" :key="a.id" class="dc-item" :data-test="'article-' + a.id" @click="router.push(`/articles/${a.id}`)">
                    <div v-if="a.image" class="dc-item-cover"><SmartImage :src="a.image" /></div>
                    <div class="dc-item-main">
                        <div class="dc-item-title">{{ a.title }}</div>
                        <div class="dc-item-meta">
                            <span v-if="a.category_name" class="dc-tag">{{ a.category_name }}</span>
                            <span>{{ a.published_at }}</span>
                        </div>
                        <div v-if="a.summary" class="dc-item-sub">{{ a.summary }}</div>
                    </div>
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
