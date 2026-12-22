<script setup>
import { useRouter } from 'vue-router';
import { useConfigStore } from '@/stores/config';
import { useConsoleStore } from '@/stores/console';

const router = useRouter();
const config = useConfigStore();
const consoleStore = useConsoleStore();

const groups = [
    {
        title: '内容',
        items: [
            { label: '资讯', desc: '文章列表与分类', icon: 'newspaper-o', color: '#3b82f6', bg: '#eaf2ff', to: '/articles' },
            { label: '公告', desc: '平台动态', icon: 'volume-o', color: '#f97316', bg: '#fff4e8', to: '/notices' },
            { label: '常见问题', desc: '分类与解答', icon: 'question-o', color: '#8b5cf6', bg: '#f3efff', to: '/faq' },
            { label: '协议与政策', desc: '用户协议、隐私政策', icon: 'description', color: '#10b981', bg: '#e7f8ef', to: '/agreements' },
        ],
    },
    {
        title: '帮助与设置',
        items: [
            { label: '意见反馈', desc: '提交问题与建议', icon: 'edit', color: '#0ea5e9', bg: '#e6f6fe', to: '/feedback/new' },
            { label: '接口文档', desc: '对接须知与返回格式', icon: 'notes-o', color: '#6366f1', bg: '#eef0ff', to: '/docs' },
            { label: 'App 版本', desc: '最新版本与更新说明', icon: 'upgrade', color: '#f59e0b', bg: '#fff6e5', to: '/app-version' },
            { label: '系统配置', desc: '读取后端配置项', icon: 'setting-o', color: '#64748b', bg: '#f1f5f9', to: '/configs' },
        ],
    },
    {
        title: '开发者工具',
        items: [
            { label: '全部接口调试', desc: '按模块调用全部接口', icon: 'exchange', color: '#2b6cf6', bg: '#eaf1ff', to: '/devtools' },
            { label: '环境与账号', desc: '切换 API 根地址 / Token', icon: 'cluster-o', color: '#14b8a6', bg: '#e6faf6', action: 'config' },
            { label: '请求日志', desc: '查看每次请求与返回', icon: 'orders-o', color: '#8b5cf6', bg: '#f3efff', action: 'logs' },
        ],
    },
];

function tap(item) {
    if (item.to) return router.push(item.to);
    if (item.action === 'config') return config.openDialog();
    if (item.action === 'logs') return consoleStore.openPanel();
}
</script>

<template>
    <div data-test="services">
        <template v-for="g in groups" :key="g.title">
            <div class="dc-section-title" style="padding: 0 18px">{{ g.title }}</div>
            <div class="services-grid">
                <div v-for="it in g.items" :key="it.label" class="service-card" :data-test="'service-' + it.label" @click="tap(it)">
                    <span class="ico" :style="{ background: it.bg, color: it.color }"><van-icon :name="it.icon" /></span>
                    <div>
                        <div class="t">{{ it.label }}</div>
                        <div class="d">{{ it.desc }}</div>
                    </div>
                </div>
            </div>
        </template>
        <div style="height: 24px"></div>
    </div>
</template>
