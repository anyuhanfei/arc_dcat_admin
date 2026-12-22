import { defineStore } from 'pinia';
import { api } from '@/api';

const KEY_TOKEN = 'dc_token';
let inflightUser = null;

export const useAuthStore = defineStore('dc-auth', {
    state: () => ({
        token: localStorage.getItem(KEY_TOKEN) || '',
        user: null,
        fetched: false,
    }),
    getters: {
        isLogin(state) {
            return !!state.token;
        },
    },
    actions: {
        setToken(token) {
            this.token = token || '';
            if (this.token) localStorage.setItem(KEY_TOKEN, this.token);
            else localStorage.removeItem(KEY_TOKEN);
        },
        // 登录 / 注册接口返回 data.token + data.user
        setLogin(data) {
            this.setToken(data?.token || '');
            this.user = data?.user || null;
            this.fetched = !!this.user;
        },
        clearToken() {
            this.setToken('');
            this.user = null;
            this.fetched = false;
        },
        async fetchUser(force = false) {
            if (!this.token) return null;
            if (this.fetched && !force && this.user) return this.user;
            if (inflightUser && !force) return inflightUser;
            const token = this.token;
            inflightUser = api
                .post('/api/user/info', {})
                .then((payload) => {
                    if (token === this.token) {
                        this.user = payload.data || {};
                        this.fetched = true;
                    }
                    return this.user;
                })
                .finally(() => {
                    inflightUser = null;
                });
            return inflightUser;
        },
        async logout() {
            try {
                await api.post('/api/user/logout', {});
            } catch (e) {
                /* 即使接口失败也清本地登录态 */
            }
            this.clearToken();
        },
    },
});
