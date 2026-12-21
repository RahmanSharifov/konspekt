import { api, DEMO, slugUser, randPw, DEV_LIMIT } from './db.js';
import { initSinaq } from './sinaq.js?v=57';
import { narSvg, narBind, seedIcon, welcome56 } from './nar.js?v=57';
const DECOR = Array.from({ length: 55 }, (_, i) => ({ t: '', pc: [100, 100, 60, 100, 30, 100, 0][i * 5 % 7], k: i % 11 === 4 ? 's' : 'k' }));

const $ = s => document.querySelector(s);
const app = $('#app');
const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SITE = location.origin + location.pathname;
let ME = null, PROG = {}, GROUPS = [], KCACHE = {};

// ---------- köməkçilər ----------
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 2600); }
function ask(text, ok = 'Bəli', danger = true) {
  return new Promise(r => {
    const m = document.createElement('div'); m.className = 'mask';
    m.innerHTML = `<div class="dlg" role="dialog"><p>${text}</p><div class="row" style="justify-content:flex-end"><button class="btn g" data-n>İmtina</button><button class="btn" data-y style="${danger ? 'background:#c3262d' : ''}">${ok}</button></div></div>`;
    document.body.append(m);
    m.querySelector('[data-n]').onclick = () => { m.remove(); r(false); };
    m.querySelector('[data-y]').onclick = () => { m.remove(); r(true); };
  });
}
async function copy(t) { try { await navigator.clipboard.writeText(t); toast('Kopyalandı ✓'); } catch (e) { prompt('Kopyalayın:', t); } }
const fmtDate = t => { if (!t) return '—'; const d = new Date(t), diff = (Date.now() - t) / 864e5; if (diff < 1 && d.getDate() === new Date().getDate()) return 'bu gün ' + d.toTimeString().slice(0, 5); if (diff < 2) return 'dünən'; return d.toLocaleDateString('az-AZ'); };
const gName = id => GROUPS.find(g => g.id === id)?.name || '—';
const CATS = [['info', 'İnformatika', '💻'], ['py', 'Python', '🐍']];
const catOf = k => k.cat === 'py' ? 'py' : 'info';
const sortK = a => a.sort((x, y) => ((x.lesson ?? 999) - (y.lesson ?? 999)) || (x.order ?? 0) - (y.order ?? 0));
const sortG = a => a.sort((x, y) => (x.order ?? 0) - (y.order ?? 0));
function busy(btn, on) { if (!btn) return; if (on) { btn.dataset.t = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="spin"></span>'; } else { btn.disabled = false; btn.innerHTML = btn.dataset.t; } }
const SX = initSinaq({ api, E: s => E(s), toast: t => toast(t), ask: (a, b, c) => ask(a, b, c), busy: (a, b) => busy(a, b), app, setMode: r => setMode(r), me: () => ME, groups: () => GROUPS, gName: id => gName(id), gChecks: (a, b) => gChecks(a, b) });
function setMode(rd) { document.body.classList.remove('admw'); document.body.classList.toggle('rd', rd); if (!rd) { $('#pbar').style.width = '0'; $('#side').innerHTML = ''; window.Reader?.close(); } }

// ---------- açıq / tünd rejim ----------
{
  const r = document.documentElement, b = $('#thBtn'), mq = matchMedia('(prefers-color-scheme: dark)');
  const sun = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  const moon = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';
  let t = null; try { t = localStorage.getItem('kp_theme'); } catch (e) { }
  const dark = () => (r.dataset.theme || (mq.matches ? 'dark' : 'light')) === 'dark';
  const paint = () => { b.innerHTML = dark() ? sun : moon; b.title = dark() ? 'Açıq rejim' : 'Tünd rejim'; };
  if (t) r.dataset.theme = t; paint();
  b.onclick = () => { const n = dark() ? 'light' : 'dark'; r.dataset.theme = n; try { localStorage.setItem('kp_theme', n); } catch (e) { } paint(); };
  mq.addEventListener?.('change', paint);
}
if (DEMO) document.body.insertAdjacentHTML('afterbegin', '<div class="demo">DEMO rejimi — Firebase hələ qoşulmayıb, məlumatlar yalnız bu brauzerdə saxlanır</div>');

$('#homeBtn').onclick = () => { location.hash = ME?.role === 'admin' ? 'admin' : ''; if (location.hash === '' || location.hash === '#admin') route(); };
$('#outBtn').onclick = async () => { if (await ask('Hesabdan çıxmaq istəyirsiniz?', 'Çıx', false)) { location.hash = ''; api.logout(); } };
document.addEventListener('click', e => { if (e.target.closest('[data-lib]')) location.hash = ME?.role === 'admin' ? 'admin-k' : ''; });
addEventListener('hashchange', route);

const EYE = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18"/><path d="M10.6 5.1A10.9 10.9 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.2M6.6 6.6C3.9 8.3 2 12 2 12s3.5 7 10 7a9.8 9.8 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
// ---------- giriş ----------
let loginMsg = '';
api.onUser(async (u, msg) => {
  ME = u; loginMsg = msg || '';
  $('#homeBtn').hidden = $('#outBtn').hidden = !u;
  $('#who').textContent = u ? u.name : 'Rəhman Şərifov';
  if (u) {
    try { GROUPS = sortG(await api.listGroups()); } catch (e) { GROUPS = []; }
    if (u.role === 'student') { try { PROG = (await api.getProgress()).k || {}; } catch (e) { PROG = {}; } }
  }
  route();
});

function loginView(tab = 0, msg = loginMsg) {
  setMode(false);
  app.innerHTML = `<div class="lgn fade">${narSvg(DECOR)}<h1>Konspekt PRO</h1><p>İnformatika · Rəhman Şərifov</p>
  <div class="seg" style="justify-content:center">${['Şagird', 'Müəllim'].map((t, i) => `<button data-t="${i}" class="${i === tab ? 'on' : ''}">${t}</button>`).join('')}</div>
  <form class="card" id="lf">${msg ? `<div class="err">${E(msg)}</div>` : ''}
   ${tab ? `<label class="fld"><span>E-poçt</span><input id="u" type="email" autocomplete="username" required></label>`
      : `<label class="fld"><span>İstifadəçi adı</span><input id="u" autocomplete="username" autocapitalize="off" spellcheck="false" required></label>`}
   <label class="fld"><span>Şifrə</span><div class="pwbox"><input id="p" type="password" autocomplete="current-password" required><button type="button" id="eye" aria-label="Şifrəni göstər" aria-pressed="false" title="Şifrəni göstər">${EYE}</button></div></label>
   <button class="go" id="lb">Daxil ol</button>
   <div class="note">${tab ? 'Müəllim hesabı' : 'İstifadəçi adını və şifrəni müəlliminizdən alın.'}${DEMO ? `<br><b>Demo:</b> ${tab ? 'muellim@demo / 123456' : 'demo / 123456'}` : ''}</div></form></div>`;
  app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => loginView(+b.dataset.t, ''));
  $('#eye').onclick = e => { const p = $('#p'), b = e.currentTarget, show = p.type === 'password'; p.type = show ? 'text' : 'password'; b.innerHTML = show ? EYE_OFF : EYE; b.setAttribute('aria-pressed', show); b.title = b.ariaLabel = show ? 'Şifrəni gizlət' : 'Şifrəni göstər'; p.focus(); };
  $('#lf').onsubmit = async e => {
    e.preventDefault(); const b = $('#lb'); busy(b, true);
    try { tab ? await api.loginAdmin($('#u').value, $('#p').value) : await api.loginStudent($('#u').value.trim(), $('#p').value); }
    catch (er) { busy(b, false); loginView(tab, er.message); $('#u').value = ''; }
  };
}

// ---------- marşrut ----------
async function route() {
  if (ME === null) return loginView();
  const h = location.hash.slice(1);
  const sm = h.match(/^s-([a-z0-9-]+)$/);
  if (sm) return SX.exam(sm[1]);
  SX.leave();
  if (h === 'sehv' && ME.role !== 'admin') return SX.mistakes();
  const km = h.match(/^k-([a-z0-9-]+?)(?:-(\d+))?$/);
  if (km) return openK(km[1], +(km[2] || 0));
  if (ME.role === 'admin') return admin(h.startsWith('admin-') ? h.slice(6) : 'k');
  library();
}

const META = {};
async function openK(id, n) {
  try {
    if (!KCACHE[id]) { setMode(false); app.innerHTML = '<p style="padding:40px 0;color:var(--mut)">Konspekt yüklənir…</p>'; KCACHE[id] = await api.getKonspekt(id); }
    setMode(true);
    if (ME.role === 'admin') window.KP_BANK_OK = true;
    else {
      if (!META.t || Date.now() - META.t > 30000) { try { META.list = await api.myKonspekts(); META.t = Date.now(); } catch (e) { } }
      const m = (META.list || []).find(k => k.id === id); window.KP_BANK_OK = !!m && (m.bankGroups || []).includes(ME.group);
    }
    window.Reader.open(id, KCACHE[id], PROG[id], n);
  } catch (e) { setMode(false); app.innerHTML = `<div class="empty">${E(e.message)}<br><br><button class="btn" data-lib>◀ Geri</button></div>`; }
}
// irəliləyişi buluda yaz (1.5 saniyə gözləyib)
let pt = null;
window.onKProgress = (kid, S) => {
  if (ME?.role !== 'student') return;
  PROG[kid] = { done: S.done, best: S.best };
  clearTimeout(pt); pt = setTimeout(() => api.saveProgress(kid, PROG[kid]).catch(() => { }), 1500);
};

// ---------- şagird: konspektlərim ----------
const NAV_IC = {
  info: '<svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M8 7h8M8 11h6"/></svg>',
  py: '<svg viewBox="0 0 24 24"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16"/></svg>',
  sn: '<svg viewBox="0 0 24 24"><rect x="5" y="4" width="14" height="18" rx="2.5"/><path d="M9 4V2.8h6V4M8.5 13l2.2 2.2L15.5 10"/></svg>'
};
const CAT_T = { info: 'İnformatika dərsləri', py: 'Python dərsləri', sn: 'Sınaqlar' };
async function library() {
  setMode(false);
  const first = E(ME.name.split(' ')[0]);
  app.innerHTML = `<div class="hm"><div class="hmi"><div class="hmt"><small>Salam,</small><h2>${first}</h2><span>${E(gName(ME.group))}</span><p class="hmsum" id="hms"></p></div><div id="hnar">${narSvg()}</div></div></div><div id="kl" class="kl"><div class="skl"></div><div class="skl"></div><div class="skl"></div></div>`;
  let ks = [];
  try { ks = sortK((await api.myKonspekts()).filter(k => (k.groups || []).includes(ME.group))); }
  catch (e) { $('#kl').innerHTML = `<div class="err">${E(e.message)}</div>`; return; }
  const sns = await SX.mySinaqs().catch(() => []);
  if (!ks.length && !sns.length) { $('#kl').innerHTML = '<div class="empty">Hələ sizə konspekt açılmayıb.<br>Müəlliminiz açandan sonra burada görünəcək.</div>'; return; }
  const have = [...CATS.filter(([c]) => ks.some(k => catOf(k) === c)), ...(sns.length ? [['sn', 'Sınaqlar', '📝']] : [])];
  let cat = localStorage.getItem('kp_cat'); if (!have.some(([c]) => c === cat)) cat = have[0][0];
  const prog = k => { let loc = {}; try { loc = JSON.parse(localStorage.getItem('kp_' + k.id) || '{}'); } catch (e) { } const p = PROG[k.id] || {}, done = new Set([...(p.done || []), ...(loc.done || [])]).size, best = Math.max(p.best ?? -1, loc.best ?? -1); return { pc: k.secCount ? Math.min(100, Math.round(done / k.secCount * 100)) : 0, best }; };
  const P = ks.map(k => ({ k, ...prog(k) })), full = P.filter(x => x.pc >= 100).length;
  $('#hms').innerHTML = [ks.length ? `Tam oxunan dərs: <b>${full}/${ks.length}</b>` : '', sns.length ? `Sınaq: <b>${sns.length}</b>` : ''].filter(Boolean).join('<br>');
  const nr = $('#hnar'); nr.innerHTML = narSvg([...P.map(x => ({ t: x.k.title, pc: x.pc, k: 'k', go: 'k-' + x.k.id })), ...sns.map(m => ({ t: m.title, pc: 0, k: 's', go: 's-' + m.id }))].slice(0, 127), 'Dərslərim və sınaqlarım'); narBind(nr);
  const nx = P.filter(x => x.pc > 0 && x.pc < 100).sort((a, b) => b.pc - a.pc)[0] || P.find(x => !x.pc);
  if (nx) { const b = document.createElement('button'); b.className = 'hmgo'; b.innerHTML = `<span><small>${nx.pc ? `Davam et, ${nx.pc}% oxunub` : 'Növbəti dərs'}</small><b>${E(nx.k.title)}</b></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg>`; b.onclick = () => location.hash = 'k-' + nx.k.id; $('.hmi').append(b); }
  welcome56(ME.name.split(' ')[0], false);
  const draw = () => {
    $('#kl').innerHTML = `<h3 class="klh">${CAT_T[cat] || ''}</h3>` + (cat === 'sn' ? '<div id="sxl"></div>' : ks.filter(k => catOf(k) === cat).map(k => {
      const { pc, best } = prog(k), py = catOf(k) === 'py';
      return `<button class="kc" data-k="${E(k.id)}">${seedIcon(pc, py ? `<small>Dərs</small>${E(k.lesson ?? '•')}` : E((k.title || '?')[0]))}<span><h3>${E(k.title)}</h3><small>${E(k.sub || '')} · ${k.secCount || 0} bölmə${best >= 0 ? ` · test: ${best}` : ''}</small><div class="kcp"><div class="pb"><i style="width:${pc}%"></i></div><b>${pc}%</b></div></span></button>`;
    }).join(''));
    app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => location.hash = 'k-' + b.dataset.k);
    if (cat === 'sn') SX.studentList($('#sxl'));
    const nav = $('#bnav'); if (nav) nav.querySelectorAll('[data-cat]').forEach(b => b.classList.toggle('on', b.dataset.cat === cat));
  };
  if (have.length > 1) {
    const nav = document.createElement('nav'); nav.id = 'bnav'; nav.className = 'bnav';
    nav.innerHTML = have.map(([c, t]) => `<button data-cat="${c}"><span class="bi">${NAV_IC[c] || ''}<em>${c === 'sn' ? sns.length : ks.filter(k => catOf(k) === c).length}</em></span><span>${c === 'info' ? 'İnformatika' : t}</span></button>`).join('');
    app.append(nav); $('#kl').classList.add('hasnav');
    nav.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { if (cat === b.dataset.cat) return; cat = b.dataset.cat; localStorage.setItem('kp_cat', cat); draw(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }
  draw();
}

// ---------- müəllim paneli ----------
const TABS = [['k', 'Konspektlər'], ['x', 'Sınaqlar'], ['s', 'Şagirdlər'], ['g', 'Qruplar'], ['r', 'Oxu nəticəsi']];
const A_IC = {
  k: '<svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M8 7h8M8 11h6"/></svg>',
  x: '<svg viewBox="0 0 24 24"><rect x="5" y="4" width="14" height="18" rx="2.5"/><path d="M9 4V2.8h6V4M8.5 13l2.2 2.2L15.5 10"/></svg>',
  s: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17.5" cy="9" r="2.6"/><path d="M16.5 14.6c2.6.2 4.4 1.9 5 5.4"/></svg>',
  g: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/></svg>',
  r: '<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>'
};
let KPI = null;
async function kpis(fresh) {
  if (!fresh && KPI && Date.now() - KPI.t < 60e3) return KPI;
  const [st, ks, sn] = await Promise.all([api.listStudents().catch(() => []), api.listKonspekts().catch(() => []), api.listSinaq().catch(() => [])]);
  return KPI = { t: Date.now(), st: st.filter(x => x.active !== false).length, ks: ks.length, kp: ks.filter(k => k.published).length, sn: sn.length, so: sn.filter(x => (x.groups || []).length).length };
}
const tHero = () => { const d = new Date(), h = d.getHours(), AY = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'], GN = ['bazar', 'bazar ertəsi', 'çərşənbə axşamı', 'çərşənbə', 'cümə axşamı', 'cümə', 'şənbə'];
  return `<div class="thero"><div><small>${h > 4 && h < 12 ? 'Sabahınız xeyir' : h > 11 && h < 18 ? 'Günortanız xeyir' : 'Axşamınız xeyir'}</small><h1>${E(ME.name)}</h1><p>${d.getDate()} ${AY[d.getMonth()]}, ${GN[d.getDay()]}</p></div>${narSvg(DECOR)}</div>`; };
async function admin(tab) {
  setMode(false); document.body.classList.add('admw');
  const cur = tab[0] === 'x' ? 'x' : tab.split('~')[0];
  app.innerHTML = `<div class="adm"><aside class="asd"><div class="asdh">${narSvg(DECOR.slice(0, 7))}<div><b>${E(ME.name)}</b><small>İnformatika müəllimi</small></div></div>
    ${TABS.map(([k, t]) => `<button class="${k === cur ? 'on' : ''}" data-tab="${k}"><span class="ai">${A_IC[k]}</span><span>${t}</span></button>`).join('')}</aside>
    <section class="amain">${tab === 'k' ? tHero() : ''}<div id="alive"></div><div class="akpi" id="akpi">${'<div class="skk"></div>'.repeat(4)}</div><div id="ap" class="fade"><p style="color:var(--mut)">Yüklənir…</p></div></section></div>`;
  app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => location.hash = 'admin-' + b.dataset.tab);
  liveStart(); welcome56('Rəhman müəllim', true);
  try { GROUPS = sortG(await api.listGroups()); } catch (e) { }
  kpis(tab === 'k').then(K => { const el = $('#akpi'); if (!el) return; const draw = () => { el.innerHTML = [['s', '👥', K.st, 'aktiv şagird', 'c1'], ['g', '🧩', GROUPS.length, 'qrup', 'c2'], ['k', '📚', K.kp + '<small>/' + K.ks + '</small>', 'dərc olunmuş konspekt', 'c3'], ['x', '📝', K.so + '<small>/' + K.sn + '</small>', 'açıq sınaq', 'c4']].map(([t, ic, v, l, c]) => { const hz = true, hid = hz && localStorage.getItem('kp_show_' + t) !== '1'; return `<button class="kpi ${c}" data-tab="${t}"><span>${ic}</span><b>${hid ? '•••' : v}</b><small>${l}</small>${hz ? `<i class="kpeye" data-eye title="${hid ? 'Göstər' : 'Gizlət'}">${hid ? '👁' : '🙈'}</i>` : ''}</button>`; }).join(''); el.querySelectorAll('[data-tab]').forEach(b => b.onclick = e => { if (e.target.closest('[data-eye]')) { e.stopPropagation(); const kk = 'kp_show_' + b.dataset.tab; localStorage.setItem(kk, localStorage.getItem(kk) === '1' ? '0' : '1'); draw(); return; } location.hash = 'admin-' + b.dataset.tab; }); }; draw(); }).catch(() => { });
  try { tab.startsWith('s~') ? await SX.studentCard($('#ap'), decodeURIComponent(tab.slice(2))) : tab[0] === 'x' ? await SX.adminView($('#ap'), tab) : await ({ k: aKons, s: aStud, g: aGroups, r: aRes }[tab] || aKons)($('#ap')); }
  catch (e) { $('#ap').innerHTML = `<div class="err">${E(e.message)}</div>`; }
}
const gChecks = (sel = [], name = 'g') => GROUPS.length ? `<div class="gchk">${GROUPS.map(g => `<label><input type="checkbox" name="${name}" value="${E(g.id)}" ${sel.includes(g.id) ? 'checked' : ''}>${E(g.name)}</label>`).join('')}</div>` : '<div class="mt">Əvvəlcə “Qruplar” bölməsində qrup yaradın.</div>';
const gSelect = (v, id = '') => `<select class="sel" ${id ? `id="${id}"` : ''}>${GROUPS.map(g => `<option value="${E(g.id)}" ${g.id === v ? 'selected' : ''}>${E(g.name)}</option>`).join('')}</select>`;

// Konspektlər
async function aKons(el) {
  const all = sortK(await api.listKonspekts());
  let acat = localStorage.getItem('kp_acat') || 'info'; const ks = all.filter(k => catOf(k) === acat);
  el.innerHTML = `<div class="ah"><h2>Konspektlər</h2><label class="btn" style="display:inline-grid;place-items:center;cursor:pointer">⬆ Konspekt yüklə<input type="file" id="kf" accept=".json,application/json" hidden></label></div>
  <p class="mt" style="margin:0 0 12px;font-size:14px;color:var(--mut)">Hazır konspekt faylını (<b>.konspekt.json</b>) yükləyin. Eyni konspekt yenidən yüklənsə, məzmunu yenilənir — şagirdlərin irəliləyişi qalır.</p>
  <div class="ctabs">${CATS.map(([c, t, ic]) => `<button class="${c === acat ? 'on' : ''}" data-acat="${c}">${ic} ${t}<small>${all.filter(k => catOf(k) === c).length}</small></button>`).join('')}</div>
  ${ks.length ? ks.map(k => `<div class="it" data-id="${E(k.id)}"><div class="tt"><b>${E(k.title)}<br><span class="mt" style="font-weight:500">${E(k.sub || '')} · ${k.secCount} bölmə · yenilənib: ${fmtDate(k.updated)}</span></b>
    <button class="ib" data-v title="Bax">👁</button><button class="ib r" data-del title="Sil">🗑</button></div>
    <div class="row" style="margin-top:10px;gap:10px;flex-wrap:wrap"><label class="sw"><input type="checkbox" data-pub ${k.published ? 'checked' : ''}>Şagirdlərə açıq</label>
    <select class="sel" data-cat style="width:auto">${CATS.map(([c, t]) => `<option value="${c}" ${catOf(k) === c ? 'selected' : ''}>${t} bölməsi</option>`).join('')}</select>
    <label class="mt" style="display:flex;align-items:center;gap:6px">${catOf(k) === 'py' ? 'Dərs №' : 'Sıra №'}<input class="sel" data-les type="number" min="1" value="${k.lesson ?? ''}" style="width:76px"></label></div>
    <div class="mt" style="margin-top:8px">Hansı qruplar görür:</div>${gChecks(k.groups || [], 'g_' + k.id)}
    ${k.hasBank ? `<div class="mt" style="margin-top:12px;padding:8px 10px;border-radius:10px;background:var(--ambt)">🔒 <b>«${E(k.title)}»</b> dərsinin test bankı — yalnız işarələnən qruplara açıqdır <small>(dərsi keçəndən sonra işarələyin)</small>:</div><div data-bank>${gChecks(k.bankGroups || [], 'b_' + k.id)}</div>` : ''}</div>`).join('') : '<div class="empty">Bu bölmədə hələ konspekt yoxdur. Yuxarıdan faylı yükləyin.</div>'}`;
  el.querySelectorAll('[data-acat]').forEach(b => b.onclick = () => { localStorage.setItem('kp_acat', b.dataset.acat); aKons(el); });
  el.querySelector('#kf').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    let K; try { K = JSON.parse(await f.text()); if (!K.id || !K.title || !Array.isArray(K.secs)) throw 0; } catch (er) { toast('Bu fayl konspekt faylı deyil.'); return; }
    const old = all.find(k => k.id === K.id);
    if (old && !await ask(`“${E(K.title)}” artıq var. Məzmunu yeni faylla əvəz edilsin?`, 'Yenilə', false)) return;
    await api.saveKonspekt({ id: K.id, title: K.title, sub: K.sub || '', secCount: K.secs.length, updated: Date.now(), cat: K.cat === 'py' ? 'py' : 'info', hasBank: Array.isArray(K.bank) && K.bank.length > 0, ...(K.lesson != null ? { lesson: K.lesson } : {}), ...(old ? {} : { published: false, groups: [], order: Date.now() }) }, K);
    delete KCACHE[K.id]; localStorage.setItem('kp_acat', K.cat === 'py' ? 'py' : 'info'); toast(old ? 'Konspekt yeniləndi ✓' : 'Konspekt əlavə olundu ✓ — qrupları seçib açın'); aKons(el);
  };
  el.querySelectorAll('.it').forEach(it => {
    const id = it.dataset.id;
    it.querySelector('[data-v]').onclick = () => location.hash = 'k-' + id;
    it.querySelector('[data-pub]').onchange = async e => { await api.updateKonspekt(id, { published: e.target.checked }); toast(e.target.checked ? 'Şagirdlərə açıldı' : 'Gizlədildi'); };
    it.querySelectorAll('.gchk input[name^="g_"]').forEach(c => c.onchange = async () => { await api.updateKonspekt(id, { groups: [...it.querySelectorAll('.gchk input[name^="g_"]:checked')].map(x => x.value) }); toast('Yadda saxlanıldı'); });
    it.querySelectorAll('[data-bank] input').forEach(c => c.onchange = async () => { await api.updateKonspekt(id, { bankGroups: [...it.querySelectorAll('[data-bank] input:checked')].map(x => x.value) }); toast(c.checked ? 'Test bankı bu qrupa açıldı' : 'Test bankı bağlandı'); });
    it.querySelector('[data-cat]').onchange = async e => { await api.updateKonspekt(id, { cat: e.target.value }); toast('Bölmə dəyişdi'); aKons(el); };
    const les = it.querySelector('[data-les]'); if (les) les.onchange = async () => { await api.updateKonspekt(id, { lesson: les.value ? +les.value : null }); toast('Dərs nömrəsi saxlanıldı'); };
    it.querySelector('[data-del]').onclick = async () => { if (await ask('Konspekt silinsin? Şagirdlər onu artıq görməyəcək.', 'Sil')) { await api.delKonspekt(id); aKons(el); } };
  });
}

