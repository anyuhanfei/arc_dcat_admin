<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useConsoleStore } from '@/stores/console';
import { useConfigStore } from '@/stores/config';
import { useAuthStore } from '@/stores/auth';
import { APP_NAME } from '@/config/app';
import PageNav from '@/components/PageNav.vue';
import PageDirectory from '@/components/PageDirectory.vue';
import RequestPanel from '@/components/RequestPanel.vue';
import RequestBadge from '@/components/RequestBadge.vue';
import ConfigDialog from '@/components/ConfigDialog.vue';

const route = useRoute();
const router = useRouter();
const consoleStore = useConsoleStore();
const config = useConfigStore();
const auth = useAuthStore();

const themeVars = {
    primaryColor: '#2b6cf6',
    navBarHeight: '46px',
    navBarTitleFontSize: '16px',
    tabbarHeight: '52px',
    tabbarItemFontSize: '11px',
};

const isDesktop = ref(window.innerWidth >= 1024);
const mobilePanel = ref(false);
const bodyRef = ref(null);

const tabs = [
    { name: 'home', title: '首页', icon: 'home-o', to: '/' },
    { name: 'messages', title: '消息', icon: 'chat-o', to: '/messages' },
    { name: 'services', title: '服务', icon: 'apps-o', to: '/services' },
    { name: 'mine', title: '我的', icon: 'user-o', to: '/mine' },
];

const envText = computed(() => (config.apiBase ? `${config.currentEnv.name} · ${config.apiBase}` : `${config.currentEnv.name} · 当前域名`));

function onResize() {
    isDesktop.value = window.innerWidth >= 1024;
}
function openPanel() {
    if (!isDesktop.value) mobilePanel.value = true;
}
function closeMobilePanel() {
    mobilePanel.value = false;
}
function onNoLogin() {
    const cur = router.currentRoute.value;
    if (cur.meta.auth && cur.name !== 'login') {
        router.push({ path: '/login', query: { redirect: cur.fullPath } });
    }
}

onMounted(() => {
    consoleStore.loadDocs();
    if (auth.token) auth.fetchUser().catch(() => {});
    window.addEventListener('resize', onResize);
    window.addEventListener('dc:open-panel', openPanel);
    window.addEventListener('dc:close-panel-mobile', closeMobilePanel);
    window.addEventListener('dc:no-login', onNoLogin);
});
onUnmounted(() => {
    window.removeEventListener('resize', onResize);
    window.removeEventListener('dc:open-panel', openPanel);
    window.removeEventListener('dc:close-panel-mobile', closeMobilePanel);
    window.removeEventListener('dc:no-login', onNoLogin);
});

watch(
    () => route.fullPath,
    () => {
        if (bodyRef.value) bodyRef.value.scrollTop = 0;
        if (!isDesktop.value) mobilePanel.value = false;
    }
);
</script>

<template>
    <van-config-provider :theme-vars="themeVars" class="dc-root">
        <div class="dc-app" :class="{ 'is-mobile': !isDesktop }">
            <header class="dc-topbar">
                <div class="dc-brand">
                    <span class="dc-brand-dot"></span>
                    App 预览台
                    <span class="dc-brand-sub">{{ APP_NAME }}</span>
                </div>
                <button type="button" class="dc-env-pill" data-test="env-pill" @click="config.openDialog()">
                    <van-icon name="cluster-o" /> {{ envText }}
                </button>
                <div class="dc-top-spacer"></div>
                <span class="dc-token-flag" :class="{ on: auth.token }" data-test="token-flag">{{ auth.token ? '已登录' : '未登录' }}</span>
                <button type="button" class="dc-top-btn" data-test="open-config" @click="config.openDialog()">
                    <van-icon name="setting-o" /> 环境/账号
                </button>
                <a class="dc-top-btn" :href="'/docs'" target="_blank" rel="noopener"><van-icon name="description" /> 接口文档</a>
            </header>

            <div class="dc-workbench">
                <aside v-if="isDesktop" class="dc-directory-desk">
                    <PageDirectory />
                </aside>

                <div class="dc-phone">
                    <div class="dc-phone-screen">
                        <PageNav v-if="!route.meta.bare" />
                        <div id="screen" ref="bodyRef" class="dc-screen-body">
                            <router-view v-slot="{ Component }">
                                <keep-alive :max="24">
                                    <component :is="Component" :key="route.fullPath" />
                                </keep-alive>
                            </router-view>
                        </div>
                        <RequestBadge v-if="route.meta.bare" float />
                        <van-tabbar
                            v-if="route.meta.tab"
                            route
                            :fixed="false"
                            class="dc-tabbar"
                            active-color="#2b6cf6"
                            inactive-color="#98a2b3"
                        >
                            <van-tabbar-item v-for="t in tabs" :key="t.name" :to="t.to" :icon="t.icon" :data-test="'tab-' + t.name">
                                {{ t.title }}
                            </van-tabbar-item>
                        </van-tabbar>
                    </div>
                </div>

                <aside v-if="isDesktop" class="dc-panel-desk">
                    <RequestPanel />
                </aside>
            </div>

            <van-popup v-if="!isDesktop" v-model:show="mobilePanel" position="right" :style="{ width: '94%', height: '100%' }">
                <RequestPanel />
            </van-popup>

            <ConfigDialog />
        </div>
    </van-config-provider>
</template>
