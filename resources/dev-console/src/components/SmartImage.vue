<script setup>
import { ref, watch } from 'vue';

const props = defineProps({ src: { type: String, default: '' } });
const failed = ref(false);
watch(
    () => props.src,
    () => {
        failed.value = false;
    }
);
</script>

<template>
    <img v-if="src && !failed" :src="src" class="dc-img" loading="lazy" alt="" @error="failed = true" />
</template>