// Şagirdlər
let sFilter = '';
const loginText = s => `Konspekt PRO\n${SITE}\nİstifadəçi adı: ${s.id}\nŞifrə: ${s.pw}`;
async function aStud(el) {
  const [all0, devs, logs] = await Promise.all([api.listStudents(), api.listDevices().catch(() => []), api.listLogs().catch(() => [])]);
  const all = all0.sort((a, b) => a.name.localeCompare(b.name, 'az'));
  const DV = Object.fromEntries(devs.map(x => [x.id, x.d || {}])), LG = Object.fromEntries(logs.map(x => [x.id, x]));
  const alertOf = u => { const l = LG[u]; return l?.alert && l.alert > (l.seen || 0) ? l : null; };
  const nAlert = all.filter(s => alertOf(s.id)).length;
  const list = sFilter ? all.filter(s => s.group === sFilter) : all;
  el.innerHTML = `<div class="ah"><h2>Şagirdlər</h2><button class="btn" id="addB">＋ Şagird</button><button class="btn g" id="bulkB">Siyahı ilə</button></div>
  ${GROUPS.length ? '' : '<div class="err">Əvvəlcə “Qruplar” bölməsində qrup yaradın.</div>'}
  ${nAlert ? `<div class="err">⚠ ${nAlert} şagirdin hesabına başqa cihazdan giriş cəhdi olub. Aşağıda ⚠ işarəli şagirdə baxın.</div>` : ''}
  <div id="form"></div>
  <div class="row" style="margin:0 0 10px"><select class="sel" id="flt" style="max-width:280px"><option value="">Bütün qruplar</option>${GROUPS.map(g => `<option value="${E(g.id)}" ${g.id === sFilter ? 'selected' : ''}>${E(g.name)}</option>`).join('')}</select>${list.length ? '<button class="ib" id="cpAll">📋 Hamısının girişini kopyala</button>' : ''}</div>
  ${list.length ? list.map(s => `<div class="it" data-u="${E(s.id)}"><div class="tt"><b><a class="sclink" href="#admin-s~${encodeURIComponent(s.id)}" title="Sınaq kartı">${E(s.name)}</a>${s.active ? '' : ' <small style="color:var(--bad)">· dayandırılıb</small>'}<br><span class="mt mono" style="font-weight:500">${E(s.id)} · <span class="pw" data-pw="${E(s.pw)}">••••••</span></span> <a class="scmini" href="#admin-s~${encodeURIComponent(s.id)}">📈 Sınaq kartı</a> <button class="ib" data-eye style="height:28px;min-width:28px;padding:0 4px;display:inline-grid;place-items:center;vertical-align:middle" aria-label="Şifrəni göstər" title="Şifrəni göstər">${EYE}</button></b><label class="sw" title="Aktiv"><input type="checkbox" data-act ${s.active ? 'checked' : ''}></label></div>
  <div class="row" style="margin-top:10px;flex-wrap:nowrap">${gSelect(s.group)}<button class="ib ${alertOf(s.id) ? 'r' : ''}" data-dev title="Cihazlar və girişlər" style="white-space:nowrap">${alertOf(s.id) ? '⚠' : '📱'} ${Object.keys(DV[s.id] || {}).length}/${DEV_LIMIT}</button><button class="ib" data-cp title="Girişi kopyala">📋</button><button class="ib" data-rs title="Yeni şifrə">🔑</button><button class="ib r" data-del title="Sil">🗑</button></div><div data-dv hidden></div></div>`).join('') : '<div class="empty">Şagird yoxdur.</div>'}`;
  const form = el.querySelector('#form');
  el.querySelector('#flt').onchange = e => { sFilter = e.target.value; aStud(el); };
  el.querySelector('#cpAll')?.addEventListener('click', () => copy(list.map(s => `${s.name}\nİstifadəçi adı: ${s.id}\nŞifrə: ${s.pw}`).join('\n\n') + `\n\nKonspekt PRO: ${SITE}`));
  el.querySelector('#addB').onclick = () => {
    if (!GROUPS.length) return toast('Əvvəlcə qrup yaradın');
    form.innerHTML = `<form class="card" style="margin-bottom:14px"><label class="fld"><span>Ad Soyad</span><input id="fn" required></label>
    <label class="fld"><span>Qrup</span>${gSelect(sFilter || GROUPS[0].id, 'fg')}</label>
    <div class="row" style="gap:10px"><label class="fld" style="flex:1"><span>İstifadəçi adı</span><input id="fu" autocapitalize="off" spellcheck="false" required></label><label class="fld" style="flex:1"><span>Şifrə</span><input id="fp" value="${randPw()}" required minlength="6"></label></div>
    <div class="row"><button class="btn" id="fs">Yadda saxla</button><button class="btn g" type="button" id="fc">İmtina</button></div></form>`;
    const fn = form.querySelector('#fn'), fu = form.querySelector('#fu'); let touched = false;
    fn.oninput = () => { if (!touched) fu.value = slugUser(fn.value); }; fu.oninput = () => touched = true; fn.focus();
    form.querySelector('#fc').onclick = () => form.innerHTML = '';
    form.querySelector('form').onsubmit = async e => {
      e.preventDefault(); const b = form.querySelector('#fs'); busy(b, true);
      try { const u = await api.createStudent({ name: fn.value.trim(), group: form.querySelector('#fg').value, username: fu.value, pw: form.querySelector('#fp').value.trim() }); toast(`${u} yaradıldı ✓`); aStud(el); }
      catch (er) { busy(b, false); toast(er.message); }
    };
  };
  el.querySelector('#bulkB').onclick = () => {
    if (!GROUPS.length) return toast('Əvvəlcə qrup yaradın');
    form.innerHTML = `<div class="card" style="margin-bottom:14px"><label class="fld"><span>Hər sətirdə bir şagird (Ad Soyad)</span><textarea id="bl" rows="6" placeholder="Aysel Məmmədova&#10;Kənan Əliyev"></textarea></label><label class="fld"><span>Qrup</span>${gSelect(sFilter || GROUPS[0].id, 'bg')}</label><div class="row"><button class="btn" id="bs">Hamısını yarat</button><button class="btn g" id="bc">İmtina</button></div><div id="bo"></div></div>`;
    form.querySelector('#bc').onclick = () => form.innerHTML = '';
    form.querySelector('#bs').onclick = async e => {
      const names = form.querySelector('#bl').value.split('\n').map(x => x.trim()).filter(Boolean); if (!names.length) return;
      const g = form.querySelector('#bg').value, out = [], taken = new Set(all.map(s => s.id)); busy(e.target, true);
      for (const n of names) {
        let base = slugUser(n) || 'sagird', u = base, i = 2; while (taken.has(u)) u = base + i++;
        const pw = randPw();
        try { await api.createStudent({ name: n, group: g, username: u, pw }); taken.add(u); out.push(`${n}\nİstifadəçi adı: ${u}\nŞifrə: ${pw}`); }
        catch (er) { out.push(`${n} — XƏTA: ${er.message}`); }
        form.querySelector('#bo').innerHTML = `<p class="mt">${out.length} / ${names.length}…</p>`;
      }
      busy(e.target, false); const txt = out.join('\n\n') + `\n\nKonspekt PRO: ${SITE}`;
      form.querySelector('#bo').innerHTML = `<p class="mt">Hazırdır. Giriş məlumatları:</p><textarea class="sel" rows="8" readonly>${E(txt)}</textarea><button class="btn" id="bcp" style="margin-top:8px">📋 Kopyala</button> <button class="btn g" id="bok" style="margin-top:8px">Bağla</button>`;
      form.querySelector('#bcp').onclick = () => copy(txt); form.querySelector('#bok').onclick = () => aStud(el);
    };
  };
  el.querySelectorAll('.it[data-u]').forEach(tr => {
    const u = tr.dataset.u, s = all.find(x => x.id === u);
    tr.querySelector('[data-eye]').onclick = e => { const p = tr.querySelector('.pw'), show = p.textContent.startsWith('•'); p.textContent = show ? p.dataset.pw : '••••••'; e.currentTarget.innerHTML = show ? EYE_OFF : EYE; e.currentTarget.title = show ? 'Şifrəni gizlət' : 'Şifrəni göstər'; };
    tr.querySelector('select').onchange = async e => { await api.updateStudent(u, { group: e.target.value }); s.group = e.target.value; toast('Qrup dəyişdi'); };
    tr.querySelector('[data-act]').onchange = async e => { await api.updateStudent(u, { active: e.target.checked }); toast(e.target.checked ? 'Hesab aktivdir' : 'Hesab dayandırıldı'); };
    tr.querySelector('[data-cp]').onclick = () => copy(loginText(s));
    tr.querySelector('[data-dev]').onclick = () => {
      const box = tr.querySelector('[data-dv]'); if (!box.hidden) { box.hidden = true; return; }
      const dv = Object.entries(DV[u] || {}), lg = (LG[u]?.e || []).slice().reverse().slice(0, 12), al = alertOf(u);
      box.hidden = false;
      box.innerHTML = `<div class="card" style="margin-top:10px;padding:12px;font-size:14px">
        ${al ? `<div class="err" style="font-size:14px">⚠ Başqa cihazdan giriş cəhdi: ${fmtDate(al.alert)}. Şagird telefonunu dəyişibsə, cihazı sıfırlayın; dəyişməyibsə — hesabını kimsə başqası işlədir.</div>` : ''}
        <b>Bağlı cihaz:</b> ${dv.length ? dv.map(([id, x]) => `<div style="margin:4px 0">📱 ${E(x.label)}<br><small style="color:var(--mut)">ilk giriş: ${fmtDate(x.first)} · son: ${fmtDate(x.last)}</small></div>`).join('') : '<span style="color:var(--mut)"> hələ yoxdur — ilk girdiyi cihaz bağlanacaq</span>'}
        <div style="margin-top:10px"><b>Son girişlər:</b>${lg.length ? lg.map(x => `<div style="display:flex;gap:6px;margin-top:4px">${x.ok ? '✅' : '⛔'}<span>${E(x.label)}<br><small style="color:var(--mut)">${fmtDate(x.t)}${x.ok ? '' : ' · bağlandı'}</small></span></div>`).join('') : ' <span style="color:var(--mut)">yoxdur</span>'}</div>
        <div class="row" style="margin-top:10px"><button class="btn" data-rd>Cihazı sıfırla</button>${al ? '<button class="btn g" data-ca>Xəbərdarlığı bağla</button>' : ''}</div></div>`;
      box.querySelector('[data-rd]').onclick = async () => { if (!await ask(`${E(s.name)} hesabının cihaz bağlantısı silinsin? Növbəti dəfə hansı cihazdan girsə, o cihaz bağlanacaq.`, 'Sıfırla', false)) return; await api.resetDevices(u); toast('Cihaz sıfırlandı'); aStud(el); };
      box.querySelector('[data-ca]')?.addEventListener('click', async () => { await api.clearAlert(u); aStud(el); });
    };
    tr.querySelector('[data-rs]').onclick = async e => { if (!await ask(`${E(s.name)} üçün yeni şifrə yaradılsın? Köhnə şifrə işləməyəcək.`, 'Yarat', false)) return; const pw = randPw(); busy(e.target, true); try { await api.resetPassword(u, pw); s.pw = pw; copy(loginText(s)); aStud(el); } catch (er) { busy(e.target, false); toast(er.message); } };
    tr.querySelector('[data-del]').onclick = async () => { if (await ask(`${E(s.name)} silinsin? İrəliləyişi də silinəcək.`, 'Sil')) { await api.deleteStudent(u); aStud(el); } };
  });
}

