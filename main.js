import * as DB from './db.js?v=129';
const { api, DEMO, slugUser, randPw, DEV_LIMIT } = DB, weakPw = DB.weakPw || (() => false);
import { initSinaq, EX } from './sinaq.js?v=129';
import { initTeach } from './live.js?v=129';
import { initCanli } from './canli.js?v=129';
import { ico, art, artOf, palOf, mosaic, IC } from './ui.js?v=129';
// görünüş faylı həmişə bu kodla birlikdə gəlsin (telefon köhnə səhifəni saxlasa belə)
document.querySelectorAll('link[href^="nar.css"]').forEach(l => l.remove());
if (!document.querySelector('link[href^="ui.css"]')) await new Promise(r => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'ui.css?v=129'; l.onload = l.onerror = r; document.body.append(l); setTimeout(r, 4000); });
document.querySelector('meta[name=theme-color]')?.setAttribute('content', '#f4f6fb');

const VER = '129';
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
const CATS = [['info', 'İnformatika', '💻'], ['alq', 'Alqoritm', '🔀'], ['py', 'Python', '🐍']];
// iki hissəli dərs: kartda «1-ci hissə» nişanı
const hisse = k => k.part ? `<span class="uhs" title="${k.part.of} hissəli dərs">${Array.from({ length: k.part.of }, (_, i) => `<i class="${i < k.part.n ? 'on' : ''}"></i>`).join('')}${k.part.n}-ci hissə</span>` : '';
const catOf = k => k.cat === 'py' || k.cat === 'alq' ? k.cat : 'info';
const sortK = a => a.sort((x, y) => ((x.lesson ?? 999) - (y.lesson ?? 999)) || ((x.part?.n ?? 0) - (y.part?.n ?? 0)) || (x.order ?? 0) - (y.order ?? 0));
const sortG = a => a.sort((x, y) => (x.order ?? 0) - (y.order ?? 0));
function busy(btn, on) { if (!btn) return; if (on) { btn.dataset.t = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="spin"></span>'; } else { btn.disabled = false; btn.innerHTML = btn.dataset.t; } }
const SX = initSinaq({ ai: () => CN.exam, ico, api, E: s => E(s), toast: t => toast(t), ask: (a, b, c) => ask(a, b, c), busy: (a, b) => busy(a, b), app, setMode: r => setMode(r), me: () => ME, groups: () => GROUPS, gName: id => gName(id), accPanel: (a, b, c) => accPanel(a, b, c) });
const LT = initTeach({ api, E: s => E(s), toast: t => toast(t), ask: (a, b, c) => ask(a, b, c), me: () => ME, groups: () => GROUPS });
const CN = initCanli({ api, E: s => E(s), toast: t => toast(t), ask: (a, b, c) => ask(a, b, c), busy: (a, b) => busy(a, b), app, me: () => ME, groups: () => GROUPS, gName: id => gName(id), ico, setMode: r => setMode(r) });
function setMode(rd) { document.body.classList.remove('admw', 'uh'); $('#unav')?.remove(); document.body.classList.toggle('rd', rd); if (!rd) { $('#pbar').style.width = '0'; $('#side').innerHTML = ''; window.Reader?.close(); } }

// ---------- açıq / tünd rejim ----------
let look, setLook; const LOOKS = [['sun', 'sun', 'İşıqlı menyu'], ['moon', 'moon', 'Tünd menyu'], ['dark', 'half', 'Tam tünd rejim']];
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
  // müəllim paneli: günəş = işıqlı menyu, ay = tünd menyu, üçüncü = tam tünd rejim
  let mn = null; try { mn = localStorage.getItem('kp_menu'); } catch (e) { }
  r.classList.toggle('sdl', mn === 'sun'); try { r.classList.toggle('mini', localStorage.getItem('kp_mini') === '1'); } catch (e) { }
  look = () => dark() ? 'dark' : r.classList.contains('sdl') ? 'sun' : 'moon';
  setLook = k => { if (dark() !== (k === 'dark')) b.onclick(); if (k !== 'dark') { r.classList.toggle('sdl', k === 'sun'); try { localStorage.setItem('kp_menu', k); } catch (e) { } } };
}
if (DEMO) document.body.insertAdjacentHTML('afterbegin', '<div class="demo">DEMO rejimi — Firebase hələ qoşulmayıb, məlumatlar yalnız bu brauzerdə saxlanır</div>');

$('#homeBtn').onclick = () => { location.hash = ME?.role === 'admin' ? 'admin' : BACK; if (location.hash === '' || location.hash === '#admin') route(); };
$('#outBtn').onclick = async () => { if (await ask('Hesabdan çıxmaq istəyirsiniz?', 'Çıx', false)) { await Promise.race([window.KPB?.flush(), new Promise(r => setTimeout(r, 3000))]); location.hash = ''; HOME.clear(); api.logout(); } };
document.addEventListener('click', e => { if (e.target.closest('[data-lib]')) location.hash = ME?.role === 'admin' ? 'admin-k' : BACK; });
addEventListener('hashchange', route);

const EYE = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18"/><path d="M10.6 5.1A10.9 10.9 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.2M6.6 6.6C3.9 8.3 2 12 2 12s3.5 7 10 7a9.8 9.8 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
// ---------- giriş ----------
let loginMsg = '';
// şagirdin ana səhifəsi: son nüsxə dərhal görünür, arxada yenilənir
let FRESH = null;
const HV = 3, HOME = { // HV: yalnız saxlanan məlumatın quruluşu dəyişəndə artırılır (hər versiyada yox)
  last() { try { const h = JSON.parse(localStorage.getItem('kp_home')); return h && h.HV === HV && h.u && h.n ? h : null; } catch (e) { return null; } },
  get(u) { const h = this.last(); return h && h.u === u.username && h.g === u.group ? h : null; },
  put(u, D) { try { localStorage.setItem('kp_home', JSON.stringify({ u: u.username, n: u.name, g: u.group, HV, G: GROUPS, P: PROG, K: D.K, sns: D.sns, top: D.top, fr: D.fr })); } catch (e) { } },
  clear() { try { localStorage.removeItem('kp_home'); localStorage.removeItem('kp_snap'); } catch (e) { } }
};
// BOOT: hesab yoxlanılana qədər son nüsxədən göstərilən şagird; OFFL: internet yoxdur
let BOOT = null, OFFL = false; const simple = () => /^(dersler|men)?$/.test(location.hash.slice(1));
async function refreshHome(u) {
  await FRESH; let D; try { D = await sData(true); } catch (e) { return; }
  if (ME !== u) return;
  const v = student.last; // dəyişiklik varsa, səssiz yerinə qoyulur; yoxdursa, səhifəyə toxunulmur
  if (document.body.classList.contains('uh') && simple() && v && v !== 'sinaqlar') student(v, true);
}
const onUser = async (u, msg, net) => {
  const bt = BOOT; BOOT = null;
  if (!u && net && bt) { // internet yoxdur: hesabdan çıxarmırıq, son nüsxə qalır
    BOOT = bt; OFFL = true; toast('İnternet yoxdur. Yadda qalan dərslər açılır.'); addEventListener('online', () => location.reload(), { once: true }); if (!simple()) route(); return;
  }
  if (u?.role !== 'admin') liveStop();
  if (u?.role !== 'student') HOME.clear();
  ME = u; loginMsg = msg || ''; window.KPB?.init(u?.role === 'student' ? u.username : null, { load: () => api.getProgress(), save: (k, m) => api.saveBank(k, m) });
  $('#homeBtn').hidden = $('#outBtn').hidden = !u;
  $('#who').textContent = u ? u.name : 'Rəhman Şərifov';
  if (u) {
    if (u.role === 'student') {
      const h = HOME.get(u); SDATA = null; PROG = {}; GROUPS = [];
      // irəliləyişin təzəsi gəlməmiş dərs açılmır (köhnə nüsxə yenisini əvəz etməsin)
      FRESH = Promise.all([api.listGroups().then(g => { GROUPS = sortG(g); }).catch(() => { }), api.getProgress().then(p => { if (ME !== u) return; PROG = p.k || {}; window.KPB?.cloud(p.bk); }).catch(() => { })]);
      if (h) { GROUPS = h.G; PROG = h.P; SDATA = { u: u.username, t: Date.now(), K: h.K, sns: h.sns, top: h.top, fr: h.fr }; colorK(h.K); refreshHome(u); } else { api.myKonspekts().catch(() => { }); api.listSinaq().catch(() => { }); await FRESH; }
    } else { FRESH = null; HOME.clear(); if (/^#?(admin-k)?$/.test(location.hash)) api.listKonspekts().catch(() => { }); try { GROUPS = sortG(await api.listGroups()); } catch (e) { GROUPS = []; } }
  }
  LT.user(u); CN.user(u);
  // ana səhifə artıq göstərilibsə, yenidən çəkilmir
  if (bt && u?.role === 'student' && bt.username === u.username && bt.group === u.group && simple() && document.body.classList.contains('uh')) newYear(u); else route();
};

function loginView(tab = 0, msg = loginMsg) {
  setMode(false);
  app.innerHTML = `<div class="lgn fade">${mosaic()}<h1>Konspekt PRO</h1><p>İnformatika · Rəhman Şərifov</p>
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
  if (ME === BOOT && !simple() && !(OFFL && /^k-/.test(h))) { // hesab yoxlanılır: bir anlıq gözləyirik
    setMode(false); app.innerHTML = OFFL ? '<div class="empty">İnternet yoxdur. Qoşulanda bu bölmə açılacaq.<br><br><button class="btn" data-lib><i class="bk"></i>Geri</button></div>' : '<div class="upg" style="padding-top:26px"><div class="skl" style="height:54px"></div><div class="skl" style="height:210px"></div></div>'; return;
  }
  const sm = h.match(/^s-([a-z0-9-]+)$/);
  if (sm) { if (ME.role !== 'admin') { await api.ready?.(); if (location.hash.slice(1) !== h) return; } return SX.exam(sm[1]); }
  SX.leave(); CN.leave();
  if (h === 'ekran' && ME.role === 'admin') return CN.screen();
  if (h === 'tebrik' && ME.role === 'admin') { history.replaceState(null, '', '#admin-k'); import('./yeniil.js?v=129').then(m => m.greet('')).catch(() => { }); return admin('k'); } // müəllim baxsın deyə
  if (ME.role !== 'admin' && h === 'canli') return CN.mine();
  { const c = h.match(/^canli-([a-z0-9]+)$/); if (c && ME.role !== 'admin') return CN.solve(c[1]); }
  if (h === 'sehv' && ME.role !== 'admin') return SX.mistakes();
  if (h === 'lovhe' && ME.role !== 'admin') return SX.topPage();
  if (ME.role !== 'admin' && ['dersler', 'sinaqlar', 'men'].includes(h)) return student(h);
  const km = h.match(/^k-([a-z0-9-]+?)(?:-(\d+))?$/);
  if (km) return openK(km[1], +(km[2] || 0));
  if (ME.role === 'admin') return admin(h.startsWith('admin-') ? h.slice(6) : 'k');
  student('ana');
}

const META = {}, KCOL = {}; let BACK = '', DRAW = 0;
async function openK(id, n) {
  const at = location.hash.slice(1);
  try {
    if (!KCACHE[id]) { setMode(false); app.innerHTML = '<p style="padding:40px 0;color:var(--mut)">Konspekt yüklənir…</p>'; KCACHE[id] = await api.getKonspekt(id); }
    if (ME.role !== 'admin') await FRESH;
    if (ME.role === 'admin') window.KP_BANK_OK = true;
    else {
      if (!META.t || Date.now() - META.t > 30000) { try { META.list = await api.myKonspekts(); META.t = Date.now(); } catch (e) { } }
      const m = (META.list || []).find(k => k.id === id); window.KP_BANK_OK = !!m && (m.bankGroups || []).includes(ME.group);
      const K = KCACHE[id]; if (!window.KP_BANK_OK) delete K.bank; else if (!K.bank && m.hasBank) { const b = await api.getBank?.(id); if (b) K.bank = b; else window.KP_BANK_OK = false; }
    }
    if (KCACHE[id].part) { const L = ME.role === 'admin' ? await api.listKonspekts() : (META.list || []); window.KP_SIB = n => L.find(x => x.part?.g === KCACHE[id].part.g && x.part.n === n)?.id; }
    await window.kpNeed(KCACHE[id]);
    if (location.hash.slice(1) !== at) return; // bu arada başqa yerə keçilib
    setMode(true);
    document.documentElement.style.setProperty('--cv', palOf((KCOL[id] ??= 0))[0]);
    window.Reader.open(id, KCACHE[id], PROG[id], n);
  } catch (e) { setMode(false); app.innerHTML = `<div class="empty">${E(e.message)}<br><br><button class="btn" data-lib>◀ Geri</button></div>`; }
}
// irəliləyişi buluda yaz (1.5 saniyə gözləyib)
let pt = null;
window.onKProgress = (kid, S) => {
  if (ME?.role !== 'student') return;
  PROG[kid] = { done: S.done, best: S.best, ...(S.v ? { v: S.v } : {}) };
  clearTimeout(pt); pt = setTimeout(async () => { if (SDATA?.u === ME?.username) HOME.put(ME, SDATA); try { await api.saveProgress(kid, PROG[kid]); } catch (e) { } pt = null; }, 1500);
};

// ---------- şagird ----------
const secTotal = k => { let loc = {}; try { loc = JSON.parse(localStorage.getItem('kp_' + k.id) || '{}'); } catch (e) { } const m = window.kpMig || (x => x); return new Set([...(m(PROG[k.id], k)?.done || []), ...(m(loc, k).done || [])]).size; };
const NAV = [['ana', 'Ana', 'home', ''], ['dersler', 'Dərslər', 'ders', 'dersler'], ['sinaqlar', 'Sınaqlar', 'sinaq', 'sinaqlar'], ['men', 'Mən', 'men', 'men']];
let SDATA = null;
async function sData(fresh) {
  if (!fresh && SDATA && SDATA.u === ME.username && (ME === BOOT || Date.now() - SDATA.t < 30e3)) return SDATA;
  const [ks, sns, top] = await Promise.all([api.myKonspekts(), SX.mySinaqs().catch(() => []), SX.topList()]), fr = await SX.freshPaper(sns);
  const K = sortK(ks.filter(k => (k.groups || []).includes(ME.group))), u = ME;
  colorK(K); SDATA = { u: u.username, t: Date.now(), K, sns, top, fr }; HOME.put(u, SDATA);
  return SDATA;
}
function colorK(K) { const n = { info: 0, alq: 0, py: 0 }; let pg = null; K.forEach(k => { const c = catOf(k); if (k.part && k.part.g === pg?.g) { KCOL[k.id] = pg.c; return; } KCOL[k.id] = c === 'py' ? 3 + n.py * 3 : c === 'alq' ? 1 + n.alq * 2 : n.info; n[c]++; pg = k.part ? { g: k.part.g, c: KCOL[k.id] } : null; }); }
async function student(view, quiet) {
  const my = ++DRAW, keep = document.body.classList.contains('uh') && $('#unav');
  if (!keep) { setMode(false); document.body.classList.add('uh'); app.innerHTML = '<div class="upg" style="padding-top:26px"><div class="skl" style="height:54px"></div><div class="skl" style="height:210px"></div><div class="skl"></div></div>'; const nv = document.createElement('nav'); nv.id = 'unav'; nv.className = 'unav'; nv.setAttribute('aria-label', 'Bölmələr'); nv.innerHTML = NAV.map(([v, t, ic]) => `<button data-v="${v}" aria-label="${t}">${IC[ic]}<span>${t}</span></button>`).join(''); document.body.append(nv); }
  $('#unav').querySelectorAll('[data-v]').forEach(b => b.onclick = () => { const h = NAV.find(x => x[0] === b.dataset.v)[3]; if (location.hash.slice(1) === h) scrollTo({ top: 0, behavior: 'smooth' }); else location.hash = h; });
  $('#unav').querySelectorAll('[data-v]').forEach(b => { const on = b.dataset.v === view; b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
  BACK = NAV.find(x => x[0] === view)[3];
  let D; try { D = await sData(); } catch (e) { if (my === DRAW) app.innerHTML = `<div class="upg" style="padding-top:26px"><div class="err">${E(e.message)}</div></div>`; return; }
  if (my !== DRAW) return; // bu arada başqa bölməyə keçilib
  const { K, top = [], fr } = D, sns = D.sns.filter(m => !m.paper), pc = k => k.secCount ? Math.min(100, Math.round(secTotal(k) / k.secCount * 100)) : 0;
  const col = k => { const p = palOf(KCOL[k.id]); return `--c0:${p[0]};--c3:${p[3]}`; };
  const cover = k => { const v = pc(k); return `<button class="ucv" data-k="${E(k.id)}" style="${col(k)}">${art(artOf(k), palOf(KCOL[k.id]))}${v >= 100 ? '<span class="ok" title="Oxunub">✓</span>' : ''}${hisse(k)}<b>${E(k.title)}</b><small>${v >= 100 ? 'Oxunub' : v ? v + '% oxunub' : (k.test ? k.test + ' sual' : (k.secCount || 0) + ' bölmə')}</small><span class="pr"><i style="width:${v}%"></i></span></button>`; };
  const head = (t, p) => `<header class="uhd"><div><h1>${t}</h1>${p ? `<p>${p}</p>` : ''}</div>${view === 'men' ? '' : `<button class="uav" data-me aria-label="Profilim">${E((ME.name || '?')[0])}</button>`}</header>`;
  const none = t => `<div class="upg"><div class="empty">${t}</div></div>`;
  const draw = html => {
    const c = app.firstElementChild; if (c?.dataset.st === view && student.html === html) return;
    const X = quiet ? [...app.querySelectorAll('.urow')].map(x => x.scrollLeft) : [], y = scrollY;
    app.innerHTML = `<div class="${quiet ? '' : 'fade'}" data-st="${view}">${html}</div>`; student.html = html;
    if (quiet) { app.querySelectorAll('.urow').forEach((x, i) => { x.scrollLeft = X[i] || 0; }); scrollTo(0, y); }
  };
  if (view === 'ana') {
    const P = K.map(k => ({ k, v: pc(k) })), nx = P.filter(x => x.v > 0 && x.v < 100).sort((a, b) => b.v - a.v)[0] || P.find(x => !x.v), of = c => K.filter(k => catOf(k) === c);
    const shelf = (t, v, html, n) => `<div class="ush"><h2>${t}</h2><button data-all="${v}">Hamısı</button></div><div class="urow">${html}</div>`;
    draw(`${head('Salam, ' + E(ME.name.split(' ')[0]), nx ? (nx.v ? 'Qaldığın yerdən davam et' : 'Yeni dərsə başla') : '')}
      ${nx ? `<button class="ucon" data-k="${E(nx.k.id)}" style="${col(nx.k)}">${art(artOf(nx.k), palOf(KCOL[nx.k.id]))}<small>${nx.v ? nx.v + '% oxunub' : (nx.k.test ? nx.k.test + ' sual' : (nx.k.secCount || 0) + ' bölmə')}${nx.k.part ? `, ${nx.k.part.n}-ci hissə` : ''}</small><b>${E(nx.k.title)}</b><span class="pl">${IC.play}${nx.v ? 'Davam et' : 'Başla'}</span><span class="pr"><i style="width:${nx.v}%"></i></span></button>` : ''}
      ${fr ? `<button class="unew" data-s="${E(fr.id)}"><span><small>Aylıq sınaq</small><b>${E(fr.t)}</b></span><em>Nəticəmə bax</em></button>` : ''}
      ${top.length ? `<div class="ush"><h2>80+ toplayanlar</h2>${top.length > 1 || top[0].p.length > 5 ? '<button data-lov>Hamısı</button>' : ''}</div>${SX.topHTML(top[0], 5)}` : ''}
      ${of('info').length ? shelf('İnformatika', 'info', of('info').map(cover).join('')) : ''}
      ${sns.length ? shelf('Sınaqlar', 'sn', sns.slice(0, 8).map(m => `<button class="uxc" data-s="${E(m.id)}"><em>${m.no ? '№' + E(m.no) : '★'}</em><b>${E(m.title)}</b><small>${m.nq || 30} sual, ${m.dur} dəqiqə</small></button>`).join('')) : ''}
      ${of('alq').length ? shelf('Alqoritm', 'alq', of('alq').map(cover).join('')) : ''}
      ${of('py').length ? shelf('Python', 'py', of('py').map(cover).join('')) : ''}
      ${!K.length && !sns.length && !top.length ? none('Hələ sənə dərs açılmayıb.<br>Müəllim açan kimi burada görünəcək.') : ''}`);
  } else if (view === 'dersler') {
    const cs = CATS.filter(([c]) => K.some(k => catOf(k) === c)); let c = localStorage.getItem('kp_cat'); if (!cs.some(x => x[0] === c)) c = cs[0]?.[0];
    const list = K.filter(k => catOf(k) === c);
    draw(`${head('Dərslər', K.length ? `${K.filter(k => pc(k) >= 100).length} / ${K.length} dərs tam oxunub` : '')}${cs.length > 1 ? `<div class="useg">${cs.map(([x, t]) => `<button data-c="${x}" class="${x === c ? 'on' : ''}">${t}</button>`).join('')}</div>` : ''}${list.length ? `<div class="ugr">${list.map(cover).join('')}</div>` : none('Hələ sənə dərs açılmayıb.')}`);
    app.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { localStorage.setItem('kp_cat', b.dataset.c); student('dersler'); });
  } else if (view === 'sinaqlar') {
    app.innerHTML = `<div class="fade">${head('Sınaqlar', '')}<div class="upg" id="sxl"></div></div>`; SX.studentList($('#sxl'));
  } else {
    const dark = (document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';
    draw(`${head(E(ME.name), E(gName(ME.group)))}<div class="ume"><div><b>${K.filter(k => pc(k) >= 100).length}</b><small>bitən dərs</small></div><div><b>${K.reduce((a, k) => a + secTotal(k), 0)}</b><small>oxunan bölmə</small></div><div><b>${sns.length}</b><small>açıq sınaq</small></div></div>
      <div class="uls">${sns.length || K.some(k => k.hasBank && (k.bankGroups || []).includes(ME.group)) ? `<button data-a="sehv">${IC.sehv}<span>Səhvlərim<br><small>Toplunun çətin sualları və sınaq səhvləri</small></span>${IC.go}</button>` : ''}<button data-a="canli">${IC.ders}<span>Canlı proqramlaşdırma<br><small>Dərsdəki suallar, həllərin və balların</small></span>${IC.go}</button><button data-a="th">${dark ? IC.sun : IC.moon}<span>${dark ? 'Açıq rejimə keç' : 'Tünd rejimə keç'}</span></button><button data-a="out" class="q">${IC.out}<span>Hesabdan çıx</span></button></div>`);
    app.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const a = b.dataset.a; if (a === 'sehv') location.hash = 'sehv'; else if (a === 'canli') location.hash = 'canli'; else if (a === 'th') { $('#thBtn').click(); student('men'); } else $('#outBtn').click(); });
  }
  app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => location.hash = 'k-' + b.dataset.k);
  app.querySelectorAll('[data-lov]').forEach(b => b.onclick = () => location.hash = 'lovhe');
  app.querySelectorAll('.uxc[data-s],.unew[data-s]').forEach(b => b.onclick = () => location.hash = 's-' + b.dataset.s);
  app.querySelectorAll('[data-me]').forEach(b => b.onclick = () => location.hash = 'men');
  app.querySelectorAll('[data-all]').forEach(b => b.onclick = () => { const v = b.dataset.all; if (v === 'sn') location.hash = 'sinaqlar'; else { localStorage.setItem('kp_cat', v); location.hash = 'dersler'; } });
  if (!quiet && (!keep || student.last !== view)) scrollTo(0, 0); student.last = view;
  // növbəti açılışda ilk anda görünən nüsxə (index.html özü qoyur)
  if (view === 'ana') try { localStorage.setItem('kp_snap', JSON.stringify({ h: student.html, n: $('#unav').outerHTML })); } catch (e) { }
  if (ME !== BOOT) newYear(ME);
}
// yeni il təbriki: 31 dekabr – 10 yanvar, hər şagirdə bir dəfə (nişan həm telefonda, həm buludda)
let NYT = '';
async function newYear(u) {
  const t = Date.now(), k = 'kp_ny_' + u.username; if (NYT === u.username || t < +new Date(2026, 11, 31) || t >= +new Date(2027, 0, 11)) return;
  try { if (localStorage.getItem(k)) return; } catch (e) { }
  NYT = u.username; const keep = () => { try { localStorage.setItem(k, '1'); } catch (e) { } };
  try {
    await FRESH; const p = await api.getProgress().catch(() => ({})); if (p.ny === 2027) return keep();
    const { greet } = await import('./yeniil.js?v=129');
    if (ME !== u || !document.body.classList.contains('uh') || document.querySelector('.mask,.gate')) { NYT = ''; return; }
    greet(u.name.split(' ')[0], () => { keep(); api.setNy?.(2027).catch(() => { }); });
  } catch (e) { NYT = ''; }
}

// ---------- müəllim paneli ----------
const TABS = [['k', 'Konspektlər'], ['x', 'Sınaqlar'], ['c', 'Canlı kod'], ['s', 'Şagirdlər'], ['g', 'Qruplar'], ['r', 'Oxu nəticəsi']];
const A_IC = {
  k: '<svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M8 7h8M8 11h6"/></svg>',
  x: '<svg viewBox="0 0 24 24"><rect x="5" y="4" width="14" height="18" rx="2.5"/><path d="M9 4V2.8h6V4M8.5 13l2.2 2.2L15.5 10"/></svg>',
  c: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="15" rx="2.5"/><path d="M9.5 9L7 11.5 9.500 14M14.500 9l2.500 2.500-2.500 2.500"/></svg>',
  s: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17.5" cy="9" r="2.6"/><path d="M16.5 14.6c2.6.2 4.4 1.9 5 5.4"/></svg>',
  g: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/></svg>',
  r: '<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>'
};
let KPI = null;
async function kpis() {
  if (KPI && Date.now() - KPI.t < 60e3) return KPI;
  const [st, ks, sn] = await Promise.all([api.listStudents().catch(() => []), api.listKonspekts().catch(() => []), api.listSinaq().catch(() => [])]);
  return KPI = { t: Date.now(), st: st.filter(x => x.active !== false).length, ks: ks.length, kp: ks.filter(k => k.published).length, sn: sn.length, so: sn.filter(x => (x.groups || []).length).length };
}
async function admin(tab) {
  setMode(false); document.body.classList.add('admw');
  const cur = tab[0] === 'x' ? 'x' : tab.split('~')[0];
  app.innerHTML = `<div class="adm"><aside class="asd"><div class="asb"><img src="logo-192.png" alt=""><b>Konspekt PRO</b><button id="asm">${ico('side', 20)}</button></div><div class="asdh"><span class="asdl">${E((ME.name || '?')[0])}</span><div><b>${E(ME.name)}</b><small>İnformatika müəllimi</small></div></div>
    ${TABS.map(([k, t]) => `<button class="${k === cur ? 'on' : ''}" data-tab="${k}" title="${t}"><span class="ai">${A_IC[k]}</span><span>${t}</span></button>`).join('')}<div class="asf"><button data-look aria-label="Görünüşü dəyiş"></button><button data-top="homeBtn" aria-label="Ana səhifə" title="Ana səhifə">${ico('home', 20)}</button><button data-top="outBtn" aria-label="Çıxış" title="Çıxış">${document.getElementById('outBtn').innerHTML}</button></div></aside>
    <section class="amain"><div id="alive"></div><div class="akpi" id="akpi">${'<div class="skk"></div>'.repeat(4)}</div><div id="ap" class="fade"><p style="color:var(--mut)">Yüklənir…</p></div></section></div>`;
  app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => location.hash = 'admin-' + b.dataset.tab);
  app.querySelectorAll('[data-top]').forEach(b => b.onclick = () => { document.getElementById(b.dataset.top).click(); });
  { const lb = app.querySelector('[data-look]'), pl = () => { const c = LOOKS.find(x => x[0] === look()); lb.innerHTML = ico(c[1], 20); lb.title = `Görünüş: ${c[2]}`; }; pl(); lb.onclick = () => { const n = LOOKS[(LOOKS.findIndex(x => x[0] === look()) + 1) % LOOKS.length]; setLook(n[0]); pl(); toast(n[2]); }; }
  { const mb = app.querySelector('#asm'), rt = document.documentElement, pm = () => { const m = rt.classList.contains('mini'), t = m ? 'Menyunu aç' : 'Menyunu yığ'; mb.title = t; mb.setAttribute('aria-label', t); mb.setAttribute('aria-expanded', !m); }; pm(); mb.onclick = () => { rt.classList.add('mvm'); setTimeout(() => rt.classList.remove('mvm'), 260); const m = rt.classList.toggle('mini'); try { localStorage.setItem('kp_mini', m ? '1' : '0'); } catch (e) { } pm(); }; }
  liveStart();
  try { GROUPS = sortG(await api.listGroups()); } catch (e) { }
  // saylar gizlidir: yalnız gözə basılanda serverdən oxunur
  { let K = null; const el = $('#akpi'), seen = new Set(), w = f => K ? f(K) : '…'; const draw = () => { el.innerHTML = [['s', A_IC.s, w(k => k.st), 'aktiv şagird', 'c1'], ['g', A_IC.g, GROUPS.length, 'qrup', 'c2'], ['k', A_IC.k, w(k => k.kp + '<small>/' + k.ks + '</small>'), 'dərc olunmuş konspekt', 'c3'], ['x', A_IC.x, w(k => k.so + '<small>/' + k.sn + '</small>'), 'açıq sınaq', 'c4']].map(([t, ic, v, l, c]) => { const hid = !seen.has(t); return `<button class="kpi ${c}" data-tab="${t}"><span>${ic}</span><b>${hid ? '•••' : v}</b><small>${l}</small><i class="kpeye" data-eye title="${hid ? 'Göstər' : 'Gizlət'}">${ico(hid ? 'eye' : 'eyeoff', 17)}</i></button>`; }).join(''); el.querySelectorAll('[data-tab]').forEach(b => b.onclick = e => { if (e.target.closest('[data-eye]')) { e.stopPropagation(); const t = b.dataset.tab; seen.has(t) ? seen.delete(t) : seen.add(t); draw(); if (!K && [...seen].some(x => x !== 'g')) kpis().then(k => { K = k; if (el.isConnected) draw(); }).catch(() => { }); return; } location.hash = 'admin-' + b.dataset.tab; }); }; draw(); }
  try { tab.startsWith('s~') ? await SX.studentCard($('#ap'), decodeURIComponent(tab.slice(2))) : tab.startsWith('g~') ? await aGroup($('#ap'), decodeURIComponent(tab.slice(2))) : tab[0] === 'x' ? await SX.adminView($('#ap'), tab) : tab[0] === 'c' ? await CN.admin($('#ap'), tab) : await ({ k: aKons, s: aStud, g: aGroups, r: aRes }[tab] || aKons)($('#ap')); }
  catch (e) { $('#ap').innerHTML = `<div class="err">${E(e.message)}</div>`; }
}
const gSelect = (v, id = '') => `<select class="sel" ${id ? `id="${id}"` : ''}>${GROUPS.map(g => `<option value="${E(g.id)}" ${g.id === v ? 'selected' : ''}>${E(g.name)}</option>`).join('')}</select>`;

// Qrup girişi: hər qrup bir sətir, Dərs və Test açarı
const accOpen = new Set();
const ACK = { f: ['groups', 'bankGroups'], n: ['Dərs', 'Test'], link: true, save: (id, p) => api.updateKonspekt(id, p), say: (t, on, k) => t === 't' ? (on ? 'Test açıldı' : 'Test bağlandı') : on ? (k.published ? 'Dərs açıldı' : 'Seçildi. Görünməsi üçün “Şagirdlərə açıq”ı da yandırın') : 'Dərs bağlandı' };
function accPanel(el, k, c = ACK) {
  const N = GROUPS.map(g => [g.id, g.name]), bank = !c.one && (!c.link || !!k.hasBank), [fA, fB] = c.f, [nA, nB] = c.n, kn = new Set(N.map(g => g[0]));
  let L = new Set((k[fA] || []).filter(g => kn.has(g))), T = new Set((k[fB] || []).filter(g => kn.has(g)));
  const say = S => { const off = N.filter(g => !S.has(g[0])); return !off.length ? 'hamı' : off.length === N.length ? 'bağlı' : S.size <= 2 ? N.filter(g => S.has(g[0])).map(g => E(g[1])).join(', ') : off.length <= 2 ? off.map(g => E(g[1])).join(', ') + ' istisna' : `${S.size} / ${N.length} qrup`; };
  const sw = (t, g, on, l) => `<button class="gsw ${t}" role="switch" aria-checked="${on}" aria-label="${E(l)}" data-t9="${t}" data-g9="${E(g)}"><i></i></button>`;
  const row = (g, n, a, b, z = '') => `<div class="gac ${z}"><span>${E(n)}</span>${sw('d', g, a, n + ', ' + nA)}${bank ? sw('t', g, b, n + ', ' + nB) : ''}</div>`;
  const draw = () => {
    const o = accOpen.has(k.id);
    el.innerHTML = !N.length ? '<div class="mt" style="margin-top:10px">Hələ qrup yoxdur. Qruplar bölməsində yaradın.</div>' : `<button class="gsm" aria-expanded="${o}"><span class="st ${L.size ? 'op' : 'cl'}"><b class="d">${nA}:</b> ${say(L)}</span>${bank ? `<span class="st ${T.size ? 'op' : 'cl'}"><b class="t">${nB}:</b> ${say(T)}</span>` : ''}<i class="${o ? 'up' : ''}"></i></button>${o ? `<div class="gacl ${bank ? '' : 'one'}"><div class="gac h"><span>Qrup</span><span>${nA}</span>${bank ? `<span>${nB}</span>` : ''}</div>${row('*', 'Hamısı', L.size === N.length, T.size === N.length, 'all')}${N.map(([g, n]) => row(g, n, L.has(g), T.has(g))).join('')}${c.note ? `<p class="gant">${c.note}</p>` : ''}</div>` : ''}`;
    const sm = el.querySelector('.gsm'); if (sm) sm.onclick = () => { o ? accOpen.delete(k.id) : accOpen.add(k.id); draw(); el.querySelector('.gsm').focus(); };
    el.querySelectorAll('[data-t9]').forEach(b => b.onclick = async () => {
      const t = b.dataset.t9, g = b.dataset.g9, on = b.getAttribute('aria-checked') !== 'true', l0 = new Set(L), t0 = new Set(T);
      for (const x of g === '*' ? N.map(z => z[0]) : [g]) {
        if (t === 'd') { on ? L.add(x) : (L.delete(x), c.link && T.delete(x)); } else { on ? (T.add(x), c.link && L.add(x)) : T.delete(x); }
      }
      const same = (a, z) => a.size === z.size && [...a].every(x => z.has(x)), p = {};
      if (!same(L, l0)) p[fA] = [...L]; if (!same(T, t0)) p[fB] = [...T];
      draw(); [...el.querySelectorAll('[data-t9]')].find(x => x.dataset.t9 === t && x.dataset.g9 === g)?.focus();
      try { await c.save(k.id, p); Object.assign(k, p); toast(c.say(t, on, k)); }
      catch (e) { L = l0; T = t0; draw(); toast('Saxlanılmadı: ' + e.message); }
    });
  };
  draw();
}

// Konspektlər
async function aKons(el) {
  const all = sortK(await api.listKonspekts());
  (async () => { const T = all.filter(k => k.hasBank && k.bsp !== (k.updated ?? 0)); if (!T.length) return; try { for (const k of T) await api.splitBank(k); toast(`${T.length} dərsin test bankı qorunan yerə köçürüldü`); } catch (e) { console.warn('bank', e); } })();
  let acat = localStorage.getItem('kp_acat') || 'info'; const ks = all.filter(k => catOf(k) === acat);
  el.innerHTML = `<div class="ah"><h2>Konspektlər</h2><label class="btn" style="display:inline-grid;place-items:center;cursor:pointer">${ico('up')}Konspekt yüklə<input type="file" id="kf" accept=".json,application/json" hidden></label></div>
  <p class="mt" style="margin:0 0 12px;font-size:14px;color:var(--mut)">Hazır konspekt faylını (<b>.konspekt.json</b>) yükləyin. Eyni konspekt yenidən yüklənsə, məzmunu yenilənir — şagirdlərin irəliləyişi qalır.</p>
  <div class="ctabs">${CATS.map(([c, t, ic]) => `<button class="${c === acat ? 'on' : ''}" data-acat="${c}">${t}<small>${all.filter(k => catOf(k) === c).length}</small></button>`).join('')}</div>
  ${ks.length ? ks.map(k => `<div class="it" data-id="${E(k.id)}"><div class="tt"><b>${E(k.title)}${k.part ? ` <span class="uhs in">${k.part.n} / ${k.part.of} hissə</span>` : ''}<br><span class="mt" style="font-weight:500">${E(k.sub || '')} · ${k.test ? k.test + ' sual' : k.secCount + ' bölmə'} · yenilənib: ${fmtDate(k.updated)}</span></b>
    <button class="btn g lvb ${k.live?.on ? 'on' : ''}" data-live>${k.live?.on ? 'Canlı dərsi bitir' : 'Canlı dərs'}</button><button class="ib" data-v title="Bax" aria-label="Bax">${ico('eye')}</button><button class="ib r" data-del title="Sil" aria-label="Sil">${ico('bin')}</button></div>
    <div class="row" style="margin-top:10px;gap:10px;flex-wrap:wrap"><label class="sw"><input type="checkbox" data-pub ${k.published ? 'checked' : ''}>Şagirdlərə açıq</label>
    <select class="sel" data-cat style="width:auto">${CATS.map(([c, t]) => `<option value="${c}" ${catOf(k) === c ? 'selected' : ''}>${t} bölməsi</option>`).join('')}</select>
    <label class="mt" style="display:flex;align-items:center;gap:6px">${catOf(k) !== 'info' ? 'Dərs №' : 'Sıra №'}<input class="sel" data-les type="number" min="1" value="${k.lesson ?? ''}" style="width:76px"></label></div>
    <div data-acc></div></div>`).join('') : '<div class="empty">Bu bölmədə hələ konspekt yoxdur. Yuxarıdan faylı yükləyin.</div>'}`;
  el.querySelectorAll('[data-acat]').forEach(b => b.onclick = () => { localStorage.setItem('kp_acat', b.dataset.acat); aKons(el); });
  el.querySelector('#kf').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    let K; try { K = JSON.parse(await f.text()); if (!K.id || !K.title || !Array.isArray(K.secs)) throw 0; } catch (er) { toast('Bu fayl konspekt faylı deyil.'); return; }
    const old = all.find(k => k.id === K.id);
    if (old && !await ask(`“${E(K.title)}” artıq var. Məzmunu yeni faylla əvəz edilsin?`, 'Yenilə', false)) return;
    await api.saveKonspekt({ id: K.id, title: K.title, sub: K.sub || '', secCount: K.secs.length, updated: Date.now(), cat: catOf(K), hasBank: Array.isArray(K.bank) && K.bank.length > 0, ...(K.lesson != null ? { lesson: K.lesson } : {}), ...(K.test ? { test: K.test } : {}), ...(K.part ? { part: { n: K.part.n, of: K.part.of, g: K.part.g } } : {}), ...(K.mig ? { v: K.v, mig: K.mig } : {}), ...(old ? {} : { published: false, groups: [], order: Date.now() }) }, K);
    delete KCACHE[K.id]; localStorage.setItem('kp_acat', catOf(K)); toast(old ? 'Konspekt yeniləndi ✓' : 'Konspekt əlavə olundu ✓ — qrupları seçib açın'); aKons(el);
  };
  el.querySelectorAll('.it').forEach(it => {
    const id = it.dataset.id;
    it.querySelector('[data-v]').onclick = () => location.hash = 'k-' + id;
    it.querySelector('[data-live]').onclick = async e => { const k = ks.find(x => x.id === id); if (k.live?.on) { await api.updateKonspekt(id, { live: null }); toast('Canlı dərs bitdi'); return aKons(el); } if (!k.published || !(k.groups || []).length) return toast('Əvvəlcə konspekti şagirdlərə açın və qrup seçin.'); busy(e.currentTarget, true); try { LT.open(k, KCACHE[id] ??= await api.getKonspekt(id), await api.listStudents(), () => aKons(el)); } catch (er) { toast(er.message); } it.querySelector('[data-live]') && busy(it.querySelector('[data-live]'), false); };
    it.querySelector('[data-pub]').onchange = async e => { await api.updateKonspekt(id, { published: e.target.checked }); toast(e.target.checked ? 'Şagirdlərə açıldı' : 'Gizlədildi'); };
    accPanel(it.querySelector('[data-acc]'), ks.find(x => x.id === id));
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
  const AL = all.filter(s => alertOf(s.id)).sort((a, b) => LG[b.id].alert - LG[a.id].alert);
  const alRow = s => {
    const l = LG[s.id], F = (l.e || []).filter(x => !x.ok && x.t > (l.seen || 0)), f = F.at(-1), own = Object.values(DV[s.id] || {}), md = x => /^(.+ \(.+\)) · /.exec(x || '')?.[1], same = f && md(f.label) && own.some(o => md(o.label) === md(f.label));
    return `<li data-al="${E(s.id)}"><button class="alnm" data-go title="Siyahıda göstər"><b>${E(s.name)}</b><small>${E(GROUPS.find(g => g.id === s.group)?.name || '')}</small></button><div class="alin"><span>Girmək istəyən: <b>${E(f?.label || 'naməlum cihaz')}</b> · ${fmtDate(l.alert)}${F.length > 1 ? ` · ${F.length} dəfə` : ''}</span><span>Bağlı cihaz: ${own.length ? own.map(o => E(o.label)).join(', ') : 'yoxdur'}</span>${same ? '<em>Telefonun modeli eynidir: ola bilsin, başqa brauzerdən girib.</em>' : ''}</div><div class="alb"><button class="btn" data-rst>Cihazı sıfırla</button><button class="btn g" data-cls>Bağla</button></div></li>`;
  };
  const list = sFilter ? all.filter(s => s.group === sFilter) : all;
  const weak = list.filter(s => weakPw(s.pw));
  el.innerHTML = `<div class="ah"><h2>Şagirdlər</h2><button class="btn" id="addB">${ico('plus')}Şagird</button><button class="btn g" id="bulkB">${ico('list')}Siyahı ilə</button></div>
  ${GROUPS.length ? '' : '<div class="err">Əvvəlcə “Qruplar” bölməsində qrup yaradın.</div>'}
  ${AL.length ? `<section class="alp"><h3>Başqa cihazdan giriş cəhdi olub</h3><p>Şagird telefonunu və ya brauzerini dəyişibsə, cihazı sıfırlayın. Dəyişməyibsə, ola bilsin, girişini başqasına verib. O cihaz içəri buraxılmayıb, xəbərdarlığı bağlaya bilərsiniz.</p><ul>${AL.map(alRow).join('')}</ul></section>` : ''}
  <div id="form"></div>
  <div class="row" style="margin:0 0 10px"><select class="sel" id="flt" style="max-width:280px"><option value="">Bütün qruplar</option>${GROUPS.map(g => `<option value="${E(g.id)}" ${g.id === sFilter ? 'selected' : ''}>${E(g.name)}</option>`).join('')}</select>${list.length ? `<button class="ib" id="cpAll">${ico('copy')}Hamısının girişini kopyala</button>` : ''}${weak.length ? `<button class="ib" id="pwAll">${ico('key')}Zəif şifrələri yenilə</button>` : ''}</div>
  ${list.length ? '<div class="plist">' + list.map(s => `<div class="it srow" data-u="${E(s.id)}"><div class="tt"><b><a class="sclink" href="#admin-s~${encodeURIComponent(s.id)}" title="Sınaq kartı">${E(s.name)}</a>${s.active ? '' : ' <small style="color:var(--bad)">· dayandırılıb</small>'}<br><span class="mt mono" style="font-weight:500">${E(s.id)} · <span class="pw" data-pw="${E(s.pw)}">••••••</span></span> <a class="scmini" href="#admin-s~${encodeURIComponent(s.id)}">${ico('chart', 14)}Sınaq kartı</a> <button class="ib" data-eye style="height:28px;min-width:28px;padding:0 4px;display:inline-grid;place-items:center;vertical-align:middle" aria-label="Şifrəni göstər" title="Şifrəni göstər">${EYE}</button></b><label class="sw" title="Aktiv"><input type="checkbox" data-act ${s.active ? 'checked' : ''}></label></div>
  <div class="row" style="margin-top:10px;flex-wrap:nowrap">${gSelect(s.group)}<button class="ib ${alertOf(s.id) ? 'r' : ''}" data-dev title="Cihazlar və girişlər" style="white-space:nowrap">${ico(alertOf(s.id) ? 'warn' : 'phone')}${Object.keys(DV[s.id] || {}).length}/${DEV_LIMIT}</button><button class="ib" data-cp title="Girişi kopyala" aria-label="Girişi kopyala">${ico('copy')}</button><button class="ib" data-rs title="Yeni şifrə" aria-label="Yeni şifrə">${ico('key')}</button><button class="ib r" data-del title="Sil" aria-label="Sil">${ico('bin')}</button></div><div data-dv hidden></div></div>`).join('') + '</div>' : '<div class="empty">Şagird yoxdur.</div>'}`;
  const form = el.querySelector('#form');
  el.querySelector('#flt').onchange = e => { sFilter = e.target.value; aStud(el); };
  el.querySelector('#cpAll')?.addEventListener('click', () => copy(list.map(s => `${s.name}\nİstifadəçi adı: ${s.id}\nŞifrə: ${s.pw}`).join('\n\n') + `\n\nKonspekt PRO: ${SITE}`));
  el.querySelector('#pwAll')?.addEventListener('click', async e => {
    if (!await ask(`Siyahıdakı şagirdlərin 6 rəqəmli şifrəsi daha güclü şifrə ilə (məs. <b>${randPw()}</b>) əvəz olunsun?<br><br>Bu şagirdlər hesabdan çıxacaq və <b>yeni şifrəni onlara göndərməlisiniz</b>. Sınaq və oxu nəticələri qalır. Sınaq yazılan vaxt etməyin.`, 'Yenilə', false)) return;
    busy(e.target, true); const out = []; let bad = 0;
    for (const s of weak) { const pw = randPw(); try { await api.resetPassword(s.id, pw); out.push(`${s.name}\nİstifadəçi adı: ${s.id}\nŞifrə: ${pw}`); } catch (er) { bad++; out.push(`${s.name} — dəyişmədi: ${er.message}`); if (/Çox cəhd/.test(er.message)) break; } form.innerHTML = `<p class="mt">Şifrələr yenilənir: ${Math.round(out.length / weak.length * 100)}%</p>`; }
    const txt = out.join('\n\n') + `\n\nKonspekt PRO: ${SITE}`; await aStud(el);
    const f2 = el.querySelector('#form'); f2.innerHTML = `<div class="card" style="margin-bottom:14px"><b>${out.length > bad ? 'Şifrələr yeniləndi.' : 'Şifrələr yenilənmədi.'}</b> ${bad ? 'Bəzi şagirdlərdə alınmadı (siyahıda yazılıb), bir saat sonra təkrar edin.' : ''}<textarea class="sel" rows="8" readonly style="margin-top:8px">${E(txt)}</textarea><button class="btn" style="margin-top:8px">${ico('copy')}Kopyala</button></div>`; f2.querySelector('button').onclick = () => copy(txt); f2.scrollIntoView({ block: 'center' });
  });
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
      form.querySelector('#bo').innerHTML = `<p class="mt">Hazırdır. Giriş məlumatları:</p><textarea class="sel" rows="8" readonly>${E(txt)}</textarea><button class="btn" id="bcp" style="margin-top:8px">${ico('copy')}Kopyala</button> <button class="btn g" id="bok" style="margin-top:8px">Bağla</button>`;
      form.querySelector('#bcp').onclick = () => copy(txt); form.querySelector('#bok').onclick = () => aStud(el);
    };
  };
  const resetDev = async s => { if (!await ask(`${E(s.name)} hesabının cihaz bağlantısı silinsin? Növbəti dəfə hansı cihazdan girsə, o cihaz bağlanacaq.`, 'Sıfırla', false)) return; await api.resetDevices(s.id); toast('Cihaz sıfırlandı'); aStud(el); };
  el.querySelectorAll('[data-al]').forEach(li => {
    const s = all.find(x => x.id === li.dataset.al);
    li.querySelector('[data-rst]').onclick = () => resetDev(s);
    li.querySelector('[data-cls]').onclick = async () => { await api.clearAlert(s.id); aStud(el); };
    li.querySelector('[data-go]').onclick = async () => { if (sFilter && s.group !== sFilter) { sFilter = ''; await aStud(el); } const it = el.querySelector(`.it[data-u="${CSS.escape(s.id)}"]`); if (!it) return; if (it.querySelector('[data-dv]').hidden) it.querySelector('[data-dev]').click(); it.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
  });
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
        ${al ? `<div class="err" style="font-size:14px">Başqa cihazdan giriş cəhdi: ${fmtDate(al.alert)}. Şagird telefonunu dəyişibsə, cihazı sıfırlayın; dəyişməyibsə — hesabını kimsə başqası işlədir.</div>` : ''}
        <b>Bağlı cihaz:</b> ${dv.length ? dv.map(([id, x]) => `<div style="margin:4px 0">${ico('phone', 16)} ${E(x.label)}<br><small style="color:var(--mut)">ilk giriş: ${fmtDate(x.first)} · son: ${fmtDate(x.last)}</small></div>`).join('') : '<span style="color:var(--mut)"> hələ yoxdur — ilk girdiyi cihaz bağlanacaq</span>'}
        <div style="margin-top:10px"><b>Son girişlər:</b>${lg.length ? lg.map(x => `<div style="display:flex;gap:6px;margin-top:4px"><i class="gd ${x.ok ? 'ok' : 'no'}"></i><span>${E(x.label)}<br><small style="color:var(--mut)">${fmtDate(x.t)}${x.ok ? '' : ' · bağlandı'}</small></span></div>`).join('') : ' <span style="color:var(--mut)">yoxdur</span>'}</div>
        <div class="row" style="margin-top:10px"><button class="btn" data-rd>Cihazı sıfırla</button>${al ? '<button class="btn g" data-ca>Xəbərdarlığı bağla</button>' : ''}</div></div>`;
      box.querySelector('[data-rd]').onclick = () => resetDev(s);
      box.querySelector('[data-ca]')?.addEventListener('click', async () => { await api.clearAlert(u); aStud(el); });
    };
    tr.querySelector('[data-rs]').onclick = async e => { if (!await ask(`${E(s.name)} üçün yeni şifrə yaradılsın? Köhnə şifrə işləməyəcək.`, 'Yarat', false)) return; const pw = randPw(); busy(e.target, true); try { await api.resetPassword(u, pw); s.pw = pw; copy(loginText(s)); aStud(el); } catch (er) { busy(e.target, false); toast(er.message); } };
    tr.querySelector('[data-del]').onclick = async () => { if (await ask(`${E(s.name)} silinsin?<br>İrəliləyişi, <b>sınaq cavabları, balları və şəkilləri</b> də silinəcək. Geri qaytarmaq olmur.<br><small>Müvəqqəti bağlamaq üçün sağdakı düyməni söndürmək kifayətdir.</small>`, 'Sil')) { try { await api.deleteStudent(u); toast('Şagird silindi'); } catch (er) { toast(er.message); } aStud(el); } };
  });
}

