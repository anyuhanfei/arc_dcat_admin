<script setup>
import { ref, watch } from 'vue';
import { showToast } from 'vant';
import { useConfigStore } from '@/stores/config';
import { useAuthStore } from '@/stores/auth';

const config = useConfigStore();
const auth = useAuthStore();

const envDraft = ref([]);
const curDraft = ref(0);
const tokenDraft = ref('');

watch(
    () => config.dialogVisible,
    (visible) => {
        if (!visible) return;
        envDraft.value = config.envs.map((e) => ({ ...e }));
        curDraft.value = config.current;
        tokenDraft.value = auth.token;
    }
);

function addEnv() {
    envDraft.value.push({ name: `环境 ${envDraft.value.length + 1}`, base: '' });
}

function removeEnv(idx) {
    if (envDraft.value.length <= 1) return;
    envDraft.value.splice(idx, 1);
    if (curDraft.value >= envDraft.value.length) curDraft.value = envDraft.value.length - 1;
}

function apply() {
    config.envs = envDraft.value.map((e) => ({
        name: String(e.name || '环境').trim() || '环境',
        base: String(e.base || '').trim().replace(/\/+$/, ''),
    }));
    config.current = Math.min(curDraft.value, config.envs.length - 1);
    config.persist();
    auth.setToken(String(tokenDraft.value || '').trim());
    if (auth.token) auth.fetchUser(true).catch(() => {});
    config.dialogVisible = false;
    showToast('已应用环境与账号');
}
</script>

<template>
    <van-popup v-model:show="config.dialogVisible" position="bottom" round :style="{ maxHeight: '86%' }" data-test="config-dialog">
        <div class="dc-cfg">
            <div class="dc-cfg-head">
                <div class="dc-cfg-title">环境（API 根地址）</div>
                <button type="button" class="dc-link" data-test="cfg-add-env" @click="addEnv">+ 添加环境</button>
            </div>
            <div v-for="(env, i) in envDraft" :key="i" class="dc-cfg-env" :class="{ active: curDraft === i }">
                <div class="dc-cfg-env-head">
                    <van-radio :model-value="String(curDraft)" :name="String(i)" checked-color="#2b6cf6" @update:model-value="curDraft = Number($event)">
                        环境 {{ i + 1 }}
                    </van-radio>
                    <button v-if="envDraft.length > 1" type="button" class="dc-link-danger" @click="removeEnv(i)">删除</button>
                </div>
                <van-field v-model="env.name" label="名称" placeholder="本地 / 测试 / 线上" :border="false" data-test="cfg-env-name" />
                <van-field v-model="env.base" label="根地址" placeholder="留空=当前域名；远程填 https://..." :border="false" data-test="cfg-env-base" />
            </div>
            <div class="dc-cfg-title">账号（Bearer Token）</div>
            <van-field
                v-model="tokenDraft"
                type="textarea"
                autosize
                rows="2"
                placeholder="登录后自动填入，也可粘贴已有 token"
                data-test="cfg-token"
            />
            <p class="dc-cfg-tip">环境与账号只保存在本机 localStorage，不写仓库；点「应用」后立即生效，无需刷新。</p>
            <div class="dc-cfg-foot">
                <van-button block round type="primary" data-test="cfg-apply" @click="apply">应用并关闭</van-button>
            </div>
        </div>
    </van-popup>
</template>