// Qruplar
async function aGroups(el) {
  const st = await api.listStudents();
  el.innerHTML = `<div class="ah"><h2>Qruplar</h2></div><form class="card row" id="gf" style="margin-bottom:14px;flex-wrap:nowrap"><input class="sel" id="gn" placeholder="Qrupun adı, məs. Qrup C (çərşənbə 16:00)" required><button class="btn">＋ Əlavə et</button></form>
  ${GROUPS.map(g => `<div class="it" data-g="${E(g.id)}"><div class="tt"><b><input class="sel" value="${E(g.name)}" style="font-weight:700"></b><button class="ib r" data-del>🗑</button></div><div class="mt" style="margin-top:6px">${st.filter(s => s.group === g.id).length} şagird</div></div>`).join('') || '<div class="empty">Qrup yoxdur.</div>'}`;
  el.querySelector('#gf').onsubmit = async e => { e.preventDefault(); const n = el.querySelector('#gn').value.trim(); if (!n) return; await api.saveGroup({ id: 'g' + Date.now().toString(36), name: n }); GROUPS = sortG(await api.listGroups()); aGroups(el); };
  el.querySelectorAll('[data-g]').forEach(it => {
    const id = it.dataset.g;
    it.querySelector('input').onchange = async e => { await api.saveGroup({ id, name: e.target.value.trim(), order: GROUPS.find(g => g.id === id)?.order }); GROUPS = sortG(await api.listGroups()); toast('Ad dəyişdi'); };
    it.querySelector('[data-del]').onclick = async () => { const n = st.filter(s => s.group === id).length; if (n) return toast(`Bu qrupda ${n} şagird var — əvvəlcə onları başqa qrupa keçirin.`); if (await ask('Qrup silinsin?', 'Sil')) { await api.delGroup(id); GROUPS = GROUPS.filter(g => g.id !== id); aGroups(el); } };
  });
}

