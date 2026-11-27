/* 极简 API 调试台：spec 驱动，无依赖、无构建 */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const screenEl = () => $('#screen');

const state = {
  spec: null,
  screen: null,          // 当前 screen 定义
  stack: [],             // [{ id, params }]
  params: {},            // 当前页面参数
  pages: {},             // { screenId: { page, pagesize } }
  forms: {},             // { screenId: { field: value } }
  created: [],           // 本次会话写接口产生的数据，用于清理
  vars: {},              // 接口返回里捕获的变量（verify_token 等）
  token: localStorage.getItem('devToken') || '',
  renderSeq: 0,          // 防旧页面异步渲染覆盖新页面
  tour: null,            // 演示状态
  uploadUrls: {},        // 上传成功后回显的完整 URL
  apiNames: {},          // METHOD path -> Swagger 中文名
  apiPatterns: [],
  eventSeq: 0,
  env: null,             // 当前环境 { name, base }
  envs: [],              // 环境列表
  accounts: [],          // token 账号列表
  record: null,          // 正在录制的场景
  scenario: null,        // 最近保存的场景
};

window.__events = [];    // 供自动化断言
window.__created = state.created;

/* ---------- 环境 / 账号配置：只存本机 localStorage ---------- */
function loadRuntimeConfig() {
  const fallback = [{ name: '本地', base: '' }];
  try {
    const envs = JSON.parse(localStorage.getItem('devEnvs') || 'null');
    state.envs = Array.isArray(envs) && envs.length ? envs : fallback;
    const selected = localStorage.getItem('devEnvName');
    state.env = state.envs.find((x) => x.name === selected) || state.envs[0];
    const accounts = JSON.parse(localStorage.getItem('devAccounts') || 'null');
    state.accounts = Array.isArray(accounts) ? accounts : [];
  } catch {
    state.envs = fallback;
    state.env = fallback[0];
    state.accounts = [];
  }
}

function saveEnvConfig() {
  localStorage.setItem('devEnvs', JSON.stringify(state.envs));
  localStorage.setItem('devEnvName', state.env.name);
}

function saveAccountConfig() {
  localStorage.setItem('devAccounts', JSON.stringify(state.accounts));
}

function refreshCfgUI() {
  const envSel = $('#cfgEnv');
  if (!envSel) return;
  envSel.innerHTML = state.envs.map((x) => `<option value="${esc(x.name)}">${esc(x.name)}${x.base ? ' · ' + esc(x.base) : ''}</option>`).join('');
  envSel.value = state.env ? state.env.name : state.envs[0].name;
  const accSel = $('#cfgAccount');
  accSel.innerHTML = state.accounts.length
    ? state.accounts.map((x) => `<option value="${esc(x.name)}">${esc(x.name)}</option>`).join('')
    : '<option value="">（暂无已保存账号）</option>';
  if (state.accounts.length) accSel.value = state.accounts[0].name;
}

function openCfg() {
  refreshCfgUI();
  $('#cfgMask').classList.remove('hidden');
}

function closeCfg() {
  $('#cfgMask').classList.add('hidden');
}

function applyEnv() {
  const name = $('#cfgEnv').value;
  const env = state.envs.find((x) => x.name === name);
  if (!env) return;
  state.env = env;
  saveEnvConfig();
  closeCfg();
  toast('已切换到环境：' + env.name);
  location.reload();
}

function addEnv() {
  const name = $('#cfgEnvName').value.trim();
  const base = $('#cfgEnvBase').value.trim().replace(/\/$/, '');
  if (!name) { toast('请填写环境名称'); return; }
  if (state.envs.some((x) => x.name === name)) { toast('环境名称已存在'); return; }
  state.envs.push({ name, base });
  saveEnvConfig();
  refreshCfgUI();
  $('#cfgEnvName').value = '';
  $('#cfgEnvBase').value = '';
  toast('已添加环境：' + name);
}

function deleteEnv() {
  if (state.envs.length <= 1) { toast('至少保留一个环境'); return; }
  const name = $('#cfgEnv').value;
  state.envs = state.envs.filter((x) => x.name !== name);
  if (state.env.name === name) state.env = state.envs[0];
  saveEnvConfig();
  refreshCfgUI();
  $('#envBadge').textContent = state.env.name;
  toast('已删除环境：' + name);
}

function applyAccount() {
  const name = $('#cfgAccount').value;
  const acc = state.accounts.find((x) => x.name === name);
  if (!acc) { toast('没有可应用的账号'); return; }
  state.token = acc.token;
  $('#tokenInput').value = state.token;
  localStorage.setItem('devToken', state.token);
  closeCfg();
  toast('已应用账号：' + name);
  location.reload();
}

function saveAccount() {
  const name = $('#cfgAccName').value.trim();
  const token = $('#cfgAccToken').value.trim() || state.token;
  if (!name) { toast('请填写账号备注'); return; }
  if (!token) { toast('请填写或先捕获 token'); return; }
  const old = state.accounts.find((x) => x.name === name);
  if (old) old.token = token;
  else state.accounts.push({ name, token });
  state.token = token;
  $('#tokenInput').value = token;
  localStorage.setItem('devToken', token);
  saveAccountConfig();
  refreshCfgUI();
  toast('已保存账号：' + name);
}

function deleteAccount() {
  const name = $('#cfgAccount').value;
  state.accounts = state.accounts.filter((x) => x.name !== name);
  saveAccountConfig();
  refreshCfgUI();
  toast('已删除账号：' + name);
}


/* 图片加载失败：隐藏破图标，保留灰底占位 */
document.addEventListener('error', (e) => {
  if (!e.target || e.target.tagName !== 'IMG') return;
  if (e.target.classList.contains('thumb')) {
    const d = document.createElement('div');
    d.className = 'thumb blank';
    d.textContent = '文';
    e.target.replaceWith(d);
    return;
  }
  if (e.target.classList.contains('cover')) {
    const wrap = e.target.closest('.cover-wrap');
    if (wrap) wrap.remove();
    return;
  }
  e.target.style.visibility = 'hidden';
}, true);

/* ---------- 基础工具 ---------- */
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function getPath(obj, path) {
  if (!path) return undefined;
  return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
}

function esc(v) {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function sanitizeHtml(html) {
  const tpl = document.createElement('div');
  tpl.innerHTML = String(html || '');
  tpl.querySelectorAll('script,style,iframe').forEach((n) => n.remove());
  tpl.querySelectorAll('*').forEach((n) => {
    [...n.attributes].forEach((a) => {
      if (/^on/i.test(a.name)) n.removeAttribute(a.name);
    });
  });
  return tpl.innerHTML;
}

/* 把 spec 里的 "{{key}}" 换成真实值；整串就是占位符时保留原始类型（分页是数字、表单值是字符串） */
function interpValue(value, ctx) {
  if (typeof value !== 'string') return value;
  const m = value.match(/^\{\{\s*(\w+)\s*\}\}$/);
  if (m) {
    const v = ctx[m[1]];
    if (v === undefined || v === null || v === '') return undefined;
    return v;
  }
  return value.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k) => (ctx[k] == null ? '' : ctx[k]));
}

function buildBody(screen, ctx) {
  const src = screen.api.body || {};
  const out = {};
  Object.entries(src).forEach(([k, v]) => {
    const resolved = interpValue(v, ctx);
    if (resolved !== undefined) out[k] = resolved;
  });
  return out;
}

