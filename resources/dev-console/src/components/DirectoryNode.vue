<script setup>
import { computed } from 'vue';

const props = defineProps({
    node: { type: Object, required: true },
    collapsed: { type: Object, required: true },
    activePath: { type: String, default: '' },
    depth: { type: Number, default: 0 },
});
defineEmits(['toggle', 'navigate']);

const isGroup = computed(() => Array.isArray(props.node.children));
const isCollapsed = computed(() => !!props.collapsed[props.node.key]);
const isActive = computed(() => !isGroup.value && props.node.path === props.activePath);
</script>

<template>
    <div v-if="isGroup" class="dir-group">
        <button
            type="button"
            class="dir-group-head"
            :style="{ paddingLeft: 10 + depth * 12 + 'px' }"
            :data-test="'dir-group-' + node.key"
            :aria-expanded="!isCollapsed"
            @click="$emit('toggle', node.key)"
        >
            <van-icon :name="isCollapsed ? 'arrow' : 'arrow-down'" class="dir-caret" />
            <span class="dir-group-title">{{ node.title }}</span>
        </button>
        <div v-show="!isCollapsed" class="dir-children">
            <DirectoryNode
                v-for="ch in node.children"
                :key="ch.key"
                :node="ch"
                :collapsed="collapsed"
                :active-path="activePath"
                :depth="depth + 1"
                @toggle="$emit('toggle', $event)"
                @navigate="$emit('navigate', $event)"
            />
        </div>
    </div>
    <button
        v-else
        type="button"
        class="dir-item"
        :class="{ 'is-active': isActive }"
        :style="{ paddingLeft: 14 + depth * 12 + 'px' }"
        :data-test="'dir-page-' + node.key"
        :title="node.note || node.path"
        @click="$emit('navigate', node)"
    >
        <span class="dir-item-dot"></span>
        <span class="dir-item-title">{{ node.title }}</span>
        <span v-if="node.badge" class="dir-badge">{{ node.badge }}</span>
    </button>
</template>
