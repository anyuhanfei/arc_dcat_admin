<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { showToast } from 'vant';
import { useConsoleStore } from '@/stores/console';
import LoadError from '@/components/LoadError.vue';
import EmptyState from '@/components/EmptyState.vue';

const router = useRouter();
const store = useConsoleStore();
const keyword = ref('');
const tag = ref('');

const tags = computed(() => {
    const set = [];
    store.apiDocs.all.forEach((a) => {
        if (a.tag && !set.includes(a.tag)) set.push(a.tag);
    });
    return ['', ...set];
});

const filtered = computed(() => {
    const kw = keyword.value.trim().toLowerCase();
    return store.apiDocs.all.filter((a) => {
        if (tag.value && a.tag !== tag.value) return false;
        if (!kw) return true;
        return a.path.toLowerCase().includes(kw) || a.summary.toLowerCase().includes(kw) || a.tag.toLowerCase().includes(kw);
    });
});

async function refresh() {
    store.apiDocs.loaded = false;
    store.apiDocs.error = '';
    await store.loadDocs();
    if (store.apiDocs.error) showToast('文档加载失败');
}

function open(info) {
    router.push({ path: '/devtools/call', query: { method: info.method, path: info.path } });
}

onMounted(() => store.loadDocs());
</script>

<template>
    <div data-test="devtools">
        <div class="dc-page">
            <van-search v-model="keyword" shape="round" placeholder="搜索路径 / 中文名 / 分组" background="transparent" />
            <div class="dc-filter-row">
                <span v-for="t in tags" :key="t" class="dc-chip" :class="{ 'is-active': tag === t }" @click="tag = t">{{ t || '全部' }}</span>
            </div>
            <div class="dc-item-meta" style="padding: 4px 4px 10px">
                <span>共 {{ filtered.length }} / {{ store.apiDocs.all.length }} 个接口</span>
                <span>来自 Swagger JSON</span>
            </div>
            <LoadError v-if="store.apiDocs.loaded && store.apiDocs.error" :message="'接口文档加载失败：' + store.apiDocs.error" @retry="refresh" />
            <van-skeleton v-else-if="!store.apiDocs.loaded" title :row="8" />
            <EmptyState v-else-if="!filtered.length" text="没有匹配的接口" />
            <div v-else class="dc-list">
                <div v-for="info in filtered" :key="info.method + ' ' + info.path" class="dc-item" :data-test="'api-item'" :data-method="info.method" :data-path="info.path" @click="open(info)">
                    <span class="dc-method" :class="'is-' + info.method.toLowerCase()">{{ info.method }}</span>
                    <div class="dc-item-main">
                        <div class="dc-item-title">{{ info.summary }}</div>
                        <div class="dc-item-path">{{ info.path }}</div>
                        <div class="dc-item-meta" style="margin-top: 4px"><span class="dc-tag">{{ info.tag }}</span></div>
                    </div>
                    <van-icon name="arrow" color="#c0c6d4" style="margin-top: 4px" />
                </div>
            </div>
        </div>
    </div>
</template>