function apiBase() {
  return (state.env && state.env.base ? state.env.base.replace(/\/$/, '') : location.origin);
}
function apiUrl(path) {
  if (/^https?:\/\//.test(String(path))) return String(path);
  return apiBase() + (String(path).startsWith('/') ? path : '/' + path);
}
const pathOf = (scr, ctx) => String(interpValue(scr.api.path, ctx) || scr.api.path);
const methodOf = (scr) => String((scr.api && scr.api.method) || 'POST').toUpperCase();

/* 把返回里的字段捕获成变量，供后续屏（如 verify_token → change）使用 */
function applyCapture(scr, json) {
  if (!scr.capture) return;
  Object.entries(scr.capture).forEach(([key, p]) => {
    const v = getPath(json, p);
    if (v !== undefined && v !== null && v !== '') {
      state.vars[key] = v;
      toast(`已捕获 ${key}`);
    }
  });
}

function rawBlock(json) {
  const box = document.createElement('div');
  box.className = 'rawbox';
  box.innerHTML = `<h4>原始返回</h4><pre data-test="raw-json">${esc(JSON.stringify(json, null, 2))}</pre>`;
  return box;
}

function noteBar(text) {
  const n = el('div', 'note', text);
  n.dataset.test = 'note';
  return n;
}

function displayVal(val) {
  if (val === undefined || val === null || val === '' || (Array.isArray(val) && val.length === 0)) return '—';
  return Array.isArray(val) ? val.join(', ') : String(val);
}

/* ---------- 图标（线性 SVG，跟着文字颜色走） ---------- */
const ICON_PATHS = {
  home: '<path d="M3.5 10.5 12 3.5l8.5 7v9a1 1 0 0 1-1 1h-5.5v-6h-4v6H4.5a1 1 0 0 1-1-1z"/>',
  chat: '<path d="M20.5 11.5a8 8 0 0 1-11.6 7.2L4 20l1.4-4.4A8 8 0 1 1 20.5 11.5z"/>',
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/>',
  user: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.6-3.6 3.5-5.4 7-5.4s6.4 1.8 7 5.4"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
  bell: '<path d="M18 15.5V11a6 6 0 0 0-12 0v4.5L4.5 18h15z"/><path d="M9.5 21a2.6 2.6 0 0 0 5 0"/>',
  help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.4 2.4c-.5.3-.8.7-.8 1.4"/><path d="M12 16.4h.01"/>',
  doc: '<path d="M7 3.5h6l4 4v13H7z"/><path d="M13 3.5v4h4"/><path d="M9.5 12h5M9.5 15h5"/>',
  edit: '<path d="M4 20l4.5-1 10-10-3.5-3.5-10 10z"/><path d="m13 5.5 3.5 3.5"/>',
  shield: '<path d="M12 3l7 3v5.5c0 4-3 7-7 8.5-4-1.5-7-4.5-7-8.5V6z"/><path d="m9 12 2 2 4-4"/>',
  settings: '<path d="M4 7h10M18 7h2M4 12h3M11 12h9M4 17h7M15 17h5"/><circle cx="16" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="13" cy="17" r="2"/>',
  code: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13 5l-2 14"/>',
  terminal: '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="m7 9 3 3-3 3M12 15h5"/>',
  logout: '<path d="M10 4H5v16h5"/><path d="M14 8l4 4-4 4M9 12h9"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  lock: '<rect x="5" y="10" width="14" height="10" rx="2.5"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10"/>',
  inbox: '<path d="M4 13h4l1.5 2h5L16 13h4"/><path d="M5.5 5h13l2.5 8v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5z"/>',
  refresh: '<path d="M19 12a7 7 0 1 1-2-5"/><path d="M19 4v4h-4"/>',
  check: '<path d="m5 12 4.5 4.5L19 7"/>',
  phone: '<path d="M7 3.5h3l1.5 4-2 1.5a12 12 0 0 0 5.5 5.5l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16.5 16.5 0 0 1 5 5.5a2 2 0 0 1 2-2z"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="m4.5 7 7.5 6 7.5-6"/>',
  bolt: '<path d="M13 3 5 13h6l-1 8 8-10h-6z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
  dot: '<circle cx="12" cy="12" r="3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  upload: '<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
  image: '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="8.5" cy="9" r="1.5"/><path d="m4 17 5-5 4 4 3-3 4 4"/>',
  arrow: '<path d="M4 12h15M14 6l6 6-6 6"/>',
};
function icon(name, cls = '') {
  const paths = ICON_PATHS[name] || ICON_PATHS.dot;
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
}

/* ---------- 请求 + 右侧日志 ---------- */
async function loadApiNames() {
  const docs = (state.spec && state.spec.apiDocs) || '/docs?api-docs.json';
  try {
    const res = await fetch(apiUrl(docs));
    if (!res.ok) throw new Error(String(res.status));
    const doc = await res.json();
    Object.entries(doc.paths || {}).forEach(([path, methods]) => {
      ['get', 'post', 'put', 'patch', 'delete'].forEach((m) => {
        const op = methods[m];
        if (!op || !op.summary) return;
        const key = `${m.toUpperCase()} ${path}`;
        state.apiNames[key] = op.summary;
        if (path.includes('{')) {
          const rePath = path.split('/').map((seg) => seg.startsWith('{') ? '([^/]+)' : seg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('/');
          state.apiPatterns.push({ re: new RegExp('^' + rePath + '$'), method: m.toUpperCase(), name: op.summary });
        }
      });
    });
  } catch (e) {
    // 没有 Swagger JSON 时用 screen 标题兜底，不影响预览
  }
  if (!Object.keys(state.apiNames).length && state.spec) {
    state.spec.screens.forEach((scr) => {
      const p = scr.api && scr.api.path;
      if (p) state.apiNames[`${String((scr.api.method || 'POST')).toUpperCase()} ${p}`] = scr.title || p;
    });
  }
}

function apiName(method, path) {
  const exact = state.apiNames[`${method} ${path}`];
  if (exact) return exact;
  const p = state.apiPatterns.find((x) => x.method === method && x.re.test(path));
  return p ? p.name : '';
}

async function send(path, body, formData, method = 'POST', fileKey = '') {
  const full = apiUrl(path);
  const headers = {};
  if (!formData) headers['Content-Type'] = 'application/json';
  if (state.token) headers.Authorization = 'Bearer ' + state.token;

  const t0 = performance.now();
  let res, json = null, text = '';
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    res = await fetch(full, {
      method,
      headers,
      signal: ctrl.signal,
      body: method === 'GET' || method === 'HEAD' ? undefined : (formData || JSON.stringify(body)),
    });
    text = await res.text();
    try { json = JSON.parse(text); } catch { json = { _raw: text }; }
  } catch (e) {
    json = { code: 0, msg: e && e.name === 'AbortError' ? '请求超时（15 秒）' : String(e), _error: true };
  } finally {
    clearTimeout(timer);
  }
  if (json && json.error_flag === 'no_login') {
    state.token = '';
    localStorage.removeItem('devToken');
    const ti = $('#tokenInput');
    if (ti) ti.value = '';
  }
  const ms = Math.round(performance.now() - t0);
  const ok = !!(json && json.code === 1);
  if (ok) captureToken(json);
  const safeBody = maskBody(body);
  const event = {
    id: ++state.eventSeq, path, full, method, body: safeBody, ms,
    httpStatus: res ? res.status : 0, ok, code: json && json.code,
    name: apiName(method, path) || (state.screen && state.screen.title) || '',
    screen: state.screen && state.screen.id,
    screenTitle: state.screen && state.screen.title,
    screenParams: { ...state.params },
    multipart: !!formData, fileKey,
  };
  logEntry(event, json);
  window.__events.push({ ...event, json: undefined });
  updatePageReq(state.screen);
  return { ok, json, ms, httpStatus: res ? res.status : 0 };
}

/* 日志里的密码/密钥字段打码，方便截图和分享 */
function maskBody(body) {
  const out = JSON.parse(JSON.stringify(body || {}));
  Object.keys(out).forEach((k) => {
    if (/password|secret|token/i.test(k)) out[k] = '***';
  });
  return out;
}

/* 登录类接口返回 token 时自动写入顶部输入框和 localStorage */
function captureToken(json) {
  const data = json && json.data;
  const token = (data && (data.token || data.access_token)) || (json && json.token);
  if (typeof token !== 'string' || token.length < 10) return;
  state.token = token;
  localStorage.setItem('devToken', token);
  const inp = $('#tokenInput');
  if (inp) inp.value = token;
  toast('已捕获 token');
}

function logEntry(ev, json) {
  const { path, full, method, body, ms, httpStatus, ok, multipart, fileKey, name, screen, screenTitle } = ev;
  const wrap = document.createElement('div');
  wrap.className = 'entry';
  let curl = `curl -X ${method} '${full}'`;
  if (state.token) curl += ` \\\n  -H 'Authorization: Bearer ${state.token}'`;
  if (method !== 'GET') {
    if (multipart) {
      Object.entries(body).forEach(([k, v]) => {
        curl += k === fileKey ? ` \\\n  -F '${k}=@${v}'` : ` \\\n  -F '${k}=${v}'`;
      });
    } else {
      curl += ` \\\n  -H 'Content-Type: application/json'`;
      curl += ` \\\n  -d '${JSON.stringify(body)}'`;
    }
  }

  wrap.innerHTML = `
    <div class="sum" data-test="log-entry">
      <span class="m">${esc(method)}</span>
      <span class="p" title="${esc(path)}">${esc(path)}</span>
      ${name ? `<span class="name" title="${esc(name)}">${esc(name)}</span>` : ''}
      <span class="st ${ok ? 'ok' : 'bad'}">${httpStatus}${ok ? '' : ' · code=' + esc(json && json.code)}</span>
      <span class="ms">${ms} ms</span>
      <button class="loc" data-test="locate-${ev.id}" title="回到触发页面">定位</button>
    </div>
    <div class="body">
      <h4>请求参数</h4><pre>${esc(JSON.stringify(body, null, 2))}</pre>
      <h4>返回数据</h4><pre>${esc(JSON.stringify(json, null, 2))}</pre>
      <div class="curl"><pre class="curl-text">${esc(curl)}</pre><button>复制</button></div>
    </div>`;
  wrap.dataset.id = String(ev.id);
  wrap.querySelector('.sum').onclick = () => wrap.classList.toggle('open');
  const loc = wrap.querySelector('.loc');
  if (!screen) loc.remove();
  else loc.onclick = (e) => { e.stopPropagation(); locateEvent(ev); };
  wrap.querySelector('.curl button').onclick = async (e) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(curl);
      e.target.textContent = '已复制';
      setTimeout(() => (e.target.textContent = '复制'), 1200);
    } catch {
      e.target.previousElementSibling.select();
    }
  };
  const log = $('#log');
  $$('.entry.open', log).forEach((n) => n.classList.remove('open'));
  wrap.classList.add('open');
  log.prepend(wrap);
  while (log.children.length > 60) log.lastElementChild.remove();
}

