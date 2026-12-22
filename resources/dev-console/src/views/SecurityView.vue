<script setup>
import { useRouter } from 'vue-router';
import { showConfirmDialog, showToast } from 'vant';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const auth = useAuthStore();

const items = [
    { label: '修改密码', desc: '旧密码 + 新密码（一步验证版）', to: '/security/password', icon: 'lock', color: '#3b82f6', bg: '#eaf2ff', test: 'sec-password' },
    { label: '换绑手机号', desc: '旧手机号 + 新手机号验证码', to: '/security/phone', icon: 'phone-o', color: '#10b981', bg: '#e7f8ef', test: 'sec-phone' },
    { label: '换绑邮箱', desc: '旧邮箱 + 新邮箱验证码', to: '/security/email', icon: 'envelop-o', color: '#8b5cf6', bg: '#f3efff', test: 'sec-email' },
    { label: '注销账号', desc: '不可恢复，需输入确认词', to: '/security/cancel', icon: 'warning-o', color: '#ef4444', bg: '#feeceb', test: 'sec-cancel' },
];

async function logout() {
    try {
        await showConfirmDialog({ title: '退出登录', message: '确定要退出当前账号吗？' });
    } catch (e) {
        return;
    }
    await auth.logout();
    showToast('已退出登录');
    router.replace('/mine');
}
</script>

<template>
    <div data-test="security">
        <div class="dc-page">
            <van-cell-group inset>
                <van-cell v-for="it in items" :key="it.label" :title="it.label" :label="it.desc" is-link :data-test="it.test" @click="router.push(it.to)">
                    <template #icon>
                        <span class="mine-cell-ico" :style="{ background: it.bg, color: it.color }"><van-icon :name="it.icon" /></span>
                    </template>
                </van-cell>
                <van-cell title="退出登录" label="调用 /api/user/logout 并清除本地 token" is-link data-test="sec-logout" @click="logout">
                    <template #icon>
                        <span class="mine-cell-ico" style="background: #f1f5f9; color: #64748b"><van-icon name="revoke" /></span>
                    </template>
                </van-cell>
            </van-cell-group>
            <p class="dc-form-tip">改密的手机/邮箱验证码版、两步验证版（verify → change）、绑定新手机号/邮箱（不验证旧）等变体，在「服务 → 全部接口调试」里直接调用。</p>
        </div>
    </div>
</template>
