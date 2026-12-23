<script setup>
import { onActivated, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { showToast } from 'vant';
import { api } from '@/api';
import { MESSAGE_TYPES } from '@/config/app';
import SmartImage from '@/components/SmartImage.vue';
import EmptyState from '@/components/EmptyState.vue';
import LoadError from '@/components/LoadError.vue';

const router = useRouter();
const type = ref('');
const unread = ref(0);
const list = ref([]);
const page = ref(1);
const lastPage = ref(1);
const total = ref(0);
const loading = ref(false);
const loaded = ref(false);
const error = ref('');

async function fetchUnread() {
    try {
        const payload = await api.post('/api/messages/unread-count', {});
        unread.value = Number(payload.data?.total ?? 0) || 0;
    } catch (e) {
        /* 忽略未读统计失败 */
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
        const body = { page: page.value, pagesize: 10 };
        if (type.value !== '') body.type = Number(type.value);
        const payload = await api.post('/api/messages', body);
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

function switchType(v) {
    if (type.value === v) return;
    type.value = v;
    load(true);
}

async function readAll() {
    try {
        await api.post('/api/messages/read-all', type.value !== '' ? { type: Number(type.value) } : {});
        showToast('已全部标记已读');
        load(true);
        fetchUnread();
    } catch (e) {
        showToast(e.message || '操作失败');
    }
}

function open(m) {
    router.push(`/messages/${m.id}`);
}

onMounted(() => {
    fetchUnread();
    load(true);
});
onActivated(() => {
    if (loaded.value) {
        fetchUnread();
        load(true);
    }
});
</script>

<template>
    <div data-test="messages">
        <div class="dc-filter-tabs">
            <button v-for="t in MESSAGE_TYPES" :key="t.value" type="button" class="dc-filter-tab" :class="{ active: type === t.value }" @click="switchType(t.value)">
                {{ t.label }}
            </button>
            <button type="button" class="dc-link" style="margin-left: auto; white-space: nowrap" data-test="read-all" @click="readAll">
                全部已读{{ unread ? ` (${unread})` : '' }}
            </button>
        </div>

        <div class="dc-page">
            <LoadError v-if="error && !list.length" :message="error" @retry="load(true)" />
            <EmptyState v-else-if="loaded && !list.length" text="暂无消息" />
            <div v-else class="dc-list">
                <div v-for="m in list" :key="m.id" class="msg-item" :data-test="'msg-' + m.id" @click="open(m)">
                    <span class="msg-dot" :class="{ read: m.is_read }"></span>
                    <div v-if="m.image" class="msg-cover"><SmartImage :src="m.image" /></div>
                    <div class="dc-item-main">
                        <div class="dc-item-title">{{ m.title }}</div>
                        <div class="dc-item-sub">{{ m.content }}</div>
                        <div class="dc-item-meta">
                            <span class="dc-tag">{{ m.type_label }}</span>
                            <span>{{ m.created_at }}</span>
                        </div>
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