/* 请求 → 页面定位；页面上的“n 请求”反向打开最近一条日志 */
async function locateEvent(ev) {
  if (!ev || !ev.screen) return;
  if (state.record && state.record.active) stopRecording();
  if (state.tour) stopTour(false);
  state.stack = [];
  await navigate(ev.screen, ev.screenParams || {}, true);
  toast('已定位到 ' + (ev.screenTitle || ev.screen));
}

function updatePageReq(scr = state.screen) {
  if (!scr) return;
  const evs = window.__events.filter((e) => e.screen === scr.id);
  const navBtn = $('#pageReqBtn');
  const floatBtn = $('#pageReqFloat');
  const showNav = evs.length && !scr.bare;
  const showFloat = evs.length && scr.bare;
  if (navBtn) {
    navBtn.classList.toggle('hidden', !showNav);
    if (showNav) {
      $('#pageReqCount').textContent = String(evs.length);
      navBtn.onclick = () => openLogEntry(evs[evs.length - 1].id);
    }
  }
  if (floatBtn) {
    floatBtn.classList.toggle('hidden', !showFloat);
    if (showFloat) {
      $('#pageReqFloatCount').textContent = String(evs.length);
      floatBtn.onclick = () => openLogEntry(evs[evs.length - 1].id);
    }
  }
}

function openLogEntry(id) {
  const node = document.querySelector(`.entry[data-id="${id}"]`);
  if (!node) { toast('这条请求已不在日志里'); return; }
  node.scrollIntoView({ block: 'center', behavior: 'smooth' });
  node.classList.add('open');
}

/* ---------- 渲染 ---------- */
function nav(ctx) {
  state.params = ctx;
  const scr = state.screen;
  const bare = !!scr.bare;
  $('.nav').classList.toggle('hidden', bare);
  $('.phone').classList.toggle('bare', bare);
  $('#navTitle').textContent = scr.title || '';
  $('#backBtn').classList.toggle('show', state.stack.length > 1 && !bare);
  $$('#tabbar button').forEach((b) => b.classList.toggle('active', b.dataset.screen === scr.id));
  $('#tabbar').classList.toggle('hidden', !scr.tab);
  updatePageReq(scr);
}

function pageCtx(screen) {
  const ps = state.pages[screen.id] || (screen.state ? { ...screen.state } : {});
  state.pages[screen.id] = ps;
  return { ...state.params, ...ps, ...state.vars };
}

/* 未登录时挡在接口前面，避免把 401 渲染成红色报错 */
function loginGate(scr) {
  const root = screenEl();
  root.innerHTML = '';
  const box = el('div', 'gate');
  box.innerHTML = `<div class="gate-ico">${icon('lock')}</div>
    <h2>登录后查看</h2>
    <p>${esc(scr.gateText || '登录后可同步你的账号数据与记录')}</p>`;
  const b = el('button', 'primary-btn', '去登录');
  b.dataset.test = 'gate-login';
  b.onclick = () => navigate('login', {});
  box.append(b);
  root.append(box);
}

function errorState(e) {
  const root = screenEl();
  root.innerHTML = '';
  const box = el('div', 'gate');
  box.innerHTML = `<div class="gate-ico err">${icon('refresh')}</div>
    <h2>页面加载失败</h2>
    <p>${esc((e && e.message) || String(e))}</p>`;
  const b = el('button', 'primary-btn', '重试');
  b.dataset.test = 'retry';
  b.onclick = () => navigate(state.screen.id, state.params, false);
  box.append(b);
  root.append(box);
}

async function renderScreen(scr, ctx, seq) {
  if (scr.loginRequired && !state.token) {
    loginGate(scr);
    return;
  }
  if (scr.type === 'home') await renderHome(scr, ctx, seq);
  else if (scr.type === 'profile') await renderProfile(scr, ctx, seq);
  else if (scr.type === 'detail') await renderDetail(scr, ctx, seq);
  else if (scr.type === 'form') renderForm(scr, ctx);
  else if (scr.type === 'links') renderLinks(scr, ctx);
  else if (scr.type === 'local') renderLocal(scr);
  else await renderList(scr, ctx, seq);
}

async function navigate(screenId, params = {}, push = true) {
  const seq = ++state.renderSeq;
  const scr = state.spec.screens.find((s) => s.id === screenId);
  if (!scr) {
    errorState(new Error(`找不到页面 ${screenId}（spec 可能没同步）`));
    return;
  }
  state.screen = scr;
  if (!state.pages[screenId] && scr.state) state.pages[screenId] = { ...scr.state };
  const ctx = { ...params, ...(state.pages[screenId] || {}), ...state.vars };
  state.params = params;
  if (push) state.stack.push({ id: screenId, params: { ...params } });
  nav(ctx);
  screenEl().innerHTML = '<div class="empty">加载中…</div>';
  screenEl().scrollTop = 0;
  const guard = setTimeout(() => {
    if (screenEl().textContent.includes('加载中…')) errorState(new Error('页面加载超时（20 秒）'));
  }, 20000);
  try {
    await renderScreen(scr, ctx, seq);
  } catch (e) {
    console.error(e);
    errorState(e);
  } finally {
    clearTimeout(guard);
  }
}

async function renderHome(scr, ctx, seq) {
  const root = screenEl();
  root.innerHTML = '';
  root.append(homeHero(scr));
  root.append(quickGrid(scr));
  const blocks = el('div', 'home-blocks');
  root.append(blocks);
  for (const b of (scr.blocks || [])) {
    const res = await send(pathOf(b, ctx), buildBody(b, ctx), null, methodOf(b));
    if (seq !== state.renderSeq) return;
    blocks.append(renderHomeBlock(scr, b, res));
  }
}

function homeHero(scr) {
  const hero = scr.hero || {};
  const box = el('div', 'hero');
  box.innerHTML = `<div class="hero-orb"></div>
    <div class="hero-eyebrow">${esc(hero.eyebrow || '')}</div>
    <h1>${esc(hero.title || scr.title)}</h1>
    <p>${esc(hero.subtitle || '')}</p>
    <div class="searchbox" data-test="home-search">
      <span class="search-ico">${icon('search')}</span>
      <span class="search-ph">${esc((scr.search && scr.search.placeholder) || '搜索')}</span>
      <span class="search-go">搜索</span>
    </div>`;
  if (scr.search && scr.search.goto) {
    box.querySelector('.searchbox').onclick = () => navigate(scr.search.goto, {});
  }
  return box;
}

function quickGrid(scr) {
  const card = el('div', 'quick-card');
  (scr.entries || []).forEach((e) => {
    const row = el('div', 'quick');
    row.dataset.test = `entry-${e.goto}`;
    row.innerHTML = `<span class="quick-ico" style="color:${e.color};background:${e.color}18">${icon(e.icon || 'dot')}</span>
      <span class="quick-label">${esc(e.label)}</span>`;
    row.onclick = () => navigate(e.goto, {});
    card.append(row);
  });
  return card;
}

function sectionHead(title, more) {
  const head = el('div', 'sec-head');
  head.innerHTML = `<span class="sec-title">${esc(title)}</span>`;
  if (more) {
    const m = el('span', 'sec-more');
    m.innerHTML = `${esc(more.label || '更多')} ${icon('chevron')}`;
    m.dataset.test = `more-${more.goto}`;
    m.onclick = () => navigate(more.goto, {});
    head.append(m);
  }
  return head;
}

