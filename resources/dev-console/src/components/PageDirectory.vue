<script setup>
import { computed, nextTick, reactive, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { PAGE_TREE, walkTree } from '@/config/directory';
import DirectoryNode from './DirectoryNode.vue';

const route = useRoute();
const router = useRouter();

const collapsed = reactive({});
const activePath = computed(() => route.path);
const stats = computed(() => {
    let pages = 0;
    let groups = 0;
    walkTree(PAGE_TREE, (n) => (Array.isArray(n.children) ? groups++ : pages++));
    return { pages, groups };
});

function toggle(key) {
    collapsed[key] = !collapsed[key];
}
function expandAll() {
    Object.keys(collapsed).forEach((k) => delete collapsed[k]);
}
function collapseAll() {
    walkTree(PAGE_TREE, (n) => {
        if (Array.isArray(n.children)) collapsed[n.key] = true;
    });
}
function navigate(node) {
    if (!node.path) return;
    if (route.path !== node.path) router.push(node.path);
}

watch(
    () => route.path,
    () => {
        nextTick(() => {
            const el = document.querySelector('.dc-directory .dir-item.is-active');
            if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
        });
    }
);
</script>

<template>
    <div class="dc-directory" data-test="directory">
        <div class="dir-head">
            <span class="dir-head-title">页面目录</span>
            <span class="dir-head-count">{{ stats.pages }} 页</span>
            <button type="button" class="dir-head-btn" data-test="dir-collapse-all" @click="collapseAll">收起</button>
            <button type="button" class="dir-head-btn" data-test="dir-expand-all" @click="expandAll">展开</button>
        </div>
        <div class="dir-body">
            <DirectoryNode
                v-for="n in PAGE_TREE"
                :key="n.key"
                :node="n"
                :collapsed="collapsed"
                :active-path="activePath"
                :depth="0"
                @toggle="toggle"
                @navigate="navigate"
            />
        </div>
        <div class="dir-foot">带「详情」的页面需要动态参数，点击会先打开对应列表页。</div>
    </div>
</template>
