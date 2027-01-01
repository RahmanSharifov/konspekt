// Konspekt PRO — Sınaqlar bölməsi (ÜSİ formatlı 30 suallıq sınaqlar)
// 1–22 qapalı (A–E), 23–27 açıq kodlaşdırılan, 28–30 yazılı (şəkil). Bal: DİM 2023, 2-ci mərhələ.
import { unitNum, hasUnit } from './units.js?v=130';
// uzun variantlar ekrana özü sığır: azca uzundursa beş variant birlikdə kiçilir, çox uzundursa növbəti sətrə keçir
const ovf = e => e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 1;
function fitOne(g) {
  const w = g.clientWidth; if (!w || g._fw === w) return; g._fw = w;
  const L = [...g.querySelectorAll(':scope>*>span')]; g.classList.remove('wr'); L.forEach(e => e.style.zoom = '');
  if (!L.some(ovf)) return;
  let k = Math.min(...L.map(e => ovf(e) ? e.clientWidth / e.scrollWidth : 1));
  if (k >= .78) for (let j = 0; j < 4; j++) { L.forEach(e => e.style.zoom = (k - j * .02).toFixed(3)); if (!L.some(ovf)) return; }
  L.forEach(e => e.style.zoom = ''); g.classList.add('wr');
  if (!g._wb) { g._wb = 1; L.forEach(e => { const W = document.createTreeWalker(e, 4), T = []; let t; while (t = W.nextNode()) if (!t.parentElement.closest('svg,table')) T.push(t);
    T.forEach(t => { const P = t.data.split(/(?<=[\\/>;,=])(?![\\/>])/); if (P.length > 1) t.replaceWith(...P.flatMap((x, i) => i ? [document.createElement('wbr'), x] : [x])); }); }); }
}
let fitQ = 0; const fitAll = () => { fitQ ||= requestAnimationFrame(() => { fitQ = 0; document.querySelectorAll('.sxo').forEach(fitOne); }); };
function fitInit() {
  new MutationObserver(M => { if (M.some(m => m.addedNodes.length)) fitAll(); }).observe(document.body, { childList: true, subtree: true });
  addEventListener('resize', fitAll); document.addEventListener('toggle', fitAll, true);
  document.fonts?.addEventListener?.('loadingdone', () => { document.querySelectorAll('.sxo').forEach(g => g._fw = 0); fitAll(); }); fitAll();
}
// ---------- sınaqdan çıxışlar ----------
export const EX = {
  MIN: 5, CAM: 180, // 5 saniyədən qısa çıxış sayılmır; kamera 3 dəqiqədən uzun çəkirsə çıxış sayılır
  open: a => { const x = a.ex?.at(-1); return !a.sub && x && x.d == null ? x : null; }, // hələ qayıtmayıb
  sec: (a, x, now) => x.d ?? Math.max(0, Math.round((Math.min(a.sub ? a.subAt || now : now, a.start + a.dur * 60e3) - x.t) / 1000)),
  count: (a, now) => { const x = a.ex?.at(-1), s = x && x.d == null ? EX.sec(a, x, now) : 0; return (a.lv || 0) + (x && x.d == null && s >= (x.k === 'p' ? EX.CAM : EX.MIN) ? 1 : 0); },
  locked: (a, lim) => !a.sub && lim > 0 && (a.lv || 0) - (a.alw || 0) >= lim,
  dur: s => s < 60 ? `${s} san` : `${Math.floor(s / 60)} dəq${s % 60 ? ` ${s % 60} san` : ''}`,
  total: (a, now) => (a.ex || []).filter(x => x.k === 'x').reduce((s, x) => s + EX.sec(a, x, now), 0)
};
// ---------- sualda sərf olunan vaxt ----------
export const QTM = {
  med: (A, n, not) => { const L = A.filter(a => a !== not && a.u !== not?.u).map(a => a.qt?.[n]?.[0]).filter(s => s >= 1).sort((x, y) => x - y); return L.length >= 3 ? L[Math.floor(L.length / 2)] : null; },
  // tez: yoldaşlarının əksəri uzun düşünüb, o isə bir neçə saniyəyə düz yazıb; ilişib: başqalarından xeyli çox qalıb
  flag: (s, m, ok) => s == null ? '' : m != null && m >= 40 && s <= m * .2 && ok ? 'tez' : (m != null ? s >= 120 && s >= m * 2.5 : s >= 300) ? 'cox' : ''
};
export function initSinaq(C) {
  fitInit();
  const { E, toast, ask, busy } = C, app = C.app, $ = s => document.querySelector(s);
  // yazılı (şəkilli) sualı olmayan sınaqlar (MSİ): təhvildən sonra bal avtomatik yekun sayılır
  const NW = new Map(), A0 = C.api; // sınaq → avtomatik yekunlaşırmı
  const fixA = a => a && NW.get(a.s) && !a.ok && isDone(a) ? { ...a, ok: true, okAt: a.subAt || deadline(a), auto: true } : a;
  // yalnız hələ bilinməyən sınaqların növünü öyrən (bütün siyahını oxumadan); növ dəyişmir, ona görə cihazda qalır
  const needAuto = async ids => {
    let U = [...new Set(ids)].filter(i => i && !NW.has(i)); if (!U.length) return;
    let S = {}; try { S = JSON.parse(localStorage.getItem('kp_nw') || '{}'); } catch (e) { }
    U = U.filter(i => { if (S[i] == null) return true; NW.set(i, !!S[i]); return false; }); if (!U.length) return;
    if (isAdm() && U.length > 3) { await api.listSinaq().catch(() => { }); return; }
    await Promise.all(U.map(async i => { try { const m = await A0.sinaqMeta(i); if (!m) return; NW.set(i, m.nw === 0); S[i] = m.nw === 0 ? 1 : 0; } catch (e) { } }));
    try { localStorage.setItem('kp_nw', JSON.stringify(S)); } catch (e) { }
  };
  const OV = {
    listSinaq: async () => { const l = await A0.listSinaq(); l.forEach(m => NW.set(m.id, m.nw === 0)); return l; },
    getAtt: async (id, u) => { const a = await A0.getAtt(id, u); if (a) await needAuto([id]); return fixA(a); },
    listAtt: async (id, fresh) => { const A = await A0.listAtt(id, fresh); if (A.length) await needAuto([id]); return A.map(fixA); },
    gradeAtt: (id, ...x) => { unquiet(id); return A0.gradeAtt(id, ...x); },
    delAtt: (id, ...x) => { unquiet(id); return A0.delAtt(id, ...x); },
    listAttNew: async (n, fresh) => { const A = await A0.listAttNew(n, fresh); await needAuto(A.map(a => a.s)); return A.map(fixA); },
    listAttU: async (u, fresh) => { const A = await A0.listAttU(u, fresh); await needAuto(A.filter(a => !a.ok && isDone(a)).map(a => a.s)); return A.map(fixA); } };
  const api = new Proxy(OV, { get: (t, k) => k in t ? t[k] : A0[k] });
  // şagirdin bütün cəhdləri bir sorğu ilə (hər sınaq üçün ayrıca yox)
  const myAtts = async L => { try { return Object.fromEntries((await api.listAttU(C.me().username)).map(a => [a.s, a])); } catch (e) { return Object.fromEntries(await Promise.all(L.map(async m => [m.id, await api.getAtt(m.id).catch(() => null)]))); } };
  // həllər ayrıca saxlanır: müəllimə həmişə, şagirdə yalnız cavablar açılanda qoşulur
  const isAdm = () => C.me()?.role === 'admin';
  const bare = Q => Q.map(({ sol, py, ...r }) => r);
  const withSol = async (id, Q) => { let S = {}; try { S = await A0.getSinaqSol(id); } catch (e) { } return Q.map(q => S[q.n] ? { ...q, ...S[q.n] } : q); };
  // qraf matrisləri (sətir və sütun adları eyni olan cədvəl) kağızdakı kimi kvadrat xanalarla göstərilir
  const mxH = h => {
    if (typeof h !== 'string' || !h.includes('<table')) return h;
    const t = document.createElement('template'); t.innerHTML = h; let hit = 0;
    t.content.querySelectorAll('table').forEach(b => {
      const R = [...b.rows], tx = c => (c?.textContent || '').trim(), n = R.length - 1;
      if (n < 3 || R.some(r => r.cells.length !== n + 1) || tx(R[0].cells[0])) return;
      if (!R.slice(1).every((r, i) => tx(r.cells[0]) && tx(r.cells[0]) === tx(R[0].cells[i + 1]))) return;
      b.classList.add('t', 'mtx'); b.style.width = ''; b.style.setProperty('--k', n + 1); hit = 1;
    });
    return hit ? t.innerHTML : h;
  };
  // mötərizədəki qısa düstur və mənfi ədəd sətirdə bölünmür: (4x + 4), (x² – 4), –22
  const nbT = s => s.replace(/(^|[\s([=,:;|])([–−])(?=[\da-z√])/g, '$1$2\u2060').replace(/\((?:[^()<>]|<\/?su[bp]>){1,40}\)/g, m => { const t = m.replace(/<[^>]+>/g, ''); return /[+–−·∗×*=≥≤\/%]|&[lg]t;/.test(t) && /\s/.test(t) && !/[a-zçəğıöşü]{3}/i.test(t) && (m.match(/<su/g) || []).length === (m.match(/<\/su/g) || []).length ? `<span style="white-space:nowrap">${m}</span>` : m; });
  const nbH = h => { if (typeof h !== 'string' || !/[(–−]/.test(h)) return h; let d = 0; return h.split(/(<(?!\/?su[bp]>)[^>]*>)/).map((x, i) => { if (i % 2) { if (/^<(pre|svg|code|style)\b/i.test(x)) d++; else if (/^<\/(pre|svg|code|style)>/i.test(x)) d--; return x; } return d > 0 ? x : nbT(x); }).join(''); };
  const fxH = h => nbH(mxH(h));
  const mxQ = Q => Q.map(q => ({ ...q, h: fxH(q.h), ...(q.o ? { o: q.o.map(fxH) } : {}), ...(q.sol ? { sol: fxH(q.sol) } : {}) }));
  api.getSinaqQ = async id => { const Q = await A0.getSinaqQ(id); return mxQ(isAdm() ? await withSol(id, Q) : bare(Q)); };
  try { Object.keys(localStorage).filter(k => k.startsWith('kpsq_')).forEach(k => localStorage.removeItem(k)); } catch (e) { } // köhnə keşdə həllər vardı
  const L5 = 'ABCDE', l5 = 'abcde', now = () => Date.now() + (A0.skew?.() || 0); // server saatı
  const GR = [['0', '0'], ['1/3', '⅓'], ['1/2', '½'], ['2/3', '⅔'], ['1', '1']];
  const gv = g => g == null ? null : ({ '0': 0, '1/3': 1 / 3, '1/2': .5, '2/3': 2 / 3, '1': 1 })[g];
  const gl = g => (GR.find(x => x[0] === g) || [, '—'])[1];
  const r1 = x => Math.round(x * 10 + 1e-9) / 10, f1 = x => String(r1(x)).replace('.', ',');
  const kind = q => q.t === 'mc' ? 'mc' : q.t === 'photo' ? 'w' : 'k';
  // yazılı sualların nömrələri (28–30, 29 və ya 28, 30) və avtomatik yoxlanan hissənin adı
  const wNo = Q => { const L = Q.filter(q => kind(q) === 'w').map(q => q.n), a = L[0], z = L[L.length - 1]; return L.length > 1 && z - a === L.length - 1 ? `${a}–${z}` : L.join(', '); };
  const aNo = Q => { const n = Q.filter(q => kind(q) !== 'w').length; return Q.slice(0, n).every(q => kind(q) !== 'w') ? '1–' + n : ''; };
  const cleanNum = v => String(v ?? '').trim().replace(/\s+/g, '').replace(',', '.').toLowerCase();
  const setStr = v => [...String(v ?? '')].filter(c => /\w/.test(c)).sort().join('');
  function openOk(k, a, q) {
    if (!k || a == null || a === '') return false;
    if (k.t === 'set') return setStr(a) === setStr(k.v);
    if (k.t === 'match') return Object.keys(k.v).every(r => setStr(a[r]) === setStr(k.v[r]));
    const eq = a => String(k.v).split('|').some(v => cleanNum(a) === cleanNum(v) || (!isNaN(+cleanNum(a)) && cleanNum(a) !== '' && +cleanNum(a) === +cleanNum(v)));
    if (eq(a)) return true; const u = q ? unitNum(a, q.h) : null; return u != null && eq(u); // «320 səhifə»
  }
  // <CTRL>+<V> kimi düymə birləşməsi sətirdə bölünmür
  const keyT = t => E(t).replace(/&lt;[^&<>]{1,9}&gt;(?:\s?\+\s?&lt;[^&<>]{1,9}&gt;)+/g, m => `<bdi style="white-space:nowrap">${m}</bdi>`);
  const empty = (q, a) => a == null || a === '' || (q.t === 'match' && !Object.values(a || {}).some(x => x));
  // bal: NBq = (D − Y/4)·100/33 (≥0), NBa = (K + 2W)·100/33
  function score(Q, key, att) {
    if (att?.tot != null) return { D: 0, Y: 0, B: 0, K: 0, KN: 0, MC: 0, W: 0, WN: 0, part: +att.tot, partMax: 100, total: +att.tot, per: {}, tot: true }; // köhnə sınaq: yalnız yekun bal köçürülüb
    const A = att?.a || {}, per = {}; let D = 0, Y = 0, B = 0, K = 0, KN = 0, W = 0, WN = 0, MC = 0;
    for (const q of Q) {
      const a = A[q.n], k = kind(q);
      if (k === 'mc') { MC++; if (empty(q, a)) { per[q.n] = 0; B++; } else if (key && a === key.mc[q.n]) { per[q.n] = 1; D++; } else { per[q.n] = -1; Y++; } }
      else if (k === 'k') { KN++; if (empty(q, a)) per[q.n] = 0; else if (key && openOk(key.open[q.n], a, q)) { per[q.n] = 1; K++; } else per[q.n] = -1; }
      else { WN++; const g = gv(att?.g?.[q.n]); if (g != null) W += g; per[q.n] = g; }
    }
    return { ...pts({ D, Y, B, K, KN, MC, W, WN }), per };
  }
  function pts(o) {
    const den = o.MC + o.KN + 2 * o.WN || 1, q27 = Math.max(0, o.D - o.Y / 4) * 100 / den, k27 = o.K * 100 / den;
    return { ...o, part: r1(q27 + k27), partMax: r1((o.MC + o.KN) * 100 / den), total: r1(q27 + k27 + 2 * o.W * 100 / den) };
  }
  // cavab açarı olmadan bal: server yalnız "ən azı x düzdürmü?" sualına cavab verir, sayı yarıya bölmə ilə tapılır
  async function serverScore(meta, Q, att) {
    const S = score(Q, null, att), ck = 'kpsc_' + meta.id + '_' + C.me().username, sig = [meta.updated, att.start, att.subAt, att.lateOk, JSON.stringify(att.a)].join('|'), nk = S.KN - Q.filter(q => kind(q) === 'k' && empty(q, att.a?.[q.n])).length;
    let R = null; try { const l = JSON.parse(localStorage.getItem(ck) || 'null'); if (l?.sig === sig) R = l; } catch (e) { }
    if (!R) {
      if (!await A0.chkGe(meta.id, 'd', 0)) return null;
      const find = async (t, hi) => { let lo = 0; while (lo < hi) { const m = Math.ceil((lo + hi) / 2); if (await A0.chkGe(meta.id, t, m)) lo = m; else hi = m - 1; } return lo; };
      const [D, K] = await Promise.all([find('d', S.MC - S.B), find('k', nk)]); R = { sig, D, K };
      try { localStorage.setItem(ck, JSON.stringify(R)); } catch (e) { }
    }
    return { ...pts({ ...S, D: R.D, K: R.K, Y: S.MC - S.B - R.D }), srv: true };
  }
  // sıralama: yalnız balı təsdiqlənmiş (yekun) işlər; bərabər bal — eyni yer
  function buildRank(Q, key, atts) {
    const L = atts.filter(a => a.ok).map(a => ({ u: a.u, g: a.group, t: score(Q, key, a).total }));
    const st = arr => arr.length ? { n: arr.length, avg: r1(arr.reduce((x, y) => x + y.t, 0) / arr.length), max: Math.max(...arr.map(x => x.t)) } : { n: 0, avg: 0, max: 0 };
    const place = (arr, t) => 1 + arr.filter(x => x.t > t).length;
    const G = {}; L.forEach(x => (G[x.g] ||= []).push(x));
    const R = { all: st(L), g: {}, u: {} };
    for (const g in G) R.g[g] = st(G[g]);
    L.forEach(x => R.u[x.u] = { rg: place(G[x.g], x.t) });
    return R;
  }
  const nth = n => n + '-' + (n % 10 ? ['', 'ci', 'ci', 'cü', 'cü', 'ci', 'cı', 'ci', 'ci', 'cu'][n % 10] : n % 100 ? { 10: 'cu', 20: 'ci', 30: 'cu', 40: 'cı', 50: 'ci', 60: 'cı', 70: 'ci', 80: 'ci', 90: 'cı' }[n % 100] : 'cü');
  const deadline = att => att.start + att.dur * 60e3;
  const isDone = att => att && (att.sub || att.ended || now() > deadline(att) + 3 * 60e3);
  const myG = () => C.me().group;
  const canStart = m => (m.groups || []).includes(myG());
  const canReview = m => (m.review || []).includes(myG());
  const canPaper = m => !!m.paper && (m.pg || []).includes(myG()); // kağız sınaq: müəllim nəticəni bu qrupa açıb
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  // sıra: 1–22, 23–27, 28–30 öz aralarında qarışır
  // 1–22, 23–27, 28–30 hər biri yalnız öz qrupu daxilində qarışır
  const makeOrder = Q => { const g = n => n <= 22 ? 0 : n <= 27 ? 1 : 2; return [0, 1, 2].flatMap(k => shuffle(Q.filter(q => g(q.n) === k).map(q => q.n))); };
  const mmss = ms => { ms = Math.max(0, ms); const m = Math.floor(ms / 60e3), s = Math.floor(ms % 60e3 / 1000); return `${m}:${String(s).padStart(2, '0')}`; };
  const ansText = (q, a) => {
    if (empty(q, a)) return '—';
    if (q.t === 'mc') return a; if (q.t === 'set') return [...String(a)].join(', ');
    if (q.t === 'match') return Object.keys(q.L.reduce((o, _, i) => (o[i + 1] = 1, o), {})).map(r => `${r}-${setStr(a[r]) || '?'}`).join('; ');
    return String(a);
  };
  const keyText = (q, key) => { if (!key) return '?'; if (q.t === 'mc') return key.mc[q.n]; const k = key.open[q.n]; if (!k) return '—'; if (k.t === 'set') return [...k.v].join(', '); if (k.t === 'match') return Object.entries(k.v).map(([r, v]) => `${r}-${v}`).join('; '); return String(k.v).split('|')[0]; };
  async function compress(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = url; });
      // yaddaşa qənaət: əl yazısı aydın qalır, şəkil ~150–200 KB olur
      let d = '';
      for (const M of [1400, 1200, 1000]) {
        const s = Math.min(1, M / Math.max(img.width, img.height)), cv = document.createElement('canvas');
        cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s); const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.drawImage(img, 0, 0, cv.width, cv.height);
        for (const q of [.7, .6, .5]) { d = cv.toDataURL('image/jpeg', q); if (d.length <= 260000) return d; }
      }
      return d;
    } finally { URL.revokeObjectURL(url); }
  }
  function zoom(x) { const m = document.createElement('div'); m.className = 'mask sxz'; m.innerHTML = typeof x === 'string' ? `<img src="${x}" alt="">` : x.tagName === 'IMG' ? `<img src="${x.src}" alt="">` : `<div class="sxzs">${x.outerHTML}</div>`; m.onclick = () => m.remove(); document.body.append(m); }
  async function mountPy(root) { if (!root.querySelector('[data-sxpy]')) return; try { await window.kpLoad('py.js'); } catch (e) { toast(e.message); return; } root.querySelectorAll('[data-sxpy]').forEach(d => { if (d.dataset.ok) return; d.dataset.ok = 1; try { window.PY.mount(d, JSON.parse(d.dataset.sxpy)); } catch (e) { d.innerHTML = '<div class="msg bad">Kod açılmadı.</div>'; } }); }
  const solHTML = q => q.sol ? `<details class="sol sxsol"><summary>💡 Həllə bax</summary><div class="sxsolb"><div class="sxsl">${q.sol}</div>${q.py ? `<div class="w" data-sxpy='${E(JSON.stringify({ code: q.py.code, inp: q.py.inp || [], title: 'Addım-addım izlə' }))}'></div>` : ''}</div></details>` : '';

  // sual faylı keşi: eyni versiya yenidən yüklənmir
  const QC = {};
  async function getQ(id, upd) {
    if (QC[id] && QC[id].u === upd) return QC[id].q;
    const adm = isAdm();
    if (!adm) try { const l = JSON.parse(localStorage.getItem('kpq2_' + id) || 'null'); if (l && l.u === upd && upd) { QC[id] = l; return l.q; } } catch (e) { }
    const q = await api.getSinaqQ(id); QC[id] = { u: upd, q };
    if (!adm) try { localStorage.setItem('kpq2_' + id, JSON.stringify(QC[id])); } catch (e) { }
    return q;
  }
  let ML = null; const metaList = async (fresh) => (!fresh && ML && now() - ML.t < 20e3) ? ML.l : (ML = { t: now(), l: await api.listSinaq() }).l;
  const ring = (p, sz = 120, sw = 10, col = 'var(--blue)') => { const r = (sz - sw) / 2, c = 2 * Math.PI * r; return `<svg class="sxring" width="${sz}" height="${sz}" viewBox="0 0 ${sz} ${sz}"><circle cx="${sz / 2}" cy="${sz / 2}" r="${r}" stroke="var(--pan2)" stroke-width="${sw}" fill="none"/><circle class="sxrp" cx="${sz / 2}" cy="${sz / 2}" r="${r}" stroke="${col}" stroke-width="${sw}" fill="none" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c}" data-off="${c * (1 - Math.max(0, Math.min(1, p)))}" transform="rotate(-90 ${sz / 2} ${sz / 2})"/></svg>`; };
  const animRing = root => requestAnimationFrame(() => root.querySelectorAll('.sxrp').forEach(c => c.style.strokeDashoffset = c.dataset.off));
  function countUp(el, to) { if (!el) return; const t0 = performance.now(), d = 900; const f = t => { const k = Math.min(1, (t - t0) / d), v = to * (1 - Math.pow(1 - k, 3)); el.textContent = f1(v); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }

  // seriya → il → №
  const SER = [['kagiz', 'Aylıq sınaqlar', '📅'], ['qebul', 'Qəbullar', '🎓'], ['dim', 'DİM sınaqları', '📝'], ['model', 'DİM model sınaqları', '📄'], ['otk', 'OTK', '🏛'], ['array', 'A+', '🧮'], ['s20', '20 Sınaq', '📘'], ['ozel', 'Özəl sınaqlar', '⭐']];
  const serOf = m => SER.some(x => x[0] === m.series) ? m.series : 'ozel';
  const yearOf = m => +m.year || 0;
  const byYear = L => { const Y = {}; L.forEach(m => (Y[yearOf(m)] ||= []).push(m)); return Object.keys(Y).map(Number).sort((a, b) => b - a).map(y => [y, Y[y].sort((a, b) => (a.no ?? 99) - (b.no ?? 99) || (a.order ?? 0) - (b.order ?? 0))]); };
  const serChips = (L, cur, attr, all) => `<div class="sxser">${SER.filter(([k]) => k !== 'kagiz').filter(([k]) => all || L.some(m => serOf(m) === k)).map(([k, t, ic]) => `<button ${attr}="${k}" class="${k === cur ? 'on' : ''}">${all ? '' : `<span>${ic}</span>`}${t}<small>${L.filter(m => serOf(m) === k).length}</small></button>`).join('')}</div>`;
  const yrTabs = (S, key, ser, attr, render) => { const Y = byYear(S).reverse(); if (!Y.length) return ''; let c = +localStorage.getItem(key + '_' + ser); if (!Y.some(([y]) => y === c)) c = Y[Y.length - 1][0]; const cur = Y.find(([y]) => y === c); return `<div class="sxyt">${Y.map(([y, arr]) => `<button ${attr}="${y}" class="${y === c ? 'on' : ''}">${y || 'İlsiz'}<small>${arr.length} sınaq</small></button>`).join('')}</div><div class="xgrid">${cur[1].map(render).join('')}</div>`; };
  // Özəl: sinif (10/11) → növ (MSİ/ÜSİ) → №
  const OZC = [['10', '10-cu sinif'], ['11', '11-ci sinif']], OZT = [['msi', 'MSİ'], ['usi', 'ÜSİ']];
  const clsOf = m => ['10', '11'].includes(String(m.cls)) ? String(m.cls) : '', typOf = m => ['msi', 'usi'].includes(m.typ) ? m.typ : '';
  const sortNo = a => a.sort((x, y) => (yearOf(y) - yearOf(x)) || (x.no ?? 99) - (y.no ?? 99) || (x.order ?? 0) - (y.order ?? 0));
  const CLSD = ['ozel', 'otk', 'array', 'kagiz'];
  // il (tədris ili) sətri — OTK, Array, Özəl bölmələrində ən yuxarıda
  const xseg = (lab, items) => `<div class="xseg"><small>${lab}</small><div class="xsegb">${items.join('')}</div></div>`;
  const xbtn = (attr, v, on, t, n) => `<button ${attr}="${v}" class="${on ? 'on' : ''}" ${n || on ? '' : 'disabled'}>${t}<i>${n}</i></button>`;
  // yaddaşdakı seçim bu ildə boşdursa, içində sınaq olan ilk bölmə açılır
  const pick = (list, cur, has, d) => { const ok = list.some(([k]) => k === cur); if (ok && has(cur)) return cur; const f = list.find(([k]) => has(k)); return f ? f[0] : ok ? cur : d; };
  const yTop = (S, key, attr, ser) => { const Y = [...new Set(S.map(yearOf))].sort((a, b) => a - b); let y = +(localStorage.getItem(key + '_y_' + ser) ?? NaN); if (!Y.includes(y)) y = Y[Y.length - 1]; return { y, html: Y.length > 1 || (Y[0] && attr !== 'data-syr') ? xseg('Tədris ili', Y.map(v => xbtn(attr, `y:${ser}:${v}`, v === y, v || 'İlsiz', S.filter(m => yearOf(m) === v).length))) : '' }; };
  const segIf = (attr, n, h) => attr === 'data-syr' && n < 2 ? '' : h, fil = h => h ? `<div class="xfil">${h}</div>` : '';
  const ozTabs = (S0, key, attr, render, ser = 'ozel') => {
    const YT = yTop(S0, key, attr, ser), S = S0.filter(m => yearOf(m) === YT.y);
    const cl = [...OZC, ...(S.some(m => !clsOf(m)) ? [['', 'Sinifsiz']] : [])];
    const c = pick(cl, localStorage.getItem(key + '_ozc_' + ser) ?? '10', k => S.some(m => clsOf(m) === k), '10');
    const SC = S.filter(m => clsOf(m) === c);
    const tl = [...OZT, ...(SC.some(m => !typOf(m)) ? [['', 'Digər']] : [])];
    const t = pick(tl, localStorage.getItem(key + '_ozt_' + ser + c) ?? 'msi', k => SC.some(m => typOf(m) === k), 'msi');
    const ST = sortNo(SC.filter(m => typOf(m) === t));
    return fil(YT.html + segIf(attr, cl.filter(([k]) => S.some(m => clsOf(m) === k)).length, xseg('Sinif', cl.map(([k, l]) => xbtn(attr, `c:${ser}:${k}`, k === c, l, S.filter(m => clsOf(m) === k).length))))
      + segIf(attr, tl.filter(([k]) => SC.some(m => typOf(m) === k)).length, xseg('Növ', tl.map(([k, l]) => xbtn(attr, `t:${ser}${c}:${k}`, k === t, l, SC.filter(m => typOf(m) === k).length)))))
      + (ST.length ? `<div class="xgrid">${ST.map(render).join('')}</div>` : '<div class="empty">Bu bölmədə hələ sınaq yoxdur.</div>');
  };
  const TYPED = ['s20'];
  const tyTabs = (S0, key, ser, attr, render) => {
    const YT = yTop(S0, key, attr, ser), S = sortNo(S0.filter(m => yearOf(m) === YT.y));
    const tl = [...OZT, ...(S.some(m => !typOf(m)) ? [['', 'Növsüz']] : [])];
    const t = pick(tl, localStorage.getItem(key + '_ty_' + ser) ?? 'msi', k => S.some(m => typOf(m) === k), 'msi');
    const ST = S.filter(m => typOf(m) === t);
    return fil(YT.html + segIf(attr, tl.filter(([k]) => S.some(m => typOf(m) === k)).length, xseg('Növ', tl.map(([k, l]) => xbtn(attr, `n:${ser}:${k}`, k === t, l, S.filter(m => typOf(m) === k).length)))))
      + (ST.length ? `<div class="xgrid">${ST.map(render).join('')}</div>` : '<div class="empty">Bu bölmədə hələ sınaq yoxdur.</div>');
  };
  const grpTabs = (S, key, ser, attr, render) => CLSD.includes(ser) ? ozTabs(S, key, attr, render, ser) : TYPED.includes(ser) ? tyTabs(S, key, ser, attr, render) : (S.length ? yrTabs(S, key, ser, attr, render) : '<div class="empty">Bu bölmədə hələ sınaq yoxdur.</div>');
  const tabSet = (key, ser, v) => { if (v.startsWith('y:')) { const [, sr, y] = v.split(':'); localStorage.setItem(key + '_y_' + sr, y); } else if (v.startsWith('c:')) { const [, sr, c] = v.split(':'); localStorage.setItem(key + '_ozc_' + sr, c); } else if (v.startsWith('n:')) { const [, sr, t] = v.split(':'); localStorage.setItem(key + '_ty_' + sr, t); } else if (v.startsWith('t:')) { const [, sc, t] = v.split(':'); localStorage.setItem(key + '_ozt_' + sc, t); } else localStorage.setItem(key + '_' + ser, v); };
  const pickSer = (L, key) => { let c = localStorage.getItem(key); if (!L.some(m => serOf(m) === c)) c = (SER.find(([k]) => k !== 'kagiz' && L.some(m => serOf(m) === k)) || [L.length ? 'kagiz' : 'ozel'])[0]; return c; };

  // ================= ŞAGİRD =================
  let SN = null;
  async function mySinaqs() { const l = await metaList(true); return l.filter(m => m.paper ? canPaper(m) : canStart(m) || canReview(m)).sort((a, b) => (b.order ?? 0) - (a.order ?? 0)); }
  // ---------- 80+ lövhəsi və təzə nəticə ----------
  const myCls = () => (/^\s*(1[01])(?=\D|$)/.exec(C.gName(myG()) || '') || [])[1] || '', clsT = c => OZC.find(([k]) => k === c)?.[1] || '', ayT = d => d ? AYL[new Date(d).getMonth()] + ' ' + new Date(d).getFullYear() : '';
  const topList = async () => { const c = myCls(); return ((await api.getRank('_top').catch(() => null))?.L || []).filter(x => x.p?.length).sort((x, y) => (y.c === c) - (x.c === c)); };
  const topHTML = (x, n, sh) => `<div class="utop"><p>${E([sh ? '' : clsT(x.c), x.t, sh ? ayT(x.d) : ''].filter(Boolean).join(', '))}</p><ol>${(n ? x.p.slice(0, n) : x.p).map((p, i, A) => `<li><i>${A.findIndex(z => z.b === p.b) + 1}</i><span><b>${E(p.n)}</b><small>${E(p.g)}</small></span><em>${f1(p.b)}</em></li>`).join('')}</ol></div>`;
  async function topPage() {
    C.setMode(false); app.innerHTML = '<p style="padding:40px 0;color:var(--mut)">Yüklənir…</p>'; const L = await topList(), K = [...new Set(L.map(x => x.c || ''))];
    app.innerHTML = `<div class="fade utpg"><div class="ah"><h2>80+ toplayanlar</h2><button class="btn g" data-lib><i class="bk"></i>Geri</button></div>${K.map(c => `${K.length > 1 ? `<h3 class="uth">${c ? c + (c === '10' ? '-cu' : '-ci') + ' siniflər' : 'Digər'}</h3>` : ''}${L.filter(x => (x.c || '') === c).map(x => topHTML(x, 0, true)).join('')}`).join('') || '<div class="empty">Hələ 80 və yuxarı nəticə yoxdur.</div>'}</div>`;
  }
  // siyahıda hələ görünməmiş açıq sınaqlar (telefonda qeyd olunur)
  const seenS = () => { try { return new Set(JSON.parse(localStorage.getItem('kp_sxseen_' + C.me().username) || '[]')); } catch (e) { return new Set(); } }, unseen = L => { const S = seenS(); return L.filter(m => !m.paper && canStart(m) && !S.has(m.id)); }, markSeen = L => { try { localStorage.setItem('kp_sxseen_' + C.me().username, JSON.stringify(L.filter(m => !m.paper).map(m => m.id))); } catch (e) { } };
  const newRes = m => m.pubAt > now() - 30 * 864e5 && !localStorage.getItem(seenK(m.id));
  const seenK = id => 'kp_seenp_' + id + '_' + C.me().username;
  // son 30 gündə açılan, şagirdin hələ baxmadığı nəticə
  async function freshPaper(L) { const m = L.filter(m => m.paper && newRes(m)).sort((a, b) => b.pubAt - a.pubAt)[0]; if (!m) return null; try { return await api.getAtt(m.id) ? { id: m.id, t: m.title } : (localStorage.setItem(seenK(m.id), '0'), null); } catch (e) { return null; } }
  const pb = a => a.tot ?? a.b ?? null;
  let MKB = null;
  async function studentList(el) {
    MKB = null;
    el.innerHTML = '<div class="skl"></div><div class="skl"></div>';
    let L; try { L = await mySinaqs(); } catch (e) { el.innerHTML = `<div class="err">${E(e.message)}</div>`; return; }
    const atts = L.length ? await myAtts(L) : {}, AY = L.filter(m => m.paper && atts[m.id]).sort((x, y) => (y.date || 0) - (x.date || 0) || (y.no ?? 0) - (x.no ?? 0)); L = L.filter(m => !m.paper);
    L.forEach(m => { const a = atts[m.id]; if (a && isDone(a) && !a.sub && !a.late) sendLate(m.id, a); });
    // aylıq (kağız) və ümumi (saytda yazılan) sınaqlar ayrıdır; yarımçıq sınaq varsa, ümumi açılır
    const NEW = L.filter(m => canStart(m) && !atts[m.id]).length, RUN = L.some(m => atts[m.id] && !isDone(atts[m.id]));
    let ser = pickSer(L, 'kp_ser'), UN = unseen(L).length, big = RUN ? 'u' : AY.some(newRes) ? 'a' : UN ? 'u' : localStorage.getItem('kp_sxb') || (AY.length ? 'a' : 'u'), RKS = null; markSeen(L); const NR = new Set(AY.filter(newRes).map(m => m.id));
    const card = m => {
      const a = atts[m.id]; let st, cls = '';
      if (!a) st = canStart(m) ? `<b class="sxb sgo">Başla ➜</b> · ${m.nq || 30} sual · ${m.dur} dəq` : 'Bağlıdır';
      else if (!isDone(a)) { st = `<b class="sxb run">Davam edir</b> · ${mmss(deadline(a) - now())} qalıb`; cls = ' run'; }
      else st = a.ok ? '<b class="sxb ok">Yekun bal hazırdır</b>' : '<b class="sxb">Təhvil verilib</b> · yazılı hissə yoxlanılır';
      return `<button class="kc sxc${cls}" data-s="${E(m.id)}"><span class="ic sx">${m.no ? `<small>№</small>${E(m.no)}` : '📝'}</span><span><h3>${E(m.title)}</h3><small>${st}${canReview(m) && a ? ' · 💡 cavablar açıqdır' : ''}</small></span></button>`;
    };
    // balların sütunları: köhnədən yeniyə
    const trend = () => { const P = AY.filter(m => atts[m.id].ok && pb(atts[m.id]) != null).slice(0, 8).reverse(); return P.length < 2 ? '' : `<div class="umt"><h3>Balların</h3><div>${P.map(m => { const v = pb(atts[m.id]); return `<button data-s="${E(m.id)}" aria-label="${E(m.title)}: ${f1(v)} bal"><em>${f1(v)}</em><i style="height:${Math.max(3, Math.round(v * 1.1))}px"></i><small>${E(m.title.replace(/\s*№\s*/, ' '))}</small></button>`; }).join('')}</div></div>`; };
    const place = m => { const R = RKS?.[m.id], a = atts[m.id], me = R?.u?.[a.u], g = R?.g?.[a.group]; return a.ok && me && g?.n > 1 ? { p: me.rg, n: g.n } : null; };
    const monthly = () => {
      if (AY.some(newRes)) { AY.forEach(m => localStorage.setItem(seenK(m.id), '1')); document.querySelector('#unav .unb')?.remove(); } // bal siyahıda göründü, rəqəm sönür
      const top = '<button class="u80" data-lov><b>80+ toplayanlar</b><small>80 və yuxarı bal toplayanlara bax</small></button>'; if (!AY.length) return '<div class="empty">Hələ aylıq sınaq nəticən yoxdur.<br>Müəllim açanda burada görünəcək.</div>' + top;
      const f = AY.find(m => atts[m.id].ok), w = f && place(f);
      return `${w ? `<button class="uyer" data-s="${E(f.id)}"><small>Son sınaq: ${E(f.title)}</small><b>${nth(w.p)} yer</b><em>qrupundakı ${w.n} nəfər arasında</em></button>` : ''}${top}${trend()}<div class="uay">${AY.map(m => { const a = atts[m.id], p = place(m), v = pb(a); return `<button data-s="${E(m.id)}"><span><b>${E(m.title)}${NR.has(m.id) ? '<i>Yeni</i>' : ''}</b><small>${[ayT(m.date), a.ok ? (p ? `qrupda ${nth(p.p)} yer` : '') : 'yazılı hissə yoxlanılır'].filter(Boolean).join(', ')}</small></span><em>${a.ok && v != null ? f1(v) : '…'}</em></button>`; }).join('')}</div>`;
    };
    const general = () => !L.length ? '<div class="empty">Hələ sizə sınaq açılmayıb.</div>' : '<div id="mkb"></div>' + serChips(L, ser, 'data-ser') + grpTabs(L.filter(m => serOf(m) === ser), 'kp_yr', ser, 'data-syr', card);
    const draw = () => {
      el.innerHTML = `<div class="ubig" role="tablist">${[['a', 'Aylıq sınaqlar', 0], ['u', 'Ümumi sınaqlar', NEW]].map(([k, t, n]) => `<button role="tab" aria-selected="${big === k}" data-big="${k}" class="${big === k ? 'on' : ''}">${t}${n ? `<i>${n}</i>` : ''}</button>`).join('')}</div>${big === 'a' ? monthly() : general()}`;
      const mk = el.querySelector('#mkb'); if (mk) { if (MKB) mk.innerHTML = MKB; else mistakesBadge(mk).then(() => MKB = el.querySelector('#mkb')?.innerHTML || ''); }
      if (big === 'a' && !RKS && AY.length) Promise.all(AY.slice(0, 12).map(m => api.getRank(m.id).catch(() => null))).then(R => { RKS = Object.fromEntries(AY.slice(0, 12).map((m, i) => [m.id, R[i]])); if (big === 'a' && el.isConnected) draw(); });
      el.querySelectorAll('[data-big]').forEach(b => b.onclick = () => { big = b.dataset.big; localStorage.setItem('kp_sxb', big); draw(); });
      el.querySelectorAll('[data-lov]').forEach(b => b.onclick = () => location.hash = 'lovhe');
      el.querySelectorAll('[data-syr]').forEach(b => b.onclick = () => { tabSet('kp_yr', ser, b.dataset.syr); draw(); });
      el.querySelectorAll('[data-ser]').forEach(b => b.onclick = () => { ser = b.dataset.ser; localStorage.setItem('kp_ser', ser); draw(); });
      el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => location.hash = 's-' + b.dataset.s);
    };
    draw();
  }

  // telefonda qalan (serverə çatmamış) cavablar
  const lkey = id => 'kps_' + id + '_' + C.me().username;
  const lread = (id, att) => { try { const l = JSON.parse(localStorage.getItem(lkey(id)) || 'null'); return l && l.start === att.start ? l : null; } catch (e) { return null; } };
  const lclear = id => { try { localStorage.removeItem(lkey(id)); } catch (e) { } };
  const lunsent = (id, att) => { const l = lread(id, att), P = {}; if (l) for (const n of l.p || Object.keys(l.a || {})) if (JSON.stringify(l.a[n]) !== JSON.stringify(att.a?.[n])) P[n] = l.a[n]; return P; };
  // vaxt bitəndən sonra çatan cavablar: bala avtomatik düşmür, müəllim qərar verir
  async function sendLate(id, att) {
    if (att.sub || att.late) { lclear(id); return att; }
    const P = lunsent(id, att); if (!Object.keys(P).length) return att;
    try { await api.lateAtt(id, P); lclear(id); return { ...att, late: P, lateAt: now() }; } catch (e) { return att; }
  }
  const denied = e => e?.code === 'permission-denied' || /Vaxt/.test(e?.message || '');
  async function exam(id) {
    C.setMode(false); clearInterval(SN?.tm); SN?.cleanup?.();
    app.innerHTML = '<p style="padding:40px 0;color:var(--mut)">Sınaq yüklənir…</p>';
    try {
      if (C.me().role === 'admin') return preview(id);
      let [L, att] = await Promise.all([metaList(), api.getAtt(id)]);
      const meta = L.find(m => m.id === id) || await A0.sinaqMeta(id); if (!meta) throw new Error('Sınaq tapılmadı.');
      if (!att && meta.paper) throw new Error('Bu sınaqda sənin nəticən yoxdur.');
      if (!att) { if (!canStart(meta)) throw new Error('Bu sınaq sizə açıq deyil.'); getQ(id, meta.updated).catch(() => { }); return intro(meta); }
      const Q = await getQ(id, meta.updated);
      if (att.sub) { lclear(id); return result(meta, Q, att); }
      // bitib-bitmədiyini telefonun saatı yox, server deyir
      try { att = await api.pingAtt(id); }
      catch (e) {
        if (!denied(e)) throw new Error('Serverə çatmaq olmadı. İnterneti yoxlayıb yenidən aç — cavabların telefonda saxlanılıb.');
        att = await api.getAtt(id); if (!att.sub) att = await sendLate(id, att);
        return result(meta, Q, { ...att, ended: true, ok: att.ok || meta.nw === 0 });
      }
      run(meta, Q, att);
    } catch (e) { app.innerHTML = `<div class="empty">${E(e.message)}<br><br><button class="btn" data-lib>◀ Geri</button></div>`; }
  }
  function intro(meta) {
    app.innerHTML = `<div class="card sxin fade"><div class="sxhero"><div class="sxhic">📝</div><h2>${E(meta.title)}</h2><p>Ümumi sınaq imtahanı formatında</p></div>
    <div class="sxinfo"><div><b>${meta.nq || 30}</b><small>sual</small></div><div><b>${meta.dur}</b><small>dəqiqə</small></div><div><b>100</b><small>bal</small></div></div>
    <ul class="sxrules"><li><b>1–22</b> — qapalı suallar (A–E). 4 səhv cavab 1 düz cavabı aparır, boş buraxmaq olar.</li>${meta.nw === 0 ? `<li><b>23–${meta.nq || 30}</b> — açıq suallar: cavabı yaz və ya seç.</li>` : meta.nw < 3 ? `<li><b>23–${meta.nq || 30}</b> — açıq suallar: cavabı yaz və ya seç. ${meta.nw === 1 ? 'Biri yazılıdır' : 'İkisi yazılıdır'}: həlli kağızda yaz, <b>şəklini çək</b> və yüklə.</li>` : `<li><b>23–27</b> — açıq suallar: cavabı yaz və ya seç.</li><li><b>28–30</b> — həlli kağızda yaz, <b>şəklini çək</b> və yüklə.</li>`}<li>«Başla»ya basan kimi vaxt gedir. Proqramı bağlasan da vaxt dayanmır.</li><li>Cavabların avtomatik yadda saxlanılır. Vaxt bitəndə sınaq özü təhvil verilir.</li></ul>
    <button class="go" id="sxgo">Başla</button><button class="btn g" data-lib style="margin-top:10px;width:100%">◀ Geri</button></div>`;
    $('#sxgo').onclick = async () => {
      if (!await ask(`<b>${E(meta.title)}</b> başlasın? Vaxt (${meta.dur} dəq) dərhal gedəcək.`, 'Başla', false)) return;
      const b = $('#sxgo'); busy(b, true);
      try { const Q = await getQ(meta.id, meta.updated); let att = await api.startAtt(meta.id, meta.dur, makeOrder(Q)); try { att = await api.pingAtt(meta.id); } catch (e) { } run(meta, Q, att); }
      catch (e) { busy(b, false); toast(e.message); }
    };
  }

  function run(meta, Q, att) {
    const id = meta.id, O = att.o?.length ? att.o : Q.map(q => q.n), QN = Object.fromEntries(Q.map(q => [q.n, q]));
    const L0 = lread(id, att), DT = new Set(); // DT: hələ serverə çatmamış cavabların nömrələri
    let A = { ...(att.a || {}) };
    if (L0?.p) L0.p.forEach(n => { A[n] = L0.a[n]; DT.add(String(n)); }); // telefondakı göndərilməmiş cavab daha yenidir
    else if (L0) Object.keys(L0.a || {}).forEach(n => { if (!(n in A)) { A[n] = L0.a[n]; DT.add(String(n)); } });
    let ex = (att.ex || []).map(x => ({ ...x })), lv = att.lv || 0, alw = att.alw || 0, camAt = 0, bk = null, bkT = 0, exT = null, qAt = 0, qStay = 0; const QS = Object.fromEntries(Object.entries({ ...(att.qt || {}) }).map(([k, v]) => [k, [...v]])), LIM = +meta.lim || 0, saveEx = () => api.markLeave?.(id, { lv, ex }).catch(() => { });
    // vaxt yalnız sual ekranda açıq olanda sayılır; 3 saniyədən qısa baxış "dəfə" sayılmır
    const qAcc = () => { if (!qAt) return; const s = Math.max(0, (Date.now() - qAt) / 1000), n = O[pos], v = (QS[n] ||= [0, 0]); v[0] += s; if (qStay < 3 && qStay + s >= 3) v[1]++; qStay += s; qAt = Date.now(); };
    const qStop = () => { qAcc(); qAt = 0; }, qGo = () => { if (!qAt && !ended) qAt = Date.now(); };
    const qOut = () => { qAcc(); return Object.fromEntries(Object.entries(QS).map(([k, v]) => [k, [Math.round(v[0]), v[1]]])); };
    if (L0?.qt) for (const [k, v] of Object.entries(L0.qt)) if (Array.isArray(v) && v[0] > (QS[k]?.[0] || 0)) QS[k] = [...v];
    let pos = 0, saveT = null, fl = null, net = 'ok', IM = {}, warned = false, ended = false, wantSub = !!L0?.sub, pinged = Date.now();
    const left = () => deadline(att) - now();
    const me0 = SN = { id };
    app.innerHTML = `<div class="sxbar"><div class="sxclock"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.5" fill="none" stroke="var(--pan2)" stroke-width="4"/><circle id="sxcr" cx="18" cy="18" r="15.5" fill="none" stroke="var(--blue)" stroke-width="4" stroke-linecap="round" stroke-dasharray="97.4" transform="rotate(-90 18 18)"/></svg><b id="sxt">--:--</b></div><div class="sxmid"><span id="sxpc" class="sxpc"></span><div class="sxpb"><i id="sxpbi"></i></div><span id="sxs" class="sxsv"></span></div><button class="btn" id="sxsub">Təhvil ver</button></div>
      <div class="sxnav" id="sxnav"></div><div id="sxq" class="fade"></div>
      <div class="sxpn"><button class="btn g" id="sxp">◀ Əvvəlki</button><button class="btn" id="sxn">Növbəti ▶</button></div>`;
    const local = () => { try { localStorage.setItem(lkey(id), JSON.stringify({ start: att.start, a: A, p: [...DT], qt: qOut(), ...(wantSub ? { sub: 1 } : {}) })); } catch (e) { } };
    const status = () => { const s = $('#sxs'); if (!s) return; s.className = 'sxsv ' + net; s.textContent = net === 'ok' ? '✓ yadda saxlanılıb' : net === 'wait' ? 'saxlanılır…' : '⚠ internet yoxdur — cavablar telefonda saxlanılır'; };
    // növbə ilə: əvvəlki yazı serverə çatmamış yenisi göndərilmir
    function flush() {
      clearTimeout(saveT); if (fl || ended || !DT.size) return;
      const ks = [...DT], p = Object.fromEntries(ks.map(n => [n, A[n]]));
      net = navigator.onLine === false ? 'off' : 'wait'; status();
      const slow = setTimeout(() => { net = 'off'; status(); }, 6000);
      fl = Promise.resolve(api.saveAns(id, p, qOut())).then(() => { ks.forEach(n => { if (JSON.stringify(A[n]) === JSON.stringify(p[n])) DT.delete(n); }); if (!ended) local(); net = DT.size ? 'wait' : 'ok'; }, () => { net = 'off'; })
        .then(() => { clearTimeout(slow); fl = null; status(); if (DT.size && !ended && SN === me0) saveT = setTimeout(flush, net === 'off' ? 4000 : 300); });
    }
    const setA = (n, v) => { if (bk && bk.q === n && !bk.c && Date.now() - bkT < 60e3) { bk.c = 1; clearTimeout(exT); exT = setTimeout(saveEx, 1500); } A[n] = v; DT.add(String(n)); local(); if (net !== 'off') net = 'wait'; status(); clearTimeout(saveT); saveT = setTimeout(flush, 700); drawNav(); };
    function drawNav() {
      const dn = O.filter(n => { const q = QN[n]; return q.t === 'photo' ? (IM[n] || []).length : !empty(q, A[n]); }).length;
      const pc = $('#sxpc'); if (pc) { pc.textContent = `${dn} / ${O.length} cavablandı`; $('#sxpbi').style.width = dn / O.length * 100 + '%'; }
      $('#sxnav').innerHTML = O.map((n, i) => { const q = QN[n], done = q.t === 'photo' ? (IM[n] || []).length : !empty(q, A[n]); return `<button data-i="${i}" class="${i === pos ? 'qcur' : ''} ${done ? 'dn' : ''} q-${kind(q)}">${i + 1}</button>`; }).join('');
      $('#sxnav').querySelectorAll('[data-i]').forEach(b => b.onclick = () => go(+b.dataset.i));
    }
    function go(i) { const d = i > pos ? 1 : -1; if (i !== pos) { qAcc(); qStay = 0; } pos = Math.max(0, Math.min(O.length - 1, i)); draw(d); drawNav(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    function draw(dir) {
      const n = O[pos], q = QN[n], a = A[n], k = kind(q);
      const tag = k === 'mc' ? 'QAPALI' : k === 'k' ? 'AÇIQ' : 'YAZILI · ŞƏKİL';
      let body = '';
      if (q.t === 'mc') body = `<div class="sxo">${q.o.map((o, i) => `<button data-v="${L5[i]}" class="${a === L5[i] ? 'on' : ''}"><b>${L5[i]}</b><span>${o}</span></button>`).join('')}</div>${a ? '<button class="sxclr" id="sxclr">✕ Cavabı sil (boş burax)</button>' : ''}`;
      else if (q.t === 'num') body = `<label class="sxlbl">Cavabın:</label><input class="sel sxinp" id="sxin" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" value="${E(a ?? '')}" placeholder="cavabı yaz"><p class="sxun" id="sxun" hidden>Vahid yazma, yalnız ədəd yaz.</p>`;
      else if (q.t === 'set') body = `<label class="sxlbl">Düzgün olanların hamısını seç:</label><div class="sxset${q.items.some(t => /<\/\w+>/.test(t)) ? ' cd' : ''}">${q.items.map((t, i) => { const v = String(i + 1); return `<button data-v="${v}" class="${String(a || '').includes(v) ? 'on' : ''}"><b>${v}.</b><span>${keyT(t)}</span><i></i></button>`; }).join('')}</div>`;
      else if (q.t === 'match') body = `<div class="mtq"><div class="mtc">${q.L.map((t, i) => `<p><b>${i + 1}.</b> ${RH(t)}</p>`).join('')}</div><div class="mtc">${q.R.map((t, i) => `<p><b>${l5[i]}.</b> ${RH(t)}</p>`).join('')}</div></div><div class="mtg">${q.L.map((_, r) => `<div class="mtr"><b>${r + 1} –</b>${q.R.map((_, c) => `<button data-r="${r + 1}" data-c="${l5[c]}" class="${String(a?.[r + 1] || '').includes(l5[c]) ? 'on' : ''}">${l5[c]}</button>`).join('')}</div>`).join('')}</div>`;
      else body = `<div class="sxph"><p class="sxlbl">Həlli kağızda yaz, <b>aydın şəklini çək</b> və yüklə (bir neçə şəkil ola bilər):</p><div class="sxth" id="sxth"></div><label class="btn sxup">📷 Şəkil əlavə et<input type="file" accept="image/*" id="sxf" hidden multiple></label></div>`;
      $('#sxq').innerHTML = `<div class="card sxcard ${dir ? (dir > 0 ? 'sin-r' : 'sin-l') : ''}"><div class="sxhd"><span class="sxn">${pos + 1}</span><span class="sxtag q-${k}">${tag}</span><span class="mt">${pos + 1} / ${O.length}</span></div><div class="sxqt">${q.h}</div>${body}</div>`;
      $('#sxq').querySelectorAll('.sxqt .qimg,.sxqt .qsvg').forEach(i => i.onclick = () => zoom(i));
      $('#sxp').disabled = pos === 0; $('#sxn').textContent = pos === O.length - 1 ? 'Sona çatdın ✓' : 'Növbəti ▶'; $('#sxn').disabled = pos === O.length - 1;
      if (q.t === 'mc') { $('#sxq').querySelectorAll('.sxo button').forEach(b => b.onclick = () => { setA(n, b.dataset.v); $('#sxq').querySelectorAll('.sxo button').forEach(x => x.classList.toggle('on', x === b)); if (!$('#sxclr')) draw(); }); const c = $('#sxclr'); if (c) c.onclick = () => { setA(n, ''); draw(); }; }
      if (q.t === 'num') { const i = $('#sxin'), un = () => $('#sxun').hidden = !hasUnit(i.value, q.h); i.oninput = () => { setA(n, i.value.trim()); un(); }; i.onchange = () => { const u = unitNum(i.value, q.h); if (u != null) { i.value = u; setA(n, u); un(); } }; un(); }
      if (q.t === 'set') $('#sxq').querySelectorAll('.sxset button').forEach(b => b.onclick = () => { const s = new Set(String(A[n] || '')); s.has(b.dataset.v) ? s.delete(b.dataset.v) : s.add(b.dataset.v); setA(n, [...s].sort().join('')); b.classList.toggle('on'); });
      if (q.t === 'match') $('#sxq').querySelectorAll('.mtr button').forEach(b => b.onclick = () => { const m = { ...(A[n] || {}) }, r = b.dataset.r, s = new Set(String(m[r] || '')); s.has(b.dataset.c) ? s.delete(b.dataset.c) : s.add(b.dataset.c); m[r] = [...s].sort().join(''); setA(n, m); b.classList.toggle('on'); });
      if (q.t === 'photo') { drawTh(n); $('.sxup').onclick = () => { camAt = Date.now(); }; $('#sxf').onchange = e => { const l = ex.at(-1); if (l?.k === 'p' && e.target.files.length) { l.f = 1; if (l.d != null) saveEx(); } upload(n, [...e.target.files]); }; }
    }
    function drawTh(n) {
      const el = $('#sxth'); if (!el) return; const L = IM[n] || [];
      el.innerHTML = L.length ? L.map(x => `<div class="sxim ${x.up ? 'up' : ''}"><img src="${x.d}" alt="">${x.up ? '<span class="spin"></span>' : `<button data-x="${E(x.id)}" title="Sil">✕</button>`}</div>`).join('') : '<p class="mt">Hələ şəkil yüklənməyib.</p>';
      el.querySelectorAll('img').forEach(i => i.onclick = () => zoom(i));
      el.querySelectorAll('[data-x]').forEach(b => b.onclick = async () => { if (!await ask('Bu şəkil silinsin?', 'Sil')) return; try { await api.delImg(b.dataset.x); IM[n] = IM[n].filter(x => x.id !== b.dataset.x); drawTh(n); drawNav(); } catch (e) { toast(e.message); } });
    }
    async function upload(n, files) {
      for (const f of files.slice(0, 4)) {
        if ((IM[n] || []).length >= 4) { toast('Hər suala ən çox 4 şəkil.'); break; }
        let d; try { d = await compress(f); } catch (e) { toast('Şəkil açılmadı.'); continue; }
        const tmp = { id: 't' + now(), d, up: true }; (IM[n] ||= []).push(tmp); drawTh(n);
        try { tmp.id = await api.addImg(id, n, d); tmp.up = false; toast('Şəkil yükləndi ✓'); }
        catch (e) { IM[n] = IM[n].filter(x => x !== tmp); toast('Yüklənmədi: ' + e.message); }
        if (O[pos] === n) drawTh(n); drawNav();
      }
    }
    async function submit(auto) {
      if (ended) return; qStop(); ended = true; clearInterval(me0.tm); clearTimeout(saveT); me0.cleanup?.(); wantSub = true; local();
      const here = () => SN === me0, nap = t => new Promise(r => setTimeout(r, t));
      const guard = e => { e.preventDefault(); e.returnValue = ''; }; addEventListener('beforeunload', guard);
      app.innerHTML = '<div class="card sxres" id="sxwait"><span class="spin" style="border-color:var(--pan2);border-top-color:var(--blue);width:34px;height:34px"></span><h2 style="margin-top:12px">Təhvil verilir…</h2><p class="mt" id="sxwt"></p></div>';
      const slow = setTimeout(() => { const w = $('#sxwt'); if (w) w.innerHTML = '⚠ <b>İnternet zəifdir və ya yoxdur.</b><br>Cavabların telefonda saxlanılıb, internet gələn kimi özü göndəriləcək. Səhifəni bağlama.'; }, 5000);
      let fin = null;
      for (;;) {
        try { await api.submitAtt(id, Object.fromEntries([...DT].map(n => [n, A[n]])), qOut()); lclear(id); break; }
        catch (e) {
          let f = null; try { f = await api.getAtt(id); } catch (_) { }
          if (f?.sub) { lclear(id); fin = f; break; }
          if (f && denied(e)) { fin = { ...(await sendLate(id, f)), ended: true, ok: f.ok || meta.nw === 0 }; break; }
          await nap(4000);
        }
      }
      clearTimeout(slow); removeEventListener('beforeunload', guard);
      if (!here()) return;
      if (auto) toast('Vaxt bitdi — sınaq təhvil verildi.');
      if (!fin) fin = await api.getAtt(id).catch(() => ({ ...att, a: A, sub: true }));
      if (here()) result(meta, Q, fin);
    }
    $('#sxp').onclick = () => go(pos - 1); $('#sxn').onclick = () => go(pos + 1);
    $('#sxsub').onclick = async () => {
      const blank = O.filter(n => { const q = QN[n]; return q.t === 'photo' ? !(IM[n] || []).length : empty(q, A[n]); }).map(n => O.indexOf(n) + 1);
      if (await ask(`${blank.length ? `<b>${blank.length}</b> sual cavabsızdır (${blank.slice(0, 12).join(', ')}${blank.length > 12 ? '…' : ''}).<br>` : 'Bütün suallar cavablandırılıb.<br>'}Təhvil verdikdən sonra cavabları dəyişmək olmaz. Təhvil verilsin?`, 'Təhvil ver', false)) submit(false);
    };
    let tk = 0;
    const tick = () => { if (++tk % 5 === 0) local(); const ms = left(), t = $('#sxt'); if (!t) { clearInterval(SN.tm); return; } t.textContent = mmss(ms); const cr = $('#sxcr'); if (cr) { cr.style.strokeDashoffset = 97.4 * (1 - Math.max(0, ms) / (att.dur * 60e3)); cr.style.stroke = ms < 5 * 60e3 ? 'var(--bad)' : 'var(--blue)'; } t.className = ms < 5 * 60e3 ? 'lo' : ''; if (ms < 5 * 60e3 && !warned) { warned = true; toast('5 dəqiqə qaldı!'); } if (ms <= 0) submit(true); };
    // qoruma: seçmə/kopyalama/uzun basma bağlı; proqramdan çıxanda suallar gizlənir və çıxış sayılır
    let cov = null, opn = null, lkT = null;
    document.body.classList.add('sxlock');
    const stop = e => { if (SN?.id === id && document.body.classList.contains('sxlock')) e.preventDefault(); };
    document.addEventListener('contextmenu', stop); document.addEventListener('copy', stop); document.addEventListener('dragstart', stop);
    const cover = h => { if (!cov) { cov = document.createElement('div'); cov.className = 'sxcov'; document.body.append(cov); } qStop(); cov.onclick = null; cov.innerHTML = `<div>🔒${h}</div>`; };
    const uncover = () => { cov?.remove(); cov = null; qGo(); };
    const locked = () => EX.locked({ lv, alw }, LIM);
    const lock = () => { // limit dolub: müəllim icazə verənə və ya sınağı bitirənə qədər gözləyir
      cover('<b>Sınaq dayandırıldı</b><small>Sınaqdan çox çıxmısan. Davam etmək üçün müəllimin icazəsi lazımdır.<br>İcazə verilən kimi sınaq özü açılacaq. Vaxt dayanmır.</small>'); flush(); clearTimeout(lkT);
      const poll = async () => {
        if (ended || SN !== me0) return; const f = await api.getAtt(id).catch(() => null); if (ended || SN !== me0) return;
        if (f?.sub) { ended = true; clearInterval(me0.tm); clearTimeout(saveT); me0.cleanup?.(); lclear(id); toast('Müəllim sınağı bitirdi.'); return result(meta, Q, f); }
        if (f && f.alw > alw) { alw = f.alw; if (!locked()) { uncover(); toast('Müəllim icazə verdi, davam et ✓'); return; } }
        lkT = setTimeout(poll, 8000);
      };
      lkT = setTimeout(poll, 3000);
    };
    // qayıdanda çıxışın müddəti yazılır; kamera açmaq çıxış sayılmır
    const close = () => {
      const x = opn; opn = null; if (!x) return; x.d = Math.max(0, Math.round((now() - x.t) / 1000));
      if (x.k === 'p' && x.d >= EX.CAM) { x.k = 'x'; x.m = 1; }
      const real = x.k === 'x' && x.d >= EX.MIN; if (real) { lv++; if (!x.m) { bk = x; bkT = Date.now(); } } saveEx();
      if (locked()) return lock(); if (x.k === 'p') return qGo();
      const n = lv - alw;
      cover(real ? `<b>Sınaqdan ${EX.dur(x.d)} çıxdın</b><small>${LIM ? `${n}-${n === 3 || n === 4 ? 'cü' : 'ci'} xəbərdarlıq. ${LIM}-${LIM === 3 ? 'cüdə' : 'cidə'} sınaq dayanacaq.<br>` : ''}Bu, müəllimə görünür. Davam etmək üçün toxun.</small>` : '<b>Sınaq gizlədildi</b><small>Davam etmək üçün toxun.</small>');
      cov.onclick = uncover;
    };
    const hide = () => {
      if (ended || opn || (cov && !cov.onclick)) return; const p = camAt && Date.now() - camAt < 60e3; camAt = 0; qStop(); local(); if (!p) cover('<b>Sınaq gizlədildi</b>');
      opn = { t: now(), q: O[pos], k: p ? 'p' : 'x' }; if (ex.length < 80) { ex.push(opn); saveEx(); }
    };
    const show = () => { if (document.visibilityState === 'visible') close(); };
    const vis = () => {
      if (document.visibilityState === 'hidden') return hide(); show();
      if (!ended && Date.now() - pinged > 30e3) { pinged = Date.now(); api.pingAtt(id).catch(() => { }); } // saatı serverlə yenidən tutuşdur
    };
    document.addEventListener('visibilitychange', vis);
    SN.cleanup = () => { document.body.classList.remove('sxlock'); document.removeEventListener('contextmenu', stop); document.removeEventListener('copy', stop); document.removeEventListener('dragstart', stop); document.removeEventListener('visibilitychange', vis); removeEventListener('online', onl); clearTimeout(lkT); clearTimeout(exT); cov?.remove(); };
    { const l = ex.at(-1); if (l && l.d == null) { opn = l; close(); } else if (locked()) lock(); } // səhifəni bağlayıb qayıdanda da çıxış sayılır
    const onl = () => flush();
    SN.tm = setInterval(tick, 1000); tick();
    addEventListener('online', onl);
    status(); draw(); drawNav(); if (!cov && document.visibilityState === 'visible') qGo();
    api.listImg(id).then(L => { L.forEach(x => (IM[x.q] ||= []).push({ id: x.id, d: x.d })); drawNav(); const q = QN[O[pos]]; if (q.t === 'photo') drawTh(q.n); }).catch(() => { });
    if (wantSub) submit(false); else flush();
  }

  async function result(meta, Q, att) {
    clearInterval(SN?.tm); SN?.cleanup?.(); C.setMode(false);
    const rev = canReview(meta); let key = null, S = null; if (meta.paper) try { localStorage.setItem(seenK(meta.id), '1'); } catch (e) { }
    if (att.tot != null) S = score(Q, null, att); else if (!rev) try { S = await serverScore(meta, Q, att); } catch (e) { }
    if (!S) { key = await api.getSinaqKey(meta.id); S = score(Q, key, att); }
    const has = !!key || !!S.srv || !!S.tot;
    const sc = att.ok ? S.total : S.part, mx = att.ok ? 100 : S.partMax;
    const RK = att.ok ? await api.getRank(meta.id) : null, me = RK?.u?.[att.u], gs = RK?.g?.[att.group];
    app.innerHTML = `<div class="card sxres fade"><h2>${E(meta.title)}</h2>
    ${has ? `<div class="sxscore">${ring(sc / mx, 170, 14, att.ok ? 'var(--ok)' : 'var(--blue)')}<div><b id="sxsc">0</b><small>/ ${f1(mx)} bal</small><em>${att.ok ? 'Yekun bal' : (aNo(Q) ? aNo(Q) + ' üzrə ilkin bal' : 'İlkin bal')}</em></div></div>${att.ok ? '' : `<div class="msg">✍ Yazılı hissə (sual ${wNo(Q)}) müəllim tərəfindən yoxlanılır. Təsdiqdən sonra yekun bal burada görünəcək.</div>`}
    ${S.tot ? '' : `<div class="sxst"><div class="ok"><b>${S.D}</b><small>qapalı düz</small></div><div class="bad"><b>${S.Y}</b><small>qapalı səhv</small></div><div><b>${S.B}</b><small>boş</small></div><div class="ok"><b>${S.K}/${S.KN}</b><small>açıq düz</small></div>${att.ok && S.WN ? `<div class="ok"><b>${String(r1(S.W)).replace('.', ',')}/${S.WN}</b><small>yazılı</small></div>` : ''}</div>`}`
        : '<div class="msg">Sınaq təhvil verildi. Nəticə tezliklə görünəcək.</div>'}
    ${att.late && att.lateOk == null ? '<div class="msg">⏰ İnternet kəsildiyi üçün bəzi cavabların vaxtdan sonra çatdı. Onların sayılıb-sayılmayacağına müəllim baxacaq.</div>' : ''}
    ${me && gs?.n > 1 ? `<div class="sxrank"><div class="sxpl"><b>${nth(me.rg)} yer</b><em>qrupundakı ${gs.n} nəfər arasında</em></div><div><b>${f1(gs.avg)}</b><em>qrup ortalaması</em></div><div><b>${f1(gs.max)}</b><em>qrupda ən yüksək</em></div></div><p class="mt" style="font-size:12px;margin:6px 0 0">Qrupda balı təsdiqlənənlər sayılır. Qalanları yoxlandıqca yerin dəyişə bilər.</p>` : ''}
    ${rev && key && !S.tot ? '<div id="sxex"></div>' : ''}
    ${S?.tot ? '' : meta.paper ? (rev && key ? pTab(Q, key, att, S) : '<p class="mt" style="margin-top:12px">Düzgün cavablar bütün qruplar yazıb qurtarandan sonra açılacaq.</p>') : rev ? '<button class="go" id="sxrv">💡 Suallara, cavablara və həllərə bax</button>' : '<p class="mt" style="margin-top:12px">Suallar və düzgün cavablar bütün qruplar yazıb qurtarandan sonra açılacaq.</p>'}
    <button class="btn g" data-lib style="margin-top:10px;width:100%">◀ Ana səhifə</button></div>`;
    if (has) { animRing(app); countUp($('#sxsc'), sc); }
    const b = $('#sxrv'); if (b) b.onclick = () => review(meta, Q, att, key, S);
    const xb = $('#sxex'); if (xb) {
      const full = !!att.ok, [ls, mine] = await Promise.all([metaList().catch(() => []), api.listAttU(att.u).catch(() => [])]), pv = full ? await prevOf(meta, att, ls, mine) : null; if (!xb.isConnected) return;
      xb.innerHTML = exCard({ name: 'Bu sınağın təhlili', sub: `${E(att.name || C.me().name)} · ${E(meta.title)}`, me: 'Sən', Q, S, a: att, full, gs, prev: pv && { t: pv.t, d: r1(S.total - pv.v) } }) + `<button class="btn g exp" style="width:100%;margin-top:10px">${C.ico('down')}Şəkil kimi yüklə</button>`;
      let QS = null, IM = null; if (!meta.paper) xb.querySelectorAll('[data-xq]').forEach(c => c.onclick = async () => { QS ||= await withSol(meta.id, Q); IM ||= await api.listImg(meta.id).catch(() => []); const q = QS.find(x => x.n === +c.dataset.xq); qModal(q, att.a?.[q.n], key, S.per[q.n], IM.filter(x => x.q === q.n), att.g?.[q.n]); });
      xb.querySelector('.exp').onclick = async e => { const t = e.currentTarget; busy(t, true); try { await savePng(xb.querySelector('.exa'), `${meta.title} - təhlil`); } catch (er) { toast(er.message); } busy(t, false); };
    }
  }
  // kağız sınağın cavabları: kartda nə rənglənibsə, düzgün cavabla yan-yana
  const pTab = (Q, key, att, S) => `<h4 class="exh" style="margin-top:18px">Cavabların</h4><div class="tw"><table class="t ptab"><tr><th>№</th><th>Düzgün</th><th>Sənin</th><th></th></tr>${Q.map(q => { const w = kind(q) === 'w', p = S.per[q.n]; return `<tr><td>${q.n}</td><td>${w ? 'yazılı' : E(keyText(q, key))}</td><td>${w ? (att.g?.[q.n] != null ? gl(att.g[q.n]) + ' bal' : '—') : E(ansText(q, att.a?.[q.n]))}</td><td>${w ? '' : p === 1 ? '<b class="okc">✓</b>' : p === -1 ? '<b class="badc">✗</b>' : ''}</td></tr>`; }).join('')}</table></div>`;
  async function review(meta, Q, att, key, S) {
    const IMG = await api.listImg(meta.id).catch(() => []); Q = await withSol(meta.id, Q);
    let only = false;
    const draw = () => {
      const list = Q.filter(q => !only || S.per[q.n] !== 1);
      app.innerHTML = `<div class="ah"><h2>${E(meta.title)}</h2><button class="btn g" data-lib>◀</button></div>
      <div class="seg" style="margin-bottom:12px"><button class="${only ? '' : 'on'}" data-f="0">Hamısı</button><button class="${only ? 'on' : ''}" data-f="1">Yalnız səhv və boş</button></div>
      ${list.map(q => rvCard(q, att.a?.[q.n], key, S.per[q.n], IMG.filter(x => x.q === q.n), att.g?.[q.n])).join('') || '<div class="empty">Səhv sual yoxdur 🎉</div>'}`;
      app.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { only = b.dataset.f === '1'; draw(); });
      app.querySelectorAll('.qimg,.sxqt .qsvg,.sxim img').forEach(i => i.onclick = () => zoom(i));
      app.querySelectorAll('details.sxsol').forEach(d => d.ontoggle = () => d.open && mountPy(d));
    };
    draw();
  }
  // kod və ya fiqur olan bənd; düstur: ⟦…⟧ sətirdə bölünmür, ⟨surət¦məxrəc⟩ kəsr, √⟨…⟩ kök
  function RH(t) {
    return /^<(pre|svg) /.test(t) ? t : E(t).replace(/&lt;(\/?)(sub|sup)&gt;/g, '<$1$2>').replace(/&lt;i&gt;([a-z])&lt;\/i&gt;/g, '<i>$1</i>')
      .replace(/√⟨([^⟨⟩]*)⟩/g, '<span class="mrt"><svg viewBox="0 0 12 20" preserveAspectRatio="none"><path d="M0 12l3-1.6 3.4 8.4L11.4.8H12"/></svg><span>$1</span></span>').replace(/⟨([^⟨⟩¦]*)¦([^⟨⟩]*)⟩/g, '<span class="mfr"><span>$1</span><span>$2</span></span>').replace(/⟦([^⟦⟧]*)⟧/g, '<span class="mnw">$1</span>');
  }
  function rvCard(q, a, key, p, imgs = [], g, who = 'sən') {
    const T3 = who !== 'sən';
    const k = kind(q), mark = k === 'w' ? (g != null ? `<span class="sxm ok">${gl(g)} bal</span>` : '<span class="sxm">yoxlanılır</span>') : p === 1 ? '<span class="sxm ok">✓ düz</span>' : p === -1 ? '<span class="sxm bad">✗ səhv</span>' : '<span class="sxm">boş</span>';
    let body = '';
    if (q.p && k !== 'w') body = `<div class="sxans"><div>${T3 ? 'Şagirdin cavabı' : 'Sənin cavabın'}: <b class="${p === 1 ? 'okc' : 'badc'}">${E(ansText(q, a))}</b></div><div>Düzgün cavab: <b class="okc">${E(keyText(q, key))}</b></div></div>`;
    else if (q.p) body = '';
    else if (q.t === 'mc') body = `<div class="sxo sxrv">${q.o.map((o, i) => { const v = L5[i], ok = key?.mc[q.n] === v, mine = a === v; return `<div class="${ok ? 'ok' : mine ? 'bad' : ''}"><b>${v}</b><span>${o}</span>${mine ? `<em>${T3 ? 'cavabı' : 'sənin'}</em>` : ''}</div>`; }).join('')}</div>`;
    else if (k === 'k') body = `<div class="sxans"><div>${T3 ? 'Şagirdin cavabı' : 'Sənin cavabın'}: <b class="${p === 1 ? 'okc' : 'badc'}">${E(ansText(q, a))}</b></div><div>Düzgün cavab: <b class="okc">${E(keyText(q, key))}</b></div></div>${q.t === 'set' ? `<ol class="qol">${q.items.map(t => `<li>${keyT(t)}</li>`).join('')}</ol>` : ''}${q.t === 'match' ? `<div class="mtq"><div class="mtc">${q.L.map((t, i) => `<p><b>${i + 1}.</b> ${RH(t)}</p>`).join('')}</div><div class="mtc">${q.R.map((t, i) => `<p><b>${l5[i]}.</b> ${RH(t)}</p>`).join('')}</div></div>` : ''}`;
    else body = imgs.length ? `<div class="sxth">${imgs.map(x => `<div class="sxim"><img src="${x.d}" alt=""></div>`).join('')}</div>` : '<p class="mt">Şəkil yüklənməyib.</p>';
    return `<div class="card sxcard sxrv ${p === 1 ? 'okb' : p === -1 ? 'badb' : ''}"><div class="sxhd"><span class="sxn">${q.n}</span>${mark}</div><div class="sxqt">${q.h}</div>${body}${solHTML(q)}</div>`;
  }

  // ================= BİR SINAĞIN TƏHLİLİ =================
  // bölmə üzrə: yalnız qiymətləndirilmiş suallar sayılır
  function secStat(Q, S, a) {
    const T = {};
    Q.forEach(q => { const w = kind(q) === 'w', g = w ? gv(a?.g?.[q.n]) : null; if ((w && g == null) || topicOf(q) === '0') return; const t = (T[topicOf(q)] ||= { n: 0, c: 0, L: [] }), p = w ? g : S.per[q.n]; t.n++; t.c += w ? g : p === 1 ? 1 : 0; t.L.push({ n: q.n, p }); });
    return Object.entries(T).map(([k, t]) => ({ k, ...t, p: Math.round(t.c / t.n * 100) })).sort((x, y) => y.p - x.p || y.n - x.n);
  }
  function secGroup(Q, key, atts) { const T = {}; atts.forEach(a => secStat(Q, score(Q, key, a), a).forEach(x => { const t = (T[x.k] ||= { n: 0, c: 0, q: x.L.length }); t.n += x.n; t.c += x.c; t.q = Math.max(t.q, x.L.length); })); return Object.entries(T).map(([k, t]) => ({ k, q: t.q, p: Math.round(t.c / t.n * 100) })).sort((x, y) => y.p - x.p || y.q - x.q); }
  const pcol = p => p >= 70 ? 'var(--ok)' : p >= 40 ? '#d9a400' : 'var(--bad)';
  const pcot = p => p >= 70 ? 'var(--ok)' : p >= 40 ? 'light-dark(#8a6500,#e8bd4a)' : 'var(--bad)';
  const dq = x => String(r1(x)).replace('.', ',');
  // güclü ≥ 70%, zəif < 70%; bir suallıq bölməyə ad verilmir
  const secHead = (L, many) => { const M = L.filter(x => (x.q ?? x.n) >= 2), g = M.filter(x => x.p >= 70).slice(0, 4), z = M.filter(x => x.p < 70).sort((x, y) => x.p - y.p).slice(0, 4), li = (A, t) => A.length ? `<ul>${A.map(x => `<li><span>${E(TOPICS[x.k])}</span><b>${x.p}%</b></li>`).join('')}</ul>` : `<p>${t}</p>`;
    return `<div class="exs"><div class="g"><h4>Güclü bölmələr</h4>${li(g, 'Hələlik yoxdur.')}</div><div class="z"><h4>${many ? 'Zəif bölmələr' : 'Zəif, təkrar etməli'}</h4>${li(z, 'Zəif bölmə görünmür.')}</div></div>`; };
  function exCard({ name, sub, me, Q, S, a, full, gs, sec, prev }) {
    const L = secStat(Q, S, a), GP = Object.fromEntries((sec || []).map(x => [x.k, x.p])), sc = full ? S.total : S.part, bar = (l, v, c) => `<div><span>${l}</span><span class="sxdb"><i style="width:${v}%;background:${c}"></i></span><b>${f1(v)}</b></div>`;
    const ch = x => `<button data-xq="${x.n}" class="${x.p === -1 || (x.p < .5 && x.p > 0) ? 'y' : x.p === 0 && kind(Q.find(q => q.n === x.n)) === 'w' ? 'y' : x.p === 0 ? 'b' : 'h'}" title="Sual ${x.n}">${x.n}</button>`;
    return `<section class="exa"><header><div><h3>${E(name)}</h3><small>${sub}</small></div><div class="exb"><b>${f1(sc)}</b><small>${full ? '/ 100 bal' : `/ ${f1(S.partMax)} bal, yazılı hissə hələ yoxlanmayıb`}</small>${prev ? `<em class="${prev.d >= 0 ? 'up' : 'dn'}">${prev.d > 0 ? '+' : prev.d < 0 ? '−' : ''}${f1(Math.abs(prev.d))} bal</em><small>əvvəlki: ${E(prev.t)}</small>` : ''}</div></header>
      ${L.length ? secHead(L) : ''}
      ${full && gs?.n > 1 ? `<h4 class="exh">Qrupla müqayisə</h4><div class="sccmp">${bar(me, sc, 'var(--blue)')}${bar('Qrup ortası', gs.avg, '#8a8f98')}${bar('Qrupun ən yaxşısı', gs.max, 'var(--ok)')}</div>` : ''}
      ${L.length ? '' : '<!--'}<h4 class="exh">Bölmələr</h4><div class="exl">${L.map(x => { const bad = x.L.filter(i => i.p !== 1); return `<div class="exr"><span class="t">${E(TOPICS[x.k])}</span><b style="color:${pcot(x.p)}">${x.n} sualdan ${dq(x.c)} düz</b><span class="sxdb"><i style="width:${Math.max(2, x.p)}%;background:${pcol(x.p)}"></i>${GP[x.k] != null ? `<u style="left:${GP[x.k]}%"></u>` : ''}</span>${bad.length ? `<span class="exc">${bad.map(ch).join('')}</span>` : ''}</div>`; }).join('')}</div>
      <p class="exn"><span><i class="y"></i>səhv</span><span><i class="b"></i>boş</span>${L.some(x => x.L.some(i => i.p >= .5 && i.p < 1)) ? '<span><i class="h"></i>yarımçıq</span>' : ''}${sec ? '<span><i class="u"></i>qrupun ortası</span>' : ''}${Q[0]?.p ? '' : '<span class="nx">Nömrəyə toxun: sual və həlli açılır.</span>'}</p>${L.length ? '' : '-->'}</section>`;
  }
  // sual pəncərəsi (sual, cavab, düzgün cavab, həll)
  function qModal(q, a, key, p, imgs, g, who) {
    const m = document.createElement('div'); m.className = 'mask qmk'; m.innerHTML = `<div class="qmod" role="dialog" aria-modal="true" aria-label="Sual ${q.n}"><button class="qmx" aria-label="Bağla">✕</button><p class="mt qmt">${E(TOPICS[topicOf(q)])}</p>${rvCard(q, a, key, p, imgs, g, who)}</div>`;
    const esc = e => { if (e.key === 'Escape') close(); }, close = () => { m.remove(); removeEventListener('keydown', esc); removeEventListener('hashchange', close); };
    m.onclick = e => { if (e.target === m || e.target.closest('.qmx')) close(); }; addEventListener('keydown', esc); addEventListener('hashchange', close); document.body.append(m); m.querySelector('.qmx').focus();
    m.querySelectorAll('.qimg,.sxqt .qsvg,.sxim img').forEach(i => i.onclick = () => zoom(i)); m.querySelectorAll('details.sxsol').forEach(d => d.ontoggle = () => d.open && mountPy(d));
  }
  async function savePng(node, name) {
    if (!window.html2canvas) await new Promise((r, j) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'; s.onload = r; s.onerror = () => j(new Error('Şəkil modulu yüklənmədi (internet?)')); document.head.append(s); });
    node.classList.add('png'); try { const cv = await window.html2canvas(node, { backgroundColor: getComputedStyle(document.body).backgroundColor, scale: 2, useCORS: true }); const a = document.createElement('a'); a.href = cv.toDataURL('image/png'); a.download = name + '.png'; a.click(); } finally { node.classList.remove('png'); }
  }
  // eyni növ sınaqdan əvvəlkinin balı
  async function prevOf(meta, att, L, mine) {
    try {
      const P = mine.filter(x => x.ok && x.s !== meta.id && x.start < att.start).map(x => ({ x, m: L.find(m => m.id === x.s) })).filter(o => o.m && serOf(o.m) === serOf(meta) && typOf(o.m) === typOf(meta) && (isAdm() || canReview(o.m) || (o.x.tot != null && canPaper(o.m)))).sort((p, q) => q.x.start - p.x.start)[0];
      if (!P) return null; if (P.x.tot != null) return { t: P.m.title, v: +P.x.tot }; const [Q, key] = await Promise.all([getQ(P.m.id, P.m.updated), api.getSinaqKey(P.m.id)]); if (!key) return null;
      return { t: P.m.title, v: score(Q, key, P.x).total };
    } catch (e) { return null; }
  }

  // ================= MÜƏLLİM =================
  async function preview(id) {
    const [Q, key] = await Promise.all([api.getSinaqQ(id), api.getSinaqKey(id)]);
    const meta = await A0.sinaqMeta(id).catch(() => null) || { title: id };
    app.innerHTML = `<div class="ah"><h2>${E(meta.title)}</h2><button class="btn g" onclick="location.hash='admin-x'"><i class="bk"></i>Geri</button></div><p class="mt">Müəllim baxışı: düzgün cavablar yaşıl, həllər açıla bilir.</p>${Q.map(q => rvCard(q, null, key, 0, [], null).replace(/<span class="sxm">(boş|yoxlanılır)<\/span>/, '')).join('')}`;
    app.querySelectorAll('.qimg,.sxqt .qsvg').forEach(i => i.onclick = () => zoom(i));
    app.querySelectorAll('details.sxsol').forEach(d => d.ontoggle = () => d.open && mountPy(d));
  }
  async function adminView(el, tab) {
    if (tab === 'x~nv') return queue(el);
    if (tab === 'x~an') return groupAn(el);
    if (tab === 'x~sn') return recent(el);
    const pk = tab.match(/^x~k([necoi])(?:\.([a-z0-9-]+))?$/); if (pk) return (await paper()).view(el, pk[1], pk[2]);
    const m = tab.match(/^x-([a-z0-9-]+?)(?:~(.+))?$/);
    if (m && m[2]) return grade(el, m[1], m[2]);
    if (m) return results(el, m[1]);
    return adminList(el);
  }
  // ---------- kağız sınaqlar ----------
  let PP = null; const paper = async () => PP ||= (await import('./kagiz.js?v=130')).initPaper({ ...C, api, E, toast, ask, busy, score, kind, f1, gl, gv, GR, TOPICS, keyText, ansText, zoom, rankOf: afterPaper, OZC, OZT });
  // nəticə yazılandan, qrup açılandan və ya açar dəyişəndən sonra: sıralama və 80+ lövhəsi
  async function afterPaper(m, D) {
    const [Q, key, A] = D || await Promise.all([api.getSinaqQ(m.id), api.getSinaqKey(m.id), api.listAtt(m.id, true)]);
    // bal işin özündə də saxlanır: şagirdin siyahısında dərhal görünsün
    for (const a of A) if (a.ok && a.tot == null) { const b = score(Q, key, a).total; if (a.b !== b) { await api.gradeAtt(m.id, a.u, { b }); a.b = b; } }
    await api.setRank(m.id, buildRank(Q, key, A)); await board(m, A.filter(a => a.ok && (m.pg || []).includes(a.group)).map(a => ({ n: a.name || a.u, g: C.gName(a.group), b: score(Q, key, a).total })));
  }
  // lövhə: sinaqRank/_top — bütün şagirdlər oxuyur, yalnız 80 və yuxarı bal düşür
  async function board(m, L) {
    const T = (await api.getRank('_top')) || { L: [] }, p = m.top === false ? [] : L.filter(x => x.b >= 80).sort((x, y) => y.b - x.b || x.n.localeCompare(y.n, 'az'));
    const N = [...(p.length ? [{ id: m.id, c: clsOf(m), t: m.title, d: m.date || m.updated || 0, p }] : []), ...(T.L || []).filter(x => x.id !== m.id)].sort((x, y) => y.d - x.d).slice(0, 12);
    if (JSON.stringify(N) !== JSON.stringify(T.L || [])) await api.setRank('_top', { L: N });
  }
  const PK = { f: ['pg', 'review'], n: ['Nəticə', 'Cavablar'], save: async (id, p) => { if (p.pg?.length) p = { ...p, pubAt: now() }; await api.updateSinaq(id, p); const m = (await api.listSinaq()).find(x => x.id === id); if (p.pg) await afterPaper({ ...m, ...p }); }, say: (t, on) => t === 't' ? (on ? 'Düzgün cavablar açıldı' : 'Cavablar bağlandı') : on ? 'Nəticə şagirdlərə açıldı' : 'Nəticə bağlandı', note: 'Nəticəni açanda şagird balını görür, 80 və yuxarı toplayanlar lövhəyə düşür. Cavabları bütün qruplar yazıb qurtarandan sonra açın.' };
  const paperOpen = (m, pg) => PK.save(m.id, { pg });
  const AYL = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'İyun', 'İyul', 'Avqust', 'Sentyabr', 'Oktyabr', 'Noyabr', 'Dekabr'];
  const PT = { ...PK, one: true, note: 'Nəticəni açanda şagird balını görür, 80 və yuxarı toplayanlar lövhəyə düşür.' };
  const itemP = s => `<div class="it xit xpp" data-id="${E(s.id)}"><div class="xno"><small>№</small>${E(s.no || '–')}</div><div class="xti"><b>${E(s.title)}</b><small>${s.date ? (s.tot ? AYL[new Date(s.date).getMonth()] + ' ' + new Date(s.date).getFullYear() : new Date(s.date).toLocaleDateString('ru-RU')) + ' · ' : ''}${s.tot ? 'yalnız yekun ballar' : s.nq + ' sual' + (s.nw ? '' : ', tam avtomatik')}</small></div>
      <div data-xacc></div>
      <div class="xac">${s.tot ? '' : `<a class="btn g" href="#admin-x~kc.${E(s.id)}">${C.ico('card')}Kartlar</a><a class="btn" href="#admin-x~ko.${E(s.id)}">${C.ico('cam')}Yoxla</a>`}<a class="btn g" href="#admin-x-${E(s.id)}">${C.ico('chart')}Nəticələr</a><button class="ib" data-tog aria-expanded="${XOPEN.has(s.id)}" title="Ayarlar" aria-label="Ayarlar">${C.ico('gear')}</button><button class="ib r" data-del title="Sil" aria-label="Sil">${C.ico('bin')}</button></div>
      <div class="xset" ${XOPEN.has(s.id) ? '' : 'hidden'}><label class="mt cnsw"><input type="checkbox" data-topsw ${s.top === false ? '' : 'checked'}><span><b>80+ lövhəsi</b><br>80 və yuxarı bal toplayanları bütün şagirdlər görür.</span></label>${s.tot ? '' : `<a class="btn g" href="#admin-x~ke.${E(s.id)}" style="margin-top:10px">${C.ico('pen')}Ad və cavab açarı</a>`}</div></div>`;
  // aylıq sınaqlar: süzgəc yoxdur, sinif başlıqları altında, təzədən köhnəyə; keçmiş tədris illəri yığılıb
  const monList = (L, item) => {
    if (!L.length) return '<div class="empty">Hələ aylıq sınaq yoxdur.</div>'; const Y = [...new Set(L.map(yearOf))].sort((a, b) => b - a);
    const yr = y => ['10', '11', ''].map(c => [c, L.filter(m => yearOf(m) === y && clsOf(m) === c).sort((p, q) => (q.date || 0) - (p.date || 0) || (q.no ?? 0) - (p.no ?? 0))]).filter(x => x[1].length).map(([c, M]) => `<h3 class="snd">${c === '10' ? '10-cu siniflər' : c ? '11-ci siniflər' : 'Digər'}</h3><div class="xgrid">${M.map(item).join('')}</div>`).join('');
    return Y.map((y, i) => i ? `<details class="xold"><summary>${y - 1}/${String(y).slice(2)} tədris ili</summary>${yr(y)}</details>` : yr(y)).join('');
  };
  const XOPEN = new Set(JSON.parse(sessionStorage.getItem('kp_xopen') || '[]'));
  let QB = '';
  async function adminList(el, LC) {
    if (+localStorage.getItem('sx_purge') < Date.now() - 864e5) { localStorage.setItem('sx_purge', Date.now()); api.purgeImgs(60).then(n => n && toast(`${n} köhnə şəkil silindi (60 gündən çox)`)).catch(() => { }); }
    const L = LC || (await api.listSinaq()).sort((a, b) => (b.order ?? 0) - (a.order ?? 0)), sy = scrollY;
    let aser = SER.some(([k]) => k === localStorage.getItem('kp_aser')) ? localStorage.getItem('kp_aser') : pickSer(L, 'kp_aser'); const mon = aser === 'kagiz'; if (!mon) localStorage.setItem('kp_agen', aser);
    const XK = { f: ['groups', 'review'], n: ['Sınaq', 'Cavablar'], save: (id, p) => api.updateSinaq(id, p), say: (t, on) => t === 't' ? (on ? 'Cavablar və həllər açıldı' : 'Cavablar bağlandı') : on ? 'Sınaq açıldı' : 'Sınaq bağlandı', note: 'Cavabları bütün qruplar yazıb qurtarandan sonra açın.' };
    const item = s => `<div class="it xit" data-id="${E(s.id)}"><div class="xno"><small>№</small>${E(s.no || '–')}</div><div class="xti"><b>${E(s.no ? s.title.replace(new RegExp(`\\s*[–-]?\\s*№\\s*${+s.no}$`), '') : s.title)}</b><small>${s.nq || 30} sual · ${s.dur} dəq${s.nw === 0 ? ' · avtomatik bal' : ''}${s.ai ? ' · AI yoxlaması' : ''}${s.lim ? ` · limit ${s.lim} çıxış` : ''} · ${new Date(s.updated || 0).toLocaleDateString('az-AZ')}</small></div>
      <div data-xacc></div>
      <div class="xac"><a class="btn g" href="#admin-x-${E(s.id)}">${C.ico('chart')}Nəticələr</a><button class="ib" data-v title="Bax" aria-label="Bax">${C.ico('eye')}</button><button class="ib" data-tog aria-expanded="${XOPEN.has(s.id)}" title="Ayarlar" aria-label="Ayarlar">${C.ico('gear')}</button><button class="ib r" data-del title="Sil" aria-label="Sil">${C.ico('bin')}</button></div>
      <div class="xset" ${XOPEN.has(s.id) ? '' : 'hidden'}>
      <label class="mt" style="display:flex;align-items:center;gap:6px;margin-top:10px">Müddət<input class="sel" data-dur type="number" min="10" max="240" value="${s.dur}" style="width:76px">dəq</label><label class="mt" style="display:flex;align-items:center;gap:6px;margin-top:10px">Sınaqdan çıxanda<select class="sel" data-lim style="width:auto"><option value="0">yalnız qeyd et</option>${[2, 3, 5].map(n => `<option value="${n}" ${+s.lim === n ? 'selected' : ''}>${n} çıxışdan sonra dayandır</option>`).join('')}</select></label>${s.nw === 0 ? '' : `<label class="mt cnsw"><input type="checkbox" data-aisw ${s.ai ? 'checked' : ''}><span><b>AI yoxlaması</b><br>Yandıranda yazılı sualları yoxlayanda "AI ilə yoxla" düyməsi görünür. Bal yenə sizin təsdiqinizlə çıxır.</span></label>`}
      <div class="sxmeta"><label>Bölmə<select class="sel" data-ser2>${SER.filter(([k]) => k !== 'kagiz').map(([k, t]) => `<option value="${k}" ${serOf(s) === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>${TYPED.includes(serOf(s)) ? `<label>Növ<select class="sel" data-typ><option value="">—</option>${OZT.map(([k, l]) => `<option value="${k}" ${typOf(s) === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>` : ''}${CLSD.includes(serOf(s)) ? `<label>Sinif<select class="sel" data-cls><option value="">—</option>${OZC.map(([k, l]) => `<option value="${k}" ${clsOf(s) === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label><label>Növ<select class="sel" data-typ><option value="">—</option>${OZT.map(([k, l]) => `<option value="${k}" ${typOf(s) === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>` : ''}<label>İl<input class="sel" data-yr type="number" min="2000" max="2100" value="${E(s.year || '')}" placeholder="2024"></label><label>№<input class="sel" data-no type="number" min="1" max="99" value="${E(s.no || '')}" placeholder="1"></label></div></div></div>`;
    el.innerHTML = `<div class="ah ah4"><h2>Sınaqlar</h2><a class="btn g" href="#admin-x~sn">${C.ico('clock')}Son yazanlar</a><a class="btn g" href="#admin-x~an">${C.ico('chart')}Qrup analizi</a><a class="btn g qbtn" href="#admin-x~nv">${C.ico('pen')}Yoxlama<em id="qbadge">${QB}</em></a><label class="btn" style="display:${mon ? 'none!important' : 'inline-grid'};place-items:center;cursor:pointer">${C.ico('up')}Sınaq yüklə<input type="file" id="sxf" accept=".json,application/json" hidden></label></div>
    <div class="xbig" role="tablist">${[['kagiz', 'Aylıq sınaqlar', L.filter(m => m.paper).length], ['', 'Ümumi sınaqlar', L.filter(m => !m.paper).length]].map(([k, t, n]) => `<button role="tab" aria-selected="${mon === !!k}" data-aser="${k || E(localStorage.getItem('kp_agen') || pickSer(L.filter(m => !m.paper), '-'))}" class="${mon === !!k ? 'on' : ''}">${t}<small>${n}</small></button>`).join('')}</div>
    ${mon ? `<div class="kgnew"><p>Kağızda yazdırdığınız sınağın yalnız cavab açarını daxil edirsiniz. Şagird kartı rəngləyir, siz telefonla çəkirsiniz, bal özü hesablanır.</p><a class="btn g" href="#admin-x~ki">Keçmiş nəticələri köçür</a><a class="btn" href="#admin-x~kn">Yeni kağız sınaq</a></div>${monList(L.filter(m => m.paper), itemP)}` : `<p class="mt" style="margin:0 0 12px;font-size:14px;color:var(--mut)">Hazır sınaq faylını (<b>.sinaq.json</b>) yükləyin. Hər sınaq bağlı başlayır, qrupun açarını yandıranda həmin qrupun şagirdləri başlaya bilər.</p>${L.some(m => !m.paper) ? serChips(L, aser, 'data-aser', true) + grpTabs(L.filter(m => serOf(m) === aser), 'kp_ayr', aser, 'data-ayr', item) : '<div class="empty">Hələ sınaq yoxdur. Yuxarıdan faylı yükləyin.</div>'}`}
    <details class="card" id="tmz" style="margin-top:18px"><summary style="cursor:pointer;font-weight:700">${C.ico('broom')}Yaddaş və təmizlik</summary><div id="tmzb" style="margin-top:10px"></div></details>`;
    el.querySelector('#tmz').ontoggle = e => e.target.open && cleanBox(el.querySelector('#tmzb'));
    if (!LC) (async () => { // həlləri hələ sualın içində olan sınaqları ayır
      const T = L.filter(m => m.split !== (m.updated ?? 0) || m.chk !== (m.updated ?? 0)); if (!T.length) return; let n = 0;
      try { for (const m of T) { const u = m.updated ?? 0; if (m.split !== u) { await A0.splitSinaq(m); m.split = u; } if (m.chk !== u) { await A0.chkSinaq(m); m.chk = u; } n++; } toast(`${n} sınağın cavabları qorunan yerə köçürüldü`); }
      catch (e) { const h = el.querySelector('.ah'); if (h && !el.querySelector('#spw')) h.insertAdjacentHTML('afterend', `<div class="err" id="spw">${T.length - n} sınağın cavabları hələ tam qorunmur: ${/permission/.test(e?.code || '') ? 'Firebase qaydaları yenilənməyib.' : E(e.message)}</div>`); }
    })();
    // avtomatik yoxlanan sınaqların sıralamasını yenilə
    if (!LC) L.filter(m => m.nw === 0 && !m.paper && !quiet(m)).forEach(async m => { try { const cn = await A0.attCount(m.id); if (!cn.n) return setQuiet(m, true, 0); const sig = cn.n + '/' + cn.s + '/' + (m.updated || 0) + (cn.n > cn.s ? '/' + Math.floor(Date.now() / 36e5) : ''), RK0 = await api.getRank(m.id); if (RK0?.sig === sig) return setQuiet(m, true, cn.n); const A = await api.listAtt(m.id); if (!A.some(a => a.ok)) return; const [Q, key] = await Promise.all([getQ(m.id, m.updated), api.getSinaqKey(m.id)]); await api.setRank(m.id, { ...buildRank(Q, key, A), sig }); setQuiet(m, A.every(isDone), A.length); } catch (e) { } });
    if (!LC) pendingAll().then(P => { const b = el.querySelector('#qbadge'); QB = P.length || ''; if (b) b.textContent = QB; }).catch(() => { });
    el.querySelector('#sxf').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      let S; try { S = JSON.parse(await f.text()); if (S.kind !== 'sinaq' || !S.id || !Array.isArray(S.q) || !S.key) throw 0; } catch (er) { toast('Bu fayl sınaq faylı deyil.'); return; }
      const old = L.find(s => s.id === S.id);
      if (old && !await ask(`“${E(S.title)}” artıq var. Suallar və açar yeni faylla əvəz edilsin? (Şagird cavabları qalır.)`, 'Yenilə', false)) return;
      try { await api.saveSinaq({ id: S.id, title: S.title, nq: S.q.length, nw: S.q.filter(q => q.t === 'photo').length, updated: now(), ...(S.series ? { series: S.series } : {}), ...(S.year ? { year: +S.year } : {}), ...(S.no ? { no: +S.no } : {}), ...(S.cls ? { cls: String(S.cls) } : {}), ...(S.typ ? { typ: S.typ } : {}), ...(old ? {} : { dur: S.dur || 60, groups: [], review: [], order: now() }) }, S.q, S.key); if (S.series) localStorage.setItem('kp_aser', S.series); toast(old ? 'Sınaq yeniləndi ✓' : 'Sınaq əlavə olundu ✓ — qrupu seçib açın'); adminList(el); }
      catch (er) { toast(er.message); }
    };
    el.querySelectorAll('[data-aser]').forEach(b => b.onclick = () => { localStorage.setItem('kp_aser', b.dataset.aser); adminList(el, L); });
    el.querySelectorAll('[data-ayr]').forEach(b => b.onclick = () => { tabSet('kp_ayr', aser, b.dataset.ayr); adminList(el, L); });
    if (LC) scrollTo(0, sy);
    el.querySelectorAll('.it').forEach(it => {
      const id = it.dataset.id;
      const pm = L.find(x => x.id === id);
      it.querySelector('[data-tog]').onclick = () => { const x = it.querySelector('.xset'), o = x.hidden; x.hidden = !o; o ? XOPEN.add(id) : XOPEN.delete(id); sessionStorage.setItem('kp_xopen', JSON.stringify([...XOPEN])); it.querySelector('[data-tog]').setAttribute('aria-expanded', o); };
      it.querySelector('[data-del]').onclick = async () => { if (!await ask(`<b>${E(pm?.title || id)}</b> silinsin?<br>Şagirdlərin bu sınaqdakı <b>cavabları, balları və şəkilləri də silinəcək</b>. Geri qaytarmaq olmur.<br><small>Sadəcə gizlətmək üçün qrupların açarını söndürmək kifayətdir.</small>`, 'Sil')) return; try { await api.delSinaq(id); if (pm?.paper) await board({ id, top: false }, []); toast('Sınaq silindi'); } catch (e) { toast(e.message); } adminList(el); };
      C.accPanel(it.querySelector('[data-xacc]'), pm, pm.tot ? PT : pm.paper ? PK : XK);
      if (pm.paper) { const ts = it.querySelector('[data-topsw]'); ts.onchange = async () => { const v = ts.checked; try { await api.updateSinaq(id, { top: v }); pm.top = v; await afterPaper(pm); toast(v ? 'Lövhədə göstərilir ✓' : 'Lövhədən çıxarıldı'); } catch (e) { ts.checked = !v; toast(e.message); } }; return; }
      it.querySelector('[data-ser2]').onchange = async e => { await api.updateSinaq(id, { series: e.target.value }); toast('Bölmə dəyişdi ✓'); adminList(el); };
      const cs = it.querySelector('[data-cls]'); if (cs) cs.onchange = async e => { await api.updateSinaq(id, { cls: e.target.value || null }); toast('Sinif yadda saxlanıldı ✓'); adminList(el); };
      const ts = it.querySelector('[data-typ]'); if (ts) ts.onchange = async e => { await api.updateSinaq(id, { typ: e.target.value || null }); toast('Növ yadda saxlanıldı ✓'); adminList(el); };
      it.querySelector('[data-yr]').onchange = async e => { await api.updateSinaq(id, { year: +e.target.value || null }); toast('İl yadda saxlanıldı ✓'); adminList(el); };
      it.querySelector('[data-no]').onchange = async e => { await api.updateSinaq(id, { no: +e.target.value || null }); toast('Nömrə yadda saxlanıldı ✓'); adminList(el); };
      it.querySelector('[data-v]').onclick = () => location.hash = 's-' + id;
      it.querySelector('[data-dur]').onchange = async e => { const v = Math.max(10, Math.min(240, +e.target.value || 60)); await api.updateSinaq(id, { dur: v }); toast('Müddət: ' + v + ' dəq ✓'); };
      it.querySelector('[data-lim]').onchange = async e => { const v = +e.target.value; try { await api.updateSinaq(id, { lim: v }); const m = L.find(x => x.id === id); if (m) m.lim = v; toast(v ? `${v} çıxışdan sonra sınaq sizin icazənizi gözləyəcək ✓` : 'Çıxışlar yalnız qeyd olunacaq ✓'); } catch (er) { toast(er.message); } };
      const aw = it.querySelector('[data-aisw]'); if (aw) aw.onchange = async () => { const v = aw.checked; try { await api.updateSinaq(id, { ai: v }); const m = L.find(x => x.id === id); if (m) m.ai = v; toast(v ? 'Bu sınaqda AI yoxlamasına icazə verildi ✓' : 'Bu sınaqda AI yoxlaması bağlandı'); } catch (e) { aw.checked = !v; toast(e.message); } };
    });
  }
  // yaddaş göstəricisi + silinmiş şagird/sınaqdan qalan cəhdlər
  async function cleanBox(b) {
    b.innerHTML = '<div class="skl"></div>';
    try {
      const [I, A, S, M] = await Promise.all([A0.imgStat(), A0.listAllAtt(), api.listStudents(), api.listSinaq()]);
      const us = new Set(S.map(x => x.id)), ms = new Set(M.map(x => x.id)), O = A.filter(a => !us.has(a.u) || !ms.has(a.s)), mb = I.b / 1048576, p = Math.min(100, mb / 1024 * 100);
      b.innerHTML = `<p style="margin:0 0 6px"><b>Şəkillər:</b> ${I.n} ədəd, təxminən ${mb < 10 ? mb.toFixed(1).replace('.', ',') : Math.round(mb)} MB / 1024 MB</p><div class="pb"><i style="width:${Math.max(p, I.n ? 1 : 0)}%;${p > 75 ? 'background:var(--bad)' : ''}"></i></div>
      <p class="mt" style="margin:8px 0">Balı təsdiqlənmiş işlərin şəkilləri 60 gündən sonra özü silinir. Bal və cavablar qalır.</p>
      <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn g" id="tz1">14 gündən köhnə şəkilləri indi sil</button></div>
      <p style="margin:16px 0 6px"><b>Sahibsiz cəhdlər:</b> ${O.length ? `${O.length} ədəd (şagirdi və ya sınağı silinib)` : 'yoxdur ✓'}</p>
      ${O.length ? `<div class="mt" style="max-height:150px;overflow:auto">${O.map(a => `${E(a.name || a.u)} · ${E(M.find(m => m.id === a.s)?.title || a.s)}`).join('<br>')}</div><button class="btn" id="tz2" style="margin-top:8px;background:#c3262d">Bunları sil</button>` : ''}`;
      b.querySelector('#tz1').onclick = async e => { if (!await ask('Balı 14 gündən əvvəl təsdiqlənmiş işlərin <b>şəkilləri</b> silinsin? Bal və cavablar qalır, şəkillər geri qayıtmır.', 'Sil')) return; busy(e.target, true); try { const n = await api.purgeImgs(14); toast(n ? `${n} şəkil silindi` : 'Silinməli şəkil yoxdur'); } catch (er) { toast(er.message); } cleanBox(b); };
      const t2 = b.querySelector('#tz2'); if (t2) t2.onclick = async e => { if (!await ask(`<b>${O.length}</b> sahibsiz cəhd və onların şəkilləri silinsin? Geri qaytarmaq olmur.`, 'Sil')) return; busy(e.target, true); try { for (const a of O) await api.delAtt(a.s, a.u); toast('Təmizləndi ✓'); } catch (er) { toast(er.message); } cleanBox(b); };
    } catch (e) { b.innerHTML = `<div class="err">${E(e.message)}</div>`; }
  }
  // çıxışların müəllimə görünən izi
  const exTag = (a, done, m) => { const n = EX.count(a, now()), o = !done && EX.open(a); return (n ? ` · <b class="badc">${C.ico('warn', 14)} ${n} dəfə çıxıb${a.ex?.length ? `, ${EX.dur(EX.total(a, now()))}` : ''}</b>` : '') + (!done && EX.locked(a, m?.lim) ? ' · <b class="badc">dayandırılıb, icazə gözləyir</b>' : o && o.k === 'x' ? ' · <b class="badc">hazırda çıxıb</b>' : ''); };
  const exBox = (a, m) => {
    const L = a.ex || [], done = isDone(a), lk = !done && EX.locked(a, m?.lim); if (!L.length && !lk) return '';
    const P = a.o?.length ? a.o : null, sn = q => { const i = P ? P.indexOf(q) : -1; return i < 0 || i + 1 === q ? `Sual ${q}` : `Sual ${q} <small class="mt">(onda ${i + 1}-ci)</small>`; };
    return `<div class="card" id="exbox" style="margin-top:12px">${lk ? `<div class="msg bad" style="margin:0 0 10px"><b>Sınaq dayandırılıb.</b> Şagird ${m.lim} dəfə çıxıb və icazənizi gözləyir. Vaxt gedir.<div class="row" style="gap:8px;margin-top:8px"><button class="btn" data-xgo>Davam etsin</button><button class="btn g" data-xend>Sınağı bitir</button></div></div>` : ''}
      ${L.length ? `<details ${L.length < 8 ? 'open' : ''}><summary style="cursor:pointer;font-weight:700">Çıxışlar</summary><div class="tw" style="margin-top:8px"><table class="t"><tr><th>Saat</th><th>Müddət</th><th>Harada</th><th>Qeyd</th></tr>${L.map(x => { const s = EX.sec(a, x, now()), op = x.d == null; return `<tr><td>${hhmm(x.t)}</td><td>${EX.dur(s)}</td><td>${sn(x.q)}</td><td>${[op ? (done ? 'qayıtmayıb' : '<b class="badc">hələ qayıtmayıb</b>') : '', x.k === 'p' ? (op ? 'şəkil çəkir' : x.f ? 'şəkil çəkib' : 'kamera açıb, şəkil yükləməyib') : x.m ? '<b class="badc">kamera ilə çıxıb, uzun çəkib</b>' : !op && s < EX.MIN ? 'qısa, sayılmır' : '', x.c ? '<b class="badc">qayıdıb bu sualın cavabını yazıb</b>' : ''].filter(Boolean).join(' · ') || '—'}</td></tr>`; }).join('')}</table></div>
      <p class="mt" style="margin:8px 0 0">Ekranın sönməsi və gələn zəng də çıxış kimi yazılır.</p></details>` : ''}</div>`;
  };
  const qtFlag = { tez: '<b class="badc">çox tez, düz</b>', cox: '<b style="color:light-dark(#8a5a00,#ffc93c)">çox qalıb</b>' };
  const qtCell = (att, n, md, ok) => { const v = att.qt?.[n]; if (!v || !v[0]) return '—'; const f = QTM.flag(v[0], md, ok); return `${EX.dur(v[0])}${v[1] > 1 ? `<br><small class="mt">${v[1]} dəfə baxıb</small>` : ''}${f ? `<br><small>${qtFlag[f]}</small>` : ''}`; };
  // qrupun vaxtı: mövzu üzrə bir suala düşən orta vaxt
  const qtBox = (Q, fin) => {
    const A = fin.map(r => r.a).filter(a => a.qt); if (!A.length) return '';
    const T = {}; Q.forEach(q => { const L = A.map(a => a.qt[q.n]?.[0]).filter(s => s >= 1); if (!L.length) return; const t = (T[topicOf(q)] ||= { s: 0, n: 0, q: [] }); t.s += L.reduce((x, y) => x + y, 0) / L.length; t.n++; t.q.push(q.n); });
    const R = Object.entries(T).map(([k, t]) => ({ k, v: Math.round(t.s / t.n), q: t.q })).sort((x, y) => y.v - x.v), mx = R[0]?.v || 1; if (!R.length) return '';
    const row = x => `<div class="exr"><span class="t">${E(TOPICS[x.k])} <small class="mt">sual ${x.q.join(', ')}</small></span><b>${EX.dur(x.v)}</b><span class="sxdb"><i style="width:${Math.max(2, x.v / mx * 100)}%;background:var(--blue)"></i></span></div>`;
    return `<section class="exa" style="margin:18px 0 14px"><header><div><h3>Ən çox vaxt aparan mövzular</h3><small>Bir suala düşən orta vaxt, ${A.length < fin.length ? 'vaxtı ölçülmüş işlər üzrə' : 'təhvil verilmiş işlər üzrə'}</small></div></header><div class="exl">${R.slice(0, 5).map(row).join('')}</div>${R.length > 5 ? `<details class="exd"><summary>Bütün mövzular</summary><div class="exl">${R.slice(5).map(row).join('')}</div></details>` : ''}</section>`;
  };
  async function allow(s, u, lv) { await api.gradeAtt(s, u, { alw: lv }); toast('İcazə verildi, şagird davam edir ✓'); }
  async function endFor(s, u, name) { if (!await ask(`<b>${E(name)}</b> üçün sınaq indi bitirilsin? Yazdığı cavablar qalır, amma davam edə bilməyəcək.`, 'Bitir')) return false; await api.endAtt(s, u); toast('Sınaq bitirildi'); return true; }
  async function results(el, id) {
    sessionStorage.removeItem('kp_sn'); { const m = (await api.listSinaq()).find(x => x.id === id); if (m?.tot) return (await paper()).totals(el, m); }
    const [meta, Q, key, atts, studs] = await Promise.all([api.listSinaq().then(l => l.find(m => m.id === id)), api.getSinaqQ(id), api.getSinaqKey(id), api.listAtt(id, true), api.listStudents()]);
    if (!meta) { el.innerHTML = '<div class="err">Sınaq tapılmadı.</div>'; return; }
    const G = C.groups(), gs = [...new Set([...(meta.groups || []), ...(meta.pg || []), ...atts.map(a => a.group)])].filter(Boolean);
    let fg = sessionStorage.getItem('sx_fg_' + id) || 'all'; if (fg !== 'all' && !gs.includes(fg)) fg = 'all';
    try { const RN = buildRank(Q, key, atts), old = await api.getRank(id); if (JSON.stringify(RN) !== JSON.stringify({ all: old?.all, g: old?.g, u: old?.u })) await (meta.paper ? afterPaper(meta, [Q, key, atts]) : api.setRank(id, RN)); } catch (e) { }
    let openQ = null, see = false, secOpen = false; const hd = v => see ? v : '•••'; // şagird sayı susmaya görə gizlidir
    const draw = () => {
      const A = atts.filter(a => fg === 'all' || a.group === fg);
      const rows = A.map(a => ({ a, S: score(Q, key, a), done: isDone(a) })).sort((x, y) => (y.done - x.done) || ((y.a.ok ? y.S.total : y.S.part) - (x.a.ok ? x.S.total : x.S.part)));
      const started = new Set(atts.map(a => a.u)), notS = studs.filter(s => s.active !== false && (fg === 'all' ? (meta.paper ? gs : meta.groups || []).includes(s.group) : s.group === fg) && !started.has(s.id));
      const fin = rows.filter(r => r.done), toGrade = fin.filter(r => !r.a.ok).length;
      const stat = Q.filter(q => kind(q) !== 'w').map(q => { const c = fin.filter(r => r.S.per[q.n] === 1).length; return { n: q.n, p: fin.length ? Math.round(c / fin.length * 100) : 0 }; });
      el.innerHTML = `<div class="ah"><h2>${E(meta.title)}</h2><a class="btn g" href="#admin-x" aria-label="Geri"><i class="bk"></i>Geri</a></div>
      <div class="seg" style="flex-wrap:wrap;margin-bottom:10px"><button data-g="all" class="${fg === 'all' ? 'on' : ''}">Hamısı</button>${gs.map(g => `<button data-g="${E(g)}" class="${fg === g ? 'on' : ''}">${E(C.gName(g))}</button>`).join('')}</div>
      <div class="sxst sxhs" style="margin-bottom:12px"><div><b>${hd(fin.length)}</b><small>təhvil</small></div>${meta.paper ? '' : `<div><b>${hd(rows.length - fin.length)}</b><small>yazır</small></div>`}<div><b>${hd(notS.length)}</b><small>${meta.paper ? 'nəticəsi yoxdur' : 'başlamayıb'}</small></div><div class="${toGrade ? 'bad' : 'ok'}"><b>${see ? toGrade : toGrade ? 'var' : 'yoxdur'}</b><small>yoxlanmalı</small></div><button class="ib sxey" data-sx aria-pressed="${see}" aria-label="${see ? 'Sayları gizlət' : 'Sayları göstər'}" title="${see ? 'Sayları gizlət' : 'Sayları göstər'}">${C.ico(see ? 'eyeoff' : 'eye')}</button></div>
      ${fin.length ? (() => { const L = secGroup(Q, key, fin.map(r => r.a)); return !L.length ? '' : `<section class="exa" style="margin-bottom:14px"><header><div><h3>${fg === 'all' ? 'Bütün qrupların' : E(C.gName(fg)) + ' qrupunun'} bölmələr üzrə nəticəsi</h3><small>Yalnız bu sınaq, təhvil verilmiş işlər üzrə</small></div></header>${secHead(L, true)}<details class="exd"${secOpen ? ' open' : ''}><summary>Bütün bölmələr</summary><div class="exl">${L.map(x => `<div class="exr"><span class="t">${E(TOPICS[x.k])} <small class="mt">${x.q} sual</small></span><b style="color:${pcot(x.p)}">${x.p}%</b><span class="sxdb"><i style="width:${Math.max(2, x.p)}%;background:${pcol(x.p)}"></i></span></div>`).join('')}</div></details></section>`; })() : ''}
      <div class="tw"><table class="t sxt"><tr><th>#</th><th>Şagird</th><th>Q düz/səhv/boş</th><th>Açıq</th><th>${aNo(Q) || 'İlkin'}</th><th>Yazılı</th><th>Yekun</th></tr>
      ${rows.map((r, i) => `<tr data-u="${E(r.a.u)}" class="${r.done ? '' : 'sxrun'}"><td>${see ? i + 1 : ''}</td><td><b>${E(r.a.name || r.a.u)}</b><br><small class="mt">${E(C.gName(r.a.group))}${r.done ? '' : ` · yazır, ${mmss(deadline(r.a) - now())} qalıb`}${exTag(r.a, r.done, meta)}</small></td><td>${r.S.D} / ${r.S.Y} / ${r.S.B}</td><td>${r.S.K}/${r.S.KN}</td><td><b>${f1(r.S.part)}</b></td><td>${r.a.ok ? Q.filter(q => kind(q) === 'w').map(q => gl(r.a.g?.[q.n])).join(' + ') : r.done ? '<b class="sxb">yoxla</b>' : '—'}</td><td>${r.a.ok ? `<b>${f1(r.S.total)}</b>` : '—'}</td></tr>`).join('')}
      ${notS.map(s => `<tr class="sxns"><td>—</td><td>${E(s.name)}<br><small class="mt">${E(C.gName(s.group))} · ${meta.paper ? 'nəticəsi yoxdur' : 'başlamayıb'}</small></td><td colspan="5"></td></tr>`).join('')}</table></div>
      ${qtBox(Q, fin)}
      ${fin.length ? `<h3 style="margin:18px 0 8px">Sual analizi <small class="mt">(düz cavab faizi)</small></h3><div class="sxan">${stat.map(s => `<div data-aq="${s.n}" title="${s.n}-ci sual: ${s.p}%"><i style="height:${Math.max(4, s.p)}%;background:${s.p >= 70 ? 'var(--ok)' : s.p >= 40 ? '#d9a400' : 'var(--bad)'}"></i><b>${s.p}</b><small>${s.n}</small></div>`).join('')}</div>
      <h3 style="margin:18px 0 6px">Ətraflı analiz <small class="mt">(suala toxun — paylanma açılır)</small></h3>${detail(fin)}` : ''}
      <div class="row" style="margin-top:14px;gap:8px"><button class="btn g" id="sxcsv">${C.ico('down')}Excel üçün (CSV)</button></div>`;
      const xd = el.querySelector('.exd'); if (xd) xd.ontoggle = () => { secOpen = xd.open; };
      el.querySelector('[data-sx]').onclick = () => { see = !see; draw(); };
      el.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { fg = b.dataset.g; sessionStorage.setItem('sx_fg_' + id, fg); draw(); });
      el.querySelectorAll('tr[data-u]').forEach(tr => tr.onclick = () => location.hash = `admin-x-${id}~${tr.dataset.u}`);
      el.querySelectorAll('[data-aq]').forEach(b => b.onclick = () => { const d = el.querySelector(`#sxd${b.dataset.aq}`); if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'center' }); } });
      el.querySelectorAll('details.sxdq').forEach(d => d.ontoggle = () => { if (d.open) { d.querySelectorAll('.qimg,.qsvg').forEach(i => i.onclick = () => zoom(i)); } });
      el.querySelector('#sxcsv').onclick = () => {
        const W = Q.filter(q => kind(q) === 'w').map(q => q.n), h = ['Şagird', 'Qrup', 'Qapalı düz', 'Qapalı səhv', 'Boş', 'Açıq düz', '1-27 bal', ...W.map(n => n + '-cu'), 'Yekun', 'Çıxış sayı', 'Çıxış (san)', ...Q.map(q => 'S' + q.n), ...Q.map(q => 'S' + q.n + ' vaxt (san)')];
        const lines = [h, ...rows.map(r => [r.a.name || r.a.u, C.gName(r.a.group), r.S.D, r.S.Y, r.S.B, r.S.K, f1(r.S.part), ...W.map(n => r.a.g?.[n] ?? ''), r.a.ok ? f1(r.S.total) : '', EX.count(r.a, now()), r.a.ex ? EX.total(r.a, now()) : '', ...Q.map(q => kind(q) === 'w' ? (r.a.g?.[q.n] ?? '') : ansText(q, r.a.a?.[q.n])), ...Q.map(q => r.a.qt?.[q.n]?.[0] ?? '')])];
        const csv = '\ufeff' + lines.map(l => l.map(v => { v = String(v); if (/^[=+\-@\t\r]/.test(v) && isNaN(+v.replace(',', '.'))) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; }).join(';')).join('\r\n');
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `${meta.title.replace(/[^\wəöüğışçƏÖÜĞİŞÇ -]+/g, '')} nəticələr.csv`; a.click();
      };
    };
    // hər sual üzrə ətraflı paylanma
    function detail(fin) {
      const N = fin.length, pc = x => N ? Math.round(x / N * 100) : 0;
      return '<div class="sxdl">' + Q.map(q => {
        const k = kind(q), TL = fin.map(r => r.a.qt?.[q.n]?.[0]).filter(s => s >= 1), tm = TL.length ? `<p class="mt" style="margin:6px 0">Orta vaxt: <b>${EX.dur(Math.round(TL.reduce((x, y) => x + y, 0) / TL.length))}</b></p>` : '';
        if (k === 'w') {
          const gr = fin.filter(r => r.a.ok), cnt = GR.map(([v]) => gr.filter(r => r.a.g?.[q.n] === v).length), avg = gr.length ? gr.reduce((x, r) => x + (gv(r.a.g?.[q.n]) || 0), 0) / gr.length : 0;
          return `<details class="sxdq" id="sxd${q.n}"><summary><span class="sxn">${q.n}</span><span class="sxdb"><i class="ok" style="width:${Math.round(avg * 100)}%"></i></span><b>${Math.round(avg * 100)}%</b><small>orta qiymət</small></summary><div class="sxqt">${q.h}</div>${tm}<div class="sxdist">${GR.map(([v, t], i) => `<div><span>${t}</span><span class="sxdb"><i style="width:${gr.length ? cnt[i] / gr.length * 100 : 0}%"></i></span><b>${gr.length ? Math.round(cnt[i] / gr.length * 100) : 0}%</b></div>`).join('')}</div></details>`;
        }
        const c = fin.filter(r => r.S.per[q.n] === 1).length, w = fin.filter(r => r.S.per[q.n] === -1).length, b = N - c - w;
        let dist = '';
        if (q.t === 'mc') {
          const ch = L5.split('').map(v => fin.filter(r => r.a.a?.[q.n] === v).length), kk = key?.mc[q.n];
          dist = `<div class="sxdist">${L5.split('').map((v, i) => `<div class="${v === kk ? 'ok' : ''}"><span>${v}${v === kk ? ' ✓' : ''}</span><span class="sxdb"><i style="width:${pc(ch[i])}%"></i></span><b>${pc(ch[i])}%</b></div>`).join('')}<div><span>boş</span><span class="sxdb"><i class="mu" style="width:${pc(b)}%"></i></span><b>${pc(b)}%</b></div></div>`;
        } else {
          const W = {}; fin.filter(r => r.S.per[q.n] === -1).forEach(r => { const t = ansText(q, r.a.a?.[q.n]); W[t] = (W[t] || 0) + 1; });
          const top = Object.entries(W).sort((x, y) => y[1] - x[1]).slice(0, 6);
          dist = `<p class="mt" style="margin:6px 0">Düzgün cavab: <b class="okc">${E(keyText(q, key))}</b></p>${top.length ? `<div class="sxdist">${top.map(([t, n]) => `<div><span class="mono">${E(t)}</span><span class="sxdb"><i class="bd" style="width:${pc(n)}%"></i></span><b>${pc(n)}%</b></div>`).join('')}</div>` : '<p class="mt">Səhv cavab yoxdur.</p>'}`;
        }
        const hard = pc(c) < 40 ? '<em class="sxhard">çətin</em>' : pc(c) >= 85 ? '<em class="sxeasy">asan</em>' : '';
        return `<details class="sxdq" id="sxd${q.n}"><summary><span class="sxn">${q.n}</span><span class="sxdb tri"><i class="ok" style="width:${pc(c)}%"></i><i class="bd" style="width:${pc(w)}%"></i><i class="mu" style="width:${pc(b)}%"></i></span><b>${pc(c)}%</b><small>səhv ${pc(w)}% · boş ${pc(b)}%</small>${hard}</summary><div class="sxqt">${q.h}</div>${tm}${dist}</details>`;
      }).join('') + '</div>';
    }
    draw();
  }
  // AI düyməsi görünməyəndə səbəbi yerindəcə yazılır; yandırmaq yalnız müəllimin düyməsi ilə
  const aiOff = m => `<div class="msg aioff"><span><b>AI yoxlaması bu sınaqda söndürülüb.</b> Yandırsanız, şəkli olan suallarda “AI ilə yoxla” düyməsi çıxacaq. Balı yenə siz təsdiqləyirsiniz.</span><button class="btn" data-aion>Yandır</button></div>`;
  const aiOn = (el, m, then) => { const b = el.querySelector('[data-aion]'); if (b) b.onclick = async () => { busy(b, true); try { await api.updateSinaq(m.id, { ai: true }); m.ai = true; toast('Bu sınaqda AI yoxlamasına icazə verildi ✓'); then(); } catch (e) { busy(b, false); toast(e.message); } }; };
  const noImg = AI => `<p class="mt">Şəkil yüklənməyib${AI ? ', ona görə AI bu sualı yoxlaya bilmir' : ''}.</p>`;
  async function grade(el, id, u) {
    const [ML0, Q, key, att, imgs, all, mine] = await Promise.all([api.listSinaq(), api.getSinaqQ(id), api.getSinaqKey(id), api.getAtt(id, u), api.listImg(id, u), api.listAtt(id).catch(() => []), api.listAttU(u).catch(() => [])]);
    const meta = ML0.find(m => m.id === id);
    if (!att) { el.innerHTML = '<div class="err">Cəhd tapılmadı.</div>'; return; }
    const GA = all.filter(a => a.group === att.group && isDone(a)), gsec = GA.length > 1 ? secGroup(Q, key, GA) : null, grk = buildRank(Q, key, all).g[att.group], pv = isDone(att) && meta ? await prevOf(meta, att, ML0, mine) : null; let QS = null;
    const TA = all.filter(a => a.qt && isDone(a)), g = { ...(att.g || {}) }, W = Q.filter(q => kind(q) === 'w'), mkAI = () => meta?.ai && W.length && isDone(att) ? C.ai().ctx({ id, u, W, imgs, sols: () => withSol(id, Q) }) : null; let AI = mkAI();
    const draw = () => {
      const S = score(Q, key, { ...att, g });
      el.innerHTML = `<div class="ah"><h2>${E(att.name || u)}</h2><a class="btn g" href="#admin-x${sessionStorage.getItem('kp_sn') === id + '~' + u ? '~sn' : '-' + E(id)}" aria-label="Geri"><i class="bk"></i>Geri</a></div>
      <p class="mt">${E(meta?.title || '')} · ${E(C.gName(att.group))} · ${isDone(att) ? (att.sub ? 'təhvil verib' : 'vaxt bitib') : 'hələ yazır'}${exTag(att, isDone(att), meta)}${att.ok ? ` · <b style="color:var(--ok)">${att.auto ? 'bal avtomatik hesablanıb' : 'bal təsdiqlənib'}</b>` : ''}</p>
      <div class="sxst"><div class="ok"><b>${S.D}</b><small>qapalı düz</small></div><div class="bad"><b>${S.Y}</b><small>səhv</small></div><div><b>${S.B}</b><small>boş</small></div><div class="ok"><b>${S.K}/${S.KN}</b><small>açıq</small></div><div><b>${f1(S.part)}</b><small>${aNo(Q) ? aNo(Q) + ' bal' : 'ilkin bal'}</small></div><div class="ok"><b>${W.every(q => g[q.n] != null) ? f1(S.total) : '—'}</b><small>yekun</small></div></div>
      ${exBox(att, meta)}
      ${isDone(att) ? exCard({ name: 'Bu sınağın təhlili', sub: `${E(att.name || u)} · ${E(meta?.title || '')} · ${E(C.gName(att.group))} · ${new Date(att.start).toLocaleDateString('az-AZ')}`, me: 'Şagird', Q, S, a: { ...att, g }, full: W.every(q => g[q.n] != null), gs: grk, sec: gsec, prev: pv && W.every(q => g[q.n] != null) ? { t: pv.t, d: r1(S.total - pv.v) } : null }) + `<div class="row" style="margin:10px 0 0"><button class="btn g" id="expng">${C.ico('down')}Şəkil kimi yüklə</button></div>` : ''}
      ${att.late && att.lateOk == null ? `<div class="msg" style="margin-top:12px;background:var(--ambt)"><b>Gecikmiş cavablar.</b> Şagirdin interneti kəsilib, ${Object.keys(att.late).length} cavab vaxt bitəndən ${Math.max(0, Math.round((att.lateAt - deadline(att)) / 60e3))} dəqiqə sonra çatıb. Hələ bala düşməyib.
        <div class="tw" style="margin:8px 0"><table class="t"><tr><th>№</th><th>Vaxtında</th><th>Gec gələn</th><th>Düzgün</th></tr>${Q.filter(q => q.n in att.late).map(q => `<tr><td>${q.n}</td><td>${E(ansText(q, att.a?.[q.n]))}</td><td>${E(ansText(q, att.late[q.n]))}</td><td>${E(keyText(q, key))}</td></tr>`).join('')}</table></div>
        <small>Diqqət: gecikmə uzundursa, şagird cavabları başqasından öyrənmiş də ola bilər.</small><div class="row" style="gap:8px;margin-top:8px"><button class="btn" id="ltok">✓ Qəbul et</button><button class="btn g" id="ltno">✕ Sayma</button></div></div>` : ''}
      ${W.length ? `<div class="ah" style="margin:16px 0 8px"><h3>Yazılı suallar</h3>${AI ? '<div data-aia></div>' : ''}</div>`: '<div class="msg ok" style="margin-top:12px">✓ Bu sınaqda yazılı sual yoxdur — bal avtomatik hesablanır, təsdiq lazım deyil.</div>'}
      ${W.length && meta && !meta.ai && !meta.paper && isDone(att) && !att.ok ? aiOff(meta) : ''}
      ${W.length && !isDone(att) ? '<div class="msg" id="sxwait" style="margin-bottom:12px"><b>Şagird hələ yazır.</b> Sınağı təhvil verəndə və ya vaxt bitəndə qiymətləndirmə burada özü açılacaq.</div>' : ''}
      ${W.map(q => { const im = imgs.filter(x => x.q === q.n); return `<div class="card sxcard"><div class="sxhd"><span class="sxn">${q.n}</span><span class="sxtag q-w">YAZILI</span>${att.qt?.[q.n]?.[0] ? `<span class="mt">ekranda ${EX.dur(att.qt[q.n][0])}</span>` : ''}</div><div class="sxqt">${q.h}</div>
        ${im.length ? `<div class="sxth">${im.map(x => `<div class="sxim big"><img src="${x.d}" alt=""></div>`).join('')}</div>` : att.paper ? '<p class="mt">Həll kağızdadır. Balını seçin.</p>' : noImg(AI)}
        ${AI ? `<div data-ai="${q.n}"></div>` : ''}${isDone(att) ? `<div class="sxgr">${GR.map(([v, t]) => `<button data-q="${q.n}" data-v="${v}" class="${g[q.n] === v ? 'on' : ''}">${t}</button>`).join('')}</div>` : ''}${solHTML(q)}</div>`; }).join('')}
      ${W.length ? `${isDone(att) ? '<button class="go" id="sxok">✓ Balı təsdiqlə — şagird yekun balı görsün</button>' : ''}${att.ok ? '<button class="btn g" id="sxun" style="width:100%;margin-top:8px">Təsdiqi geri al</button>' : ''}` : ''}
      <h3 style="margin:20px 0 8px">Qapalı və açıq suallar</h3><div class="tw"><table class="t sxt"><tr><th>№</th><th>Bölmə</th><th>Düzgün cavab</th><th>Şagirdin cavabı</th><th></th>${att.qt ? '<th>Vaxt</th>' : ''}</tr>${Q.filter(q => kind(q) !== 'w').map(q => `<tr data-xq="${q.n}" class="xqr"><td>${q.n}</td><td class="xqt">${E(TOPICS[topicOf(q)])}</td><td>${E(keyText(q, key))}</td><td>${E(ansText(q, att.a?.[q.n]))}</td><td>${S.per[q.n] === 1 ? '<b class="okc">✓</b>' : S.per[q.n] === -1 ? '<b class="badc">✗</b>' : '—'}</td>${att.qt ? `<td class="qtc">${qtCell(att, q.n, QTM.med(TA, q.n, att), S.per[q.n] === 1)}</td>` : ''}</tr>`).join('')}</table></div>${att.qt ? '<p class="mt" style="margin:8px 0 0">Vaxt sualın ekranda açıq qaldığı müddətdir, çıxışlar buraya düşmür. İşarələr eyni sınağı yazan digər şagirdlərlə müqayisədir.</p>' : ''}
      ${att.paper ? '<button class="btn g" id="sxped" style="margin-top:16px">' + C.ico('pen') + 'Cavabları düzəlt</button> ' : ''}<button class="btn g" id="sxdel" style="margin-top:16px;color:var(--bad)">${C.ico('bin')}${att.paper ? 'Nəticəni sil' : 'Cəhdi sil (şagird yenidən başlaya bilsin)'}</button>`;
      { const pe = el.querySelector('#sxped'); if (pe) pe.onclick = async () => (await paper()).fix(meta, Q, key, att, () => grade(el, id, u)); }
      el.querySelectorAll('.sxim img,.qimg,.sxqt .qsvg').forEach(i => i.onclick = () => zoom(i));
      el.querySelectorAll('details.sxsol').forEach(d => d.ontoggle = () => d.open && mountPy(d));
      el.querySelectorAll('.sxgr button').forEach(b => b.onclick = () => { g[b.dataset.q] = b.dataset.v; draw(); }); AI?.mount(el, g, (n, v) => { g[n] = v; draw(); }); aiOn(el, meta, () => { AI = mkAI(); draw(); });
      el.querySelectorAll('[data-xq]').forEach(c => c.onclick = async () => { try { QS ||= await withSol(id, Q); } catch (e) { QS = Q; } const q = QS.find(x => x.n === +c.dataset.xq); qModal(q, att.a?.[q.n], key, S.per[q.n], imgs.filter(x => x.q === q.n), g[q.n], 'şagird'); });
      const xp = el.querySelector('#expng'); if (xp) xp.onclick = async e => { const t = e.currentTarget; busy(t, true); try { await savePng(el.querySelector('.exa'), `${att.name || u} - ${meta?.title || 'sınaq'}`); } catch (er) { toast(er.message); } busy(t, false); };
      const lt = async v => { try { const na = v ? { ...att.a, ...att.late } : att.a; await api.gradeAtt(id, u, { ...(v ? { a: na } : {}), lateOk: v }); att.a = na; att.lateOk = v; toast(v ? 'Cavablar qəbul olundu ✓' : 'Gecikmiş cavablar sayılmadı'); draw(); } catch (er) { toast(er.message); } };
      const lk = el.querySelector('#ltok'); if (lk) { lk.onclick = () => lt(true); el.querySelector('#ltno').onclick = () => lt(false); }
      const okb = el.querySelector('#sxok'); if (okb) okb.onclick = async e => {
        if (!W.every(q => g[q.n] != null)) { toast('Hər yazılı suala qiymət seçin.'); return; }
        if (!isDone(att)) { toast('Şagird hələ sınağı təhvil verməyib.'); return; }
        busy(e.currentTarget, true); try { await api.gradeAtt(id, u, { g, ok: true, okAt: now() }); toast('Təsdiqləndi ✓'); location.hash = 'admin-x-' + id; } catch (er) { toast(er.message); busy(e.currentTarget, false); }
      };
      const un = el.querySelector('#sxun'); if (un) un.onclick = async () => { await api.gradeAtt(id, u, { ok: false }); att.ok = false; toast('Təsdiq geri alındı'); draw(); };
      const xg = el.querySelector('[data-xgo]'); if (xg) { xg.onclick = async () => { busy(xg, true); try { await allow(id, u, att.lv); grade(el, id, u); } catch (er) { toast(er.message); busy(xg, false); } }; el.querySelector('[data-xend]').onclick = async () => { try { if (await endFor(id, u, att.name || u)) grade(el, id, u); } catch (er) { toast(er.message); } }; }
      el.querySelector('#sxdel').onclick = async () => { if (!await ask(`<b>${E(att.name || u)}</b> üçün bu sınağın cəhdi, cavabları və şəkilləri silinsin? Şagird sınağa yenidən başlaya biləcək.`, 'Sil')) return; await api.delAtt(id, u); toast('Silindi'); location.hash = 'admin-x-' + id; };
    };
    draw();
    if (!isDone(att)) { // təhvil verən kimi səhifə özü yenilənir
      const mark = el.querySelector('#sxwait'), tick = async () => { if (!mark?.isConnected) return; const a = document.hidden ? null : await api.getAtt(id, u).catch(() => null); if (!mark.isConnected) return; if (a && isDone(a)) { toast('Şagird sınağı bitirdi ✓'); grade(el, id, u); } else if (a && JSON.stringify([a.ex, a.lv, a.alw]) !== JSON.stringify([att.ex, att.lv, att.alw])) grade(el, id, u); else setTimeout(tick, 20e3); };
      if (mark) setTimeout(tick, 20e3);
    }
  }
  // ================= SƏHVLƏRİM (şagird) =================
  const MK = () => 'kp_mst_' + C.me().username;
  const mastered = () => { try { return new Set(JSON.parse(localStorage.getItem(MK()) || '[]')); } catch (e) { return new Set(); } };
  const saveM = S => { try { localStorage.setItem(MK(), JSON.stringify([...S])); } catch (e) { } };
  async function loadMistakes() {
    const L = (await mySinaqs()).filter(m => canReview(m) && !m.paper), out = [], MA = await myAtts(L);
    await Promise.all(L.map(async m => {
      const att = MA[m.id]; if (!att || !isDone(att)) return;
      const [Q, key] = await Promise.all([getQ(m.id, m.updated).then(q => withSol(m.id, q)), api.getSinaqKey(m.id)]); if (!key) return;
      const S = score(Q, key, att);
      Q.forEach(q => { if (kind(q) !== 'w' && S.per[q.n] !== 1) out.push({ m, q, key, was: S.per[q.n], k: m.id + ':' + q.n, tp: topicOf(q) }); });
    }));
    return out.sort((a, b) => (b.m.order ?? 0) - (a.m.order ?? 0) || a.q.n - b.q.n);
  }
  // toplu (test bankı): şagirdin öz səhvləri, dərs-dərs. Yalnız bankı hazırda açıq olan dərslər
  const BC = {};
  async function loadBankM() {
    const KB = window.KPB, me = C.me(); if (!KB) return [];
    const L = (await api.myKonspekts()).filter(k => k.hasBank && (k.groups || []).includes(me.group) && (k.bankGroups || []).includes(me.group) && KB.has(k.id)), out = [];
    await Promise.all(L.map(async k => {
      const ck = k.id + '@' + (k.updated || 0), B = BC[ck] ||= await api.getBank(k.id).catch(() => null); if (!B) { delete BC[ck]; return; }
      const A = KB.get(k.id, B), ks = KB.keys(B), t = k.title + (k.part ? ` (${k.part.n}-ci hissə)` : '');
      B.forEach((q, i) => { if (A[i] != null && !KB.okA(q, A[i])) out.push({ b: 1, q, n: i + 1, k: 'b:' + k.id + ':' + ks[i], tp: k.id, t, o: (k.lesson ?? 999) * 1000 + (k.part?.n || 0) }); });
    }));
    await KB.need(out.map(x => x.q));
    return out.sort((a, b) => a.o - b.o || a.tp.localeCompare(b.tp) || a.n - b.n);
  }
  async function mistakesBadge(el) {
    try { const all = await loadMistakes(), M = mastered(), n = all.filter(x => !M.has(x.k)).length; if (!all.length) return; el.innerHTML = `<button class="mkban" onclick="try{sessionStorage.mk_src='s'}catch(e){}location.hash='sehv'"><span>📕</span><span><b>Sınaq səhvlərim</b><small>${n ? `${n} sual təkrar gözləyir — yenidən həll et` : 'Hamısını düzəltmisən 🎉'}</small></span><em>${n}</em></button>`; } catch (e) { }
  }
  async function mistakes() {
    C.setMode(false);
    app.innerHTML = '<div class="skl"></div><div class="skl"></div>';
    const [rs, rb] = await Promise.allSettled([loadMistakes(), loadBankM()]), at = () => location.hash === '#sehv'; if (!at()) return;
    if (rs.reason && rb.reason) { app.innerHTML = `<div class="err">${E(rs.reason.message)}</div>`; return; }
    const ALL = { b: rb.value || [], s: rs.value || [] }, TK = () => src === 'b' ? 'mk_tpb' : 'mk_tp';
    let M = mastered(), src = sessionStorage.getItem('mk_src'); if (src !== 'b' && src !== 's') src = !ALL.b.length && ALL.s.length ? 's' : 'b';
    let all = ALL[src], tp = sessionStorage.getItem(TK()) || 'all', cur = null, ans = null, checked = false, showDone = false;
    const left = () => all.filter(x => showDone ? M.has(x.k) : !M.has(x.k));
    const list = () => left().filter(x => tp === 'all' || x.tp === tp);
    const head = () => {
      const L = left(), T = {}; L.forEach(x => T[x.tp] = (T[x.tp] || 0) + 1);
      if (tp !== 'all' && !T[tp]) tp = 'all';
      const nd = all.filter(x => M.has(x.k)).length, nl = all.length - nd, w = k => ALL[k].filter(x => !M.has(x.k)).length;
      const tn = k => src === 'b' ? L.find(x => x.tp === k)?.t : TOPICS[k];
      return `<div class="ah"><h2>📕 Səhvlərim</h2><button class="btn g" data-lib aria-label="Geri">◀</button></div>
      <div class="mksrc" role="tablist">${[['b', 'Toplunun çətin sualları'], ['s', 'Sınaq səhvləri']].map(([k, t]) => `<button role="tab" data-src="${k}" aria-selected="${src === k}" class="${src === k ? 'on' : ''}"><b>${w(k)}</b><span>${t}</span></button>`).join('')}</div>
      <div class="mkst"><div><b>${nl}</b><small>təkrar gözləyir</small></div><div class="ok"><b>${nd}</b><small>düzəldilib</small></div><div><b>${all.length ? Math.round(nd / all.length * 100) : 0}%</b><small>irəliləyiş</small></div></div>
      <div class="seg" style="margin:10px 0"><button data-sd="0" class="${showDone ? '' : 'on'}">Təkrar ediləcək</button><button data-sd="1" class="${showDone ? 'on' : ''}">Düzəltdiklərim</button></div>
      <div class="mktp"><button data-tp="all" class="${tp === 'all' ? 'on' : ''}">Hamısı <small>${L.length}</small></button>${Object.keys(T).sort((a, b) => T[b] - T[a]).map(k => `<button data-tp="${k}" class="${tp === k ? 'on' : ''}">${E(tn(k))} <small>${T[k]}</small></button>`).join('')}</div>`;
    };
    const inp = (q, a) => {
      if (q.t === 'mc') return `<div class="sxo">${q.o.map((o, i) => { const v = L5[i], ok = checked && cur.key.mc[q.n] === v, bad = checked && a === v && !ok; return `<button data-v="${v}" class="${ok ? 'okv' : bad ? 'badv' : a === v ? 'on' : ''}" ${checked ? 'disabled' : ''}><b>${v}</b><span>${o}</span></button>`; }).join('')}</div>`;
      if (q.t === 'num') return `<label class="sxlbl">Cavabın:</label><input class="sel sxinp" id="mkin" autocomplete="off" autocapitalize="off" spellcheck="false" value="${E(a ?? '')}" ${checked ? 'disabled' : ''} placeholder="cavabı yaz">`;
      if (q.t === 'set') return `<label class="sxlbl">Düzgün olanların hamısını seç:</label><div class="sxset${q.items.some(t => /<\/\w+>/.test(t)) ? ' cd' : ''}">${q.items.map((t, i) => { const v = String(i + 1); return `<button data-v="${v}" class="${String(a || '').includes(v) ? 'on' : ''}" ${checked ? 'disabled' : ''}><b>${v}.</b><span>${keyT(t)}</span><i></i></button>`; }).join('')}</div>`;
      if (q.t === 'match') return `<div class="mtq"><div class="mtc">${q.L.map((t, i) => `<p><b>${i + 1}.</b> ${RH(t)}</p>`).join('')}</div><div class="mtc">${q.R.map((t, i) => `<p><b>${l5[i]}.</b> ${RH(t)}</p>`).join('')}</div></div><div class="mtg">${q.L.map((_, r) => `<div class="mtr"><b>${r + 1} –</b>${q.R.map((_, c) => `<button data-r="${r + 1}" data-c="${l5[c]}" class="${String(a?.[r + 1] || '').includes(l5[c]) ? 'on' : ''}" ${checked ? 'disabled' : ''}>${l5[c]}</button>`).join('')}</div>`).join('')}</div>`;
      return '';
    };
    const draw = () => {
      const Ls = list();
      if (cur && !Ls.includes(cur) && !checked) cur = null;
      if (!cur) { cur = Ls[0] || null; ans = null; checked = false; }
      let body;
      if (!cur) body = `<div class="empty">${showDone ? 'Hələ düzəltdiyin sual yoxdur.' : all.length ? 'Bu bölmədə təkrar ediləcək sual qalmayıb 🎉' : (src === 'b' ? rb : rs).reason ? 'Yüklənmədi. İnterneti yoxlayıb yenidən aç.' : src === 'b' ? 'Hələ səhvin yoxdur.<br>Dərsin sonundakı test bankında səhv etdiyin suallar burada toplanacaq.' : 'Hələ səhv yoxdur.<br>Sınaq səhvlərin müəllim cavabları açandan sonra burada görünür.'}</div>`;
      else if (cur.b) {
        const i = Ls.indexOf(cur); if (i >= 0) cur._i = i;
        body = `<div class="card sxcard mkcard"><div class="sxhd"><span class="sxn">${cur.n}</span><span class="mt mkfrom">${E(cur.t)}</span><span class="sxm bad">topluda səhv</span></div>
        ${i < 0 ? '' : `<div class="mt" style="font-size:12px;margin:-4px 0 8px">${i + 1} / ${Ls.length}</div>`}
        <div id="bkc">${KPB.view(cur.q, showDone ? KPB.right(cur.q) : checked ? ans : null, { shown: showDone, good: '✓ Afərin, düz! Sual “Düzəltdiklərim”ə keçdi.', bad: '✗ Yenə səhvdir, sual siyahıda qalır.' })}</div>
        <div class="row" style="gap:8px;margin-top:12px">${showDone ? `<button class="btn g" id="mkback">↩ Yenidən təkrara qaytar</button>` : ''}<button class="btn g" id="mknx" ${Ls.length < 2 && !checked ? 'disabled' : ''}>Növbəti ▶</button></div></div>`;
      }
      else {
        const q = cur.q, i = Ls.indexOf(cur); if (i >= 0) cur._i = i; const ok = checked && (q.t === 'mc' ? ans === cur.key.mc[q.n] : openOk(cur.key.open[q.n], ans, q));
        body = `<div class="card sxcard mkcard"><div class="sxhd"><span class="sxn">${q.n}</span><span class="mt mkfrom">${E(cur.m.title)}</span><span class="sxm ${cur.was === -1 ? 'bad' : ''}">${cur.was === -1 ? 'əvvəl səhv' : 'əvvəl boş'}</span></div>
        <div class="mt" style="font-size:12px;margin:-4px 0 8px">${E(TOPICS[cur.tp])} · ${i < 0 ? '' : `${i + 1} / ${Ls.length}`}</div>
        <div class="sxqt">${q.h}</div>${inp(q, ans)}
        ${checked ? `<div class="msg ${ok ? 'ok' : 'bad'}" style="margin-top:12px">${ok ? '✓ Afərin, düz! Sual “Düzəltdiklərim”ə keçdi.' : `✗ Yenə səhvdir. Düzgün cavab: <b>${E(keyText(q, cur.key))}</b>. Sual siyahıda qalır.`}</div>${solHTML(q)}` : ''}
        <div class="row" style="gap:8px;margin-top:12px">${showDone ? `<button class="btn g" id="mkback">↩ Yenidən təkrara qaytar</button>` : checked ? '' : '<button class="btn" id="mkchk">Yoxla</button>'}<button class="btn g" id="mknx" ${Ls.length < 2 && !checked ? 'disabled' : ''}>Növbəti ▶</button></div></div>`;
      }
      app.innerHTML = head() + body;
      app.querySelectorAll('[data-tp]').forEach(b => b.onclick = () => { tp = b.dataset.tp; sessionStorage.setItem(TK(), tp); cur = null; draw(); });
      app.querySelectorAll('[data-src]').forEach(b => b.onclick = () => { if (src === b.dataset.src) return; src = b.dataset.src; sessionStorage.setItem('mk_src', src); all = ALL[src]; tp = sessionStorage.getItem(TK()) || 'all'; showDone = false; cur = null; checked = false; draw(); });
      app.querySelectorAll('[data-sd]').forEach(b => b.onclick = () => { showDone = b.dataset.sd === '1'; cur = null; draw(); });
      app.querySelectorAll('.sxqt .qimg,.sxqt .qsvg').forEach(i => i.onclick = () => zoom(i));
      app.querySelectorAll('details.sxsol').forEach(d => d.ontoggle = () => d.open && mountPy(d));
      if (!cur) return;
      const q = cur.q;
      if (cur.b) KPB.bind($('#bkc'), q, checked || showDone ? 1 : null, v => { ans = v; checked = true; if (KPB.okA(q, v)) { M.add(cur.k); saveM(M); } draw(); });
      else if (!checked && !showDone) {
        if (q.t === 'mc') app.querySelectorAll('.sxo button').forEach(b => b.onclick = () => { ans = b.dataset.v; draw(); });
        if (q.t === 'num') { const i = $('#mkin'); i.oninput = () => ans = i.value.trim(); }
        if (q.t === 'set') app.querySelectorAll('.sxset button').forEach(b => b.onclick = () => { const s = new Set(String(ans || '')); s.has(b.dataset.v) ? s.delete(b.dataset.v) : s.add(b.dataset.v); ans = [...s].sort().join(''); b.classList.toggle('on'); });
        if (q.t === 'match') app.querySelectorAll('.mtr button').forEach(b => b.onclick = () => { const m = { ...(ans || {}) }, r = b.dataset.r, s = new Set(String(m[r] || '')); s.has(b.dataset.c) ? s.delete(b.dataset.c) : s.add(b.dataset.c); m[r] = [...s].sort().join(''); ans = m; b.classList.toggle('on'); });
      }
      const ck = $('#mkchk'); if (ck) ck.onclick = () => {
        if (empty(q, ans)) { toast('Əvvəlcə cavab ver.'); return; }
        checked = true; const ok = q.t === 'mc' ? ans === cur.key.mc[q.n] : openOk(cur.key.open[q.n], ans, q);
        if (ok) { M.add(cur.k); saveM(M); }
        draw();
      };
      const bk = $('#mkback'); if (bk) bk.onclick = () => { M.delete(cur.k); saveM(M); cur = null; draw(); toast('Sual təkrar siyahısına qaytarıldı'); };
      $('#mknx').onclick = () => {
        const Ls2 = list(); let i = Ls2.indexOf(cur);
        const nx = i < 0 ? Ls2[Math.min(cur._i || 0, Ls2.length - 1)] : Ls2[(i + 1) % Ls2.length];
        cur = nx || null; ans = null; checked = false; draw(); window.scrollTo({ top: 0, behavior: 'smooth' });
      };
    };
    draw();
  }

  // ================= YOXLAMA NÖVBƏSİ (müəllim) =================
  // sakit sınaq: hamıya bağlıdır, yazan yoxdur və bütün işləri yekunlaşıb. Yenidən açılana qədər cəhdləri bir də oxunmur
  let QT = {}; try { QT = JSON.parse(localStorage.getItem('kp_quiet') || '{}'); } catch (e) { }
  const saveQ = () => { try { localStorage.setItem('kp_quiet', JSON.stringify(QT)); } catch (e) { } };
  const settled = m => !(m.groups || []).length && Date.now() > (m.gt || 0) + ((m.dur || 60) + 10) * 60e3;
  const quiet = m => { const q = QT[m.id]; return !!q && settled(m) && q.u === (m.updated || 0) && q.t > (m.gt || 0); };
  const setQuiet = (m, on, n) => { if (on && settled(m)) { QT[m.id] = { t: Date.now(), u: m.updated || 0, n }; saveQ(); } else unquiet(m.id); };
  function unquiet(id) { if (QT[id]) { delete QT[id]; saveQ(); } }
  async function pendingAll(full) {
    const metas = await api.listSinaq(), out = [];
    await Promise.all(metas.filter(m => m.nw !== 0 && (full || !quiet(m))).map(async m => { let A; try { A = await api.listAtt(m.id); } catch (e) { return; } A.filter(a => isDone(a) && !a.ok).forEach(a => out.push({ m, a })); setQuiet(m, A.every(a => a.ok), A.length); }));
    return out.sort((x, y) => (x.a.subAt || deadline(x.a)) - (y.a.subAt || deadline(y.a)));
  }
  async function queue(el) {
    el.innerHTML = '<div class="skl"></div><div class="skl"></div>';
    let P = await pendingAll(true), skip = new Set(), done = 0;
    const next = async () => {
      const it = P.find(x => !skip.has(x.m.id + x.a.u));
      if (!it) { el.innerHTML = `<div class="ah"><h2>Yoxlama növbəsi</h2><a class="btn g" href="#admin-x" aria-label="Geri"><i class="bk"></i>Geri</a></div><div class="empty">${P.length ? `Növbədə yalnız keçdiyin ${P.length} iş qaldı.<br><br><button class="btn" id="qrs">Yenidən başla</button>` : `Yoxlanmalı iş qalmadı.${done ? `<br>Bu dəfə ${done} iş təsdiqlədin.` : ''}`}</div>`; const r = el.querySelector('#qrs'); if (r) r.onclick = () => { skip.clear(); next(); }; return; }
      el.innerHTML = '<div class="skl"></div>';
      const { m, a } = it, [Q, key, imgs] = await Promise.all([getQ(m.id, m.updated), api.getSinaqKey(m.id), api.listImg(m.id, a.u).catch(() => [])]);
      const W = Q.filter(q => kind(q) === 'w'), g = { ...(a.g || {}) }, mkAI = () => m.ai && W.length ? C.ai().ctx({ id: m.id, u: a.u, W, imgs, sols: () => withSol(m.id, Q) }) : null; let AI = mkAI();
      const draw = () => {
        const S = score(Q, key, { ...a, g }), full = W.every(q => g[q.n] != null);
        el.innerHTML = `<div class="ah"><h2>Yoxlama növbəsi</h2><a class="btn g" href="#admin-x" aria-label="Geri"><i class="bk"></i>Geri</a></div>
        <div class="qhd"><div><b>${E(a.name || a.u)}</b><small>${E(C.gName(a.group))} · ${E(m.title)}</small></div><div class="qcnt"><b>${P.length}</b><small>iş qalıb</small></div></div>
        <div class="sxst" style="margin:10px 0"><div><b>${f1(S.part)}</b><small>${aNo(Q) ? aNo(Q) + ' bal' : 'ilkin bal'}</small></div><div class="ok"><b>${full ? f1(S.total) : '—'}</b><small>yekun</small></div><div><b>${imgs.length}</b><small>şəkil</small></div></div>${AI ? '<div data-aia style="margin-bottom:10px"></div>' : W.length && !m.paper ? aiOff(m) : ''}
        ${W.map(q => { const im = imgs.filter(x => x.q === q.n); return `<div class="card sxcard"><div class="sxhd"><span class="sxn">${q.n}</span><span class="sxtag q-w">YAZILI</span></div>${q.p ? '' : `<details class="qqt"><summary>Sualın mətni</summary><div class="sxqt">${q.h}</div></details>`}
          ${im.length ? `<div class="sxth">${im.map(x => `<div class="sxim big"><img src="${x.d}" alt=""></div>`).join('')}</div>` : m.paper ? '<p class="mt">Həll kağızdadır. Balını seçin.</p>' : noImg(AI)}
          ${AI ? `<div data-ai="${q.n}"></div>` : ''}<div class="sxgr">${GR.map(([v, t]) => `<button data-q="${q.n}" data-v="${v}" class="${g[q.n] === v ? 'on' : ''}">${t}</button>`).join('')}</div>${solHTML(q)}</div>`; }).join('')}
        <button class="go" id="qok">✓ Təsdiqlə və növbəti</button>
        <div class="row" style="gap:8px;margin-top:8px"><button class="btn g" id="qsk" style="flex:1">Keç (sonra yoxlayaram)</button><a class="btn g" style="flex:1;text-align:center" href="#admin-x-${E(m.id)}~${E(a.u)}">Tam səhifə</a></div>`;
        el.querySelectorAll('.sxim img,.sxqt .qsvg,.sxqt .qimg').forEach(i => i.onclick = () => zoom(i));
        el.querySelectorAll('details.sxsol').forEach(d => d.ontoggle = () => d.open && mountPy(d));
        el.querySelectorAll('.sxgr button').forEach(b => b.onclick = () => { g[b.dataset.q] = b.dataset.v; draw(); }); AI?.mount(el, g, (n, v) => { g[n] = v; draw(); }); aiOn(el, m, () => { AI = mkAI(); draw(); });
        el.querySelector('#qsk').onclick = () => { skip.add(m.id + a.u); next(); window.scrollTo({ top: 0 }); };
        el.querySelector('#qok').onclick = async e => {
          if (!W.every(q => g[q.n] != null)) { toast('Hər yazılı suala qiymət seçin.'); return; }
          busy(e.currentTarget, true);
          try { await api.gradeAtt(m.id, a.u, { g, ok: true, okAt: now() }); done++; P = P.filter(x => x !== it); toast(`Təsdiqləndi ✓ ${E(a.name || a.u)}`); (m.paper ? afterPaper(m) : api.listAtt(m.id).then(A => api.setRank(m.id, buildRank(Q, key, A)))).catch(() => { }); next(); window.scrollTo({ top: 0 }); }
          catch (er) { toast(er.message); busy(e.currentTarget, false); }
        };
      };
      draw();
    };
    next();
  }

  // ================= SON YAZANLAR (müəllim) =================
  const dayT = t => { const z = x => new Date(x).setHours(0, 0, 0, 0), k = Math.round((z(now()) - z(t)) / 864e5), D = new Date(t); return k <= 0 ? 'Bu gün' : k === 1 ? 'Dünən' : `${D.getDate()} ${AY[D.getMonth()]}${D.getFullYear() === new Date(now()).getFullYear() ? '' : ' ' + D.getFullYear()}`; };
  const AY = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'], hhmm = t => { const D = new Date(t); return `${String(D.getHours()).padStart(2, '0')}:${String(D.getMinutes()).padStart(2, '0')}`; };
  const KC = {}; // cavab açarı bir dəfə oxunur
  async function recent(el, fresh) {
    el.innerHTML = '<div class="skl"></div><div class="skl"></div>';
    let n = +sessionStorage.getItem('sn_n') || 40, fg = sessionStorage.getItem('sn_g') || 'all';
    const load = async f => {
      const [M, A0L] = await Promise.all([api.listSinaq(), api.listAttNew(n, f)]), MM = Object.fromEntries(M.map(m => [m.id, m]));
      const A = A0L.filter(a => MM[a.s] && !a.paper), P = {}; // kağız nəticələr bir dəfəyə yazılır, bura düşmür
      await Promise.all([...new Set(A.filter(isDone).map(a => a.s))].map(async s => { const m = MM[s], k = s + '|' + m.updated; try { P[s] = await Promise.all([getQ(s, m.updated), KC[k] ||= api.getSinaqKey(s)]); } catch (e) { delete KC[k]; } }));
      return { more: A0L.length >= n, L: A.map(a => { const done = isDone(a), p = P[a.s]; return { a, m: MM[a.s], done, t: done ? (a.subAt || Math.min(deadline(a), a.last || deadline(a))) : now(), S: done && p ? score(p[0], p[1], a) : null }; }).sort((x, y) => (x.done - y.done) || y.t - x.t) };
    };
    const draw = ({ L, more }) => {
      const gs = [...new Set(L.map(x => x.a.group))].filter(Boolean); if (fg !== 'all' && !gs.includes(fg)) fg = 'all';
      let day = '';
      const row = x => { const d = x.done ? dayT(x.t) : 'Hazırda yazır', h = d !== day ? `${day ? '</div>' : ''}<h3 class="snd">${d}</h3><div class="snl">` : ''; day = d;
        const r = !x.done ? `<em>${Math.max(0, Math.ceil((deadline(x.a) - now()) / 60e3))} dəq</em><small>qalıb</small>` : !x.S ? '<em>—</em>' : x.a.ok ? `<em style="color:${pcot(x.S.total)}">${f1(x.S.total)}</em><small>bal</small>` : `<em>${f1(x.S.part)}</em><small class="sny">yoxlanmalı</small>`;
        return `${h}<a class="snr" href="#admin-x-${E(x.a.s)}~${E(x.a.u)}" data-k="${E(x.a.s)}~${E(x.a.u)}"><time>${hhmm(x.done ? x.t : x.a.start)}</time><span><b>${E(x.a.name || x.a.u)}</b><small>${E(x.m.title)}</small><small>${E(C.gName(x.a.group))}</small></span><span class="snb">${r}</span></a>`; };
      const R = L.filter(x => fg === 'all' || x.a.group === fg);
      el.innerHTML = `<div class="ah"><h2>Son yazanlar</h2><button class="btn g" id="snf">Yenilə</button><a class="btn g" href="#admin-x" aria-label="Geri"><i class="bk"></i>Geri</a></div>
      ${gs.length > 1 ? `<div class="seg" style="flex-wrap:wrap;margin-bottom:6px"><button data-g="all" class="${fg === 'all' ? 'on' : ''}">Hamısı</button>${gs.map(g => `<button data-g="${E(g)}" class="${fg === g ? 'on' : ''}">${E(C.gName(g))}</button>`).join('')}</div>` : ''}
      ${R.length ? R.map(row).join('') + '</div>' : '<div class="empty">Hələ sınaq yazan yoxdur.</div>'}
      ${more ? '<button class="btn g" id="snm" style="width:100%;margin-top:14px">Daha əvvəlkiləri göstər</button>' : ''}`;
      el.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { fg = b.dataset.g; sessionStorage.setItem('sn_g', fg); draw({ L, more }); });
      el.querySelectorAll('.snr').forEach(a => a.addEventListener('click', () => sessionStorage.setItem('kp_sn', a.dataset.k)));
      el.querySelector('#snf').onclick = () => recent(el, true);
      const mb = el.querySelector('#snm'); if (mb) mb.onclick = async () => { mb.disabled = true; mb.textContent = 'Yüklənir…'; n += 40; try { const D = await load(); sessionStorage.setItem('sn_n', n); draw(D); } catch (e) { n -= 40; mb.disabled = false; mb.textContent = 'Daha əvvəlkiləri göstər'; toast('Yüklənmədi. İnterneti yoxlayın.'); } };
    };
    try { draw(await load(fresh)); } catch (e) { el.innerHTML = `<div class="ah"><h2>Son yazanlar</h2><a class="btn g" href="#admin-x" aria-label="Geri"><i class="bk"></i>Geri</a></div><div class="err">Siyahı yüklənmədi: ${E(e.message)}</div>`; }
  }

  // ================= QRUP ANALİZİ (müəllim) =================
  async function groupAn(el) {
    el.innerHTML = '<div class="skl"></div><div class="skl"></div>';
    const metas = (await api.listSinaq()).filter(m => !m.tot && !(quiet(m) && QT[m.id].n === 0)); // heç kim yazmayıbsa oxunmur
    const D = (await Promise.all(metas.map(async m => { const A = (await api.listAtt(m.id).catch(() => [])).filter(isDone); if (!A.length) return null; const [Q, key] = await Promise.all([getQ(m.id, m.updated), api.getSinaqKey(m.id)]); return { m, Q, key, A }; }))).filter(Boolean);
    if (!D.length) { el.innerHTML = '<div class="ah"><h2>Qrup analizi</h2><a class="btn g" href="#admin-x" aria-label="Geri"><i class="bk"></i>Geri</a></div><div class="empty">Hələ yazılmış sınaq yoxdur.</div>'; return; }
    const gs = [...new Set(D.flatMap(d => d.A.map(a => a.group)))].filter(Boolean);
    let fg = sessionStorage.getItem('ga_g') || 'all'; if (fg !== 'all' && !gs.includes(fg)) fg = 'all';
    let fs = sessionStorage.getItem('ga_s') || 'all', see = false; const hd = v => see ? v : '•••';
    const draw = () => {
      const D1 = D.filter(d => fs === 'all' || serOf(d.m) === fs).map(d => ({ ...d, A: d.A.filter(a => fg === 'all' || a.group === fg) })).filter(d => d.A.length);
      const T = {}, QS = [];
      D1.forEach(d => {
        const SS = d.A.map(a => ({ a, S: score(d.Q, d.key, a) }));
        d.Q.forEach(q => {
          const tp = topicOf(q); if (tp === '0') return; const t = (T[tp] ||= { c: 0, n: 0, q: 0 }); t.q++;
          if (kind(q) === 'w') { const gr = SS.filter(x => x.a.ok); gr.forEach(x => { t.c += gv(x.a.g?.[q.n]) || 0; t.n++; }); return; }
          const c = SS.filter(x => x.S.per[q.n] === 1).length; t.c += c; t.n += SS.length;
          QS.push({ d, q, p: Math.round(c / SS.length * 100), n: SS.length, tp });
        });
      });
      const TL = Object.entries(T).filter(([, t]) => t.n).map(([k, t]) => ({ k, p: Math.round(t.c / t.n * 100), q: t.q, n: t.n })).sort((a, b) => a.p - b.p);
      const hard = QS.filter(x => x.n >= 2).sort((a, b) => a.p - b.p).slice(0, 12);
      const nS = new Set(D1.flatMap(d => d.A.map(a => a.u))).size, nA = D1.reduce((x, d) => x + d.A.length, 0);
      const col = p => p >= 70 ? 'var(--ok)' : p >= 40 ? '#d9a400' : 'var(--bad)';
      el.innerHTML = `<div class="ah"><h2>Qrup analizi</h2><a class="btn g" href="#admin-x" aria-label="Geri"><i class="bk"></i>Geri</a></div>
      <p class="mt" style="margin:0 0 10px">Seçilmiş qrupun bütün yazdığı sınaqlar üzrə: hansı mövzunu zəif bilirlər və hansı suallarda ən çox səhv edirlər.</p>
      <div class="seg" style="flex-wrap:wrap;margin-bottom:8px"><button data-g="all" class="${fg === 'all' ? 'on' : ''}">Bütün qruplar</button>${gs.map(g => `<button data-g="${E(g)}" class="${fg === g ? 'on' : ''}">${E(C.gName(g))}</button>`).join('')}</div>
      <div class="scsubs"><button data-s="all" class="${fs === 'all' ? 'on' : ''}">Bütün bölmələr</button>${SER.filter(([k]) => D.some(d => serOf(d.m) === k)).map(([k, t, ic]) => `<button data-s="${k}" class="${fs === k ? 'on' : ''}">${t}</button>`).join('')}</div>
      <div class="sxst sxhs" style="margin:12px 0"><div><b>${D1.length}</b><small>sınaq</small></div><div><b>${hd(nS)}</b><small>şagird</small></div><div><b>${hd(nA)}</b><small>yazılmış iş</small></div><button class="ib sxey" data-sx aria-pressed="${see}" aria-label="${see ? 'Sayları gizlət' : 'Sayları göstər'}" title="${see ? 'Sayları gizlət' : 'Sayları göstər'}">${C.ico(see ? 'eyeoff' : 'eye')}</button></div>
      ${D1.length ? `<h3 style="margin:16px 0 8px">Mövzular üzrə düz cavab faizi <small class="mt">(zəifdən güclüyə)</small></h3>
      <div class="gat">${TL.map(t => `<div class="gatr"><span class="gatn"><span><b>${t.k}.</b> ${E(TOPICS[t.k])}</span><small>${t.q} sual</small></span><span class="sxdb"><i style="width:${Math.max(2, t.p)}%;background:${col(t.p)}"></i></span><b style="color:${col(t.p)}">${t.p}%</b></div>`).join('')}</div>
      <h3 style="margin:20px 0 8px">Ən çox səhv edilən suallar <small class="mt">(toxun — sınağın analizi açılır)</small></h3>
      <div class="gah">${hard.map(x => `<a class="gahr" href="#admin-x-${E(x.d.m.id)}"><span class="sxn">${x.q.n}</span><span><b>${E(x.d.m.title)}</b><small>${E(TOPICS[x.tp])}</small></span><em style="color:${col(x.p)}">${x.p}%</em></a>`).join('') || '<p class="mt">Kifayət qədər məlumat yoxdur.</p>'}</div>` : '<div class="empty">Bu seçimdə yazılmış sınaq yoxdur.</div>'}
      <p class="mt" style="font-size:12px;margin-top:12px">Mövzular sualın mətninə görə avtomatik təyin olunur, bəzən yanlış bölməyə düşə bilər. Yazılı suallarda orta qiymət nəzərə alınır (yalnız balı təsdiqlənmiş işlər).</p>`;
      el.querySelector('[data-sx]').onclick = () => { see = !see; draw(); };
      el.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { fg = b.dataset.g; sessionStorage.setItem('ga_g', fg); draw(); });
      el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { fs = b.dataset.s; sessionStorage.setItem('ga_s', fs); draw(); });
    };
    draw();
  }
  // bir qrupun sınaq xülasəsi: şagird ortaları, sınaq ortaları, ən zəif mövzular
  async function groupInfo(gid, metas) {
    const u = {}, ex = {}, T = {}, RK = Object.fromEntries((await api.listRanks().catch(() => [])).map(r => [r.id, r]));
    await Promise.all(metas.map(async m => {
      const has = (m.groups || []).includes(gid) || (m.review || []).includes(gid) || RK[m.id]?.g?.[gid]; if (!has) return;
      const A = (await api.listAtt(m.id)).filter(a => a.group === gid && isDone(a)); if (!A.length) return;
      const [Q, key] = await Promise.all([getQ(m.id, m.updated), api.getSinaqKey(m.id)]), L = [];
      A.forEach(a => { const S = score(Q, key, a); if (a.ok) { L.push(S.total); (u[a.u] ||= []).push(S.total); }
        Q.forEach(q => { const w = kind(q) === 'w'; if ((w && !a.ok) || topicOf(q) === '0') return; const t = (T[topicOf(q)] ||= { c: 0, n: 0 }); t.n++; t.c += w ? gv(a.g?.[q.n]) || 0 : S.per[q.n] === 1 ? 1 : 0; }); });
      ex[m.id] = { n: L.length, avg: L.length ? L.reduce((x, y) => x + y, 0) / L.length : 0 };
    }));
    return { ex, u: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { n: v.length, avg: v.reduce((x, y) => x + y, 0) / v.length }])),
      weak: Object.entries(T).filter(([, t]) => t.n >= 4).map(([k, t]) => ({ t: TOPICS[k], p: Math.round(t.c / t.n * 100) })).filter(x => x.p < 60).sort((a, b) => a.p - b.p).slice(0, 3) };
  }
  const leave = () => { clearInterval(SN?.tm); SN?.cleanup?.(); SN = null; };
  // ================= ŞAGİRD KARTI (müəllim üçün) =================
  // DİM-in 19 bölməsi
  const TOPICS = { 0: '—', 1: 'İnformasiya və informasiya prosesləri. İnformasiya təhlükəsizliyi', 2: 'Say sistemləri. Hesab əməlləri', 3: 'İnformasiyanın kodlaşdırılması. Kompüter qrafikası', 4: 'İnformasiyanın ölçü vahidləri. İnformasiya miqdarının ölçülməsi', 5: 'Cədvəl informasiya modeli. Modelləşdirmə', 6: 'Ağac və qraf informasiya modeli', 7: 'Kompüterin aparat təminatı', 8: 'Proqram təminatı. Əməliyyat sistemi', 9: 'Mətnlərin emalı', 10: 'Elektron cədvəl: ünvanlar, düsturlar, funksiyalar', 11: 'Elektron cədvəldə diaqramlar', 12: 'Verilənlər bazası', 13: 'Alqoritm', 14: 'Python: dəyişənlər, daxiletmə/xaricetmə, şərt operatoru', 15: 'Python: dövr operatoru, ədədlər üzərində əməllər', 16: 'Python: sətirlər, siyahılar, funksiya', 17: 'Kompüter şəbəkələri. İnternet', 18: 'Veb-proqramlaşdırma. HTML. Siyahılar', 19: 'HTML: cədvəl, rəng, qrafika, istinadlar' };
  function topicOf(q) {
    if (q.p && !q.tp) return '0';
    if (q.tp && TOPICS[q.tp]) return String(q.tp);
    const raw = [q.h, ...(q.o || []), ...(q.L || []), ...(q.R || [])].join(' ');
    const t = raw.replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').toLowerCase();
    const has = (...a) => a.some(x => t.includes(x));
    const w = (...a) => a.some(x => new RegExp('(^|[^a-zəöüğışç0-9])' + x + '($|[^a-zəöüğışç0-9])').test(t));
    const pyKind = () => { const c = (t + ' ' + (q.py?.code || '')).toLowerCase(); if (/def |\[|\.(append|split|count|find|index|reverse|sort|join|upper|lower|replace|insert|pop|remove|isdigit|isalpha)\(|str\(|len\(|list\(/.test(c)) return '16'; if (/while |for /.test(c)) return '15'; return '14'; };
    if (has('blok-sxem', 'alqoritm') || /başlanğıc/i.test(raw) && raw.includes('qsvg')) return '13';
    if (q.t === 'photo') return has('python') ? pyKind() : '13';
    if (has('axtarış server', 'tapılmış səhifə', 'səhifələrin sayı', 'axtarış sistem')) return '17';
    if (has('<html', '<li', '<ol', '<ul', '<dl', '<table', '<td', '<th', '<tr', '<img', '<a ', '<b>', '<i>', '<u>', '<em', '<strong', 'veb-səhifə', 'veb-brauzer', 'html', 'veb-sayt')) return has('<table', '<td', '<th', '<tr', '<img', '<a ', 'href', 'bgcolor', 'istinad', 'cədvəl') ? '19' : '18';
    if (has('python', 'print(', 'input(', 'range(', 'şərt operator')) return pyKind();
    if (has('ip-ünvan', 'ip – ünvan', 'ip ünvan', 'internet', 'şəbəkə', 'url', 'domen', 'protokol')) return '17';
    if (has('verilənlər baza', 'sorğu')) return '12';
    if (has('diaqram')) return '11';
    if (has('elektron cədvəl', 'xana', 'excel', 'düstur')) return '10';
    if (/qraf(?!ik)/.test(t) || has('qonşuluq matris', 'çəki matris', 'şəhərlərini', 'məntəqə', 'nəsil ağac', 'ağac')) return '6';
    if (has('say sistem', 'ikilik', 'onluq', '16-lıq', '8-lik', '2-lik') || /<sub>\s*(2|8|16)\s*<\/sub>/.test(raw)) return '2';
    if (has('control panel', 'idarəetmə paneli')) return '8';
    if (has('xidməti klaviş', 'funksional', 'kursorun idarə')) return '7';
    if (has('mətn redaktor', 'mətn prosessor', 'ms word', 'abzas', 'ctrl', 'backspace', 'mətn faylına', 'kursor')) return '9';
    if (has('sezar', 'şifr', 'piksel', 'palitra', 'rəng', 'rgb', 'cmyk', 'true color', 'high color', 'ascii', 'unicode', 'kodlaşdır', 'qrafik təsvir')) return '3';
    if (has('qurğu', 'prosessor', 'monitor', 'printer', 'skaner', 'plotter', 'sistem lövhə') || w('ram', 'ssd')) return '7';
    if (w('bit', 'bayt', 'kbayt', 'mbayt', 'gbayt', 'tbayt', 'klaster') || has('əlifba', 'ötürmə sürət', 'ötürülmə sürət', 'informasiya həcm', 'informasiya tutum')) return '4';
    if (has('windows', 'fayl', 'qovluq', 'kontekst menyu', 'tapşırıqlar zolağ', 'əməliyyat sistem', 'proqram təminat', 'tətbiqi proqram')) return '8';
    if (has('məlumdur', 'peşə', 'təsadüf', 'model', 'cildli')) return '5';
    return '1';
  }
  const secName = m => { const s = serOf(m), b = (SER.find(x => x[0] === s) || [, 'Digər'])[1]; const c = clsOf(m), t = typOf(m); return b + (c ? ` · ${c}-${c === '10' ? 'cu' : 'ci'}` : '') + (t ? ` · ${t === 'msi' ? 'MSİ' : 'ÜSİ'}` : ''); };
  const fdate = ms => ms ? new Date(ms).toLocaleDateString('az-AZ', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—';
  const dur = (a, Mx) => { if (!a.start) return '—'; if (!a.subAt) return isDone(a) ? '<span title="Təhvil verməyib, vaxt özü bitib">vaxt bitib</span>' : 'yazır'; const end = a.subAt, m = Math.max(0, Math.round((end - a.start) / 60e3)); return m + ' dəq'; };
  async function studentCard(el, u) {
    el.innerHTML = '<div class="skl"></div><div class="skl"></div><div class="skl"></div>';
    const [studs, metas, myAtts] = await Promise.all([api.listStudents(), api.listSinaq(), api.listAttU(u)]);
    const st = studs.find(s => s.id === u);
    if (!st) { el.innerHTML = '<div class="err">Şagird tapılmadı.</div>'; return; }
    const MM = Object.fromEntries(metas.map(m => [m.id, m]));
    const mine = myAtts.filter(a => MM[a.s]);
    const RA = (await Promise.all(mine.map(async a => {
      const m = MM[a.s];
      const [Q, key, all] = await Promise.all([getQ(a.s, m.updated), api.getSinaqKey(a.s).catch(() => null), api.listAtt(a.s).catch(() => [])]);
      const S = score(Q, key, a), RK = buildRank(Q, key, all), done = isDone(a);
      const g = RK.g[a.group] || RK.g[st.group] || { n: 0, avg: 0, max: 0 };
      return { m, a, Q, key, S, done, ok: !!a.ok, t: a.ok ? S.total : null, part: S.part, rk: RK.u[a.u], gs: g, all: RK.all };
    }))).sort((x, y) => (x.a.start || 0) - (y.a.start || 0));
    const wrote = new Set(mine.map(a => a.s));
    const MA = metas.filter(m => (m.groups || []).includes(st.group) && !wrote.has(m.id)).sort((a, b) => (b.order ?? 0) - (a.order ?? 0));
    const avg = arr => arr.length ? r1(arr.reduce((x, y) => x + y, 0) / arr.length) : null;
    const SL = SER.filter(([k]) => RA.some(r => serOf(r.m) === k) || MA.some(m => serOf(m) === k));
    let sec = sessionStorage.getItem('sc_sec'); if (!SL.some(([k]) => k === sec)) sec = SL[0]?.[0] || 'qebul';
    let sub = 'all';
    const draw = () => {
    const inS = m => serOf(m) === sec && (sub === 'all' || secName(m) === sub);
    const R = RA.filter(r => inS(r.m)), missed = MA.filter(inS);
    const subs = [...new Set([...RA.map(r => r.m), ...MA].filter(m => serOf(m) === sec).map(secName))];
    const secAvg = k => avg(RA.filter(r => r.ok && serOf(r.m) === k).map(r => r.t));
    const G = R.filter(r => r.ok);
    const tAvg = avg(G.map(r => r.t)), tMax = G.length ? Math.max(...G.map(r => r.t)) : null, tMin = G.length ? Math.min(...G.map(r => r.t)) : null;
    const last = G[G.length - 1], prev = G[G.length - 2], diff = last && prev ? r1(last.t - prev.t) : null;
    const gAvg = avg(G.map(r => r.gs.avg)), gMax = avg(G.map(r => r.gs.max));
    const avail = metas.filter(m => inS(m) && ((m.groups || []).includes(st.group) || wrote.has(m.id))).length;
    // mövzular
    const TP = {};
    R.filter(r => r.done).forEach(r => r.Q.forEach(q => {
      const k = kind(q); let v;
      if (k === 'w') { const g = gv(r.a.g?.[q.n]); if (g == null) return; v = g; } else v = r.S.per[q.n] === 1 ? 1 : 0;
      const tp = topicOf(q); if (tp === '0') return; (TP[tp] ||= { s: 0, n: 0 }); TP[tp].s += v; TP[tp].n++;
    }));
    const TL = Object.entries(TP).map(([k, x]) => ({ k, n: x.n, p: Math.round(x.s / x.n * 100) })).sort((a, b) => a.p - b.p);
    const weak = TL.filter(x => x.n >= 2 && x.p < 70).slice(0, 3);
    const col = p => p >= 70 ? 'var(--ok)' : p >= 40 ? '#d9a400' : 'var(--bad)';
    // qrafik
    const chart = () => {
      const P = R.filter(r => r.ok || r.done); if (P.length < 1) return '<div class="empty">Hələ qiymətləndirilmiş sınaq yoxdur.</div>';
      const W = 640, H = 230, l = 38, rgt = 14, tp = 14, bt = 34, n = P.length, pd = 30, X = i => n === 1 ? (l + W - rgt) / 2 : l + pd + i * (W - l - rgt - 2 * pd) / (n - 1), Y = v => tp + (100 - v) * (H - tp - bt) / 100;
      const grid = [0, 25, 50, 75, 100].map(v => `<line x1="${l}" x2="${W - rgt}" y1="${Y(v)}" y2="${Y(v)}" class="scg"/><text x="${l - 6}" y="${Y(v) + 4}" text-anchor="end" class="sct">${v}</text>`).join('');
      const pts = P.map((r, i) => [X(i), Y(r.ok ? r.t : r.part), r]);
      const line = pts.filter(p => p[2].ok).map(p => p[0] + ',' + p[1]).join(' ');
      const gl = P.map((r, i) => r.gs.n ? X(i) + ',' + Y(r.gs.avg) : null).filter(Boolean).join(' ');
      return `<svg viewBox="0 0 ${W} ${H}" class="scchart">${grid}<polyline points="${gl}" class="scga"/><polyline points="${line}" class="scl"/>${pts.map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="5.5" class="${r.ok ? 'scp' : 'scp0'}"><title>${E(r.m.title)}: ${r.ok ? f1(r.t) : 'yoxlanır'}</title></circle><text x="${x}" y="${y < 28 ? y + 20 : y - 10}" text-anchor="middle" class="scv">${r.ok ? f1(r.t) : '…'}</text><text x="${x}" y="${H - 12}" text-anchor="middle" class="sct">${i + 1}</text>`).join('')}</svg><div class="sclg"><span><i class="a"></i>Şagirdin balı</span><span><i class="b"></i>Qrup ortası</span><span><i class="c"></i>Yazılı hissə yoxlanır</span></div>`;
    };
    const card = (ic, v, l, cls = '') => `<div class="scs ${cls}"><span>${ic}</span><b>${v ?? '—'}</b><small>${l}</small></div>`;
    el.innerHTML = `<div class="ah"><h2>Sınaq kartı</h2><a class="btn g" href="#admin-s"><i class="bk"></i>Şagirdlər</a></div>
    <div id="scard" class="scard">
      <div class="schead"><div class="scav">${E((st.name || '?')[0])}</div><div><h3>${E(st.name)}</h3><small>${E(C.gName(st.group))} · ${E(st.id)} · ${fdate(Date.now())}</small></div></div>
      ${SL.length ? `<div class="scsecs">${SL.map(([k, t, ic]) => { const v = secAvg(k); return `<button data-sec="${k}" class="${k === sec ? 'on' : ''}">${t}<small>${v != null ? 'orta ' + f1(v) : 'bal yoxdur'}</small></button>`; }).join('')}</div>` : ''}
      ${subs.length > 1 ? `<div class="scsubs"><button data-sub="all" class="${sub === 'all' ? 'on' : ''}">Hamısı</button>${subs.map(x => `<button data-sub="${E(x)}" class="${x === sub ? 'on' : ''}">${E(x.split(' · ').slice(1).join(' · ') || x)}</button>`).join('')}</div>` : ''}
      <div class="scsel">${E(SL.find(x => x[0] === sec)?.[1] || '')}${sub !== 'all' ? ' · ' + E(sub.split(' · ').slice(1).join(' · ')) : ''} — göstəricilər yalnız bu bölmə üzrə</div>
      <div class="scgrid">
        ${card(C.ico('sheet'), `${R.length}<small>/${avail}</small>`, 'yazdığı sınaq')}
        ${card(C.ico('chart'), tAvg != null ? f1(tAvg) : null, 'orta bal', 'c1')}
        ${card(C.ico('upr'), tMax != null ? f1(tMax) : null, 'ən yüksək', 'c2')}
        ${card(C.ico('dnr'), tMin != null ? f1(tMin) : null, 'ən aşağı', 'c3')}
        ${card(C.ico('clock'), last ? f1(last.t) : null, 'son sınaq' + (diff != null ? ` <em class="${diff >= 0 ? 'up' : 'dn'}">${diff >= 0 ? '▲ +' : '▼ '}${f1(diff)}</em>` : ''), 'c4')}
      </div>
      <h4 class="sch">Bal dinamikası</h4>${chart()}
      <h4 class="sch">Qrup ilə müqayisə <small class="mt">(yazdığı sınaqlar üzrə orta)</small></h4>
      <div class="sccmp">${[['Şagird', tAvg, 'var(--blue)'], ['Qrup ortası', gAvg, '#8a8f98'], ['Qrupun ən yaxşısı', gMax, 'var(--ok)']].map(([l, v, c]) => `<div><span>${l}</span><span class="sxdb"><i style="width:${v || 0}%;background:${c}"></i></span><b>${v != null ? f1(v) : '—'}</b></div>`).join('')}</div>
      ${TL.length ? `<h4 class="sch">Mövzular üzrə doğru cavab faizi <small class="mt">(DİM bölmələri)</small></h4>${weak.length ? `<div class="scweak">Zəif mövzular: ${weak.map(x => `<b>${x.k}. ${E(TOPICS[x.k])}</b> (${x.p}%)`).join(', ')}</div>` : '<div class="scweak ok">Zəif mövzu görünmür</div>'}<div class="sctp">${TL.slice().sort((a, b) => b.p - a.p).map(x => `<div><span title="${E(TOPICS[x.k])}"><b class="sctn">${x.k}</b> ${E(TOPICS[x.k])}</span><span class="sxdb"><i style="width:${Math.max(2, x.p)}%;background:${col(x.p)}"></i></span><b>${x.p}%</b><small>${x.n} sual</small></div>`).join('')}</div>` : ''}
      <h4 class="sch">Sınaqlar</h4>
      <div class="tw"><table class="t sct2"><tr><th>#</th><th>Sınaq</th><th>Tarix</th><th>Bal</th><th>Yer</th><th>Qrup ortası</th><th>Qapalı<br><small>d/s/b</small></th><th>Açıq</th><th>Yazılı</th><th>Vaxt</th><th>Çıxış</th></tr>
      ${R.map((r, i) => `<tr data-ex="${E(r.m.id)}"><td>${i + 1}</td><td><b>${E(r.m.title)}</b><br><small class="mt">${E(secName(r.m))}</small></td><td>${fdate(r.a.start)}</td><td><b>${r.ok ? f1(r.t) : r.done ? `<span class="mt">yoxlanır</span><br><small>1–27: ${f1(r.part)}</small>` : '<span class="mt">yazır…</span>'}</b></td><td>${r.ok && r.rk ? r.rk.rg : '—'}</td><td>${r.gs.n ? f1(r.gs.avg) : '—'}</td>${r.S.tot ? '<td>—</td><td>—</td><td>—</td>' : `<td>${r.S.D}/${r.S.Y}/${r.S.B}</td><td>${r.S.K}/${r.S.KN}</td><td>${r.ok ? f1(r.S.W) + '/' + r.S.WN : '—'}</td>`}<td>${r.a.paper ? '—' : dur(r.a)}</td><td>${r.a.paper ? '—' : r.a.lv ? `<b class="badc">${C.ico('warn', 14)} ${r.a.lv}</b>` : '0'}</td></tr>`).join('')}
      ${missed.map(m => `<tr class="scmiss"><td>✖</td><td><b>${E(m.title)}</b><br><small>${E(secName(m))}</small></td><td colspan="9"><b>Yazmayıb</b></td></tr>`).join('')}
      ${!R.length && !missed.length ? '<tr><td colspan="11" class="mt">Bu bölmədə sınaq yoxdur.</td></tr>' : ''}</table></div>
      <p class="mt scfoot">Konspekt PRO · Rəhman Şərifov</p>
    </div>
    <div class="row" style="margin-top:12px;gap:8px"><button class="btn" id="scpng">${C.ico('down')}Şəkil kimi yüklə (PNG)</button></div>`;
    el.querySelectorAll('tr[data-ex]').forEach(tr => tr.onclick = () => location.hash = `admin-x-${tr.dataset.ex}~${u}`);
    el.querySelectorAll('[data-sec]').forEach(b => b.onclick = () => { sec = b.dataset.sec; sub = 'all'; sessionStorage.setItem('sc_sec', sec); draw(); });
    el.querySelectorAll('[data-sub]').forEach(b => b.onclick = () => { sub = b.dataset.sub; draw(); });
    el.querySelector('#scpng').onclick = async e => {
      busy(e.target, true);
      try {
        if (!window.html2canvas) await new Promise((r, j) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'; s.onload = r; s.onerror = () => j(new Error('Şəkil modulu yüklənmədi (internet?)')); document.head.append(s); });
        const node = el.querySelector('#scard'), bg = getComputedStyle(document.body).backgroundColor;
        const cv = await window.html2canvas(node, { backgroundColor: bg, scale: 2, useCORS: true });
        const a = document.createElement('a'); a.href = cv.toDataURL('image/png'); a.download = `${st.name} - nəticələr.png`; a.click();
      } catch (er) { toast(er.message); }
      busy(e.target, false);
    };
    };
    draw();
  }
  return { paperOpen, unseen, resSeen: id => !!localStorage.getItem(seenK(id)), topPage, freshPaper, allow, mistakes, studentList, mySinaqs, exam, adminView, score, leave, studentCard, groupInfo };
}