function renderHomeBlock(scr, b, res) {
  const wrap = el('section', 'sec');
  if (b.title) wrap.append(sectionHead(b.title, b.more));
  const singleData = res.ok && res.json.data;
  const hasSingle = singleData && !(Array.isArray(singleData) && singleData.length === 0);
  const items = b.single ? (hasSingle ? [singleData] : [])
    : (getPath(res.json, b.itemsPath) || []);
  const data = res.ok ? items : [];

  if (b.type === 'banner') {
    if (!data.length) {
      const brand = el('div', 'brand-banner');
      brand.innerHTML = `<div class="brand-meta">${icon('bolt')} 通用模板 · 开箱即用</div>
        <div class="brand-title">把通用功能，做成一个完整 App</div>
        <div class="brand-sub">首页 / 消息 / 服务 / 我的，四个入口串起全部接口</div>
        <div class="brand-dots"><i></i><i></i><i></i></div>`;
      wrap.append(brand);
      return wrap;
    }
    const row = el('div', 'banner-row');
    data.forEach((it) => {
      const img = getPath(it, b.item.image);
      const card = el('div', 'banner-card');
      card.dataset.test = `item-${getPath(it, b.item.id)}`;
      card.innerHTML = `${img ? `<img src="${esc(img)}" alt="">` : '<div class="banner-fallback"></div>'}
        <div class="banner-caption">${esc(getPath(it, b.item.title) || '推荐内容')}</div>`;
      if (b.onTap) card.onclick = () => navigate(b.onTap.goto, {});
      row.append(card);
    });
    wrap.append(row);
    return wrap;
  }

  if (!res.ok) {
    wrap.append(el('div', 'block-error', `接口暂不可用：${(res.json && res.json.msg) || '未知错误'}`));
    return wrap;
  }

  if (b.type === 'notice') {
    if (!data.length) {
      wrap.append(el('div', 'mini-empty', '暂无公告，有新动态会在这里出现'));
      return wrap;
    }
    data.forEach((it) => {
      const row = el('div', 'notice-row');
      row.dataset.test = `item-${getPath(it, b.item.id)}`;
      row.innerHTML = `<span class="notice-dot"></span>
        <div class="txt"><div class="t">${esc(getPath(it, b.item.title))}</div>
        <div class="meta">${esc(getPath(it, b.item.meta) || '')}</div></div>
        <span class="row-arrow">${icon('chevron')}</span>`;
      if (b.onTap) {
        const params = b.onTap.param ? { [b.onTap.param]: getPath(it, b.item.id) } : {};
        row.onclick = () => navigate(b.onTap.goto, params);
      }
      wrap.append(row);
    });
    return wrap;
  }

  if (b.type === 'articles') {
    if (!data.length) {
      wrap.append(el('div', 'mini-empty', '暂无资讯，运营发布后会出现在这里'));
      return wrap;
    }
    const list = el('div', 'acards');
    data.forEach((it) => {
      const img = getPath(it, b.item.image);
      const card = el('div', 'acard');
      card.dataset.test = `item-${getPath(it, b.item.id)}`;
      card.innerHTML = `<div class="txt">
          ${b.item.subtitle && getPath(it, b.item.subtitle) ? `<span class="chip">${esc(getPath(it, b.item.subtitle))}</span>` : ''}
          <div class="t two-line">${esc(getPath(it, b.item.title))}</div>
          <div class="meta">${esc(getPath(it, b.item.meta) || '')}</div>
        </div>
        ${img ? `<img class="thumb" src="${esc(img)}" alt="">` : '<div class="thumb blank">文</div>'}`;
      if (b.onTap) {
        const params = b.onTap.param ? { [b.onTap.param]: getPath(it, b.item.id) } : {};
        card.onclick = () => navigate(b.onTap.goto, params);
      }
      list.append(card);
    });
    wrap.append(list);
    return wrap;
  }

  if (b.type === 'faqChips') {
    if (!data.length) {
      wrap.append(el('div', 'mini-empty', '暂无常见问题'));
      return wrap;
    }
    const list = el('div', 'faq-home');
    data.forEach((it) => {
      const row = el('div', 'faq-row');
      row.dataset.test = `item-${getPath(it, b.item.id)}`;
      row.innerHTML = `<span class="q-badge">Q</span><span class="q-text">${esc(getPath(it, b.item.title))}</span>${icon('chevron', 'row-arrow')}`;
      if (b.onTap) {
        row.onclick = () => {
          if (b.onTap.mode === 'local') state.vars.localItem = it;
          const params = b.onTap.param ? { [b.onTap.param]: getPath(it, b.item.id) } : {};
          navigate(b.onTap.goto, params);
        };
      }
      list.append(row);
    });
    wrap.append(list);
    return wrap;
  }
  return wrap;
}

async function renderProfile(scr, ctx, seq) {
  const root = screenEl();
  root.innerHTML = '';
  let data = null;
  if (state.token) {
    const res = await send(scr.api.path, {});
    if (seq !== state.renderSeq) return;
    if (res.ok) data = res.json.data;
  }
  if (seq !== state.renderSeq) return;
  const logged = !!data;
  if (data) {
    state.vars.userAvatar = data.avatar || '';
    state.vars.userNickname = data.nickname || data.account || '';
    state.vars.userSignature = data.signature || '';
    state.vars.userGender = data.gender === '男' ? '1' : data.gender === '女' ? '2' : '';
    state.vars.userBirthday = data.birthday || '';
  }
  const hero = el('div', 'profile-hero');
  const initial = logged ? String(data.nickname || data.account || 'U').slice(0, 1).toUpperCase() : '';
  const avatar = logged && data.avatar
    ? `<img class="avatar" src="${esc(data.avatar)}" alt="">`
    : `<div class="avatar letter">${logged ? esc(initial) : icon('user')}</div>`;
  hero.innerHTML = `<div class="profile-top">${avatar}
      <div class="profile-id">
        <h1>${logged ? esc(data.nickname || data.account) : '未登录'}</h1>
        <p>${logged ? esc([data.account, data.phone].filter(Boolean).join(' · ')) : '登录后同步反馈、消息与账号资料'}</p>
      </div>
      ${logged ? `<span class="profile-edit" data-test="profile-edit">${icon('edit')}</span>` : ''}
    </div>`;
  if (logged) {
    hero.querySelector('.profile-edit').onclick = () => navigate('userEdit', {});
  }
  if (!logged) {
    const b = el('button', 'hero-login', '登录 / 注册');
    b.dataset.test = 'profile-login';
    b.onclick = () => navigate('login', {});
    hero.append(b);
  }
  root.append(hero);

  const tiles = el('div', 'profile-tiles');
  [['我的反馈', 'edit', 'feedbackList'], ['消息通知', 'chat', 'messagesList'], ['账号安全', 'shield', 'security']].forEach(([label, ic, goto]) => {
    const t = el('div', 'tile');
    t.dataset.test = `tile-${goto}`;
    t.innerHTML = `<span class="tile-ico">${icon(ic)}</span><span>${label}</span>`;
    t.onclick = () => navigate(goto, {});
    tiles.append(t);
  });
  root.append(tiles);

  (scr.menu || []).forEach((group) => {
    if (group.loginOnly && !logged) return;
    root.append(el('div', 'lgroup', group.header));
    const card = el('div', 'menu-card');
    (group.items || []).forEach((it) => {
      if (it.loginOnly && !logged) return;
      const row = el('div', 'menu-row');
      row.dataset.test = `menu-${it.goto}`;
      row.innerHTML = `<span class="menu-ico">${icon(it.icon || 'dot')}</span>
        <div class="txt"><div class="t">${esc(it.label)}</div>${it.desc ? `<div class="s">${esc(it.desc)}</div>` : ''}</div>
        <span class="row-arrow">${icon('chevron')}</span>`;
      row.onclick = () => navigate(it.goto, {});
      card.append(row);
    });
    root.append(card);
  });
  root.append(el('div', 'page-footer', '通用模板 · v1.0.0'));
}

async function renderList(scr, ctx, seq) {
  const res = await send(pathOf(scr, ctx), buildBody(scr, ctx), null, methodOf(scr));
  if (seq !== state.renderSeq) return;
  const root = screenEl();
  root.innerHTML = '';
  if (scr.note) root.append(noteBar(scr.note));
  if (!res.ok) {
    root.append(errorBlock(res.json));
    return;
  }
  applyCapture(scr, res.json);
  if (scr.filters) root.append(renderFilters(scr));
  if (scr.fab) root.append(renderNewBar(scr));
  const items = getPath(res.json, scr.itemsPath) || [];
  if (!items.length) {
    const titles = {
      article: ['还没有资讯', '运营发布文章后会出现在这里'],
      notice: ['暂无公告', '有新公告时会第一时间通知你'],
      faq: ['暂无问题', '可以换个分类看看'],
      message: ['暂无消息', '系统与业务通知都会汇总到这里'],
      feedback: ['还没有反馈记录', '遇到问题可以直接提交给我们'],
      faqCategory: ['暂无问题分类', '后台配置分类后这里会自动展示'],
    };
    const [t, d] = titles[scr.variant] || ['暂无数据', '接口返回了空列表'];
    root.append(emptyState(t, d, 'inbox', scr.emptyAction));
  } else {
    const list = document.createElement('div');
    list.className = 'list ' + (scr.variant || 'plain');
    items.forEach((it) => list.append(renderRow(scr, it)));
    root.append(list);
  }
  if (scr.pagination && (getPath(res.json, scr.pagination.total) || 0) > 0) root.append(renderPager(scr, res.json, ctx));
}

