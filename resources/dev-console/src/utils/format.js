const SENSITIVE_KEY = /(password|token|secret)/i;

export function deepClone(value) {
    if (value === null || typeof value !== 'object') return value;
    if (value instanceof FormData) return value;
    try {
        return JSON.parse(JSON.stringify(value));
    } catch (e) {
        return value;
    }
}

// 入参脱敏：密码 / token / secret 相关字段统一打码
export function maskBody(body) {
    if (body === undefined || body === null) return undefined;
    if (typeof body === 'string') return body;
    if (typeof FormData !== 'undefined' && body instanceof FormData) {
        const out = {};
        for (const [k, v] of body.entries()) {
            out[k] = typeof v === 'object' && v && 'name' in v ? `@${v.name}` : String(v);
        }
        return out;
    }
    const walk = (val) => {
        if (Array.isArray(val)) return val.map(walk);
        if (val && typeof val === 'object') {
            const out = {};
            Object.keys(val).forEach((k) => {
                out[k] = SENSITIVE_KEY.test(k) ? '***' : walk(val[k]);
            });
            return out;
        }
        return val;
    };
    return walk(deepClone(body));
}

export function pretty(value) {
    if (value === undefined) return '';
    try {
        return JSON.stringify(value, null, 2);
    } catch (e) {
        return String(value);
    }
}

export function buildCurl({ method, path, body, token, base, isForm }) {
    const origin = (base || window.location.origin).replace(/\/+$/, '');
    const url = /^https?:\/\//.test(path) ? path : origin + path;
    const lines = [`curl -X ${method} '${url}'`];
    lines.push(`  -H 'Accept: application/json'`);
    if (token) lines.push(`  -H 'Authorization: Bearer ${token}'`);
    if (method === 'GET') return lines.join(' \\\n');
    if (isForm && body && typeof body === 'object') {
        Object.keys(body).forEach((k) => {
            const v = String(body[k] ?? '');
            lines.push(v.startsWith('@') ? `  -F '${k}=${v}'` : `  -F '${k}=${v}'`);
        });
    } else {
        lines.push(`  -H 'Content-Type: application/json'`);
        lines.push(`  -d '${JSON.stringify(body ?? {})}'`);
    }
    return lines.join(' \\\n');
}

export function isEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim());
}

export function isPhone(v) {
    return /^1\d{10}$/.test(String(v || '').trim());
}

// 对象取值：get(obj, 'data.user.name')
export function pick(obj, path, fallback = '') {
    const val = String(path)
        .split('.')
        .reduce((acc, key) => (acc === null || acc === undefined ? undefined : acc[key]), obj);
    return val === undefined || val === null ? fallback : val;
}

export function copyText(text, okMsg = '已复制') {
    return (navigator.clipboard?.writeText(text) || Promise.reject(new Error('no clipboard'))).catch(() => {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
    });
}