// Qruplar: kartlar və qrupun öz səhifəsi
let GRK = null; // sınaq ortaları (5 dəqiqə yadda)
async function grpRanks(sn) {
  if (GRK && Date.now() - GRK.t < 3e5) return GRK.r;
  const R = Object.fromEntries((await api.listRanks()).map(x => [x.id, x])), r = sn.map(m => ({ m, r: R[m.id] })).filter(x => x.r?.all?.n);
  GRK = { t: Date.now(), r }; return r;
}
const avgOf = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const kpc = (p, k) => { const x = (window.kpMig || (y => y))(p?.k?.[k.id], k); return k.secCount ? Math.min(100, (x?.done || []).length / k.secCount * 100) : 0; };
const nm = L => L.slice(0, 2).map(s => E(s.name)).join(', ') + (L.length > 2 ? ' və başqaları' : '');
const gbar = (l, v, t) => `<div class="gm"><span>${l}</span><b>${t}</b><i><u style="width:${v == null ? 0 : Math.max(2, Math.min(100, v))}%"></u></i></div>`;
function gStat(g, st, ks, sn, P) {
  const S = st.filter(s => s.group === g.id && s.active !== false), K = ks.filter(k => k.published && (k.groups || []).includes(g.id)), X = sn.filter(m => (m.groups || []).includes(g.id));
  const T = K.filter(k => k.hasBank && (k.bankGroups || []).includes(g.id));
  const read = S.length && K.length ? avgOf(S.map(s => avgOf(K.map(k => kpc(P[s.id], k))))) : null, seen = Math.max(0, ...S.map(s => P[s.id]?.seen || 0));
  const wk = S.filter(s => (P[s.id]?.seen || 0) > Date.now() - 6048e5), off = S.filter(s => !wk.includes(s)).sort((a, b) => (P[a.id]?.seen || 0) - (P[b.id]?.seen || 0));
  return { S, K, X, T, read, seen, week: S.length ? wk.length / S.length * 100 : null, off };
}
const gCls = n => /^\s*1[01](?=\D|$)/.exec(n)?.[0].trim() || '';
// son giriş: tətbiqin açılması (cihaz və giriş jurnalı), ya da son oxu — hansı daha yenidirsə
async function withLogin(pr) {
  const P = Object.fromEntries(pr.map(p => [p.id, { ...p }])), up = (u, t) => { if (t > ((P[u] ||= {}).seen || 0)) P[u].seen = t; };
  const [dv, lg] = await Promise.all([api.listDevices().catch(() => []), api.listLogs().catch(() => [])]);
  dv.forEach(x => Object.values(x.d || {}).forEach(o => up(x.id, +o?.last || 0))); lg.forEach(x => (x.e || []).forEach(e => { if (e.ok) up(x.id, +e.t || 0); }));
  return P;
}
async function gLoad() { const [st, ks, sn, pr] = await Promise.all([api.listStudents(), api.listKonspekts(), api.listSinaq(), api.listProgress()]); return { st, ks: sortK(ks), sn, P: await withLogin(pr) }; }
const delGrp = async (id, st) => { if (st.some(s => s.group === id)) { toast('Bu qrupda şagird var. Əvvəlcə onları başqa qrupa keçirin.'); return false; } if (!await ask('Qrup silinsin?', 'Sil')) return false; await api.delGroup(id); GROUPS = GROUPS.filter(g => g.id !== id); return true; };
async function aGroups(el) {
  const D = await gLoad(), R = await grpRanks(D.sn), f1 = v => (Math.round(v * 10) / 10).toString().replace('.', ',');
  const card = g => {
    const s = gStat(g, D.st, D.ks, D.sn, D.P), ex = R.map(x => x.r.g?.[g.id]).filter(x => x?.n), ea = avgOf(ex.map(x => x.avg));
    return `<a class="gcd" href="#admin-g~${encodeURIComponent(g.id)}"><h3>${E(g.name)}</h3><small class="gsn">${s.seen ? 'Son giriş: ' + fmtDate(s.seen) : 'Hələ giriş olmayıb'}</small>
      ${gbar('Dərslərin oxunması', s.read, s.read == null ? '—' : Math.round(s.read) + '%')}${gbar('Sınaqların orta balı', ea, ea == null ? '—' : f1(ea))}${gbar('Bu həftə girənlər', s.week, s.week == null ? '—' : Math.round(s.week) + '%')}
      <p class="gwa ${s.off.length ? '' : 'ok'}">${!s.S.length ? 'Bu qrupda hələ şagird yoxdur.' : s.off.length ? `Bu həftə girməyib: <b>${nm(s.off)}</b>` : 'Bu həftə hamı girib'}</p>
      <div class="gop"><span>${s.K.length} dərs</span><span>${s.T.length} test</span><span>${s.X.length} sınaq</span><em>açıqdır</em></div></a>`;
  };
  const by = [['10', '10-cu siniflər'], ['11', '11-ci siniflər'], ['', 'Digər qruplar']].map(([c, t]) => [t, GROUPS.filter(g => gCls(g.name) === c).sort((a, b) => a.name.localeCompare(b.name, 'az'))]).filter(x => x[1].length);
  el.innerHTML = `<div class="ah"><h2>Qruplar</h2><button class="btn" id="gadd">${ico('plus')}Qrup</button></div>
  <form class="card row" id="gf" hidden style="margin-bottom:14px;flex-wrap:nowrap"><input class="sel" id="gn" placeholder="Qrupun adı, məs. 11_C" required><button class="btn">Əlavə et</button></form>
  ${by.map(([t, L]) => `<h4 class="ght">${t}</h4><div class="ggr">${L.map(card).join('')}</div>`).join('') || '<div class="empty">Qrup yoxdur.</div>'}`;
  el.querySelector('#gadd').onclick = () => { const f = el.querySelector('#gf'); f.hidden = !f.hidden; if (!f.hidden) f.querySelector('input').focus(); };
  el.querySelector('#gf').onsubmit = async e => { e.preventDefault(); const n = el.querySelector('#gn').value.trim(); if (!n) return; await api.saveGroup({ id: 'g' + Date.now().toString(36), name: n }); GROUPS = sortG(await api.listGroups()); aGroups(el); };
}
async function aGroup(el, id) {
  const g = GROUPS.find(x => x.id === id); if (!g) { el.innerHTML = '<div class="err">Qrup tapılmadı.</div>'; return; }
  el.innerHTML = '<div class="skl"></div><div class="skl"></div>';
  const D = await gLoad(), f1 = v => (Math.round(v * 10) / 10).toString().replace('.', ','); let see = false, I = null;
  scrollTo(0, 0);
  const mine = location.hash, sw = (t, k, on, l) => `<button class="gsw ${t}" role="switch" aria-checked="${on}" aria-label="${E(l)}" data-t="${t}" data-k="${E(k)}"><i></i></button>`;
  const draw = () => {
    const s = gStat(g, D.st, D.ks, D.sn, D.P), EX = D.sn.filter(m => (m.groups || []).includes(id) || (m.review || []).includes(id) || I?.ex[m.id]), ea = I && avgOf(Object.values(I.ex).filter(x => x.n).map(x => x.avg));
    const rows = D.st.filter(x => x.group === id).map(x => ({ x, r: s.K.length ? avgOf(s.K.map(k => kpc(D.P[x.id], k))) : null, a: I?.u[x.id] })).sort((p, q) => ((q.a?.avg ?? -1) - (p.a?.avg ?? -1)) || (q.r ?? 0) - (p.r ?? 0));
    el.innerHTML = `<div class="ah"><h2>${E(g.name)}</h2><a class="btn g" href="#admin-g"><i class="bk"></i>Qruplar</a><button class="btn g" id="gan">${ico('chart')}Qrup analizi</button><button class="ib" id="gren" title="Adını dəyiş" aria-label="Adını dəyiş">${ico('pen')}</button><button class="ib r" id="gdel" title="Qrupu sil" aria-label="Qrupu sil">${ico('bin')}</button></div>
    <form class="card row" id="grf" hidden style="margin:0 0 14px;flex-wrap:nowrap"><input class="sel" value="${E(g.name)}" required aria-label="Qrupun adı"><button class="btn">Saxla</button></form>
    <div class="sxst sxhs"><div><b>${s.read == null ? '—' : Math.round(s.read) + '%'}</b><small>dərslərin oxunması</small></div><div><b>${I ? (ea == null ? '—' : f1(ea)) : '…'}</b><small>sınaqların orta balı</small></div><div><b>${s.week == null ? '—' : Math.round(s.week) + '%'}</b><small>bu həftə girənlər</small></div><div><b>${see ? s.S.length : '•••'}</b><small>şagird</small></div><button class="ib sxey" data-sx aria-label="${see ? 'Sayı gizlət' : 'Sayı göstər'}" title="${see ? 'Sayı gizlət' : 'Sayı göstər'}">${ico(see ? 'eyeoff' : 'eye')}</button></div>
    ${s.off.length || I?.weak.length ? `<div class="gnt">${s.off.length ? `<div><h4>Bu həftə girməyib</h4><p>${s.off.map(x => `<a href="#admin-s~${encodeURIComponent(x.id)}">${E(x.name)}</a>`).join(', ')}</p></div>` : ''}${I?.weak.length ? `<div><h4>Zəif mövzular</h4><p>${I.weak.map(w => `<span class="gwt"><span>${E(w.t)}</span><b>${w.p}%</b></span>`).join('')}</p></div>` : ''}</div>` : ''}
    <h4 class="ght">Şagirdlər</h4>
    ${rows.length ? `<div class="gtb"><div class="gtr h"><span>Ad</span><span>Dərslər</span><span>Sınaq ortası</span><span>Son giriş</span></div>${rows.map(({ x, r, a }) => `<a class="gtr" href="#admin-s~${encodeURIComponent(x.id)}"><b>${E(x.name)}${x.active === false ? ' <small class="badc">dayandırılıb</small>' : ''}</b><span class="gpb"><i><u style="width:${r || 0}%"></u></i>${r == null ? '—' : Math.round(r) + '%'}</span><span class="gav">${a ? f1(a.avg) : '—'}</span><span class="gls">${D.P[x.id]?.seen ? fmtDate(D.P[x.id].seen) : 'girməyib'}</span></a>`).join('')}</div>` : '<div class="empty">Bu qrupda hələ şagird yoxdur.</div>'}
    <div class="g2"><section><h4 class="ght">Dərslər</h4><div class="gacl"><div class="gac h"><span>Dərs</span><span>Dərs</span><span>Test</span></div>${D.ks.map(k => `<div class="gac"><span>${E(k.title)}${k.part ? ` <small class="mt">${k.part.n}-ci hissə</small>` : ''}</span>${sw('d', k.id, (k.groups || []).includes(id), k.title + ', dərs')}${k.hasBank ? sw('t', k.id, (k.bankGroups || []).includes(id), k.title + ', test') : '<span class="mt">—</span>'}</div>`).join('')}</div></section>
    <section><h4 class="ght">Sınaqlar</h4>${EX.length ? `<div class="gacl"><div class="gac h"><span>Sınaq</span><span>Orta bal</span><span>Açıq</span></div>${EX.map(m => `<div class="gac"><span><a href="#admin-x-${E(m.id)}" data-xg="${E(m.id)}">${E(m.title)}</a></span><b>${I?.ex[m.id]?.n ? f1(I.ex[m.id].avg) : '—'}</b>${sw('x', m.id, ((m.paper ? m.pg : m.groups) || []).includes(id), m.title)}</div>`).join('')}</div>` : '<div class="empty">Bu qrupa sınaq açılmayıb.</div>'}<p class="mt" style="margin-top:8px">Yeni sınağı “Sınaqlar” bölməsindən açın.</p></section></div>`;
    el.querySelector('[data-sx]').onclick = () => { see = !see; draw(); };
    el.querySelectorAll('[data-xg]').forEach(x => x.addEventListener('click', () => { try { sessionStorage.setItem('sx_fg_' + x.dataset.xg, id); } catch (e) { } }));
    el.querySelector('#gan').onclick = () => { sessionStorage.setItem('ga_g', id); location.hash = 'admin-x~an'; };
    el.querySelector('#gren').onclick = () => { const f = el.querySelector('#grf'); f.hidden = !f.hidden; if (!f.hidden) f.querySelector('input').select(); };
    el.querySelector('#grf').onsubmit = async e => { e.preventDefault(); const n = e.target.querySelector('input').value.trim(); if (!n) return; try { await api.saveGroup({ id, name: n, order: g.order }); GROUPS = sortG(await api.listGroups()); g.name = n; toast('Ad dəyişdi'); draw(); } catch (x) { toast(x.message); } };
    el.querySelector('#gdel').onclick = async () => { try { if (await delGrp(id, D.st)) location.hash = 'admin-g'; } catch (x) { toast(x.message); } };
    el.querySelectorAll('.gsw').forEach(b => b.onclick = async () => {
      const t = b.dataset.t, o = (t === 'x' ? D.sn : D.ks).find(x => x.id === b.dataset.k), f = t === 't' ? 'bankGroups' : o.paper ? 'pg' : 'groups', on = !(o[f] || []).includes(id), v = on ? [...(o[f] || []), id] : o[f].filter(x => x !== id);
      b.disabled = true; try { if (o.paper) await SX.paperOpen(o, v); else await (t === 'x' ? api.updateSinaq : api.updateKonspekt)(o.id, { [f]: v }); o[f] = v; b.setAttribute('aria-checked', on); toast(o.paper ? (on ? 'Nəticə şagirdlərə açıldı' : 'Nəticə bağlandı') : t === 'x' ? (on ? 'Sınaq açıldı' : 'Sınaq bağlandı') : ACK.say(t, on, o)); } catch (x) { toast(x.message); } b.disabled = false; });
  };
  draw(); try { I = await SX.groupInfo(id, D.sn); } catch (e) { I = { u: {}, ex: {}, weak: [] }; } if (location.hash === mine && el.isConnected) draw();
}