function renderRow(scr, it) {
  const id = getPath(it, scr.item.id);
  const row = document.createElement('div');
  row.className = 'row ' + (scr.variant || 'plain');
  row.dataset.test = `item-${id}`;
  const title = getPath(it, scr.item.title);
  const sub = scr.item.subtitle ? getPath(it, scr.item.subtitle) : '';
  const meta = scr.item.meta ? getPath(it, scr.item.meta) : '';
  const imgUrl = scr.item.image ? getPath(it, scr.item.image) : '';
  const arrow = `<span class="row-arrow">${icon('chevron')}</span>`;
  const v = scr.variant || 'plain';

  if (v === 'article') {
    row.innerHTML = `
      <div class="txt">
        ${sub ? `<span class="chip">${esc(sub)}</span>` : ''}
        <div class="t two-line">${esc(title)}</div>
        ${meta ? `<div class="meta">${esc(meta)}</div>` : ''}
      </div>
      ${imgUrl ? `<img class="thumb" src="${esc(imgUrl)}" alt="">` : '<div class="thumb blank">文</div>'}`;
  } else if (v === 'notice') {
    row.innerHTML = `<div class="lead-ico orange">${icon('bell')}</div>
      <div class="txt"><div class="t">${esc(title)}</div>${meta ? `<div class="meta">${esc(meta)}</div>` : ''}</div>${arrow}`;
  } else if (v === 'faq' || v === 'faqCategory') {
    row.innerHTML = `<div class="lead-ico blue q">Q</div>
      <div class="txt"><div class="t">${esc(title)}</div>${sub && v !== 'faqCategory' ? `<div class="meta">${esc(sub)}</div>` : ''}</div>${arrow}`;
  } else if (v === 'message') {
    row.innerHTML = `<div class="lead-ico violet">${icon('chat')}</div>
      <div class="txt"><div class="t">${esc(title)}</div><div class="meta">${esc(sub)}</div></div>
      <div class="right-col">${meta ? `<span class="time">${esc(meta)}</span>` : ''}${arrow}</div>`;
  } else if (v === 'feedback') {
    row.innerHTML = `<div class="lead-ico green">${icon('edit')}</div>
      <div class="txt"><div class="t">${esc(title)}</div>${sub ? `<span class="pill">${esc(sub)}</span>` : ''}</div>
      <div class="right-col">${meta ? `<span class="time">${esc(meta)}</span>` : ''}${arrow}</div>`;
  } else if (v === 'doc') {
    row.innerHTML = `<div class="lead-ico gray">${icon('doc')}</div><div class="txt"><div class="t">${esc(title)}</div></div>${arrow}`;
  } else {
    row.innerHTML = `${imgUrl ? `<img src="${esc(imgUrl)}" alt="">` : ''}
      <div class="txt"><div class="t">${esc(title)}</div>${sub ? `<div class="s">${esc(sub)}</div>` : ''}${meta ? `<div class="meta">${esc(meta)}</div>` : ''}</div>${arrow}`;
  }

  if (scr.onTap) {
    row.onclick = () => {
      if (scr.onTap.mode === 'local') state.vars.localItem = it;
      const params = scr.onTap.param ? { [scr.onTap.param]: id } : {};
      navigate(scr.onTap.goto, params);
    };
  }
  return row;
}

function emptyState(title, desc, iconName = 'inbox', action = null) {
  const box = el('div', 'empty-state');
  box.innerHTML = `<div class="empty-ico">${icon(iconName)}</div>
    <div class="empty-title">${esc(title)}</div>
    <div class="empty-desc">${esc(desc)}</div>`;
  if (action) {
    const b = el('button', 'ghost-btn', action.label);
    b.dataset.test = 'empty-action';
    b.onclick = () => navigate(action.goto, {});
    box.append(b);
  }
  return box;
}

function errorBlock(json) {
  const box = el('div', 'error-state');
  box.innerHTML = `<div class="empty-ico err">${icon('refresh')}</div>
    <div class="empty-title">请求失败</div>
    <div class="empty-desc">${esc((json && json.msg) || '接口没有返回有效数据')}</div>`;
  if (json) box.append(rawBlock(json));
  return box;
}

function renderNewBar(scr) {
  const bar = el('div', 'fab-bar');
  const b = el('button', 'fab-btn', scr.fab.label || '新建');
  b.dataset.test = 'fab';
  b.innerHTML = `${icon('plus')}<span>${esc((scr.fab.label || '新建').replace(/^[+＋]\s*/, ''))}</span>`;
  b.onclick = () => navigate(scr.fab.goto, {});
  bar.append(b);
  return bar;
}

function el(tag, cls, text) {
  const n = document.createElement(tag);
  n.className = cls;
  n.textContent = text || '';
  return n;
}

function renderFilters(scr) {
  const ps = state.pages[scr.id] || {};
  const bar = document.createElement('div');
  bar.className = 'filters';
  scr.filters.forEach((f) => {
    const label = document.createElement('label');
    label.textContent = f.label;
    let input;
    if (f.type === 'select') {
      input = document.createElement('select');
      (f.options || []).forEach((o) => {
        const op = document.createElement('option');
        op.value = o.value;
        op.textContent = o.label;
        input.append(op);
      });
    } else {
      input = document.createElement('input');
      input.type = f.type || 'text';
      if (f.min !== undefined) input.min = f.min;
      if (f.max !== undefined) input.max = f.max;
    }
    input.value = ps[f.key] ?? f.default ?? '';
    input.dataset.test = `filter-${f.key}`;
    input.onchange = () => {
      ps[f.key] = input.value === '' ? undefined : (f.type === 'number' ? Number(input.value) : input.value);
      ps.page = 1;
      navigate(scr.id, state.params, false);
    };
    bar.append(label, input);
  });
  const reload = document.createElement('button');
  reload.textContent = '重查';
  reload.dataset.test = 'filter-reload';
  reload.onclick = () => {
    scr.filters.forEach((f) => {
      const inp = bar.querySelector(`[data-test="filter-${f.key}"]`);
      ps[f.key] = inp.value === '' ? undefined : (f.type === 'number' ? Number(inp.value) : inp.value);
    });
    ps.page = 1;
    navigate(scr.id, state.params, false);
  };
  bar.append(reload);
  return bar;
}

function renderPager(scr, json, ctx) {
  const total = getPath(json, scr.pagination.total) || 0;
  const last = getPath(json, scr.pagination.lastPage) || 1;
  const ps = state.pages[scr.id] || {};
  const box = document.createElement('div');
  box.className = 'pager';
  box.innerHTML = `
    <button data-test="prev-page" ${ps.page <= 1 ? 'disabled' : ''}>上一页</button>
    <span data-test="pager-info">${ps.page} / ${last}　共 ${total} 条</span>
    <button data-test="next-page" ${ps.page >= last ? 'disabled' : ''}>下一页</button>`;
  box.querySelector('[data-test="prev-page"]').onclick = () => {
    if (ps.page <= 1) return;
    ps.page -= 1;
    navigate(scr.id, state.params, false);
  };
  box.querySelector('[data-test="next-page"]').onclick = () => {
    if (ps.page >= last) return;
    ps.page += 1;
    navigate(scr.id, state.params, false);
  };
  return box;
}

function authHero(scr) {
  const box = el('div', 'auth-hero');
  box.innerHTML = `<div class="auth-logo">${icon('bolt')}</div>
    <h1>${esc(scr.title || '登录')}</h1>
    <p>${esc(scr.subtitle || '登录后继续使用')}</p>`;
  return box;
}

/* 图片/文件字段：选择后立刻调上传接口，表单只提交返回的相对路径 */
function uploadFieldRow(f, vals, scr) {
  const cfg = f.upload || (state.spec && state.spec.upload) || {};
  const wrap = el('div', 'fup' + (f.key === 'avatar' ? ' avatar-up' : ''));
  wrap.dataset.test = `upload-${f.key}`;
  const preview = el('div', 'fup-preview');
  preview.innerHTML = icon('image');
  const main = el('div', 'fup-main');
  const title = el('div', 'fup-title', f.type === 'image' ? '点击上传图片' : '点击上传文件');
  const sub = el('div', 'fup-sub', f.hint || '选择后自动上传，表单提交使用接口返回的相对路径');
  const status = el('div', 'fup-status');
  const input = document.createElement('input');
  input.type = 'file';
  input.hidden = true;
  input.accept = f.accept || (f.type === 'image' ? 'image/*' : '*/*');
  input.dataset.test = `field-${f.key}`;
  main.append(title, sub, status);
  wrap.append(preview, main, input);

  const show = (url) => {
    if (!url) {
      preview.innerHTML = icon('image');
      return;
    }
    preview.innerHTML = '';
    const img = document.createElement('img');
    img.src = url;
    img.alt = '';
    img.onerror = () => { preview.innerHTML = icon('image'); };
    preview.append(img);
  };
  const cachedUrl = state.uploadUrls[`${scr.id}:${f.key}`];
  if (vals[f.key] && /^https?:/.test(String(vals[f.key]))) show(vals[f.key]);
  else if (cachedUrl) show(cachedUrl);
  else if (f.preview) show(interpValue(f.preview, { ...state.vars }));

  wrap.onclick = (e) => {
    if (e.target === input) return;
    input.click();
  };
  input.onchange = async () => {
    const file = input.files && input.files[0];
    if (!file) return;
    if (!cfg.path) {
      status.className = 'fup-status err';
      status.textContent = '未配置上传接口';
      return;
    }
    status.className = 'fup-status';
    status.textContent = '上传中…';
    title.textContent = file.name;
    const fd = new FormData();
    fd.append(cfg.fileKey || 'file', file);
    const body = { [cfg.fileKey || 'file']: file.name };
    const res = await send(cfg.path, body, fd, 'POST', cfg.fileKey || 'file');
    if (!res.ok) {
      status.className = 'fup-status err';
      status.textContent = (res.json && res.json.msg) || '上传失败';
      return;
    }
    const path = getPath(res.json, cfg.resultPath || 'data.path');
    const url = getPath(res.json, cfg.resultUrl || 'data.url');
    if (!path) {
      status.className = 'fup-status err';
      status.textContent = '上传成功但没有返回 path';
      return;
    }
    vals[f.key] = path;
    state.uploadUrls[`${scr.id}:${f.key}`] = url || '';
    show(url || (/^https?:/.test(path) ? path : ''));
    status.className = 'fup-status ok';
    status.textContent = `已上传：${path}`;
    state.created.push({ screen: scr.id, upload: path, data: res.json.data || {} });
  };
  return { wrap, input };
}

