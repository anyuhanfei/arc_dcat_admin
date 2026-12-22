<script setup>
import { ref } from 'vue';
import { showToast } from 'vant';
import { api } from '@/api';

const props = defineProps({
    modelValue: { type: Array, default: () => [] }, // [{ path, url }]
    max: { type: Number, default: 1 },
});
const emit = defineEmits(['update:modelValue']);

const input = ref(null);
const uploading = ref(false);
const previewVisible = ref(false);
const previewIndex = ref(0);

function choose() {
    input.value?.click();
}

async function onFiles(e) {
    const files = Array.from(e.target.files || []).slice(0, Math.max(0, props.max - props.modelValue.length));
    e.target.value = '';
    if (!files.length) return;
    uploading.value = true;
    const next = [...props.modelValue];
    try {
        for (const file of files) {
            const data = await api.upload(file);
            next.push({ path: data.path || '', url: data.url || URL.createObjectURL(file) });
        }
        emit('update:modelValue', next);
    } catch (err) {
        showToast(err.message || '上传失败');
    } finally {
        uploading.value = false;
    }
}

function remove(i) {
    const next = [...props.modelValue];
    next.splice(i, 1);
    emit('update:modelValue', next);
}

function preview(i) {
    previewIndex.value = i;
    previewVisible.value = true;
}
</script>

<template>
    <div class="dc-img-picker" data-test="image-picker">
        <div v-for="(item, i) in modelValue" :key="i" class="dc-img-picker-item">
            <img :src="item.url" alt="" @click="preview(i)" />
            <span class="dc-img-picker-del" data-test="image-remove" @click.stop="remove(i)"><van-icon name="cross" /></span>
        </div>
        <div v-if="modelValue.length < max" class="dc-img-picker-add" data-test="image-add" @click="choose">
            <van-loading v-if="uploading" size="18" />
            <van-icon v-else name="plus" size="20" />
        </div>
        <input ref="input" type="file" accept="image/*" :multiple="max > 1" hidden @change="onFiles" />
        <van-image-preview v-model:show="previewVisible" :images="modelValue.map((m) => m.url)" :start-position="previewIndex" />
    </div>
</template>
