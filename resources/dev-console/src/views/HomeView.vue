<script setup>
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '@/api';
import { APP_EYEBROW, APP_NAME, APP_SLOGAN } from '@/config/app';
import SmartImage from '@/components/SmartImage.vue';
import LoadError from '@/components/LoadError.vue';

const router = useRouter();
const loading = ref(true);
const error = ref('');
const banners = ref([]);
const notice = ref(null);
const articles = ref([]);
const faqs = ref([]);

const entries = [
    { label: '公告', desc: '平台动态', icon: 'volume-o', color: '#f97316', to: '/notices' },
    { label: '常见问题', desc: '自助解答', icon: 'question-o', color: '#3b82f6', to: '/faq' },
    { label: '用户协议', desc: '条款与隐私', icon: 'description', color: '#8b5cf6', to: '/agreements' },
    { label: '意见反馈', desc: '问题与建议', icon: 'edit', color: '#10b981', to: '/feedback/new' },
];

async function load() {
    loading.value = true;
    error.value = '';
    const [b, n, a, f] = await Promise.allSettled([
        api.post('/api/sys/banners/list', { position: 'home' }),
        api.post('/api/sys/notices/latest', {}),
        api.post('/api/sys/articles/list', { page: 1, pagesize: 3 }),
        api.post('/api/sys/faq/questions', { page: 1, pagesize: 4 }),
    ]);
    banners.value = b.status === 'fulfilled' && Array.isArray(b.value.data) ? b.value.data.filter((x) => x && x.image) : [];
    const nd = n.status === 'fulfilled' ? n.value.data : null;
    notice.value = nd && typeof nd === 'object' && nd.id ? nd : null;
    articles.value = a.status === 'fulfilled' ? a.value.data?.datas || [] : [];
    faqs.value = f.status === 'fulfilled' ? f.value.data?.datas || [] : [];
    if ([b, n, a, f].every((r) => r.status === 'rejected')) {
        error.value = b.reason?.message || '首页数据加载失败';
    }
    loading.value = false;
}

onMounted(load);
</script>

<template>
    <div class="home-pad" data-test="home">
        <div class="home-hero">
            <div class="home-eyebrow">{{ APP_EYEBROW }}</div>
            <div class="home-title">{{ APP_NAME }}</div>
            <div class="home-sub">{{ APP_SLOGAN }}</div>
            <div class="home-search" data-test="home-search" @click="router.push('/articles')">
                <van-icon name="search" /> 搜索资讯、公告、问题
            </div>
        </div>

        <div class="home-entries dc-card">
            <div v-for="e in entries" :key="e.label" class="home-entry" :data-test="'entry-' + e.label" @click="router.push(e.to)">
                <span class="home-entry-ico" :style="{ background: e.color }"><van-icon :name="e.icon" /></span>
                <span class="home-entry-label">{{ e.label }}</span>
                <span class="home-entry-desc">{{ e.desc }}</span>
            </div>
        </div>

        <LoadError v-if="error" :message="error" @retry="load" />

        <template v-else>
            <van-skeleton v-if="loading && !articles.length" title :row="3" class="home-body" style="margin-top: 16px" />

            <van-swipe v-if="banners.length" class="home-banner" :autoplay="4000" indicator-color="#fff" data-test="home-banners">
                <van-swipe-item v-for="b in banners" :key="b.id" @click="router.push('/articles')">
                    <SmartImage :src="b.image" class="banner-img" />
                </van-swipe-item>
            </van-swipe>

            <div class="home-body">
                <template v-if="notice">
                    <div class="dc-section-title">
                        最新公告
                        <span class="more" @click="router.push('/notices')">全部 ›</span>
                    </div>
                    <div class="notice-row" data-test="home-notice" @click="router.push(`/notices/${notice.id}`)">
                        <span class="ico"><van-icon name="volume-o" /></span>
                        <div class="txt">
                            <div class="t">{{ notice.title }}</div>
                            <div class="d">{{ notice.published_at }}</div>
                        </div>
                        <van-icon name="arrow" color="#c0c6d4" />
                    </div>
                </template>

                <template v-if="articles.length">
                    <div class="dc-section-title">
                        精选资讯
                        <span class="more" @click="router.push('/articles')">更多 ›</span>
                    </div>
                    <div v-for="a in articles" :key="a.id" class="home-article" data-test="home-article" @click="router.push(`/articles/${a.id}`)">
                        <div v-if="a.image" class="dc-item-cover"><SmartImage :src="a.image" /></div>
                        <div class="dc-item-main">
                            <div class="dc-item-title">{{ a.title }}</div>
                            <div class="dc-item-meta">
                                <span v-if="a.category_name" class="dc-tag">{{ a.category_name }}</span>
                                <span>{{ a.published_at }}</span>
                            </div>
                        </div>
                    </div>
                </template>

                <template v-if="faqs.length">
                    <div class="dc-section-title">
                        常见问题
                        <span class="more" @click="router.push('/faq')">全部 ›</span>
                    </div>
                    <div class="home-faq">
                        <div v-for="q in faqs" :key="q.id" class="home-faq-item" data-test="home-faq" @click="router.push(`/faq/${q.category_id}`)">
                            {{ q.question }}
                        </div>
                    </div>
                </template>
            </div>
        </template>
    </div>
</template>