async function renderForm(scr, ctx) {
  const root = screenEl();
  root.innerHTML = '';
  if (scr.note) root.append(noteBar(scr.note));
  if (scr.variant === 'auth') root.append(authHero(scr));
  const box = el('div', 'form' + (scr.variant === 'auth' ? ' auth' : ''));
  const vals = state.forms[scr.id] || (state.forms[scr.id] = {});
  const inputs = {};
  const ctxAll = { ...ctx, ...state.vars };

  scr.fields.forEach((f) => {
    const def = f.default !== undefined ? interpValue(f.default, ctxAll) : '';
    if (vals[f.key] === undefined) vals[f.key] = def ?? '';
    const row = el('div', 'frow');
    const label = el('label', '', f.label + (f.required ? ' *' : ''));
    if (f.type === 'image' || (f.type === 'file' && f.upload)) {
      const up = uploadFieldRow(f, vals, scr);
      inputs[f.key] = up.input;
      row.append(label, up.wrap);
      box.append(row);
      return;
    }
    let input;
    if (f.type === 'textarea') {
      input = document.createElement('textarea');
      input.rows = 3;
    } else if (f.type === 'select') {
      input = document.createElement('select');
      (f.options || []).forEach((o) => {
        const op = document.createElement('option');
        op.value = o.value;
        op.textContent = o.label;
        input.append(op);
      });
    } else if (f.type === 'file') {
      input = document.createElement('input');
      input.type = 'file';
    } else {
      input = document.createElement('input');
      input.type = f.type === 'number' ? 'number' : (f.type || 'text');
      if (f.min !== undefined) input.min = f.min;
      if (f.max !== undefined) input.max = f.max;
    }
    if (f.type !== 'file') input.value = vals[f.key] ?? '';
    if (f.placeholder) input.placeholder = f.placeholder;
    input.dataset.test = `field-${f.key}`;
    input.oninput = () => {
      vals[f.key] = f.type === 'number' ? Number(input.value) : input.value;
    };
    inputs[f.key] = input;
    row.append(label, input);
    box.append(row);
  });

  const btn = el('button', 'fsubmit', scr.submitText || '提交');
  btn.dataset.test = 'form-submit';
  const err = el('div', 'ferr', '');
  err.dataset.test = 'form-error';
  const result = el('div', 'fresult');
  result.dataset.test = 'form-result';
  box.append(btn, err, result);
  if (scr.links && scr.links.length) {
    const fl = el('div', 'flinks');
    scr.links.forEach((l) => {
      const a = el('button', 'flink', l.label);
      a.dataset.test = `flink-${l.goto}`;
      a.onclick = () => navigate(l.goto, {});
      fl.append(a);
    });
    box.append(fl);
  }

  btn.onclick = async () => {
    err.textContent = '';
    result.innerHTML = '';
    scr.fields.forEach((f) => {
      if (f.type === 'file' || f.type === 'image') return;
      vals[f.key] = f.type === 'number' ? Number(inputs[f.key].value) : inputs[f.key].value;
    });
    const missing = scr.fields.filter((f) => {
      if (!f.required) return false;
      return f.type === 'file' ? !inputs[f.key].files.length : !String(vals[f.key] ?? '').trim();
    });
    if (missing.length) {
      err.textContent = '必填：' + missing.map((f) => f.label).join('、');
      return;
    }
    const mismatch = scr.fields.find((f) => f.match && String(vals[f.key] ?? '').trim() !== f.match);
    if (mismatch) {
      err.textContent = `${mismatch.label} 必须输入「${mismatch.match}」`;
      return;
    }

    const merged = { ...ctx, ...vals };
    const body = buildBody(scr, merged);
    let formData;
    const fileField = scr.fields.find((f) => f.type === 'file');
    if (scr.api.multipart || fileField) {
      formData = new FormData();
      Object.entries(body).forEach(([k, v]) => {
        if (fileField && k === fileField.key) return;
        if (v !== undefined) formData.append(k, v);
      });
      if (fileField && inputs[fileField.key].files[0]) {
        const file = inputs[fileField.key].files[0];
        formData.append(fileField.key, file);
        body[fileField.key] = file.name;   // 浏览器只回传 fakepath，日志与 curl 用文件名
      }
    }

    btn.disabled = true;
    const res = await send(pathOf(scr, merged), body, formData, methodOf(scr), fileField && fileField.key);
    btn.disabled = false;
    if (!res.ok) {
      err.textContent = (res.json && res.json.msg) || '提交失败';
      result.append(rawBlock(res.json));
      return;
    }
    applyCapture(scr, res.json);
    if (scr.track || scr.table) {
      state.created.push({ screen: scr.id, path: pathOf(scr, merged), body, data: res.json.data || {} });
    }
    if (scr.result === 'raw' || scr.showRaw) {
      result.append(el('div', 'fok', '执行成功'));
      result.append(rawBlock(res.json));
    } else {
      toast((scr.onSuccess && scr.onSuccess.toast) || '提交成功');
    }
    if (scr.onSuccess && scr.onSuccess.clearToken) {
      state.token = '';
      localStorage.removeItem('devToken');
      const ti = $('#tokenInput');
      if (ti) ti.value = '';
    }
    if (scr.onSuccess && scr.onSuccess.goto) await successNavigate(scr.onSuccess.goto, {});
  };

  root.append(box);
}

function renderLinks(scr) {
  const root = screenEl();
  root.innerHTML = '';
  if (scr.note) root.append(noteBar(scr.note));
  const wrap = el('div', 'links');
  let card = null;
  (scr.items || []).forEach((it) => {
    if (it.header) {
      wrap.append(el('div', 'lgroup', it.header));
      card = el('div', 'menu-card');
      wrap.append(card);
      return;
    }
    if (!card) {
      card = el('div', 'menu-card');
      wrap.append(card);
    }
    const row = el('div', 'menu-row');
    row.dataset.test = `link-${it.goto}`;
    row.innerHTML = `<span class="menu-ico"${it.color ? ` style="color:${it.color};background:${it.color}14"` : ''}>${icon(it.icon || 'chevron')}</span>
      <div class="txt"><div class="t">${esc(it.label)}</div>${it.desc ? `<div class="s">${esc(it.desc)}</div>` : ''}</div>
      <span class="row-arrow">${icon('chevron')}</span>`;
    row.onclick = () => navigate(it.goto, {});
    card.append(row);
  });
  root.append(wrap);
  if (scr.footer) root.append(el('div', 'page-footer', scr.footer));
}

function renderLocal(scr) {
  const item = state.vars.localItem;
  const root = screenEl();
  root.innerHTML = '';
  if (!item) {
    root.append(errorState(new Error('缺少列表数据，请从上一页列表进入')));
    return;
  }
  root.append(detailBox(scr, item, true));
}

function detailBox(scr, data, isLocal = false) {
  const box = document.createElement('div');
  box.className = 'detail ' + (scr.variant || 'plain');
  const titleField = scr.fields.find((f) => f.asTitle);
  const head = document.createElement('h1');
  head.textContent = titleField ? getPath(data, titleField.path) : scr.title;
  box.append(head);

  const subFields = scr.fields.filter((f) => f.inSub && !f.asTitle);
  if (subFields.length) {
    const sub = el('div', 'detail-meta');
    sub.innerHTML = subFields.map((f) => {
      const v = getPath(data, f.path);
      return v ? `<span>${esc(v)}</span>` : '';
    }).join('');
    box.append(sub);
  }

  scr.fields.filter((f) => !f.asTitle && !f.inSub).forEach((f) => {
    const val = getPath(data, f.path);
    if (f.type === 'image') {
      if (!val) return;
      const wrap = document.createElement('div');
      wrap.className = 'cover-wrap';
      const img = document.createElement('img');
      img.className = 'cover';
      img.src = val;
      wrap.append(img);
      box.append(wrap);
      return;
    }
    if (f.type === 'html') {
      const rich = document.createElement('div');
      rich.className = 'rich';
      rich.innerHTML = sanitizeHtml(val);
      box.append(rich);
      return;
    }
    if (f.label === '摘要') {
      const sum = el('div', 'detail-summary', displayVal(val));
      box.append(sum);
      return;
    }
    const shown = displayVal(val);
    if (shown === '—') return;
    const row = document.createElement('div');
    row.className = 'field';
    row.innerHTML = `<div class="k">${esc(f.label)}</div><div class="v">${esc(shown)}</div>`;
    box.append(row);
  });
  return box;
}

