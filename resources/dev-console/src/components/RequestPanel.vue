<script setup>
import { computed, nextTick, reactive, watch } from 'vue';
import { useRouter } from 'vue-router';
import { showToast } from 'vant';
import { useConsoleStore } from '@/stores/console';
import { copyText, pretty } from '@/utils/format';

const store = useConsoleStore();
const router = useRouter();
const open = reactive(new Set());

const list = computed(() => [...store.logs].reverse());

function isOpen(id) {
    return open.has(id) || store.activeLogId === id;
}

function toggle(id) {
    if (store.activeLogId === id) store.activeLogId = null;
    if (open.has(id)) open.delete(id);
    else open.add(id);
}

function locate(entry) {
    if (!entry.route?.fullPath) return;
    router.push(entry.route.fullPath);
    showToast(`已定位：${entry.route.title || entry.route.name || entry.route.fullPath}`);
    window.dispatchEvent(new CustomEvent('dc:close-panel-mobile'));
}

function copy(text, msg = '已复制') {
    copyText(text).then(() => showToast(msg));
}

function bodyText(entry) {
    if (entry.method === 'GET') return '（GET 请求无 body）';
    return pretty(entry.body ?? {});
}

watch(
    () => store.activeLogId,
    async (id) => {
        if (!id) return;
        await nextTick();
        setTimeout(() => {
            const el = document.querySelector(`[data-log-id="${id}"]`);
            if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }, 60);
    }
);
</script>

<template>
    <div class="dc-log-panel" data-test="request-panel">
        <div class="dc-log-head">
            <div class="dc-log-title">
                请求日志 <span class="dc-log-count">{{ store.logs.length }}</span>
            </div>
            <div class="dc-log-actions">
                <button type="button" class="dc-mini-btn" data-test="log-clear" @click="store.clearLogs()">清空</button>
            </div>
        </div>
        <div v-if="!list.length" class="dc-log-empty">还没有请求。操作左侧 App 后，这里会按时间倒序记录每次请求的 URL、入参、返回与 curl。</div>
        <div v-else class="dc-log-list">
            <div
                v-for="entry in list"
                :key="entry.id"
                :data-log-id="entry.id"
                class="dc-log-item"
                :class="{ 'is-open': isOpen(entry.id), 'is-fail': !entry.ok }"
                data-test="log-item"
            >
                <div class="dc-log-headrow" @click="toggle(entry.id)">
                    <span class="dc-method" :class="'is-' + entry.method.toLowerCase()">{{ entry.method }}</span>
                    <div class="dc-log-main">
                        <div class="dc-log-name">{{ entry.name || entry.path }}</div>
                        <div class="dc-log-path">{{ entry.path }}</div>
                    </div>
                    <div class="dc-log-meta">
                        <span class="dc-log-code" :class="{ ok: entry.ok }">{{ entry.ok ? '成功' : '失败' }}</span>
                        <span>{{ entry.ms }}ms</span>
                    </div>
                </div>
                <div v-if="isOpen(entry.id)" class="dc-log-detail">
                    <div v-if="entry.route" class="dc-log-route">
                        <span class="dc-k">触发页面</span>
                        <span class="dc-log-route-name">{{ entry.route.title || entry.route.name }}</span>
                        <code>{{ entry.route.fullPath }}</code>
                        <button type="button" class="dc-mini-btn dc-locate" data-test="log-locate" @click="locate(entry)">定位</button>
                    </div>
                    <div class="dc-k">
                        入参
                        <button type="button" class="dc-mini-btn" @click="copy(JSON.stringify(entry.body ?? {}))">复制</button>
                    </div>
                    <pre class="dc-pre">{{ bodyText(entry) }}</pre>
                    <div class="dc-k">
                        返回
                        <span v-if="entry.msg" class="dc-msg" :class="{ err: !entry.ok }">{{ entry.msg }}</span>
                        <button type="button" class="dc-mini-btn" @click="copy(pretty(entry.response))">复制</button>
                    </div>
                    <pre class="dc-pre dc-pre-resp">{{ pretty(entry.response) }}</pre>
                    <div class="dc-k">
                        curl
                        <button type="button" class="dc-mini-btn" @click="copy(entry.curl, 'curl 已复制')">复制 curl</button>
                    </div>
                    <pre class="dc-pre">{{ entry.curl }}</pre>
                </div>
            </div>
        </div>
    </div>
</template>