// Nəticələr
let rFilter = '';
async function aRes(el) {
  const [st, ks, pr] = await Promise.all([api.listStudents(), api.listKonspekts(), api.listProgress()]);
  rFilter ||= GROUPS[0]?.id || '';
  const students = st.filter(s => s.group === rFilter).sort((a, b) => a.name.localeCompare(b.name, 'az'));
  const kons = ks.filter(k => (k.groups || []).includes(rFilter)).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const P = await withLogin(pr);
  el.innerHTML = `<div class="ah"><h2>Konspekt oxu nəticələri</h2></div><div class="row" style="margin-bottom:12px">${gSelect(rFilter, 'rf')}</div>
  ${!students.length ? '<div class="empty">Bu qrupda şagird yoxdur.</div>' : !kons.length ? '<div class="empty">Bu qrupa hələ konspekt açılmayıb.</div>' :
      `<div class="scroll"><table class="stbl"><tr><th>Şagird</th>${kons.map(k => `<th>${E(k.title)}${k.part ? ` (${k.part.n}-ci hissə)` : ''}</th>`).join('')}<th>Son giriş</th></tr>${students.map(s => { const p = P[s.id] || {}; return `<tr><td><b>${E(s.name)}</b>${s.active ? '' : '<br><small style="color:var(--bad)">dayandırılıb</small>'}</td>${kons.map(k => { const x = (window.kpMig || (y => y))(p.k?.[k.id], k); if (!x) return '<td class="cell" style="color:var(--mut)">açmayıb</td>'; const d = (x.done || []).length, pc = Math.round(d / k.secCount * 100); return `<td class="cell"><b>${d}/${k.secCount}</b> · ${pc}%<div class="pb" style="margin-top:4px"><i style="width:${pc}%"></i></div><small>${x.best != null ? 'test: ' + x.best : 'test yoxdur'}</small></td>`; }).join('')}<td style="white-space:nowrap">${fmtDate(p.seen)}</td></tr>`; }).join('')}</table></div>`}`;
  el.querySelector('#rf').onchange = e => { rFilter = e.target.value; aRes(el); };
}

