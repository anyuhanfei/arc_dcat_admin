import { defineStore } from 'pinia';

const KEY_ENVS = 'dc_envs';
const KEY_ENV_CURRENT = 'dc_env_current';

function loadEnvs() {
    try {
        const raw = JSON.parse(localStorage.getItem(KEY_ENVS) || 'null');
        if (Array.isArray(raw) && raw.length) {
            return raw.map((e) => ({
                name: String(e.name || '环境'),
                base: String(e.base || '').replace(/\/+$/, ''),
            }));
        }
    } catch (e) {
        /* ignore */
    }
    return [{ name: '本地', base: '' }];
}

// 运行环境（API 根地址）；账号 token 在 auth store
export const useConfigStore = defineStore('dc-config', {
    state: () => ({
        envs: loadEnvs(),
        current: (() => {
            const idx = parseInt(localStorage.getItem(KEY_ENV_CURRENT) || '0', 10);
            return Number.isFinite(idx) && idx >= 0 ? idx : 0;
        })(),
        dialogVisible: false,
    }),
    getters: {
        currentEnv(state) {
            return state.envs[state.current] || state.envs[0] || { name: '本地', base: '' };
        },
        apiBase() {
            return this.currentEnv.base || '';
        },
    },
    actions: {
        persist() {
            localStorage.setItem(KEY_ENVS, JSON.stringify(this.envs));
            localStorage.setItem(KEY_ENV_CURRENT, String(this.current));
        },
        addEnv() {
            this.envs.push({ name: `环境 ${this.envs.length + 1}`, base: '' });
        },
        removeEnv(idx) {
            if (this.envs.length <= 1) return;
            this.envs.splice(idx, 1);
            if (this.current >= this.envs.length) this.current = this.envs.length - 1;
        },
        openDialog() {
            this.dialogVisible = true;
        },
    },
});
