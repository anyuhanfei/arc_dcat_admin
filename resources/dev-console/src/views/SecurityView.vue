<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { showConfirmDialog, showToast } from 'vant';
import { useAuthStore } from '@/stores/auth';
import { SECURITY_GROUPS } from '@/config/security';

const router = useRouter();
const auth = useAuthStore();

const GROUP_ICONS = {
    password: { icon: 'lock', color: '#3b82f6', bg: '#eaf2ff' },
    phone: { icon: 'phone-o', color: '#10b981', bg: '#e7f8ef' },
    email: { icon: 'envelop-o', color: '#8b5cf6', bg: '#f3efff' },
};

const groups = computed(() => SECURITY_GROUPS);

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
            <van-cell-group v-for="g in groups" :key="g.key" inset :title="g.title">
                <van-cell
                    v-for="it in g.items"
                    :key="it.key"
                    :title="it.label"
                    :label="it.desc"
                    is-link
                    :data-test="'sec-' + g.key + '-' + it.key"
                    :title-class="it.danger ? 'dc-danger-text' : ''"
                    @click="router.push(`/security/${g.key}/${it.key}`)"
                >
                    <template #icon>
                        <span class="mine-cell-ico" :style="{ background: GROUP_ICONS[g.key].bg, color: GROUP_ICONS[g.key].color }">
                            <van-icon :name="GROUP_ICONS[g.key].icon" />
                        </span>
                    </template>
                    <template #value>
                        <span v-if="it.danger" class="dc-tag is-danger">不验证旧</span>
                    </template>
                </van-cell>
            </van-cell-group>

            <van-cell-group inset title="会话" style="margin-top: 12px">
                <van-cell title="注销账号" label="不可恢复，需输入确认词" is-link data-test="sec-cancel" @click="router.push('/security/cancel')">
                    <template #icon>
                        <span class="mine-cell-ico" style="background: #feeceb; color: #ef4444"><van-icon name="warning-o" /></span>
                    </template>
                </van-cell>
                <van-cell title="退出登录" label="调用 /api/user/logout 并清除本地 token" is-link data-test="sec-logout" @click="logout">
                    <template #icon>
                        <span class="mine-cell-ico" style="background: #f1f5f9; color: #64748b"><van-icon name="revoke" /></span>
                    </template>
                </van-cell>
            </van-cell-group>

            <p class="dc-form-tip">每个条目对应后端一个真实接口：一步验证版一次请求完成，两步验证版第一步拿 verify_token、第二步提交，不验证旧方式只校验新手机号 / 新邮箱（页面会标红提示）。</p>
        </div>
    </div>
</template>