/* 清理本次会话创建的测试数据：优先调清理接口，否则给出 SQL */
async function cleanupCreated() {
  if (!state.created.length) {
    toast('本次会话没有写操作产生的数据');
    return;
  }
  const steps = state.spec.cleanup || [];
  const lines = [];
  for (const c of state.created) {
    const cfg = steps.find((s) => s.screen === c.screen);
    const ctx = { data: c.data || {}, body: c.body || {} };
    if (cfg && cfg.api) {
      const body = interpDeep(cfg.api.body || {}, ctx);
      const res = await send(cfg.api.path, body);
      lines.push(`-- ${c.screen}：调用清理接口 ${cfg.api.path} ${JSON.stringify(body)} → code=${res.json && res.json.code}`);
    } else if (cfg && cfg.table && c.data && c.data.id !== undefined) {
      lines.push(`DELETE FROM ${cfg.table} WHERE id = ${c.data.id};`);
    } else if (c.upload) {
      lines.push(`-- 上传文件：${c.upload}（请在对象存储删除）`);
    } else {
      lines.push(`-- ${c.screen}：未配置清理方式，请手工处理（data=${JSON.stringify(c.data)}）`);
    }
  }
  logCleanup(lines);
}

function interpDeep(v, ctx) {
  if (typeof v === 'string') return interpValue(v, ctx);
  if (Array.isArray(v)) return v.map((x) => interpDeep(x, ctx));
  if (v && typeof v === 'object') {
    const out = {};
    Object.entries(v).forEach(([k, x]) => {
      const r = interpDeep(x, ctx);
      if (r !== undefined) out[k] = r;
    });
    return out;
  }
  return v;
}

function logCleanup(lines) {
  const text = lines.join('\n');
  const wrap = document.createElement('div');
  wrap.className = 'entry open';
  wrap.innerHTML = `<div class="sum"><span class="m">清理</span><span class="p">测试数据（${state.created.length} 条）</span></div>
    <div class="body"><h4>待执行</h4><pre data-test="cleanup-sql">${esc(text)}</pre>
    <div class="curl"><input readonly value="${esc(text)}"><button>复制</button></div></div>`;
  const btn = wrap.querySelector('.body button');
  btn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(text);
      btn.textContent = '已复制';
      setTimeout(() => (btn.textContent = '复制'), 1200);
    } catch {
      wrap.querySelector('input').select();
    }
  };
  $('#log').prepend(wrap);
  window.__cleanup = lines;
  toast('清理清单已生成');
}

async function renderDetail(scr, ctx, seq) {
  const res = await send(pathOf(scr, ctx), buildBody(scr, ctx), null, methodOf(scr));
  if (seq !== state.renderSeq) return;
  const root = screenEl();
  root.innerHTML = '';
  if (scr.note) root.append(noteBar(scr.note));
  if (!res.ok) {
    root.append(errorBlock(res.json));
    return;
  }
  applyCapture(scr, res.json);
  const data = res.json.data;
  if (data === '' || data === null || (Array.isArray(data) && data.length === 0)) {
    root.append(emptyState('暂无内容', '接口没有返回详情数据'));
    if (scr.showRaw) root.append(rawBlock(res.json));
    return;
  }
  root.append(detailBox(scr, res.json, false));
  if (scr.showRaw) root.append(rawBlock(res.json));
}

/* ---------- 导航 / 交互 ---------- */
/* 表单成功后：目标页已在栈里就回退过去（不把弹层/表单堆在栈上） */
async function successNavigate(screenId, params = {}) {
  const idx = state.stack.map((s) => s.id).lastIndexOf(screenId);
  if (idx >= 0) {
    state.stack = state.stack.slice(0, idx + 1);
    await navigate(screenId, params, false);
  } else {
    await navigate(screenId, params, true);
  }
}

async function back() {
  if (state.stack.length <= 1) return;
  const seq = ++state.renderSeq;
  state.stack.pop();
  const prev = state.stack[state.stack.length - 1];
  const scr = state.spec.screens.find((s) => s.id === prev.id);
  if (!scr) return;
  state.screen = scr;
  state.params = prev.params;
  const ctx = { ...prev.params, ...(state.pages[scr.id] || {}), ...state.vars };
  nav(ctx);
  screenEl().innerHTML = '<div class="empty">加载中…</div>';
  screenEl().scrollTop = 0;
  try {
    await renderScreen(scr, ctx, seq);
  } catch (e) {
    console.error(e);
    errorState(e);
  }
}

/* ---------- 自动演示 / 场景录制回放 ---------- */
const TOUR_SPEEDS = { '慢': 1.9, '正常': 1.15, '快': 0.62 };
const TOUR_ORDER = ['慢', '正常', '快'];

function tourFactor() {
  return TOUR_SPEEDS[(state.tour && state.tour.speed) || '正常'];
}

async function tourWait(ms) {
  const end = performance.now() + ms * tourFactor();
  while (performance.now() < end) {
    if (!state.tour || !state.tour.running) return;
    if (state.tour.paused) { await wait(100); continue; }
    await wait(Math.min(100, Math.max(0, end - performance.now())));
  }
}

async function waitForVisible(selector, timeout = 7000) {
  const end = performance.now() + timeout;
  while (performance.now() < end) {
    const node = document.querySelector(selector);
    if (node && node.offsetParent !== null) return node;
    if (!state.tour || !state.tour.running) return null;
    await wait(100);
  }
  return null;
}

function tourTrailPush(title) {
  if (!state.tour) return;
  const t = title || (state.screen && state.screen.title) || '';
  if (!t) return;
  const last = state.tour.trail[state.tour.trail.length - 1];
  if (t !== last) state.tour.trail.push(t);
  if (state.tour.trail.length > 5) state.tour.trail.shift();
  const el = $('#tourTrail');
  if (el) el.textContent = state.tour.trail.join(' › ');
}

function resetPlayButtons() {
  $('#runFlow').textContent = '自动演示';
  $('#tourPause').textContent = '暂停';
  const n = state.scenario && state.scenario.steps ? state.scenario.steps.length : 0;
  $('#replayBtn').textContent = n ? `回放 (${n})` : '回放';
  $('#replayBtn').disabled = !n;
}

function stopTour(completed = false) {
  if (!state.tour) return;
  const wasReplay = state.tour.mode === 'replay';
  state.tour.running = false;
  state.tour = null;
  $$('.tour-target').forEach((n) => n.classList.remove('tour-target'));
  $('#tourBar').classList.add('hidden');
  resetPlayButtons();
  if (completed) toast(wasReplay ? '回放完成' : '演示完成');
}

function loadScenario() {
  try {
    const sc = JSON.parse(localStorage.getItem('devConsoleScenario') || 'null');
    if (sc && Array.isArray(sc.steps) && sc.steps.length) state.scenario = sc;
  } catch { state.scenario = null; }
}

function recordLabel(node) {
  if (node.dataset.test === 'back') return '返回';
  if (node.dataset.test === 'page-req' || node.dataset.test === 'page-req-float') return '页面请求';
  const txt = (node.getAttribute('aria-label') || node.innerText || node.textContent || '')
    .replace(/\s+/g, ' ').trim();
  if (txt) return txt.length > 14 ? txt.slice(0, 14) : txt;
  return node.dataset.test || node.tagName.toLowerCase();
}

function labelForInput(input) {
  const ph = input.getAttribute('placeholder');
  if (ph) return ph;
  const field = input.closest('.frow, .field, .fup, .search');
  const label = field && field.querySelector('label, .k');
  return (label && label.textContent.replace(/\s*\*\s*$/, '').trim()) || input.dataset.test || '输入框';
}

function updateRecordUI() {
  const btn = $('#recordBtn');
  if (!btn) return;
  if (state.record && state.record.active) {
    btn.textContent = `停止录制 (${state.record.steps.length})`;
    btn.classList.add('rec-on');
    $('#replayBtn').disabled = true;
  } else {
    btn.textContent = '录制';
    btn.classList.remove('rec-on');
    $('#replayBtn').disabled = !(state.scenario && state.scenario.steps.length);
  }
}

function startRecording() {
  if (state.record && state.record.active) return;
  if (state.tour) stopTour(false);
  const steps = [];
  if (state.screen) {
    steps.push({
      label: `回到「${state.screen.title || state.screen.id}」`,
      goto: state.screen.id,
      params: { ...state.params },
      wait: 600,
    });
  }
  state.record = { active: true, steps, startedAt: Date.now() };
  window.__recording = state.record;
  updateRecordUI();
  toast('开始录制：操作后点“停止录制”保存场景');
}

function stopRecording() {
  if (!state.record || !state.record.active) return;
  state.record.active = false;
  const steps = state.record.steps;
  window.__recording = null;
  state.record = null;
  if (steps.length <= 1) {
    toast('没有录到操作，场景未保存');
    updateRecordUI();
    return;
  }
  state.scenario = {
    name: '场景 ' + new Date().toLocaleString('zh-CN', { hour12: false }),
    steps,
    createdAt: Date.now(),
  };
  localStorage.setItem('devConsoleScenario', JSON.stringify(state.scenario));
  updateRecordUI();
  resetPlayButtons();
  toast(`场景已保存，共 ${steps.length} 步；点“回放”复现`);
}

