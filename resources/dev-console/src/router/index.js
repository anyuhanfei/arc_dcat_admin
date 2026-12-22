import { createRouter, createWebHashHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const routes = [
    { path: '/', name: 'home', component: () => import('@/views/HomeView.vue'), meta: { title: '首页', tab: 'home', bare: true } },
    { path: '/messages', name: 'messages', component: () => import('@/views/MessagesView.vue'), meta: { title: '消息', tab: 'messages', auth: true } },
    { path: '/messages/:id', name: 'message-detail', component: () => import('@/views/MessageDetailView.vue'), meta: { title: '消息详情', auth: true } },
    { path: '/services', name: 'services', component: () => import('@/views/ServicesView.vue'), meta: { title: '服务', tab: 'services' } },
    { path: '/mine', name: 'mine', component: () => import('@/views/MineView.vue'), meta: { title: '我的', tab: 'mine', bare: true } },

    { path: '/login', name: 'login', component: () => import('@/views/LoginView.vue'), meta: { title: '登录' } },
    { path: '/register', name: 'register', component: () => import('@/views/RegisterView.vue'), meta: { title: '注册账号' } },
    { path: '/forgot-password', name: 'forgot', component: () => import('@/views/ForgotPasswordView.vue'), meta: { title: '找回密码' } },

    { path: '/articles', name: 'articles', component: () => import('@/views/ArticleListView.vue'), meta: { title: '资讯' } },
    { path: '/articles/:id', name: 'article-detail', component: () => import('@/views/ArticleDetailView.vue'), meta: { title: '资讯详情' } },
    { path: '/notices', name: 'notices', component: () => import('@/views/NoticeListView.vue'), meta: { title: '公告' } },
    { path: '/notices/:id', name: 'notice-detail', component: () => import('@/views/NoticeDetailView.vue'), meta: { title: '公告详情' } },
    { path: '/faq', name: 'faq', component: () => import('@/views/FaqCategoriesView.vue'), meta: { title: '常见问题' } },
    { path: '/faq/:categoryId', name: 'faq-questions', component: () => import('@/views/FaqQuestionsView.vue'), meta: { title: '问题列表' } },
    { path: '/agreements', name: 'agreements', component: () => import('@/views/AgreementListView.vue'), meta: { title: '协议与政策' } },
    { path: '/agreements/:id', name: 'agreement-detail', component: () => import('@/views/AgreementDetailView.vue'), meta: { title: '协议详情' } },

    { path: '/feedback', name: 'feedback', component: () => import('@/views/FeedbackListView.vue'), meta: { title: '我的反馈', auth: true } },
    { path: '/feedback/new', name: 'feedback-new', component: () => import('@/views/FeedbackCreateView.vue'), meta: { title: '提交反馈', auth: true } },
    { path: '/feedback/:id', name: 'feedback-detail', component: () => import('@/views/FeedbackDetailView.vue'), meta: { title: '反馈详情', auth: true } },

    { path: '/profile/edit', name: 'profile-edit', component: () => import('@/views/ProfileEditView.vue'), meta: { title: '编辑资料', auth: true } },
    { path: '/security', name: 'security', component: () => import('@/views/SecurityView.vue'), meta: { title: '账号安全', auth: true } },
    { path: '/security/password', name: 'security-password', component: () => import('@/views/ChangePasswordView.vue'), meta: { title: '修改密码', auth: true } },
    { path: '/security/phone', name: 'security-phone', component: () => import('@/views/ChangePhoneView.vue'), meta: { title: '换绑手机号', auth: true } },
    { path: '/security/email', name: 'security-email', component: () => import('@/views/ChangeEmailView.vue'), meta: { title: '换绑邮箱', auth: true } },
    { path: '/security/cancel', name: 'security-cancel', component: () => import('@/views/CancelAccountView.vue'), meta: { title: '注销账号', auth: true } },

    { path: '/configs', name: 'configs', component: () => import('@/views/SystemConfigView.vue'), meta: { title: '系统配置' } },
    { path: '/docs', name: 'docs', component: () => import('@/views/DocsView.vue'), meta: { title: '对接须知' } },
    { path: '/app-version', name: 'app-version', component: () => import('@/views/AppVersionView.vue'), meta: { title: 'App 版本' } },
    { path: '/devtools', name: 'devtools', component: () => import('@/views/DevToolsView.vue'), meta: { title: '全部接口' } },
    { path: '/devtools/call', name: 'devtools-call', component: () => import('@/views/ApiCallView.vue'), meta: { title: '接口调试' } },

    { path: '/:pathMatch(.*)*', redirect: '/' },
];

const router = createRouter({
    history: createWebHashHistory(),
    routes,
    scrollBehavior: () => ({ top: 0 }),
});

router.beforeEach((to) => {
    const auth = useAuthStore();
    if (to.meta.auth && !auth.token) {
        return { path: '/login', query: { redirect: to.fullPath } };
    }
    return true;
});

router.afterEach((to) => {
    document.title = `${to.meta.title ? to.meta.title + ' · ' : ''}App 预览台`;
});

export default router;