// PWA
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  // yeni versiya çıxıbsa: təzə açılıbsa dərhal, işləyirsə növbəti keçiddə yenilənir; sınaqda və dərsin içində heç vaxt
  let nv = null, used = false; const t0 = Date.now(), SW = navigator.serviceWorker;
  const busyNow = () => pt || window.KPB?.pending() || /^#(s|k)-/.test(location.hash) || document.querySelector('.mask,.gate,.nyr') || (document.activeElement?.matches?.('input,textarea') && document.activeElement.value);
  const up = () => { if (!nv || busyNow()) return; try { if (sessionStorage.kp_up === nv) return; sessionStorage.kp_up = nv; } catch (e) { return; } location.reload(); };
  ['pointerdown', 'keydown'].forEach(e => addEventListener(e, () => { used = true; }, { once: true, capture: true }));
  SW.addEventListener('message', e => { const v = e.data?.kpv; if (!v || v === 'kp-v' + VER) return; nv = v; if (!used && Date.now() - t0 < 15e3) up(); });
  SW.startMessages?.();
  addEventListener('hashchange', () => setTimeout(up, 50));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) SW.getRegistration().then(r => r?.update()).catch(() => { }); });
  SW.controller?.postMessage('kpv');
  SW.register('sw.js').catch(() => { });
}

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
let LIVE = { t: null, un: null, R: [], seen: null, list: [], open: false, titles: {}, tt: 0 };
function liveStart() { liveDraw(); if (LIVE.un) return; LIVE.un = api.watchLive?.(R => { LIVE.R = R.filter(a => !a.paper); liveTick(); }); LIVE.t ??= setInterval(liveTick, 30e3); }
function liveStop() { LIVE.un?.(); clearInterval(LIVE.t); LIVE = { ...LIVE, un: null, t: null, R: [], list: [], late: [], seen: null }; }
let liveHide = null; // panel arxa fonda 5 dəqiqə qalsa, izləmə dayanır; qayıdanda davam edir
document.addEventListener('visibilitychange', () => { clearTimeout(liveHide); if (ME?.role !== 'admin') return; if (document.hidden) liveHide = setTimeout(() => { LIVE.un?.(); LIVE.un = null; }, 5 * 60e3); else if (document.body.classList.contains('admw')) liveStart(); });
async function liveTick() {
  if (ME?.role !== 'admin') return liveStop();
  try {
    const now = Date.now(), R = LIVE.R, A = R.filter(a => !a.sub && a.start && now < a.start + (a.dur || 60) * 60e3 + 60e3).sort((x, y) => x.start - y.start);
    LIVE.late = R.filter(a => a.late && a.lateOk == null);
    if ((A.length || LIVE.late.length) && now - LIVE.tt > 60e3) { LIVE.tt = now; LIVE.titles = Object.fromEntries((await api.listSinaq()).map(m => [m.id, m])); }
    const keys = new Set(A.map(a => a.s + a.u));
    if (LIVE.seen) A.filter(a => !LIVE.seen.has(a.s + a.u)).forEach(a => toast(`${a.name || a.u} sınağa başladı`));
    // 30 saniyədən uzun çıxış və dayandırılmış sınaq dərhal bildirilir
    LIVE.al ??= new Set(); const say = (k, t) => { if (!LIVE.al.has(k)) { LIVE.al.add(k); if (LIVE.seen) toast(t); } };
    A.forEach(a => { const x = EX.open(a), k = a.s + a.u; if (x && x.k === 'x') { const g = now - x.t; if (g >= 30e3) say(k + x.t, `${a.name || a.u} sınaqdan çıxıb və hələ qayıtmayıb`); else { clearTimeout(LIVE.xt); LIVE.xt = setTimeout(liveTick, 31e3 - Math.max(0, g)); } } if (EX.locked(a, LIVE.titles[a.s]?.lim)) say(k + 'l' + a.lv, `${a.name || a.u}: sınaq dayandırılıb, icazənizi gözləyir`); });
    LIVE.seen = keys; LIVE.list = A;
    document.title = (A.length ? `(${A.length}) ` : '') + 'Konspekt PRO';
  } catch (e) { }
  liveDraw();
}
function liveDraw() {
  const el = $('#alive'); if (!el) return; const A = LIVE.list, now = Date.now();
  const lt = (LIVE.late || []).map(a => `<a class="err" style="display:block;text-decoration:none" href="#admin-x-${E(a.s)}~${E(a.u)}">⏰ <b>${E(a.name || a.u)}</b> — ${E(LIVE.titles[a.s]?.title || a.s)}: internet kəsildiyi üçün gecikmiş cavabları var. Baxmaq üçün toxun.</a>`).join('');
  const lk = A.filter(a => EX.locked(a, LIVE.titles[a.s]?.lim)).map(a => `<div class="err" data-lk="${E(a.s)}~${E(a.u)}"><b>${E(a.name || a.u)}</b> — ${E(LIVE.titles[a.s]?.title || a.s)}: ${a.lv} dəfə çıxıb, sınaq dayandırılıb.<div class="row" style="gap:8px;margin-top:8px"><button class="btn" data-go>Davam etsin</button><a class="btn g" href="#admin-x-${E(a.s)}~${E(a.u)}">Bax</a></div></div>`).join('');
  if (!A.length) { el.innerHTML = lt; return; }
  const left = a => Math.max(0, Math.ceil((a.start + (a.dur || 60) * 60e3 - now) / 60e3));
  el.innerHTML = lt + lk + `<div class="live"><button class="livebtn" id="livet"><i class="ldot"></i><b>Hazırda sınaq yazılır</b><span>${LIVE.open ? '▲' : '▼'}</span></button>
  ${LIVE.open ? `<div class="livel">${A.map(a => { const m = LIVE.titles[a.s], nq = m?.nq || 30, n = Object.values(a.a || {}).filter(v => v !== '' && v != null).length; return `<a class="liver" href="#admin-x-${E(a.s)}~${E(a.u)}"><span><b>${E(a.name || a.u)}</b><small>${E(gName(a.group))} · ${E(m?.title || a.s)}</small></span><span class="lmeta"><em>${n}/${nq}</em><small>cavab</small></span><span class="lmeta"><em>${left(a)}</em><small>dəq qalıb</small></span>${EX.open(a)?.k === 'x' ? '<span class="lmeta bad"><em>!</em><small>çıxıb</small></span>' : a.lv ? `<span class="lmeta bad"><em>${a.lv}</em><small>çıxış</small></span>` : ''}</a>`; }).join('')}</div>` : ''}</div>`;
  el.querySelectorAll('[data-lk]').forEach(b => b.querySelector('[data-go]').onclick = async e => { const [s, u] = b.dataset.lk.split('~'), a = A.find(x => x.s === s && x.u === u); busy(e.currentTarget, true); try { await SX.allow(s, u, a.lv); } catch (er) { toast(er.message); liveDraw(); } });
  el.querySelector('#livet').onclick = () => { LIVE.open = !LIVE.open; liveDraw(); };
}

// ---------- başlanğıc: son nüsxə dərhal, hesab yoxlaması arxada ----------
{
  const h = HOME.last();
  if (h && simple()) {
    BOOT = ME = { role: 'student', username: h.u, name: h.n, group: h.g }; GROUPS = h.G || []; PROG = h.P || {}; SDATA = { u: h.u, t: Date.now(), K: h.K || [], sns: h.sns || [] }; colorK(SDATA.K);
    if (window.KP_SNAP && location.hash.length < 2) { student.html = window.KP_SNAP; student.last = 'ana'; }
    student(NAV.find(x => x[3] === location.hash.slice(1))?.[0] || 'ana', !!window.KP_SNAP);
  } else if (window.KP_SNAP) { document.body.classList.remove('uh'); $('#unav')?.remove(); app.innerHTML = ''; }
}
api.onUser(onUser);
DB.apiReady.catch(() => { if (ME === BOOT && BOOT) onUser(null, '', true); else app.innerHTML = '<div class="empty">Proqram yüklənmədi. İnterneti yoxlayıb səhifəni yeniləyin.</div>'; });
