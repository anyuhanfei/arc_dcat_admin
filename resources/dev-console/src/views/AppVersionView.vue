<script setup>
import { computed, onMounted, ref } from 'vue';
import { showToast } from 'vant';
import { api } from '@/api';
import LoadError from '@/components/LoadError.vue';
import EmptyState from '@/components/EmptyState.vue';
import { pretty } from '@/utils/format';

const APP_KEYS = [
    { label: '用户端 user', text: '用户端 user', value: 'user' },
    { label: '员工端 staff', text: '员工端 staff', value: 'staff' },
];

const showKey = ref(false);
const appKey = ref('user');
const versionCode = ref(100);
const latestLoading = ref(false);
const latestError = ref('');
const latest = ref(null);
const hasUpdate = computed(() => {
    if (!latest.value) return false;
    return Number(latest.value.version_code || 0) > Number(versionCode.value || 0);
});

const listLoading = ref(false);
const listError = ref('');
const list = ref([]);
const listLoaded = ref(false);
const listTotal = ref(0);

async function loadLatest() {
    latestLoading.value = true;
    latestError.value = '';
    try {
        const payload = await api.post('/api/sys/app-versions/latest', {
            app_key: appKey.value,
            version_code: Number(versionCode.value) || 0,
        });
        latest.value = payload.data ?? null;
    } catch (e) {
        latestError.value = e.message || '查询失败';
    } finally {
        latestLoading.value = false;
    }
}

async function loadList() {
    listLoading.value = true;
    listError.value = '';
    try {
        const payload = await api.post('/api/sys/app-versions/list', { app_key: appKey.value });
        const data = payload.data;
        list.value = Array.isArray(data) ? data : data?.datas || [];
        listTotal.value = Array.isArray(data) ? data.length : Number(data?.total) || list.value.length;
        listLoaded.value = true;
    } catch (e) {
        listError.value = e.message || '加载失败';
    } finally {
        listLoading.value = false;
    }
}

function onPickKey({ selectedOptions }) {
    appKey.value = selectedOptions[0]?.value || 'user';
    showKey.value = false;
    queryAll();
}

async function queryAll() {
    if (!appKey.value) return showToast('请选择 app_key');
    await Promise.all([loadLatest(), loadList()]);
}

onMounted(queryAll);
</script>

<template>
    <div data-test="app-version">
        <div class="dc-page">
            <van-cell-group inset>
                <van-field :model-value="APP_KEYS.find((k) => k.value === appKey)?.label" label="应用" is-link readonly @click="showKey = true" />
                <van-field v-model.lazy="versionCode" type="digit" label="当前版本号" placeholder="version_code，如 100" />
            </van-cell-group>
            <div class="dc-form-submit">
                <van-button block round type="primary" :loading="latestLoading || listLoading" data-test="version-query" @click="queryAll">查询最新版本与列表</van-button>
            </div>
            <p class="dc-form-tip">接口：POST /api/sys/app-versions/latest（{app_key, version_code}）与 POST /api/sys/app-versions/list（{app_key}）。</p>

            <div class="dc-section-title" style="margin: 14px 4px 8px">最新版本</div>
            <LoadError v-if="latestError" :message="latestError" @retry="loadLatest" />
            <van-skeleton v-else-if="latestLoading" title :row="3" />
            <EmptyState v-else-if="!latest || !Object.keys(latest).length" text="没有可用版本信息" />
            <div v-else class="dc-card" style="padding: 14px" data-test="version-latest">
                <div class="dc-version-name">{{ latest.version || latest.version_name || latest.version_code || '未命名版本' }}</div>
                <div class="dc-item-meta" style="margin-top: 6px">
                    <span class="dc-tag" :class="{ 'is-danger': hasUpdate && (latest.is_force || latest.force_update), 'is-ok': !hasUpdate }">{{ !hasUpdate ? '已是最新版本' : (latest.is_force || latest.force_update ? '强制更新' : '可选更新') }}</span>
                    <span v-if="latest.app_key">app_key：{{ latest.app_key }}</span>
                    <span v-if="latest.version_code !== undefined">version_code：{{ latest.version_code }}</span>
                </div>
                <div v-if="latest.download_url" style="margin-top: 10px; font-size: 12px; word-break: break-all; color: #667085">
                    下载地址：<a :href="latest.download_url" target="_blank" rel="noopener" class="dc-link">{{ latest.download_url }}</a>
                </div>
                <div v-if="latest.content || latest.description" class="dc-rich-text" style="margin-top: 10px; line-height: 1.7; font-size: 13px" v-html="latest.content || latest.description"></div>
                <details class="dc-raw" style="margin: 10px 0 0">
                    <summary class="dc-link">查看原始返回</summary>
                    <pre>{{ pretty(latest) }}</pre>
                </details>
            </div>

            <div class="dc-section-title" style="margin: 16px 4px 8px">历史版本列表</div>
            <LoadError v-if="listError" :message="listError" @retry="loadList" />
            <van-skeleton v-else-if="listLoading" title :row="3" />
            <EmptyState v-else-if="listLoaded && !list.length" text="暂无历史版本" />
            <div v-else class="dc-list">
                <div v-for="(v, i) in list" :key="v.id || i" class="dc-item" style="display: block" :data-test="'version-item-' + i">
                    <div class="dc-item-title">{{ v.version || v.version_name || v.version_code || '版本' }}</div>
                    <div class="dc-item-meta" style="margin-top: 4px">
                        <span v-if="v.version_code !== undefined">version_code：{{ v.version_code }}</span>
                        <span v-if="v.is_force !== undefined || v.force_update !== undefined">{{ v.is_force || v.force_update ? '强制更新' : '可选更新' }}</span>
                        <span v-if="v.created_at">{{ v.created_at }}</span>
                    </div>
                    <div v-if="v.content || v.description" class="dc-rich-text" style="margin-top: 6px; font-size: 13px; line-height: 1.6" v-html="v.content || v.description"></div>
                    <div v-if="v.download_url" style="margin-top: 6px; font-size: 12px; word-break: break-all; color: #667085">
                        <a :href="v.download_url" target="_blank" rel="noopener" class="dc-link">{{ v.download_url }}</a>
                    </div>
                </div>
                <div v-if="list.length" class="dc-pager">共 {{ listTotal }} 条</div>
            </div>

            <van-popup v-model:show="showKey" position="bottom" round>
                <van-picker :columns="APP_KEYS" :model-value="[appKey]" @confirm="onPickKey" @cancel="showKey = false" />
            </van-popup>
        </div>
    </div>
</template>