function bindRecorder() {
  document.addEventListener('click', (e) => {
    if (!state.record || !state.record.active) return;
    if (!e.target.closest('.phone')) return;
    if (e.target.closest('.fup, input[type="file"]')) return;
    const node = e.target.closest('[data-test]');
    if (!node) return;
    const test = node.dataset.test;
    if (!test) return;
    state.record.steps.push({
      label: `点击「${recordLabel(node)}」`,
      click: `[data-test="${test}"]`,
      wait: 650,
    });
    updateRecordUI();
  }, true);

  document.addEventListener('change', (e) => {
    if (!state.record || !state.record.active) return;
    const input = e.target.closest('.phone input, .phone textarea, .phone select');
    if (!input || input.type === 'file' || !input.dataset.test) return;
    state.record.steps.push({
      label: `填写「${labelForInput(input)}」`,
      fill: `[data-test="${input.dataset.test}"]`,
      value: input.value,
      wait: 300,
    });
    updateRecordUI();
  }, true);
}

async function playSteps(steps, mode) {
  state.tour = { running: true, paused: false, i: 0, speed: '正常', trail: [], mode };
  $('#tourBar').classList.remove('hidden');
  $('#tourPause').textContent = '暂停';
  $('#tourSpeed').textContent = '正常';
  $('#runFlow').textContent = mode === 'demo' ? '停止' : '自动演示';
  $('#replayBtn').textContent = mode === 'replay' ? '停止回放' : `回放 (${(state.scenario && state.scenario.steps.length) || 0})`;
  $('#replayBtn').disabled = false;

  for (let i = 0; i < steps.length; i++) {
    if (!state.tour || !state.tour.running) break;
    const step = steps[i];
    state.tour.i = i;
    $('#tourStep').textContent = `${i + 1} / ${steps.length}`;
    $('#tourLabel').textContent = step.label || (mode === 'replay' ? '回放步骤' : '演示步骤');
    if (step.goto) {
      state.stack = [];
      await navigate(step.goto, step.params || {}, true);
      tourTrailPush((state.screen && state.screen.title) || step.goto);
      await tourWait(step.wait || 800);
    } else if (step.click) {
      const target = await waitForVisible(step.click);
      if (!target) {
        $('#tourLabel').textContent += '（目标未出现，跳过）';
        await tourWait(500);
      } else {
        target.scrollIntoView({ block: 'center', behavior: 'smooth' });
        target.classList.add('tour-target');
        await tourWait(step.before || 450);
        if (!state.tour || !state.tour.running) break;
        target.click();
        target.classList.remove('tour-target');
        await tourWait(step.wait || 900);
        tourTrailPush((state.screen && state.screen.title) || $('#navTitle').textContent);
      }
    } else if (step.fill) {
      const target = await waitForVisible(step.fill);
      if (!target) {
        $('#tourLabel').textContent += '（输入框未出现，跳过）';
        await tourWait(500);
      } else {
        target.scrollIntoView({ block: 'center', behavior: 'smooth' });
        target.focus();
        target.value = step.value == null ? '' : String(step.value);
        target.dispatchEvent(new Event('input', { bubbles: true }));
        target.dispatchEvent(new Event('change', { bubbles: true }));
        await tourWait(step.wait || 400);
        tourTrailPush(step.label || (state.screen && state.screen.title));
      }
    } else {
      await tourWait(step.wait || 700);
    }
  }
  if (state.tour && state.tour.running) stopTour(true); else stopTour(false);
}

async function startTour() {
  const steps = (state.spec && state.spec.tour) || [];
  if (!steps.length) { toast('当前 spec 没有配置演示路线'); return; }
  if (state.record && state.record.active) stopRecording();
  if (state.tour) stopTour(false);
  await playSteps(steps, 'demo');
}

async function startReplay() {
  if (!state.scenario || !state.scenario.steps || !state.scenario.steps.length) {
    toast('还没有录制场景，先点“录制”');
    return;
  }
  if (state.record && state.record.active) stopRecording();
  if (state.tour) stopTour(false);
  await playSteps(state.scenario.steps, 'replay');
}

function toast(text) {
  let wrap = document.getElementById('toastWrap');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.id = 'toastWrap';
    wrap.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:6px;z-index:50;pointer-events:none';
    document.body.append(wrap);
  }
  const t = document.createElement('div');
  t.textContent = text;
  t.style.cssText = 'background:#1f2329;color:#fff;padding:8px 14px;border-radius:8px;font-size:12px;opacity:.94;white-space:nowrap';
  wrap.append(t);
  setTimeout(() => t.remove(), 2600);
}

/* ---------- 启动 ---------- */
async function boot() {
  loadRuntimeConfig();
  const specFile = new URLSearchParams(location.search).get('spec') || 'app';
  $('#tokenInput').value = state.token;
  $('#envBadge').textContent = state.env.name;

  const index = await fetch('specs/index.json').then((r) => r.json()).catch(() => []);
  const sel = $('#specSelect');
  index.forEach((s) => {
    const o = document.createElement('option');
    o.value = s.file;
    o.textContent = s.name;
    sel.append(o);
  });
  if (!index.some((s) => s.file === specFile) && index[0]) sel.value = index[0].file;
  else sel.value = specFile;
  if (index.length <= 1) sel.style.display = 'none';

  state.spec = await fetch(`specs/${sel.value}.json`).then((r) => r.json());
  $('#specName').textContent = '· ' + state.spec.name;
  document.title = `${state.spec.name} · API 调试台`;
  await loadApiNames();

  const tabbar = $('#tabbar');
  tabbar.innerHTML = '';
  state.spec.screens.filter((s) => s.tab).forEach((s) => {
    const b = document.createElement('button');
    b.dataset.screen = s.id;
    b.dataset.test = `tab-${s.id}`;
    b.innerHTML = `<span class="tabico">${icon(s.icon || 'grid')}</span><span>${esc(s.tabTitle || s.title)}</span>`;
    b.onclick = () => {
      state.stack = [];
      state.pages[s.id] = s.state ? { ...s.state } : undefined;
      navigate(s.id, {}, true);
    };
    tabbar.append(b);
  });

  $('#backBtn').onclick = back;
  $('#runFlow').onclick = () => {
    if (state.tour && state.tour.running) stopTour(false);
    else startTour();
  };
  $('#recordBtn').onclick = () => {
    if (state.record && state.record.active) stopRecording();
    else startRecording();
  };
  $('#replayBtn').onclick = () => {
    if (state.tour && state.tour.running && state.tour.mode === 'replay') stopTour(false);
    else startReplay();
  };
  $('#tourStop').onclick = () => stopTour(false);
  $('#tourPause').onclick = () => {
    if (!state.tour) return;
    state.tour.paused = !state.tour.paused;
    $('#tourPause').textContent = state.tour.paused ? '继续' : '暂停';
  };
  $('#tourSpeed').onclick = () => {
    if (!state.tour) return;
    const idx = TOUR_ORDER.indexOf(state.tour.speed);
    state.tour.speed = TOUR_ORDER[(idx + 1) % TOUR_ORDER.length];
    $('#tourSpeed').textContent = state.tour.speed;
  };
  $('#clearLog').onclick = () => { $('#log').innerHTML = ''; window.__events = []; updatePageReq(state.screen); };
  $('#cleanupBtn').onclick = cleanupCreated;
  $('#configBtn').onclick = openCfg;
  $('#cfgClose').onclick = closeCfg;
  $('#cfgMask').onclick = (e) => { if (e.target === $('#cfgMask')) closeCfg(); };
  $('#cfgApplyEnv').onclick = applyEnv;
  $('#cfgAddEnv').onclick = addEnv;
  $('#cfgDelEnv').onclick = deleteEnv;
  $('#cfgApplyAcc').onclick = applyAccount;
  $('#cfgSaveAcc').onclick = saveAccount;
  $('#cfgDelAcc').onclick = deleteAccount;
  $('#tokenInput').oninput = (e) => {
    state.token = e.target.value.trim();
    localStorage.setItem('devToken', state.token);
  };
  $('#specSelect').onchange = (e) => location.search = `?spec=${e.target.value}`;

  loadScenario();
  bindRecorder();
  resetPlayButtons();

  const clock = () => { $('#clock').textContent = new Date().toTimeString().slice(0, 5); };
  clock();
  setInterval(clock, 30000);

  const firstTab = state.spec.screens.find((s) => s.tab) || state.spec.screens[0];
  state.stack = [];
  navigate(firstTab.id, {}, true);
}

boot().catch((e) => {
  console.error(e);
  const root = screenEl();
  if (root) {
    root.innerHTML = `<div class="gate"><div class="gate-ico err">${icon('refresh')}</div>
      <h2>预览台启动失败</h2><p>${esc(e.message || String(e))}</p></div>`;
  }
});
