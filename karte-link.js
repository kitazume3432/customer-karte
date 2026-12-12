/* ============================================================
   お客様カルテ 共通部品  karte-link.js
   株式会社関工務所 社内ツール用

   ■ カルテの項目を増やす   → 下の FIELDS に1行足す
   ■ カルテから開くツールを増やす → 下の TOOLS に1行足す
   ■ ツールをカルテとつなぐ → ツール側に次の2つを足す
       <script src="https://kitazume3432.github.io/customer-karte/karte-link.js"></script>
       <script>
         KarteLink.attach({
           tool:  'ツール名',
           fill:  { '#入力欄のセレクタ': 'カルテの項目キー', ... },
           checks:['カルテにない項目を入力しましたか？', ...],
           guard: ['#出力ボタンのセレクタ', ...]
         });
       </script>
   ============================================================ */
(function () {
  'use strict';

  /* ---------- 01 カルテの項目(ここに足せば全ツールで使える) ---------- */
  var GROUPS = [
    { id: 'kihon',   label: 'お客様情報' },
    { id: 'site',    label: '建築地' },
    { id: 'plan',    label: '計画概要' },
    { id: 'staff',   label: '担当' },
    { id: 'sched',   label: '契約・日程' },
    { id: 'money',   label: '資金' },
    { id: 'memo',    label: 'メモ' }
  ];
  var FIELDS = [
    { key: 'name',          label: '施主名',           group: 'kihon', required: true, placeholder: '関 太郎' },
    { key: 'name_kana',     label: 'フリガナ',         group: 'kihon', placeholder: 'セキ タロウ' },
    { key: 'name2',         label: '連名・共有者',     group: 'kihon' },
    { key: 'phone',         label: '電話番号',         group: 'kihon', type: 'tel' },
    { key: 'email',         label: 'メール',           group: 'kihon', type: 'email' },
    { key: 'zip',           label: '現住所 郵便番号',  group: 'kihon', placeholder: '370-0000' },
    { key: 'address',       label: '現住所',           group: 'kihon', wide: true },
    { key: 'family',        label: '家族構成',         group: 'kihon', wide: true, placeholder: '夫婦+子2人' },

    { key: 'site_address',  label: '建築地 住所',      group: 'site', wide: true },
    { key: 'site_chiban',   label: '地名地番',         group: 'site', wide: true },
    { key: 'site_area',     label: '敷地面積(㎡)',     group: 'site', type: 'number' },
    { key: 'youto',         label: '用途地域',         group: 'site', type: 'select',
      options: ['', '第一種低層住居専用地域', '第二種低層住居専用地域', '第一種中高層住居専用地域', '第二種中高層住居専用地域',
                '第一種住居地域', '第二種住居地域', '準住居地域', '田園住居地域', '近隣商業地域', '商業地域',
                '準工業地域', '工業地域', '工業専用地域', '市街化調整区域', '非線引き区域', '都市計画区域外'] },
    { key: 'bouka',         label: '防火指定',         group: 'site', type: 'select', options: ['', 'なし', '法22条区域', '準防火地域', '防火地域'] },
    { key: 'kenpei',        label: '建ぺい率(%)',      group: 'site', type: 'number' },
    { key: 'yoseki',        label: '容積率(%)',        group: 'site', type: 'number' },

    { key: 'project_name',  label: '案件名',           group: 'plan', placeholder: '関様邸 新築工事' },
    { key: 'kouzou',        label: '構造・工法',       group: 'plan', placeholder: '木造軸組工法' },
    { key: 'kaisu',         label: '階数',             group: 'plan', type: 'select', options: ['', '平屋', '2階建', '3階建'] },
    { key: 'nobeyuka_m2',   label: '延床面積(㎡)',     group: 'plan', type: 'number' },
    { key: 'nobeyuka_tsubo',label: '延床面積(坪)',     group: 'plan', type: 'number', from: ['nobeyuka_m2'], calc: function (v) { return v.nobeyuka_m2 ? (Math.round(v.nobeyuka_m2 * 0.3025 * 100) / 100) : ''; } },

    { key: 'tantou_eigyo',  label: '営業担当',         group: 'staff' },
    { key: 'tantou_sekkei', label: '設計担当',         group: 'staff' },
    { key: 'tantou_kouji',  label: '工事担当',         group: 'staff' },

    { key: 'keiyaku_date',  label: '契約日',           group: 'sched', type: 'date' },
    { key: 'keiyaku_amount',label: '契約金額(税込・円)', group: 'sched', type: 'number' },
    { key: 'chakko',        label: '着工予定',         group: 'sched', type: 'month' },
    { key: 'kansei',        label: '完成月',           group: 'sched', type: 'month' },

    { key: 'bank',          label: '借入先',           group: 'money' },
    { key: 'loan_amount',   label: '借入額(円)',       group: 'money', type: 'number' },
    { key: 'jikoshikin',    label: '自己資金(円)',     group: 'money', type: 'number' },

    { key: 'memo',          label: 'メモ',             group: 'memo', type: 'textarea', wide: true }
  ];

  /* ---------- 02 カルテから開けるツール(ここに足す) ---------- */
  var TOOLS = [
    { name: '連携サンプル(資金計画書の例)', url: 'demo.html' }
    // { name: '資金計画書作成ツール', url: 'https://kitazume3432.github.io/shikin-keikaku-tool/' },
  ];

  /* ---------- 03 保存・同期(kansan-data の customer-karte.json) ---------- */
  var STORE_KEY = 'sekiKarte.v1';
  var TOKEN_KEY = 'sekiKarte.token';
  var REPO = 'kitazume3432/kansan-data';
  var PATH = 'customer-karte.json';
  var API = 'https://api.github.com/repos/' + REPO + '/contents/' + PATH;

  function now() { return new Date().toISOString(); }
  function readLocal() {
    try { var d = JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); if (d && d.customers) return d; } catch (e) {}
    return { customers: {}, sha: null };
  }
  function writeLocal(d) { try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch (e) {} }
  function getToken() { try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; } }
  function setToken(t) { try { if (t) localStorage.setItem(TOKEN_KEY, t.trim()); else localStorage.removeItem(TOKEN_KEY); } catch (e) {} }
  function newId() { return 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  function b64encode(str) { var b = new TextEncoder().encode(str), s = ''; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); }
  function b64decode(b64) { var s = atob(b64.replace(/\s/g, '')), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new TextDecoder().decode(a); }

  // 顧客ごとに updatedAt が新しい方を採用(削除は deleted フラグで残す)
  function merge(a, b) {
    var out = {}, k;
    for (k in a) out[k] = a[k];
    for (k in b) if (!out[k] || (b[k].updatedAt || '') > (out[k].updatedAt || '')) out[k] = b[k];
    return out;
  }

  function apiFetch(method, body) {
    var t = getToken();
    var opt = { method: method, headers: { 'Authorization': 'Bearer ' + t, 'Accept': 'application/vnd.github+json' }, cache: 'no-store' };
    if (body) { opt.headers['Content-Type'] = 'application/json'; opt.body = JSON.stringify(body); }
    return fetch(API + (method === 'GET' ? '?t=' + Date.now() : ''), opt);
  }
  function pull() {
    return apiFetch('GET').then(function (r) {
      if (r.status === 404) return { customers: {}, sha: null };
      if (!r.ok) throw new Error('読み込み失敗 (' + r.status + ')');
      return r.json().then(function (j) { var d = JSON.parse(b64decode(j.content) || '{}'); return { customers: d.customers || {}, sha: j.sha }; });
    });
  }
  // 端末内とGitHubを統合して両方を最新にする
  function sync(retry) {
    var local = readLocal();
    if (!getToken()) return Promise.resolve({ ok: false, reason: 'notoken' });
    return pull().then(function (remote) {
      var merged = merge(remote.customers, local.customers);
      var same = JSON.stringify(merged) === JSON.stringify(remote.customers);
      if (same && remote.sha) { writeLocal({ customers: merged, sha: remote.sha }); return { ok: true }; }
      var content = JSON.stringify({ customers: merged, updatedAt: now() }, null, 1);
      var body = { message: 'お客様カルテ更新', content: b64encode(content) };
      if (remote.sha) body.sha = remote.sha;
      return apiFetch('PUT', body).then(function (r) {
        if (r.status === 409 && !retry) return sync(true);
        if (!r.ok) throw new Error('保存失敗 (' + r.status + ')');
        return r.json().then(function (j) { writeLocal({ customers: merged, sha: j.content && j.content.sha }); return { ok: true }; });
      });
    }).catch(function (e) { return { ok: false, reason: e.message }; });
  }

  function getAll() {
    var c = readLocal().customers, arr = [];
    for (var k in c) if (!c[k].deleted) arr.push(c[k]);
    arr.sort(function (a, b) { return (b.updatedAt || '').localeCompare(a.updatedAt || ''); });
    return arr;
  }
  function get(id) { var c = readLocal().customers[id]; return c && !c.deleted ? c : null; }
  function applyCalc(v) { FIELDS.forEach(function (f) { if (f.calc && (v[f.key] === '' || v[f.key] == null)) { var r = f.calc(v); if (r !== '') v[f.key] = r; } }); }
  function upsert(c) {
    var d = readLocal();
    if (!c.id) { c.id = newId(); c.createdAt = now(); }
    c.updatedAt = now();
    applyCalc(c.values || (c.values = {}));
    d.customers[c.id] = c; writeLocal(d); return c;
  }
  function remove(id) { var d = readLocal(); if (d.customers[id]) { d.customers[id] = { id: id, deleted: true, updatedAt: now() }; writeLocal(d); } }
  function label(c) { var v = c.values || {}; return (v.name || '(名前未入力)') + (v.project_name ? ' ／ ' + v.project_name : ''); }
  function fieldOf(key) { for (var i = 0; i < FIELDS.length; i++) if (FIELDS[i].key === key) return FIELDS[i]; return null; }

  /* ---------- 04 ツール側の部品(読み込みバー・確認チェック) ---------- */
  var CSS =
    '.kl-bar{position:sticky;top:0;z-index:9990;background:#232323;color:#fff;font:13px/1.5 "Yu Gothic","游ゴシック",YuGothic,sans-serif;padding:8px 14px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;box-shadow:0 2px 6px rgba(0,0,0,.2)}' +
    '.kl-bar b{color:#d9bf94;font-weight:700;letter-spacing:.05em}' +
    '.kl-bar select{min-width:260px;max-width:100%;padding:4px 6px;border-radius:4px;border:0;font:inherit}' +
    '.kl-btn{background:#AD8A5C;color:#fff;border:0;border-radius:4px;padding:5px 12px;font:inherit;cursor:pointer}' +
    '.kl-btn:disabled{opacity:.4;cursor:not-allowed}.kl-btn.kl-sub{background:transparent;border:1px solid #777}' +
    '.kl-st{color:#bbb;font-size:12px}.kl-cnt{margin-left:auto;background:#c0563b;border-radius:10px;padding:1px 9px;font-size:12px;cursor:pointer}.kl-cnt.ok{background:#4f7d4f}' +
    '.kl-ov{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:9999;display:flex;align-items:center;justify-content:center}' +
    '.kl-md{background:#faf7f2;color:#232323;border-radius:8px;width:min(560px,92vw);max-height:86vh;overflow:auto;padding:22px 24px;font:14px/1.6 "Yu Gothic","游ゴシック",YuGothic,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.3)}' +
    '.kl-md h3{margin:0 0 4px;font-size:16px}.kl-md p{margin:0 0 12px;color:#666;font-size:13px}' +
    '.kl-md label{display:flex;gap:10px;align-items:flex-start;padding:9px 10px;border:1px solid #e2d8c8;border-radius:6px;margin-bottom:6px;background:#fff;cursor:pointer}' +
    '.kl-md label.on{background:#eef3ea;border-color:#b9cdb0}.kl-md input{margin-top:4px;transform:scale(1.2)}' +
    '.kl-md .kl-tag{font-size:11px;color:#AD8A5C;display:block}.kl-act{display:flex;justify-content:flex-end;gap:8px;margin-top:14px}' +
    '.kl-filled{outline:2px solid #AD8A5C !important;outline-offset:1px;background-color:#fbf5ea !important}';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function setValue(el, val) {
    var v = val == null ? '' : val;
    if (el.type === 'checkbox' || el.type === 'radio') { el.checked = el.type === 'radio' ? String(el.value) === String(v) : !!v; }
    else if (el.tagName === 'SELECT') {
      var hit = false;
      for (var i = 0; i < el.options.length; i++) { var o = el.options[i]; if (o.value === String(v) || o.text === String(v)) { el.selectedIndex = i; hit = true; break; } }
      if (!hit) return false;
    }
    else if (el.isContentEditable) el.textContent = v;
    else el.value = v;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }

  function attach(cfg) {
    cfg = cfg || {};
    var fill = cfg.fill || {}, extraChecks = cfg.checks || [], guards = cfg.guard || [];
    var state = { customer: null, items: [], done: {} , bypass: false };

    function build() {
      var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
      var bar = document.createElement('div'); bar.className = 'kl-bar';
      bar.innerHTML = '<b>お客様カルテ</b><select class="kl-sel"></select>' +
        '<button class="kl-btn kl-load">読み込む</button><button class="kl-btn kl-sub kl-ref" title="最新のカルテを取得">↻</button>' +
        '<span class="kl-st"></span><span class="kl-cnt" title="確認項目を開く"></span>';
      document.body.insertBefore(bar, document.body.firstChild);
      state.bar = bar; state.sel = bar.querySelector('.kl-sel'); state.st = bar.querySelector('.kl-st'); state.cnt = bar.querySelector('.kl-cnt');
      bar.querySelector('.kl-load').onclick = function () { load(state.sel.value); };
      bar.querySelector('.kl-ref').onclick = function () { refresh(true); };
      state.cnt.onclick = function () { openChecks(null); };
    }
    function fillOptions() {
      var cur = state.sel.value;
      state.sel.innerHTML = '<option value="">― お客様を選択 ―</option>' + getAll().map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(label(c)) + '</option>'; }).join('');
      if (cur) state.sel.value = cur;
    }
    function refresh(manual) {
      if (!getToken()) { fillOptions(); state.st.textContent = manual ? '同期用トークン未設定(この端末のカルテのみ)' : ''; return Promise.resolve(); }
      state.st.textContent = '最新のカルテを取得中…';
      return sync().then(function (r) { fillOptions(); state.st.textContent = r.ok ? '' : '取得できませんでした:' + (r.reason || ''); });
    }

    function buildItems() {
      var items = [], c = state.customer;
      if (!c) items.push({ id: 'manual', text: 'お客様カルテを使わず、必要な項目をすべて手入力しました', tag: 'カルテ未読込' });
      else {
        var miss = {};
        Object.keys(fill).forEach(function (sel) {
          var m = fill[sel], key = typeof m === 'string' ? m : null;
          var els = document.querySelectorAll(sel);
          if (!els.length) return;
          var val = key ? (c.values || {})[key] : m(c.values || {}, c);
          if (val === '' || val == null) { var nm = key ? (fieldOf(key) || { label: key }).label : sel; miss[nm] = 1; }
        });
        Object.keys(miss).forEach(function (nm) { items.push({ id: 'miss:' + nm, text: '「' + nm + '」はカルテに未入力です。ツールで直接入力しましたか？', tag: 'カルテ未入力' }); });
      }
      extraChecks.forEach(function (t, i) { items.push({ id: 'x' + i, text: t, tag: 'カルテにない項目' }); });
      state.items = items; state.done = {}; updateCount();
    }
    function remaining() { return state.items.filter(function (it) { return !state.done[it.id]; }); }
    function updateCount() {
      var n = remaining().length;
      state.cnt.textContent = n ? '未確認 ' + n + '件' : '確認OK';
      state.cnt.className = 'kl-cnt' + (n ? '' : ' ok');
    }

    function load(id) {
      var c = get(id);
      if (!c) { state.st.textContent = 'お客様を選んでください'; return; }
      state.customer = c;
      var filled = 0, skipped = [];
      document.querySelectorAll('.kl-filled').forEach(function (e) { e.classList.remove('kl-filled'); });
      Object.keys(fill).forEach(function (sel) {
        var m = fill[sel], val = typeof m === 'string' ? (c.values || {})[m] : m(c.values || {}, c);
        var els = document.querySelectorAll(sel);
        if (!els.length) { skipped.push(sel); return; }
        if (val === '' || val == null) return;
        els.forEach(function (el) { if (setValue(el, val)) { el.classList.add('kl-filled'); filled++; } });
      });
      if (skipped.length && window.console) console.warn('[お客様カルテ] 見つからない入力欄:', skipped);
      buildItems();
      state.st.textContent = (c.values.name || '') + ' 様のカルテから ' + filled + ' 項目を入力しました';
      if (typeof cfg.onLoad === 'function') cfg.onLoad(c.values || {}, c);
    }

    function openChecks(onDone) {
      var ov = document.createElement('div'); ov.className = 'kl-ov';
      var list = state.items.map(function (it) {
        return '<label data-id="' + esc(it.id) + '"' + (state.done[it.id] ? ' class="on"' : '') + '><input type="checkbox"' + (state.done[it.id] ? ' checked' : '') + '><span><span class="kl-tag">' + esc(it.tag) + '</span>' + esc(it.text) + '</span></label>';
      }).join('') || '<p>確認が必要な項目はありません。</p>';
      ov.innerHTML = '<div class="kl-md"><h3>入力しましたか？</h3><p>' + (onDone ? 'すべてにチェックを入れると先へ進めます。' : '確認できた項目にチェックを入れてください。') + '</p>' + list +
        '<div class="kl-act"><button class="kl-btn kl-sub kl-cancel" style="color:#232323">閉じる</button>' + (onDone ? '<button class="kl-btn kl-go">確認して進む</button>' : '') + '</div></div>';
      document.body.appendChild(ov);
      var go = ov.querySelector('.kl-go');
      function upd() { if (go) go.disabled = remaining().length > 0; updateCount(); }
      ov.querySelectorAll('label[data-id]').forEach(function (lb) {
        lb.querySelector('input').onchange = function (e) { state.done[lb.getAttribute('data-id')] = e.target.checked; lb.classList.toggle('on', e.target.checked); upd(); };
      });
      ov.querySelector('.kl-cancel').onclick = function () { ov.remove(); };
      if (go) go.onclick = function () { ov.remove(); onDone(); };
      upd();
    }

    // 出力・保存などのボタンを押したとき、未確認があれば止めてチェック画面を出す
    document.addEventListener('click', function (e) {
      if (state.bypass || !guards.length) return;
      var btn = null;
      for (var i = 0; i < guards.length && !btn; i++) btn = e.target.closest && e.target.closest(guards[i]);
      if (!btn || !remaining().length) return;
      e.preventDefault(); e.stopImmediatePropagation();
      openChecks(function () { state.bypass = true; try { btn.click(); } finally { state.bypass = false; } });
    }, true);

    function start() {
      build(); fillOptions(); buildItems();
      var id = new URLSearchParams(location.search).get('karte');
      if (id && get(id)) { state.sel.value = id; load(id); }
      refresh(false).then(function () {
        var c = id && get(id);
        if (c && (!state.customer || state.customer.updatedAt !== c.updatedAt)) { state.sel.value = id; load(id); }
      });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

    return {
      current: function () { return state.customer; },
      unchecked: function () { return remaining().map(function (it) { return it.text; }); },
      // ボタン以外(独自の処理)で止めたいときに使う: if(!link.confirm(実行関数)) return;
      confirm: function (fn) { if (!remaining().length) return true; openChecks(fn || function () {}); return false; }
    };
  }

  window.KarteLink = {
    GROUPS: GROUPS, FIELDS: FIELDS, TOOLS: TOOLS,
    getAll: getAll, get: get, upsert: upsert, remove: remove, sync: sync, label: label,
    getToken: getToken, setToken: setToken, attach: attach,
    _readLocal: readLocal, _writeLocal: writeLocal, _merge: merge
  };
})();
