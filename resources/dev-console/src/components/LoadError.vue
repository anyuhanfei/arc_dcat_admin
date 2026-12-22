<script setup>
defineProps({ message: { type: String, default: '加载失败' } });
defineEmits(['retry']);
</script>

<template>
    <div class="dc-load-error" data-test="load-error">
        <van-icon name="warning-o" size="32" />
        <p>{{ message }}</p>
        <van-button size="small" round type="primary" data-test="retry" @click="$emit('retry')">重试</van-button>
    </div>
</template>
