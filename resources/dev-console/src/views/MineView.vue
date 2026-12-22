<script setup>
import { computed, onActivated, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { showConfirmDialog, showToast } from 'vant';
import { useAuthStore } from '@/stores/auth';
import { useConfigStore } from '@/stores/config';
import { useConsoleStore } from '@/stores/console';
import SmartImage from '@/components/SmartImage.vue';

const router = useRouter();
const auth = useAuthStore();
const config = useConfigStore();
const consoleStore = useConsoleStore();

const user = computed(() => auth.user || {});
const groups = computed(() => {
    const list = [
        {
            title: '我的服务',
            items: [
                { label: '我的反馈', desc: '查看提交记录与处理进度', icon: 'edit', color: '#3b82f6', bg: '#eaf2ff', to: '/feedback', test: 'menu-feedback' },
                { label: '消息通知', desc: '系统消息与业务通知', icon: 'chat-o', color: '#f97316', bg: '#fff4e8', to: '/messages', test: 'menu-messages' },
                { label: '账号安全', desc: '密码、手机号、邮箱与会话', icon: 'shield-o', color: '#10b981', bg: '#e7f8ef', to: '/security', test: 'menu-security' },
            ],
        },
        {
            title: '设置与关于',
            items: [
                { label: '编辑资料', desc: '昵称、头像、签名、性别、生日', icon: 'user-o', color: '#8b5cf6', bg: '#f3efff', to: '/profile/edit', test: 'menu-profile' },
                { label: '协议与隐私', desc: '协议列表与全文', icon: 'description', color: '#6366f1', bg: '#eef0ff', to: '/agreements', test: 'menu-agreements' },
                { label: '接口文档', desc: '返回格式、鉴权、错误码说明', icon: 'notes-o', color: '#0ea5e9', bg: '#e6f6fe', to: '/docs', test: 'menu-docs' },
                { label: '系统配置', desc: '读取后端配置项', icon: 'setting-o', color: '#64748b', bg: '#f1f5f9', to: '/configs', test: 'menu-configs' },
                { label: 'App 版本', desc: '最新版本与更新说明', icon: 'upgrade', color: '#f59e0b', bg: '#fff6e5', to: '/app-version', test: 'menu-version' },
            ],
        },
        {
            title: '开发者工具',
            items: [
                { label: '全部接口调试', desc: '按模块查看并调用全部接口', icon: 'exchange', color: '#2b6cf6', bg: '#eaf1ff', to: '/devtools', test: 'menu-devtools' },
                { label: '环境与账号', desc: 'API 根地址与 Bearer Token', icon: 'cluster-o', color: '#14b8a6', bg: '#e6faf6', action: 'config', test: 'menu-config' },
                { label: '请求日志', desc: '查看每次请求与返回', icon: 'orders-o', color: '#8b5cf6', bg: '#f3efff', action: 'logs', test: 'menu-logs' },
            ],
        },
    ];
    if (auth.token) {
        list.push({
            title: '会话',
            items: [{ label: '退出登录', desc: '清除当前登录态', icon: 'revoke', color: '#ef4444', bg: '#feeceb', action: 'logout', test: 'menu-logout' }],
        });
    }
    return list;
});

function refresh() {
    if (auth.token) auth.fetchUser().catch(() => {});
}

function onUserTap() {
    router.push(auth.token ? '/profile/edit' : { path: '/login', query: { redirect: '/mine' } });
}

async function onLogout() {
    try {
        await showConfirmDialog({ title: '退出登录', message: '确定要退出当前账号吗？' });
    } catch (e) {
        return;
    }
    await auth.logout();
    showToast('已退出登录');
}

function tap(item) {
    if (item.to) return router.push(item.to);
    if (item.action === 'config') return config.openDialog();
    if (item.action === 'logs') return consoleStore.openPanel();
    if (item.action === 'logout') return onLogout();
}

onMounted(refresh);
onActivated(refresh);
</script>

<template>
    <div data-test="mine">
        <div class="mine-hero">
            <div class="mine-user" data-test="mine-user" @click="onUserTap">
                <div class="mine-avatar">
                    <SmartImage v-if="auth.token && user.avatar" :src="user.avatar" />
                    <van-icon v-else name="user-o" size="26" />
                </div>
                <div>
                    <template v-if="auth.token">
                        <div class="mine-name">{{ user.nickname || user.account || '已登录用户' }}</div>
                        <div class="mine-sub">{{ user.account ? '账号：' + user.account : user.phone || user.email || '已登录' }}</div>
                    </template>
                    <template v-else>
                        <div class="mine-name">点击登录</div>
                        <div class="mine-sub">登录后使用消息、反馈与账号安全</div>
                    </template>
                </div>
                <van-icon name="arrow" style="margin-left: auto" />
            </div>
        </div>

        <div class="mine-menu">
            <div v-for="g in groups" :key="g.title" class="mine-group">
                <div class="mine-group-title">{{ g.title }}</div>
                <van-cell v-for="it in g.items" :key="it.label" :title="it.label" :label="it.desc" is-link :data-test="it.test" @click="tap(it)">
                    <template #icon>
                        <span class="mine-cell-ico" :style="{ background: it.bg, color: it.color }"><van-icon :name="it.icon" /></span>
                    </template>
                </van-cell>
            </div>
        </div>
    </div>
</template>
