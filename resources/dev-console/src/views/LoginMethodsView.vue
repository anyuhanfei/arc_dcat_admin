<script setup>
import { useRoute, useRouter } from 'vue-router';
import { APP_NAME } from '@/config/app';

const route = useRoute();
const router = useRouter();

const GROUPS = [
    {
        title: '账号与验证码',
        methods: [
            { key: 'password', title: '账号密码登录', desc: '账号 / 手机号 / 邮箱 + 密码', icon: 'lock', color: '#3b82f6', bg: '#eaf2ff' },
            { key: 'phone', title: '手机号验证码登录', desc: '未注册手机号自动注册', icon: 'phone-o', color: '#10b981', bg: '#e7f8ef' },
            { key: 'email', title: '邮箱验证码登录', desc: '未注册邮箱自动注册', icon: 'envelop-o', color: '#8b5cf6', bg: '#f3efff' },
        ],
    },
    {
        title: '第三方登录',
        methods: [
            { key: 'wechat-mini', title: '微信小程序登录', desc: 'wx.login code 换登录态', icon: 'chat-o', color: '#07c160', bg: '#e6f9ef' },
            { key: 'wechat-mp', title: '微信公众号登录', desc: '网页授权 code 换登录态', icon: 'comment-o', color: '#07c160', bg: '#e6f9ef' },
            { key: 'wechat-app', title: '微信 App 登录', desc: '微信 SDK 登录 code', icon: 'chat', color: '#07c160', bg: '#e6f9ef' },
            { key: 'apple', title: 'Apple 登录', desc: 'identity_token 登录', icon: 'star-o', color: '#1b2233', bg: '#eef1f6' },
        ],
    },
    {
        title: '一键登录',
        methods: [{ key: 'yidun', title: '网易易盾一键登录', desc: '客户端 SDK token + accessToken', icon: 'flash', color: '#f59e0b', bg: '#fff6e5' }],
    },
];

function go(method) {
    router.push({ name: 'login-method', params: { method }, query: route.query });
}
function goWithQuery(path) {
    router.push({ path, query: route.query });
}
</script>

<template>
    <div data-test="login">
        <div class="dc-auth-hero">
            <div class="logo"><van-icon name="logistics" /></div>
            <h2>{{ APP_NAME }}</h2>
            <p>请选择一种登录方式</p>
        </div>

        <div v-for="g in GROUPS" :key="g.title" class="login-method-group">
            <div class="dc-section-title" style="padding: 0 4px">{{ g.title }}</div>
            <div class="dc-list" style="margin-top: 8px">
                <div
                    v-for="m in g.methods"
                    :key="m.key"
                    class="dc-item"
                    style="align-items: center"
                    :data-test="'login-method-' + m.key"
                    @click="go(m.key)"
                >
                    <span class="mine-cell-ico" :style="{ background: m.bg, color: m.color, marginRight: '10px', width: '36px', height: '36px', fontSize: '18px' }">
                        <van-icon :name="m.icon" />
                    </span>
                    <div class="dc-item-main">
                        <div class="dc-item-title">{{ m.title }}</div>
                        <div class="dc-item-meta" style="margin-top: 2px"><span>{{ m.desc }}</span></div>
                    </div>
                    <van-icon name="arrow" color="#c0c6d4" />
                </div>
            </div>
        </div>

        <div class="dc-form-links">
            <span data-test="go-register" @click="goWithQuery('/register')">注册账号</span>
            <span data-test="go-forgot" @click="goWithQuery('/forgot-password')">忘记密码</span>
        </div>
    </div>
</template>
