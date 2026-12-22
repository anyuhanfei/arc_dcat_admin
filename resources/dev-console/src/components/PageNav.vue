<script setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import RequestBadge from './RequestBadge.vue';

const route = useRoute();
const router = useRouter();
const title = computed(() => route.meta.title || '');
const isRoot = computed(() => !!route.meta.tab);

function onBack() {
    if (window.history.state && window.history.state.back) router.back();
    else router.replace('/');
}
</script>

<template>
    <van-nav-bar class="dc-nav" :title="title" :left-arrow="!isRoot" :border="false" @click-left="onBack">
        <template #right>
            <RequestBadge />
        </template>
    </van-nav-bar>
</template>