// Nəticələr
let rFilter = '';
async function aRes(el) {
  const [st, ks, pr] = await Promise.all([api.listStudents(), api.listKonspekts(), api.listProgress()]);
  rFilter ||= GROUPS[0]?.id || '';
  const students = st.filter(s => s.group === rFilter).sort((a, b) => a.name.localeCompare(b.name, 'az'));
  const kons = ks.filter(k => (k.groups || []).includes(rFilter)).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const P = Object.fromEntries(pr.map(p => [p.id, p]));
  el.innerHTML = `<div class="ah"><h2>📚 Konspekt oxu nəticələri</h2></div><div class="row" style="margin-bottom:12px">${gSelect(rFilter, 'rf')}</div>
  ${!students.length ? '<div class="empty">Bu qrupda şagird yoxdur.</div>' : !kons.length ? '<div class="empty">Bu qrupa hələ konspekt açılmayıb.</div>' :
      `<div class="scroll"><table class="stbl"><tr><th>Şagird</th>${kons.map(k => `<th>${E(k.title)}</th>`).join('')}<th>Son giriş</th></tr>${students.map(s => { const p = P[s.id] || {}; return `<tr><td><b>${E(s.name)}</b>${s.active ? '' : '<br><small style="color:var(--bad)">dayandırılıb</small>'}</td>${kons.map(k => { const x = p.k?.[k.id]; if (!x) return '<td class="cell" style="color:var(--mut)">açmayıb</td>'; const d = (x.done || []).length, pc = Math.round(d / k.secCount * 100); return `<td class="cell"><b>${d}/${k.secCount}</b> · ${pc}%<div class="pb" style="margin-top:4px"><i style="width:${pc}%"></i></div><small>${x.best != null ? 'test: ' + x.best : 'test yoxdur'}</small></td>`; }).join('')}<td style="white-space:nowrap">${fmtDate(p.seen)}</td></tr>`; }).join('')}</table></div>`}`;
  el.querySelector('#rf').onchange = e => { rFilter = e.target.value; aRes(el); };
}

