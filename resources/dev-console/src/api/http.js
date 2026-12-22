import axios from 'axios';
import { useConfigStore } from '@/stores/config';
import { useAuthStore } from '@/stores/auth';
import { useConsoleStore } from '@/stores/console';
import { UPLOAD } from '@/config/app';
import { ApiError } from '@/utils/error';
import router from '@/router';

const http = axios.create({
    timeout: 15000,
    headers: { Accept: 'application/json' },
});

let seq = 0;

http.interceptors.request.use((cfg) => {
    const config = useConfigStore();
    const auth = useAuthStore();
    cfg.dcStart = performance.now();
    cfg.dcId = ++seq;
    cfg.dcRawBody = cfg.data;
    cfg.baseURL = config.apiBase || '';
    if (auth.token) cfg.headers.Authorization = `Bearer ${auth.token}`;
    if (typeof FormData !== 'undefined' && cfg.data instanceof FormData) {
        delete cfg.headers['Content-Type'];
    } else {
        cfg.headers['Content-Type'] = 'application/json';
    }
    return cfg;
});

function currentRouteSnapshot() {
    const r = router.currentRoute.value;
    return { fullPath: r.fullPath, name: String(r.name || ''), title: r.meta?.title || '' };
}

function pushEntry(cfg, { response, ok, ms, code, msg }) {
    const consoleStore = useConsoleStore();
    const config = useConfigStore();
    const auth = useAuthStore();
    const method = (cfg.method || 'post').toUpperCase();
    const path = String(cfg.url || '').split('?')[0];
    const entry = consoleStore.buildLogEntry({
        id: cfg.dcId,
        method,
        path,
        body: cfg.dcRawBody,
        ms,
        response,
        ok,
        code,
        msg,
        token: auth.token,
        base: config.apiBase,
    });
    entry.route = currentRouteSnapshot();
    consoleStore.pushLog(entry);
    return entry;
}

http.interceptors.response.use(
    (res) => {
        const cfg = res.config;
        const ms = Math.round(performance.now() - cfg.dcStart);
        const body = res.data && typeof res.data === 'object' ? res.data : { code: res.status, msg: '', data: res.data };
        const ok = res.status === 200 && body.code === 1;
        pushEntry(cfg, { response: body, ok, ms, code: body.code, msg: body.msg || '' });
        if (!ok && body.error_flag === 'no_login') {
            useAuthStore().clearToken();
            window.dispatchEvent(new CustomEvent('dc:no-login'));
        }
        return res;
    },
    (err) => {
        const cfg = err.config || {};
        const ms = cfg.dcStart ? Math.round(performance.now() - cfg.dcStart) : 0;
        const status = err.response?.status;
        const body = err.response?.data && typeof err.response.data === 'object' ? err.response.data : null;
        const msg =
            err.code === 'ECONNABORTED'
                ? '请求超时（15 秒）'
                : body?.msg || (status ? `HTTP ${status}` : '网络异常，无法连接接口');
        if (cfg.dcId) {
            pushEntry(cfg, { response: body || { error: msg }, ok: false, ms, code: body?.code ?? status ?? 0, msg });
        }
        return Promise.reject(err);
    }
);

function toApiError(e) {
    if (e instanceof ApiError) return e;
    const status = e?.response?.status;
    const body = e?.response?.data;
    const msg =
        e?.code === 'ECONNABORTED'
            ? '请求超时（15 秒），请重试'
            : body?.msg || (status ? `请求失败（HTTP ${status}）` : '网络异常，无法连接接口');
    return new ApiError(msg, {
        code: body?.code ?? status ?? 0,
        errorFlag: body?.error_flag || '',
        errors: body?.errors || {},
        raw: body || null,
        network: !status,
    });
}

async function request(method, path, body) {
    try {
        const res = await http.request({
            method,
            url: path,
            data: method === 'get' ? undefined : body ?? {},
        });
        const payload = res.data || {};
        if (payload.code !== 1) {
            throw new ApiError(payload.msg || '请求失败', {
                code: payload.code ?? 0,
                errorFlag: payload.error_flag || '',
                errors: payload.errors || {},
                raw: payload,
            });
        }
        return payload; // { code, msg, data }
    } catch (e) {
        throw toApiError(e);
    }
}

export const api = {
    post: (path, body = {}) => request('post', path, body),
    get: (path) => request('get', path),
    // 文件上传：返回 { path, url, type, ext, size }；表单只提交 path
    async upload(file) {
        const fd = new FormData();
        fd.append(UPLOAD.fileKey, file);
        try {
            const res = await http.post(UPLOAD.path, fd);
            const payload = res.data || {};
            if (payload.code !== 1) {
                throw new ApiError(payload.msg || '上传失败', { code: payload.code, errorFlag: payload.error_flag, errors: payload.errors, raw: payload });
            }
            return payload.data || {};
        } catch (e) {
            throw toApiError(e);
        }
    },
};
