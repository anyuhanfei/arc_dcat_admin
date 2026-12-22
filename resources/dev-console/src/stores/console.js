import { defineStore } from 'pinia';
import { API_DOCS_URL } from '@/config/app';
import { maskBody, buildCurl, isEmail } from '@/utils/format';

const MAX_LOGS = 300;

function pathToRegex(docPath) {
    return new RegExp('^' + docPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\\\{[^}]+\\\}/g, '[^/]+') + '$');
}

export const useConsoleStore = defineStore('dc-console', {
    state: () => ({
        logs: [],
        activeLogId: null,
        // Swagger 解析结果：all = 接口列表；map = "METHOD path" -> info；matchers = 模板路径匹配
        apiDocs: { loaded: false, error: '', all: [], map: {}, matchers: [] },
    }),
    actions: {
        async loadDocs() {
            if (this.apiDocs.loaded) return;
            try {
                const res = await fetch(API_DOCS_URL, { headers: { Accept: 'application/json' } });
                if (!res.ok) throw new Error('HTTP ' + res.status);
                const doc = await res.json();
                const all = [];
                const map = {};
                const matchers = [];
                Object.keys(doc.paths || {}).forEach((path) => {
                    Object.keys(doc.paths[path] || {}).forEach((method) => {
                        const op = doc.paths[path][method];
                        if (!['get', 'post', 'put', 'delete', 'patch'].includes(method)) return;
                        const M = method.toUpperCase();
                        const rb = op.requestBody?.content?.['application/json']?.schema;
                        let props = {};
                        let required = [];
                        if (rb?.$ref) {
                            const name = rb.$ref.split('/').pop();
                            const sch = doc.components?.schemas?.[name] || {};
                            props = sch.properties || {};
                            required = sch.required || [];
                        }
                        const info = {
                            method: M,
                            path,
                            summary: op.summary || path,
                            description: op.description || '',
                            tag: (op.tags && op.tags[0]) || '其他',
                            required,
                            props: Object.keys(props).map((k) => ({
                                name: k,
                                type: props[k].type || 'string',
                                description: props[k].description || '',
                                example: props[k].example,
                            })),
                        };
                        all.push(info);
                        map[`${M} ${path}`] = info;
                        if (path.includes('{')) matchers.push({ regex: pathToRegex(path), info });
                    });
                });
                all.sort((a, b) => a.tag.localeCompare(b.tag, 'zh') || a.path.localeCompare(b.path));
                this.apiDocs = { loaded: true, error: '', all, map, matchers };
            } catch (e) {
                this.apiDocs.error = e?.message || '接口文档加载失败';
                this.apiDocs.loaded = true;
            }
        },
        // 按 METHOD + path 查接口中文名（精确 → 模板匹配）
        apiName(method, path) {
            const m = (method || 'POST').toUpperCase();
            const clean = String(path || '').split('?')[0];
            const exact = this.apiDocs.map[`${m} ${clean}`];
            if (exact) return exact.summary;
            for (const { regex, info } of this.apiDocs.matchers) {
                if (info.method === m && regex.test(clean)) return info.summary;
            }
            return '';
        },
        apiInfo(method, path) {
            const m = (method || 'POST').toUpperCase();
            const exact = this.apiDocs.map[`${m} ${path}`];
            if (exact) return exact;
            for (const { regex, info } of this.apiDocs.matchers) {
                if (info.method === m && regex.test(path)) return info;
            }
            return null;
        },
        // 接口 body 预填骨架（按 Swagger 属性生成，可再编辑）
        sampleBody(info) {
            const body = {};
            if (!info) return body;
            info.props.forEach((p) => {
                if (p.name === 'page') body[p.name] = 1;
                else if (p.name === 'pagesize' || p.name === 'perPage') body[p.name] = 10;
                else if (p.example !== undefined) body[p.name] = p.example;
                else if (p.type === 'integer' || p.type === 'number') body[p.name] = 1;
                else if (p.type === 'boolean') body[p.name] = false;
                else if (p.type === 'array') body[p.name] = [];
                else if (p.type === 'object') body[p.name] = {};
                else body[p.name] = '';
            });
            return body;
        },
        pushLog(entry) {
            this.logs.push(entry);
            if (this.logs.length > MAX_LOGS) this.logs.splice(0, this.logs.length - MAX_LOGS);
            window.__events = window.__events || [];
            window.__events.push({
                id: entry.id,
                name: entry.name,
                method: entry.method,
                path: entry.path,
                body: entry.body,
                ms: entry.ms,
                code: entry.code,
                ok: entry.ok,
                route: entry.route?.fullPath || '',
            });
        },
        clearLogs() {
            this.logs = [];
            this.activeLogId = null;
        },
        // 打开请求面板并定位到某页最近一条请求（不重发请求）
        openPanel(fullPath) {
            if (fullPath) {
                const list = this.logs.filter((l) => l.route?.fullPath === fullPath);
                this.activeLogId = list.length ? list[list.length - 1].id : null;
            }
            this.panelVisible = true;
            window.dispatchEvent(new CustomEvent('dc:open-panel'));
        },
        buildLogEntry({ id, method, path, body, ms, response, ok, code, msg, token, base }) {
            const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
            return {
                id,
                method,
                path,
                name: this.apiName(method, path),
                body: maskBody(body),
                ms,
                code: code ?? 0,
                msg: msg || '',
                ok: !!ok,
                response,
                curl: buildCurl({ method, path, body, token, base, isForm }),
                time: Date.now(),
            };
        },
    },
});

export { isEmail };
