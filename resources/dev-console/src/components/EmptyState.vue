<script setup>
defineProps({
    text: { type: String, default: '暂无数据' },
    actionText: { type: String, default: '' },
});
defineEmits(['action']);
</script>

<template>
    <div class="dc-empty" data-test="empty">
        <van-empty :image-size="88" :description="text">
            <van-button v-if="actionText" size="small" round type="primary" data-test="empty-action" @click="$emit('action')">{{ actionText }}</van-button>
        </van-empty>
    </div>
</template>