// PWA
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });

// cədvəl görünüşü: qısa (ədədli) cədvəllərdə hər şey mərkəzdə, nömrə sütunu dar
function tidyTables(root) {
  root.querySelectorAll('table.t:not([data-td])').forEach(t => {
    t.dataset.td = 1;
    const rows = [...t.rows]; if (!rows.length) return;
    const txt = c => c.textContent.trim();
    const body = rows.flatMap(r => [...r.cells].slice(1));
    if (body.length && body.every(c => txt(c).length <= 8 && !c.querySelector('pre,ul,ol,table'))) t.classList.add('tcen');
    if (rows.every((r, i) => r.cells[0] && txt(r.cells[0]).length <= (i ? 4 : 8))) t.classList.add('tnarrow');
  });
}
new MutationObserver(() => tidyTables(document)).observe(document.body, { childList: true, subtree: true });

// ---------- canlı: hazırda sınaq yazan şagirdlər ----------
let LIVE = { t: null, seen: null, list: [], open: false, titles: {}, tt: 0 };
function liveStart() { liveDraw(); if (LIVE.t) return; livePoll(); LIVE.t = setInterval(livePoll, 30e3); }
async function livePoll() {
  if (ME?.role !== 'admin') { clearInterval(LIVE.t); LIVE.t = null; return; }
  try {
    if (Date.now() - LIVE.tt > 5 * 60e3) { LIVE.titles = Object.fromEntries((await api.listSinaq()).map(m => [m.id, m])); LIVE.tt = Date.now(); }
    const now = Date.now(), R = await api.listLive(), A = R.filter(a => a.start && now < a.start + (a.dur || 60) * 60e3 + 60e3).sort((x, y) => x.start - y.start);
    const keys = new Set(A.map(a => a.s + a.u));
    if (LIVE.seen) A.filter(a => !LIVE.seen.has(a.s + a.u)).forEach(a => toast(`🟢 ${a.name || a.u} sınağa başladı`));
    LIVE.seen = keys; LIVE.list = A; LIVE.late = R.filter(a => a.late && a.lateOk == null);
    document.title = (A.length ? `(${A.length}) ` : '') + 'Konspekt PRO';
  } catch (e) { }
  liveDraw();
}
function liveDraw() {
  const el = $('#alive'); if (!el) return; const A = LIVE.list, now = Date.now();
  const lt = (LIVE.late || []).map(a => `<a class="err" style="display:block;text-decoration:none" href="#admin-x-${E(a.s)}~${E(a.u)}">⏰ <b>${E(a.name || a.u)}</b> — ${E(LIVE.titles[a.s]?.title || a.s)}: internet kəsildiyi üçün gecikmiş cavabları var. Baxmaq üçün toxun.</a>`).join('');
  if (!A.length) { el.innerHTML = lt; return; }
  const left = a => Math.max(0, Math.ceil((a.start + (a.dur || 60) * 60e3 - now) / 60e3));
  el.innerHTML = lt + `<div class="live"><button class="livebtn" id="livet"><i class="ldot"></i><b>Hazırda ${A.length} şagird sınaq yazır</b><span>${LIVE.open ? '▲' : '▼'}</span></button>
  ${LIVE.open ? `<div class="livel">${A.map(a => { const m = LIVE.titles[a.s], nq = m?.nq || 30, n = Object.values(a.a || {}).filter(v => v !== '' && v != null).length; return `<a class="liver" href="#admin-x-${E(a.s)}~${E(a.u)}"><span><b>${E(a.name || a.u)}</b><small>${E(gName(a.group))} · ${E(m?.title || a.s)}</small></span><span class="lmeta"><em>${n}/${nq}</em><small>cavab</small></span><span class="lmeta"><em>${left(a)}</em><small>dəq qalıb</small></span>${a.lv ? `<span class="lmeta bad"><em>${a.lv}</em><small>çıxış</small></span>` : ''}</a>`; }).join('')}</div>` : ''}</div>`;
  el.querySelector('#livet').onclick = () => { LIVE.open = !LIVE.open; liveDraw(); };
}
