export class ApiError extends Error {
    constructor(message, extra = {}) {
        super(message || '请求失败');
        this.name = 'ApiError';
        this.code = extra.code ?? 0;
        this.errorFlag = extra.errorFlag || '';
        this.errors = extra.errors || {};
        this.raw = extra.raw ?? null;
        this.network = !!extra.network;
    }

    // 表单字段错误首条提示（errors: {field: [msg]}）
    firstError() {
        const keys = Object.keys(this.errors || {});
        if (!keys.length) return '';
        const first = this.errors[keys[0]];
        return Array.isArray(first) ? first[0] || '' : String(first || '');
    }
}
