<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useConsoleStore } from '@/stores/console';

defineProps({ float: Boolean });
const route = useRoute();
const store = useConsoleStore();
const count = computed(() => store.logs.filter((l) => l.route?.fullPath === route.fullPath).length);
</script>

<template>
    <button type="button" class="dc-req-badge" :class="{ 'is-float': float }" data-test="page-req" @click.stop="store.openPanel(route.fullPath)">
        <van-icon name="exchange" /> {{ count }} 请求
    </button>
</template>
