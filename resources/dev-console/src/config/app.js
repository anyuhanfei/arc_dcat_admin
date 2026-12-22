// 预览台配置（与具体业务无关的基础参数）
export const APP_NAME = '通用模板 App';
export const APP_SLOGAN = '内容 · 消息 · 服务 · 我的，一套接口全打通';
export const APP_EYEBROW = 'GENERAL TEMPLATE';

// Swagger JSON：接口中文名与「全部接口调试」的数据来源
export const API_DOCS_URL = '/docs?api-docs.json';

// 文件上传：字段名与返回取值路径（与 /api/sys/upload 约定一致）
export const UPLOAD = {
    path: '/api/sys/upload',
    fileKey: 'file',
    resultPath: 'path',
    resultUrl: 'url',
};

// 消息类型筛选项（与后端 MessageType 枚举一致）
export const MESSAGE_TYPES = [
    { label: '全部', value: '' },
    { label: '系统', value: 1 },
    { label: '订单', value: 2 },
];
