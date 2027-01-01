// Kağız sınaqlar (müəllim paneli): cavab açarı, kartların çapı, telefonla yoxlama
import * as K from './kart.js?v=129';
// "1.D 2.A … 23. 100 24. 1,3,6 27. 1-d,a; 2-e" və ya "DADAAE…" mətnindən açar
export function parseKey(txt) {
  const t = String(txt || '').replace(/\u00a0/g, ' ').replace(/[–—−]/g, '-'), mc = {}, open = {};
  const mk = n => new RegExp(`(?:^|[\\s;,|])${n}(?:\\s*[.):=]|\\s+-\\s+|-|\\s+(?=\\S))\\s*`, 'gi');
  const nx = (n, from) => { const r = mk(n); r.lastIndex = from; const m = r.exec(t); return m ? { a: m.index, b: r.lastIndex } : null; };
  let p = nx(23, 0); { let q = p; while (q && Object.keys((t.slice(0, q.a).match(/[a-e]/gi) || [])).length < 10) { q = nx(23, q.b); } p = q || p; }
  const M = p ? t.slice(0, p.a) : t; let k = 0; for (const m of M.matchAll(/(\d{1,2})\s*[-.):=]?\s*([a-e])(?![a-zəöüğışç])/gi)) { const n = +m[1]; if (n >= 1 && n <= 22 && !mc[n]) { mc[n] = m[2].toUpperCase(); k++; } }
  if (k < 8) { const L = M.replace(/[^a-e]/gi, '').toUpperCase(); if (L.length >= 8) { for (const x in mc) delete mc[x]; [...L].slice(0, 22).forEach((c, i) => mc[i + 1] = c); } }
  const P = []; if (p) { P.push([23, p]); let f = p.b; for (let n = 24; n <= 30; n++) { const m = nx(n, f); if (m) { P.push([n, m]); f = m.b; } } }
  P.forEach(([n, m], i) => { const v = t.slice(m.b, P[i + 1] ? P[i + 1][1].a + 1 : t.length).trim().replace(/[;,.|\s]+$/, ''); const c = classify(v); if (c) open[n] = c; });
  return { mc, open };
}
export function classify(v) {
  v = String(v || '').trim(); if (!v) return null;
  if (/^(yazılı|kod|proqram|python|alqoritm|blok|şəkil)|^[*-]+$/i.test(v)) return { t: 'photo', v: '' };
  const g = [...v.matchAll(/(\d)\s*[-.:)=]?\s*((?:[a-h](?![a-zəöüğışç]{2,})[\s,]*)+)/gi)]; if (g.length >= 2 && /^1/.test(v)) return { t: 'match', v: Object.fromEntries(g.map(m => [m[1], [...m[2].toLowerCase()].filter(c => /[a-h]/.test(c)).sort().join('')])) };
  const s = v.split(/[,;\s]+/); if (s.length >= 2 && s.every(x => /^\d$/.test(x)) && s.every((x, i) => !i || +x > +s[i - 1]) && (s.length > 2 || /[,;]\s/.test(v))) return { t: 'set', v: s.join('') };
  return { t: 'num', v: v.replace(/\s+/g, '') };
}
const matchT = v => Object.entries(v || {}).map(([r, x]) => `${r}-${[...x].join(',')}`).join('; ');
// ---------- köhnə nəticələrin cədvəli (Excel, Word və ya mesajdan köçürülən mətn) ----------
const AZ = { 'ə': 'e', 'ı': 'i', 'ö': 'o', 'ü': 'u', 'ğ': 'g', 'ş': 's', 'ç': 'c' }, nrm = s => String(s || '').replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase().replace(/[əıöüğşç]/g, c => AZ[c]).normalize('NFD').replace(/[\u0300-\u036f]/g, ''), toks = s => nrm(s).split(/[^a-z]+/).filter(x => x.length > 1 && !/^(oglu|qizi)$/.test(x));
const lev = (a, b) => { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; } return p[b.length]; };
// iki adın fərqi: 0 — eyni, 9 — uyğun deyil (ad və soyadın yeri dəyişə bilər)
export function nameDist(a, b) { const A = toks(a), B = toks(b); if (!A.length || !B.length) return 9; const [S, L] = A.length <= B.length ? [A, [...B]] : [B, [...A]]; let d = S.length < 2 && L.length > 1 ? 1 : 0; for (const x of S) { let bi = -1, bd = 9; L.forEach((y, i) => { const v = lev(x, y); if (v < bd) { bd = v; bi = i; } }); if (bd > Math.max(1, x.length * .3)) return 9; d += bd; L.splice(bi, 1); } return d; }
export const gKey = s => nrm(s).replace(/qruplari|qrupu|qrup|sinifleri|sinfi|sinif/g, '').replace(/-?(cu|ci)\b/g, '').replace(/[^a-z0-9]/g, '');
// [{g:'10 G qrupu', ex:[{typ,no,t}], rows:[{name, v:[79.2, null, …]}]}]
export function parseTable(txt) {
  const B = []; let b = null, pend = ''; const exOf = c => { const m = nrm(c).match(/^(msi|usi)?\D*(\d{1,2})?\s*$/); return m && (m[1] || /sinaq/.test(nrm(c))) ? { typ: m[1] || '', no: m[2] ? +m[2] : null, t: c.trim() } : { typ: '', no: null, t: c.trim() }; };
  for (const ln of String(txt || '').replace(/\r/g, '').replace(/\u00a0/g, ' ').split('\n')) {
    if (!ln.trim()) continue; const tab = ln.includes('\t'), c = ln.split(tab ? '\t' : /\s*[|;]\s*|\s{2,}/).map(x => x.trim()); const num = x => { const m = String(x).match(/^(\d{1,3}(?:[.,]\d+)?)(?:\s*\/\s*100)?\s*(?:bal)?$/); return m ? +m[1].replace(',', '.') : null; };
    const H = c.map((x, i) => [x, i]).filter(([x]) => /(msi|usi|sinaq)[^a-z]*\d*/.test(nrm(x)) && num(x) == null && x.length < 24);
    if (H.length && !c.some(x => num(x) != null)) { b = { g: pend, ex: H.map(([x]) => exOf(x)), col: H.map(x => x[1]), first: H[0][1], rows: [] }; B.push(b); pend = ''; continue; }
    if (!tab || c.length < b?.first) { const q = ln.trim().match(/^(?:\d{1,2}[.)]\s*)?(\D+?)\s*((?:\d{1,3}(?:[.,]\d+)?(?:\s*\/\s*100)?|-|—|yazmay\S*)(?:\s+(?:\d{1,3}(?:[.,]\d+)?(?:\s*\/\s*100)?|-|—|yazmay\S*))*)$/i); if (q && b) { const V = [...q[2].matchAll(/(\d{1,3}(?:[.,]\d+)?)(?:\s*\/\s*100)?|-|—|yazmay\S*/gi)].map(m => m[1] ? +m[1].replace(',', '.') : null); b.rows.push({ name: q[1].trim(), v: b.ex.map((_, i) => V[i] ?? null) }); continue; } if (!c.some(x => num(x) != null)) { pend = ln.trim(); continue; } }
    if (!b) continue; const name = c.slice(0, b.first).filter(x => /\p{L}/u.test(x)).join(' ').replace(/\s+/g, ' ').trim(); if (!name) { if (c.filter(Boolean).length === 1) pend = c.find(Boolean); continue; }
    const v = b.col.map(i => num(c[i] ?? '')); if (v.every(x => x == null) && c.filter(Boolean).length === 1) { pend = name; continue; } b.rows.push({ name, v });
  }
  return B.filter(x => x.rows.length);
}
export function initPaper(C) {
  const { E, toast, ask, busy, api, score, f1, TOPICS, GR } = C, now = () => Date.now(), head = (t, b = 'admin-x') => `<div class="ah"><h2>${E(t)}</h2><a class="btn g" href="#${b}"><i class="bk"></i>Geri</a></div>`;
  const metaOf = async id => { const m = (await api.listSinaq()).find(x => x.id === id); if (!m) throw new Error('Sınaq tapılmadı.'); return m; };
  const load = async id => { const [m, Q, key] = await Promise.all([metaOf(id), api.getSinaqQ(id), api.getSinaqKey(id)]), L = K.layout(Q, key); return { m, Q, key, L }; };
  async function view(el, mode, id) { stop(); if (mode === 'n') return editor(el); if (mode === 'i') return imp(el); if (mode === 'e') return editor(el, await load(id)); if (mode === 'c') return cards(el, await load(id)); return scan(el, await load(id)); }

  // ================= AD VƏ CAVAB AÇARI =================
  function editor(el, D) {
    const m = D?.m, mc = { ...(D?.key?.mc || {}) }, tp = {}, O = {}; let dt = new Date(m?.date || now()), edited = false;
    for (let n = 23; n <= 30; n++) { const q = D?.Q.find(x => x.n === n), k = D?.key?.open?.[n]; O[n] = D ? { t: q.t, v: q.t === 'match' ? matchT(k?.v) : q.t === 'set' ? [...(k?.v || '')].join(', ') : k?.v || '', N: q.items?.length || 6, R: q.L?.length || 3 } : { t: n === 27 ? 'match' : n >= 28 ? 'photo' : 'num', v: '', N: 6, R: 3 }; }
    D?.Q.forEach(q => { if (q.tp) tp[q.n] = q.tp; });
    const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, yr = d => d.getMonth() >= 8 ? d.getFullYear() + 1 : d.getFullYear();
    const TT = [['num', 'Ədəd'], ['set', 'Seçim (1, 3, 6)'], ['match', 'Uyğunluq'], ['photo', 'Yazılı, balını mən verirəm']], ph = { num: '100', set: '1, 3, 6', match: '1-a,d; 2-e; 3-b,c' };
    el.innerHTML = `<div class="kgw">${head(m ? 'Ad və cavab açarı' : 'Yeni kağız sınaq')}
    <div class="card kgf"><label class="w2">Sınağın adı<input class="sel" id="kn" value="${E(m?.title || '')}" placeholder="MSİ №3" maxlength="60"></label>
      <label>Sinif<select class="sel" id="kc">${C.OZC.map(([k, l]) => `<option value="${k}" ${String(m?.cls || '11') === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label><label>Növ<select class="sel" id="kt">${C.OZT.map(([k, l]) => `<option value="${k}" ${(m?.typ || 'usi') === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <label>№<input class="sel" id="ko" type="number" min="1" max="99" value="${E(m?.no || '')}" placeholder="3"></label><label>Yazılan gün<input class="sel" id="kd" type="date" value="${iso(dt)}"></label></div>
    <div class="card"><h3 style="margin:0 0 4px">Cavab açarı</h3><p class="mt" style="margin:0 0 10px">Word-dən açarı olduğu kimi köçürün, aşağıdakı cədvəl özü dolacaq. Əllə də düzəldə bilərsiniz.</p>
      <textarea class="sel" id="kp" rows="4" placeholder="1.D 2.A 3.D … 22.A   23. 100  24. 2198  25. 12  26. 56  27. 1-a,d; 2-e; 3-b,c"></textarea>
      <div id="kg"></div></div>
    <details class="card" id="kb"><summary><b>Bölmələr</b> <span class="mt">istəyə bağlı</span></summary><p class="mt">Hər sualın bölməsini seçsəniz, şagird zəif bölmələrini görəcək.</p><div class="kgtp"></div></details>
    <button class="go" id="ks">${m ? 'Yadda saxla' : 'Yadda saxla və kartlara keç'}</button></div>`;
    const $ = s => el.querySelector(s), G = $('#kg');
    const draw = () => {
      G.innerHTML = `<div class="kgmc">${Array.from({ length: 22 }, (_, i) => i + 1).map(n => `<div><b>${n}</b>${'ABCDE'.split('').map(c => `<button data-m="${n}" class="${mc[n] === c ? 'on' : ''}" aria-pressed="${mc[n] === c}" aria-label="Sual ${n}, ${c}">${c}</button>`).join('')}</div>`).join('')}</div>
      <div class="kgop">${Object.entries(O).map(([n, o]) => `<div><b>${n}</b><select class="sel" data-t="${n}">${TT.map(([k, l]) => `<option value="${k}" ${o.t === k ? 'selected' : ''}>${l}</option>`).join('')}</select>${o.t === 'photo' ? '<span class="mt">0, ⅓, ½, ⅔ və ya 1 bal</span>' : `<input class="sel" data-v="${n}" value="${E(o.v)}" placeholder="${ph[o.t]}" autocomplete="off">`}${o.t === 'set' ? `<label>bənd sayı<input class="sel" type="number" min="3" max="9" data-n="${n}" value="${o.N}"></label>` : ''}</div>`).join('')}</div><p class="mt" id="kw"></p>`;
      G.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const n = b.dataset.m, c = b.textContent; mc[n] === c ? delete mc[n] : mc[n] = c; edited = true; draw(); G.querySelector(`[data-m="${n}"][aria-label$="${c}"]`)?.focus(); });
      G.querySelectorAll('[data-t]').forEach(s => s.onchange = () => { O[s.dataset.t].t = s.value; draw(); }); G.querySelectorAll('[data-v]').forEach(i => i.oninput = () => { O[i.dataset.v].v = i.value; warn(); }); G.querySelectorAll('[data-n]').forEach(i => i.onchange = () => { O[i.dataset.n].N = Math.max(3, Math.min(9, +i.value || 6)); }); warn();
    };
    const warn = () => { const a = Array.from({ length: 22 }, (_, i) => i + 1).filter(n => !mc[n]), b = Object.entries(O).filter(([, o]) => o.t !== 'photo' && !String(o.v).trim()).map(x => x[0]), t = Object.entries(O).filter(([, o]) => o.t === 'num' && o.v && !String(o.v).split('|').some(K.isNum)).map(x => x[0]); $('#kw').innerHTML = [a.length + b.length && a.length < 22 ? `Cavabı yazılmayıb: ${[...a, ...b].join(', ')}.` : '', t.length ? `Sual ${t.join(', ')}: cavab ədəd deyil, kartda rənglənə bilmir. Bu sualda “düz” və ya “səhv” dairəsini siz rəngləyəcəksiniz.` : ''].filter(Boolean).join('<br>'); };
    draw();
    $('#kp').oninput = e => { const P = parseKey(e.target.value); if (Object.keys(P.mc).length) { Object.keys(mc).forEach(k => delete mc[k]); Object.assign(mc, P.mc); } for (const [n, c] of Object.entries(P.open)) { O[n].t = c.t; O[n].v = c.t === 'match' ? matchT(c.v) : c.t === 'set' ? [...c.v].join(', ') : c.v; if (c.t === 'set') O[n].N = Math.max(O[n].N, +[...c.v].at(-1)); } draw(); };
    const tb = $('.kgtp'); tb.innerHTML = Array.from({ length: 30 }, (_, i) => i + 1).map(n => `<label><b>${n}</b><select class="sel" data-p="${n}"><option value="">—</option>${Object.entries(TOPICS).filter(([k]) => k !== '0').map(([k, t]) => `<option value="${k}" ${String(tp[n] || '') === k ? 'selected' : ''}>${k}. ${E(t)}</option>`).join('')}</select></label>`).join(''); tb.querySelectorAll('[data-p]').forEach(s => s.onchange = () => { s.value ? tp[s.dataset.p] = +s.value : delete tp[s.dataset.p]; });
    $('#ks').onclick = async ev => {
      const title = $('#kn').value.trim(); if (!title) { toast('Sınağın adını yazın.'); $('#kn').focus(); return; }
      const miss = Array.from({ length: 22 }, (_, i) => i + 1).filter(n => !mc[n]); if (miss.length) { toast('Açar tam deyil: sual ' + miss.slice(0, 6).join(', ') + (miss.length > 6 ? '…' : '')); return; }
      const key = { mc: { ...mc }, open: {} }, Q = Array.from({ length: 22 }, (_, i) => ({ n: i + 1, t: 'mc', p: 1, h: '', o: [...'ABCDE'], ...(tp[i + 1] ? { tp: tp[i + 1] } : {}) }));
      for (const [k, o] of Object.entries(O)) { const n = +k, q = { n, t: o.t, p: 1, h: '', ...(tp[n] ? { tp: tp[n] } : {}) }, v = String(o.v).trim();
        if (o.t === 'num') { if (!v) { toast(`Sual ${n}: cavabı yazın.`); return; } key.open[n] = { t: 'num', v }; }
        else if (o.t === 'set') { const d = [...new Set(v.match(/\d/g) || [])].sort().join(''); if (!d || +d.at(-1) > o.N) { toast(`Sual ${n}: bəndləri yazın (məsələn 1, 3, 6).`); return; } key.open[n] = { t: 'set', v: d }; q.items = Array(o.N).fill(''); }
        else if (o.t === 'match') { const c = classify(v); if (c?.t !== 'match') { toast(`Sual ${n}: uyğunluğu belə yazın: 1-a,d; 2-e; 3-b,c`); return; } key.open[n] = c; q.L = Array(Math.max(...Object.keys(c.v).map(Number))).fill(''); q.R = Array(Math.max(5, ...Object.values(c.v).flatMap(x => [...x].map(z => 'abcdefgh'.indexOf(z) + 1)))).fill(''); }
        Q.push(q); }
      if (!K.layout(Q, key)) { toast('Bu açar bir karta sığmır. Uzun cavablı sualı “Yazılı” edin.'); return; }
      const d = $('#kd').value ? new Date($('#kd').value + 'T12:00:00') : new Date(), id = m?.id || 'kg-' + now().toString(36), meta = { id, title, paper: true, series: 'kagiz', cls: $('#kc').value, typ: $('#kt').value, year: yr(d), no: +$('#ko').value || null, date: +d, nq: 30, nw: Q.filter(q => q.t === 'photo').length, updated: now(), ...(m ? {} : { dur: 60, groups: [], review: [], pg: [], order: now() }) };
      busy(ev.currentTarget, true); try { await api.saveSinaq(meta, Q, key); if (m) await C.rankOf({ ...m, ...meta }).catch(() => { }); localStorage.setItem('kp_aser', 'kagiz'); localStorage.setItem('kp_ayr_y_kagiz', meta.year); localStorage.setItem('kp_ayr_ozc_kagiz', meta.cls); localStorage.setItem('kp_ayr_ozt_kagiz' + meta.cls, meta.typ); toast('Yadda saxlanıldı ✓'); location.hash = m ? 'admin-x' : 'admin-x~kc.' + id; } catch (e) { toast(e.message); busy(ev.currentTarget, false); }
    };
  }

  // ================= KEÇMİŞ NƏTİCƏLƏRİ KÖÇÜRMƏK =================
  const TYN = { msi: 'MSİ', usi: 'ÜSİ' }, mday = v => { const [y, m] = v.split('-').map(Number); return +new Date(y, m, 0, 12); }, mval = t => t ? `${new Date(t).getFullYear()}-${String(new Date(t).getMonth() + 1).padStart(2, '0')}` : '';
  async function imp(el) {
    const [S0, M] = await Promise.all([api.listStudents(), api.listSinaq()]), S = S0.filter(s => s.active !== false).sort((a, b) => a.name.localeCompare(b.name, 'az')), G = C.groups(); let B = [], DT = {};
    el.innerHTML = `<div class="kgw">${head('Keçmiş nəticələri köçür')}<div class="card"><p class="mt" style="margin:0 0 10px">Cədvəli Excel-dən, Word-dən və ya mesajdan olduğu kimi köçürün. Üstdə qrupun adı, sonra Ad, Soyad, MSİ-1, MSİ-2 sütunları olsun. Bir neçə qrup alt-alta ola bilər.</p><textarea class="sel" id="kp" rows="7" placeholder="10 G qrupu&#10;Ad&#9;Soyad&#9;MSİ-1&#9;MSİ-2&#10;Ramin&#9;Məmmədov&#9;79.20 / 100&#9;75.00 / 100"></textarea></div><div id="ki"></div></div>`;
    const box = el.querySelector('#ki'), sugg = r => { const P = S.map(s => ({ s, d: nameDist(r.name, s.name) + (s.group === r.b.gid ? 0 : .5) })).sort((x, y) => x.d - y.d); return P[0]?.d < 3 && P[0].d < (P[1]?.d ?? 9) ? { u: P[0].s.id, d: P[0].d } : { u: '', d: 9 }; };
    const exs = () => { const E0 = new Map(); B.forEach(b => b.ex.forEach((x, i) => { if (b.rows.some(r => r.v[i] != null)) { const key = `${b.cls}-${x.typ || 'msi'}-${x.no ?? nrm(x.t).replace(/[^a-z0-9]/g, '')}`; x.key = key; if (!E0.has(key)) E0.set(key, { key, cls: b.cls, typ: x.typ || 'msi', no: x.no, t: x.no ? `${TYN[x.typ || 'msi']} №${x.no}` : x.t }); } })); return [...E0.values()]; };
    const read = () => { B = parseTable(el.querySelector('#kp').value); B.forEach(b => { const k = gKey(b.g); b.gid = k ? G.find(g => gKey(g.name) === k)?.id || G.find(g => gKey(g.name).startsWith(k) || k.startsWith(gKey(g.name)))?.id || '' : ''; b.cls = (b.g.match(/\b(10|11)/) || [])[1] || (G.find(g => g.id === b.gid)?.name.match(/(10|11)/) || [])[1] || '11'; b.rows.forEach(r => { r.b = b; Object.assign(r, sugg(r)); }); }); draw(); };
    const draw = () => {
      if (!B.length) { box.innerHTML = el.querySelector('#kp').value.trim() ? '<div class="msg">Cədvəl tanınmadı. Birinci sətirdə sınaqların adı (MSİ-1, MSİ-2) olmalıdır.</div>' : ''; return; }
      const X = exs(), no = B.flatMap(b => b.rows).filter(r => !r.u);
      box.innerHTML = `<div class="card"><h3 style="margin:0 0 10px">Sınaqlar</h3><div class="kgxs">${X.map(x => `<label><span><b>${E(x.t)}</b><small>${E(C.OZC.find(([k]) => k === x.cls)?.[1] || '')}</small></span><input class="sel" type="month" data-m="${E(x.key)}" value="${DT[x.key] || ''}" aria-label="${E(x.t)}, ay"></label>`).join('')}</div><p class="mt" style="margin:10px 0 0">Ayı bilmirsinizsə, boş qoyun, sonra əlavə etmək olar.</p></div>
      ${B.map((b, i) => `<div class="card"><div class="kgbh"><h3>${E(b.g || 'Qrup')}</h3><select class="sel" data-c="${i}" aria-label="Sinif">${C.OZC.map(([k, l]) => `<option value="${k}" ${k === b.cls ? 'selected' : ''}>${l}</option>`).join('')}</select></div><div class="tw"><table class="t kgit"><tr><th>Cədvəldə</th><th>Saytdakı şagird</th>${b.ex.map(x => `<th>${E(x.t)}</th>`).join('')}</tr>${b.rows.map((r, j) => `<tr class="${r.u ? '' : 'no'}"><td>${E(r.name)}</td><td><select class="sel" data-u="${i}.${j}"><option value="">Hesabı yoxdur, keç</option>${S.map(s => `<option value="${E(s.id)}" ${s.id === r.u ? 'selected' : ''}>${E(s.name)} · ${E(C.gName(s.group))}</option>`).join('')}</select>${r.u && r.d >= 1 ? '<small class="kgq">Adlar tam eyni deyil, baxın</small>' : ''}</td>${r.v.map(v => `<td>${v == null ? '—' : f1(v)}</td>`).join('')}</tr>`).join('')}</table></div></div>`).join('')}
      ${no.length ? `<div class="msg">Saytda tapılmadı: ${no.map(r => E(r.name)).join(', ')}. Siyahıdan seçin və ya hesab yaradıb sonra yenidən köçürün.</div>` : ''}<button class="go" id="kis">Nəticələri yaz</button>`;
      box.querySelectorAll('[data-m]').forEach(i => i.onchange = () => DT[i.dataset.m] = i.value); box.querySelectorAll('[data-c]').forEach(s => s.onchange = () => { B[s.dataset.c].cls = s.value; draw(); });
      box.querySelectorAll('[data-u]').forEach(s => s.onchange = () => { const [i, j] = s.dataset.u.split('.'); Object.assign(B[i].rows[j], { u: s.value, d: 0 }); draw(); });
      box.querySelector('#kis').onclick = async ev => {
        const dup = B.flatMap(b => b.rows).map(r => r.u).filter((u, i, A) => u && A.indexOf(u) !== i); if (dup.length) { toast(`${S.find(s => s.id === dup[0]).name} iki dəfə seçilib.`); return; }
        busy(ev.currentTarget, true); const done = [];
        try { for (const x of exs()) {
            const L = []; B.forEach(b => b.ex.forEach((e, i) => { if (e.key === x.key) b.rows.forEach(r => { if (r.u && r.v[i] != null) { const s = S.find(s => s.id === r.u); L.push({ u: s.id, name: s.name, group: s.group, a: {}, g: {}, ok: true, tot: Math.min(100, r.v[i]) }); } }); })); if (!L.length) continue;
            const date = DT[x.key] ? mday(DT[x.key]) : null, y = (d => d.getMonth() >= 8 ? d.getFullYear() + 1 : d.getFullYear())(new Date(date || now())); let m = M.find(z => z.tot && z.cls === x.cls && z.typ === x.typ && z.no === x.no && z.title === x.t && (z.year === y || !date));
            if (!m) { m = { id: 'ay-' + now().toString(36) + done.length, title: x.t, paper: true, tot: true, series: 'kagiz', cls: x.cls, typ: x.typ, year: y, no: x.no, date, nq: 30, nw: 0, dur: 60, groups: [], review: [], pg: [], order: now(), updated: now() }; await api.saveSinaq(m, [], { mc: {}, open: {} }); M.push(m); }
            else if (date && date !== m.date) { await api.updateSinaq(m.id, { date, year: y }); Object.assign(m, { date, year: y }); }
            await api.paperAtt(m.id, L, m.date || now() - 864e5 * (40 - (x.no || 0))); await C.rankOf(m); done.push(m); localStorage.setItem('kp_ayr_y_kagiz', m.year); localStorage.setItem('kp_ayr_ozc_kagiz', m.cls); localStorage.setItem('kp_ayr_ozt_kagiz' + m.cls, m.typ);
          }
          localStorage.setItem('kp_aser', 'kagiz'); const gs = [...new Set(B.flatMap(b => b.rows).filter(r => r.u).map(r => S.find(s => s.id === r.u).group))];
          box.innerHTML = `<div class="msg ok kgdn"><b>Nəticələr yazıldı ✓</b><p>Şagirdlər hələ görmür. Açanda hər kəs öz ballarını, 80 və yuxarı toplayanları isə hamı görəcək.</p><div class="row" style="gap:8px;flex-wrap:wrap">${gs.map(g => `<button class="btn" data-o="${E(g)}">${E(C.gName(g))} üçün aç</button>`).join('')}<a class="btn g" href="#admin-x">Sınaqlara qayıt</a></div></div>`;
          box.querySelectorAll('[data-o]').forEach(b => b.onclick = async () => { busy(b, true); try { for (const m of done) { const A = await api.listAtt(m.id); if (!A.some(a => a.group === b.dataset.o)) continue; const pg = [...new Set([...(m.pg || []), b.dataset.o])], pubAt = now(); await api.updateSinaq(m.id, { pg, pubAt }); m.pg = pg; await C.rankOf(m); } b.replaceWith(Object.assign(document.createElement('span'), { className: 'sxb ok', textContent: C.gName(b.dataset.o) + ' görür ✓' })); } catch (e) { toast(e.message); busy(b, false); } });
        } catch (e) { toast(/permission/.test(e?.code || '') ? 'Firebase qaydaları hələ yenilənməyib.' : e.message); busy(ev.target.closest('button') || ev.target, false); }
      };
    };
    let t; el.querySelector('#kp').oninput = () => { clearTimeout(t); t = setTimeout(read, 250); };
  }
  // yalnız yekun balı olan sınaq: siyahı, düzəliş
  async function totals(el, m) {
    let A = (await api.listAtt(m.id, true)).sort((x, y) => y.tot - x.tot || x.name.localeCompare(y.name, 'az')), fg = 'all'; const gs = [...new Set(A.map(a => a.group))];
    const draw = () => {
      el.innerHTML = `<div class="kgw">${head(m.title)}<div class="card kgf"><label class="w2">Sınağın adı<input class="sel" id="kn" value="${E(m.title)}" maxlength="60"></label><label>Yazılan ay<input class="sel" id="kd" type="month" value="${mval(m.date)}"></label></div>
      ${gs.length > 1 ? `<div class="seg" style="flex-wrap:wrap;margin-bottom:10px"><button data-g="all" class="${fg === 'all' ? 'on' : ''}">Hamısı</button>${gs.map(g => `<button data-g="${E(g)}" class="${fg === g ? 'on' : ''}">${E(C.gName(g))}</button>`).join('')}</div>` : ''}
      <div class="tw"><table class="t kgit"><tr><th>Şagird</th><th>Qrup</th><th>Bal</th><th></th></tr>${A.filter(a => fg === 'all' || a.group === fg).map(a => `<tr><td><a class="sclink" href="#admin-s~${encodeURIComponent(a.u)}">${E(a.name)}</a></td><td>${E(C.gName(a.group))}</td><td><input class="sel" data-b="${E(a.u)}" value="${f1(a.tot)}" inputmode="decimal" aria-label="${E(a.name)}, bal"></td><td><button class="ib r" data-x="${E(a.u)}" title="Sil" aria-label="${E(a.name)}, nəticəni sil">${C.ico('bin')}</button></td></tr>`).join('')}</table></div></div>`;
      el.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { fg = b.dataset.g; draw(); });
      el.querySelector('#kn').onchange = async e => { const title = e.target.value.trim(); if (!title) { e.target.value = m.title; return; } await api.updateSinaq(m.id, { title }); m.title = title; await C.rankOf(m); toast('Yadda saxlanıldı ✓'); };
      el.querySelector('#kd').onchange = async e => { if (!e.target.value) return; const date = mday(e.target.value), d = new Date(date), year = d.getMonth() >= 8 ? d.getFullYear() + 1 : d.getFullYear(); await api.updateSinaq(m.id, { date, year }); Object.assign(m, { date, year }); await api.paperAtt(m.id, A, date); await C.rankOf(m); toast('Yadda saxlanıldı ✓'); };
      el.querySelectorAll('[data-b]').forEach(i => i.onchange = async () => { const a = A.find(x => x.u === i.dataset.b), v = +i.value.replace(',', '.'); if (!(v >= 0 && v <= 100) || !i.value.trim()) { i.value = f1(a.tot); toast('Bal 0 ilə 100 arasında olmalıdır.'); return; } await api.gradeAtt(m.id, a.u, { tot: v }); a.tot = v; await C.rankOf(m); toast('Yadda saxlanıldı ✓'); });
      el.querySelectorAll('[data-x]').forEach(b => b.onclick = async () => { const a = A.find(x => x.u === b.dataset.x); if (!await ask(`<b>${E(a.name)}</b> üçün bu sınağın nəticəsi silinsin?`, 'Sil')) return; await api.delAtt(m.id, a.u); A = A.filter(x => x !== a); await C.rankOf(m); draw(); toast('Silindi'); });
    }; draw();
  }

  // ================= KARTLARIN ÇAPI =================
  async function cards(el, { m, Q, key, L }) {
    const S = (await api.listStudents()).filter(s => s.active !== false).sort((a, b) => a.name.localeCompare(b.name, 'az')), G = C.groups(), on = new Set(), off = new Set(); let blank = 0;
    const pick = () => S.filter(s => on.has(s.group) && !off.has(s.id));
    const draw = () => { const P = pick();
      el.innerHTML = `<div class="kgw">${head('Cavab kartları')}<p class="mt" style="margin:-4px 0 14px">${E(m.title)}. Hər şagirdin adı yazılmış kart çıxır, bir A4 vərəqdə 4 kart olur.</p>
      <div class="card"><h3 style="margin:0 0 10px">Hansı qrup yazacaq?</h3><div class="kgch">${G.map(g => `<button data-g="${E(g.id)}" aria-pressed="${on.has(g.id)}" class="${on.has(g.id) ? 'on' : ''}">${E(g.name)}</button>`).join('') || '<span class="mt">Hələ qrup yoxdur.</span>'}</div>
      ${on.size ? `<details class="kgst"><summary>Şagirdləri seç</summary>${S.filter(s => on.has(s.group)).map(s => `<label><input type="checkbox" data-s="${E(s.id)}" ${off.has(s.id) ? '' : 'checked'}>${E(s.name)} <small class="mt">${E(C.gName(s.group))}</small></label>`).join('')}</details>` : ''}
      <label class="kgbl">Adsız kart<input class="sel" type="number" min="0" max="40" id="kbl" value="${blank}"><span class="mt">adını şagird özü yazır, yoxlayanda siz seçirsiniz</span></label></div>
      <button class="go" id="kpr" ${P.length || blank ? '' : 'disabled'}>Çap et</button><p class="mt" style="margin:10px 0 0">Çap pəncərəsində miqyası dəyişməyin (100%). Sonra vərəqi qırıq xətlərlə kəsin.</p>
      <div class="kgpv">${K.sheets(L, [{ code: K.codeOf(m.id, P[0]?.id || '*'), name: P[0]?.name || '', group: P[0] ? C.gName(P[0].group) : '', title: m.title }])[0].replace('viewBox="0 0 210 297"', 'viewBox="0 0 105 148.5"').replace(/<path d="M105 0V297[^>]*>/, '')}</div></div>`;
      el.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { const g = b.dataset.g; on.has(g) ? on.delete(g) : on.add(g); draw(); }); el.querySelectorAll('[data-s]').forEach(i => i.onchange = () => { i.checked ? off.delete(i.dataset.s) : off.add(i.dataset.s); el.querySelector('#kpr').disabled = !(pick().length || blank); });
      el.querySelector('#kbl').onchange = e => { blank = Math.max(0, Math.min(40, +e.target.value || 0)); draw(); };
      el.querySelector('#kpr').onclick = () => print(K.sheets(L, [...pick().sort((a, b) => C.gName(a.group).localeCompare(C.gName(b.group), 'az') || a.name.localeCompare(b.name, 'az')).map(s => ({ code: K.codeOf(m.id, s.id), name: s.name, group: C.gName(s.group), title: m.title })), ...Array.from({ length: blank }, () => ({ code: K.codeOf(m.id, '*'), title: m.title }))]), m.title);
    };
    if (G.length === 1) on.add(G[0].id); draw();
  }
  function print(pages, title) {
    document.getElementById('kpfr')?.remove(); const f = document.createElement('iframe'); f.id = 'kpfr'; f.style.cssText = 'position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0'; document.body.append(f);
    const d = f.contentDocument; d.open(); d.write(`<!doctype html><html lang="az"><head><meta charset="utf-8"><base href="${location.href.split('#')[0].split('?')[0]}"><title>${E(title)} - cavab kartları</title><link rel="stylesheet" href="ui.css"><style>@page{size:A4 portrait;margin:0}html,body{margin:0!important;padding:0!important;background:#fff!important}.a4{display:block;width:210mm;height:297mm;break-after:page}.a4:last-child{break-after:auto}</style></head><body>${pages.join('')}</body></html>`); d.close();
    const go = () => { f.contentWindow.focus(); f.contentWindow.print(); }; (d.fonts?.ready || Promise.resolve()).then(() => setTimeout(go, 350));
  }

  // ================= YOXLAMA (KAMERA VƏ ŞƏKİL) =================
  let ST = null; const stop = () => { ST?.close(); ST = null; }; addEventListener('hashchange', () => { if (!/^#admin-x~ko\./.test(location.hash)) stop(); });
  const txFix = (L, key, r) => { const a = { ...r.a }, g = { ...r.g }; for (const n in L.T) if (L.T[n] === 'tx') { if (g[n] === '1') a[n] = String(key.open[n].v).split('|')[0]; else if (g[n] === '0') a[n] = '✗'; delete g[n]; } return { a, g }; };
  async function scan(el, D) {
    const { m, Q, key, L } = D, [S, old] = await Promise.all([api.listStudents(), api.listAtt(m.id, true).catch(() => [])]), had = new Set(old.map(a => a.u)), sk = 'kp_kg_' + m.id;
    const list = [...S.filter(s => s.active !== false).map(s => ({ u: s.id, name: s.name, group: s.group, code: K.codeOf(m.id, s.id) })), { u: '*', name: '', code: K.codeOf(m.id, '*') }], byU = Object.fromEntries(list.map(s => [s.u, s])), W = Q.filter(q => q.t === 'photo').map(q => q.n);
    // R: oxunmuş kartlar. Şəkil yalnız yaddaşdadır, cavablar telefonda saxlanır ki, səhifə bağlansa itməsin
    let R = []; try { R = (JSON.parse(localStorage.getItem(sk) || '[]')).filter(r => r.u === '*' || byU[r.u]).map(r => ({ ...r, sel: Uint8Array.from(r.sel, Number) })).filter(r => r.sel.length === L.B.length); } catch (e) { }
    const keep = () => { try { R.length ? localStorage.setItem(sk, JSON.stringify(R.map(r => ({ id: r.id, u: r.u, sel: [...r.sel].join(''), D: r.D, ed: r.ed })))) : localStorage.removeItem(sk); } catch (e) { } };
    const calc = r => { const x = txFix(L, key, K.fromSel(L, r.sel)); r.S = score(Q, key, x); r.a = x.a; r.g = x.g; r.full = W.every(n => x.g[n] != null); return r; }; R.forEach(calc);
    const other = (await api.listSinaq()).filter(x => x.paper && x.id !== m.id), alien = new Map(); other.forEach(x => S.forEach(s => alien.set(K.codeOf(x.id, s.id), x.title)));
    const ok = c => !!K.who(c, list), res = r => r.full ? f1(r.S.total) : f1(r.S.part);
    function add(F, img, rd) {
      const w = K.who(F.code, list); let r = w.u === '*' ? R.find(x => x.u === '*' && x.sel.reduce((n, v, i) => n + (v !== rd.sel[i]), 0) < 6) : R.find(x => x.u === w.u);
      if (r?.ed) return { r, dup: 1 }; if (r && r.D.length <= rd.D.length && r.img) return { r, dup: 1 };
      const n = { id: r?.id || now().toString(36) + Math.random().toString(36).slice(2, 5), u: w.u, sel: rd.sel, D: rd.D, W: rd.W, img }; r ? R[R.indexOf(r)] = n : R.unshift(n); calc(n); keep(); return { r: n };
    }
    const snap = (d, w, h, F) => { const t = K.rectify(d, w, h, F, 5), c = document.createElement('canvas'); c.width = t.w; c.height = t.h; c.getContext('2d').putImageData(new ImageData(t.d, t.w, t.h), 0, 0); return c.toDataURL('image/jpeg', .8); };
    const nm = r => r.u === '*' ? 'Adsız kart' : byU[r.u]?.name || r.u, bad = r => r.u === '*' || r.D.length > 0;
    const draw = () => {
      const B = R.filter(bad), OK = R.filter(r => !bad(r)), gs = new Set(R.map(r => byU[r.u]?.group).filter(Boolean)), no = list.filter(s => s.u !== '*' && gs.has(s.group) && !R.some(r => r.u === s.u) && !had.has(s.u));
      const row = r => `<button class="kgr ${bad(r) ? 'bx' : ''}" data-r="${r.id}"><span><b>${E(nm(r))}</b><small>${r.u === '*' ? 'şagirdi seçin' : E(C.gName(byU[r.u].group))}${r.D.length ? ` · sual ${[...new Set(r.D.map(d => d.n))].join(', ')}: baxın` : ''}${had.has(r.u) ? ' · əvvəlki nəticə əvəz olunacaq' : ''}${!r.full ? ' · yazılı suallar yoxlanmayıb' : ''}</small></span><em>${res(r)}</em></button>`;
      el.innerHTML = `${head('Kartları yoxla')}<p class="mt" style="margin:-4px 0 14px">${E(m.title)}</p>
      <div class="kgsc"><button class="go" id="kcam">${C.ico('cam', 20)}Kameranı aç</button><label class="btn g">${C.ico('up')}Şəkil seç<input type="file" id="kfl" accept="image/*" multiple hidden></label></div><p class="mt" id="kpg">Skaner də olar: şüşəyə 4 kart qoyub bir şəkil kimi skan edin və “Şəkil seç” ilə yükləyin.</p>
      ${B.length ? `<h3 class="kgh">Sizin baxmağınız lazımdır</h3><div class="kgl">${B.map(row).join('')}</div>` : ''}${OK.length ? `<h3 class="kgh">Hazır</h3><div class="kgl">${OK.map(row).join('')}</div>` : ''}
      ${OK.length ? `<button class="go" id="ksv">Nəticələri yadda saxla</button>${B.length ? '<p class="mt" style="margin:8px 0 0">Yalnız “Hazır” olanlar yazılacaq.</p>' : ''}` : ''}
      ${no.length && R.length ? `<details class="kgst" style="margin-top:16px"><summary>Kartı oxunmayanlar</summary>${no.map(s => `<p>${E(s.name)} <small class="mt">${E(C.gName(s.group))}</small></p>`).join('')}</details>` : ''}`;
      el.querySelector('#kcam').onclick = camera; el.querySelector('#kfl').onchange = files; el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => edit(R.find(r => r.id === b.dataset.r)));
      const sv = el.querySelector('#ksv'); if (sv) sv.onclick = async () => {
        busy(sv, true); const X = R.filter(r => !bad(r));
        try { await api.paperAtt(m.id, X.map(r => ({ u: r.u, name: byU[r.u].name, group: byU[r.u].group, a: r.a, g: r.g, ok: r.full })), m.date || now()); X.forEach(r => had.add(r.u)); R = R.filter(bad); keep(); await C.rankOf(m).catch(() => { });
          const shut = [...new Set(X.map(r => byU[r.u].group))].filter(g => !(m.pg || []).includes(g)); draw(); done(shut); }
        catch (e) { toast(/permission/.test(e?.code || '') ? 'Firebase qaydaları hələ yenilənməyib.' : e.message); busy(sv, false); }
      };
    };
    // yazıldıqdan sonra: şagirdlərə açmaq bir toxunuşdur
    function done(shut) { const d = document.createElement('div'); d.className = 'msg ok kgdn'; d.innerHTML = `<b>Nəticələr yazıldı ✓</b>${shut.length ? `<p>Şagirdlər hələ görmür. Açanda hər kəs öz balını, 80 və yuxarı toplayanları isə hamı görəcək.</p><div class="row" style="gap:8px;flex-wrap:wrap">${shut.map(g => `<button class="btn" data-o="${E(g)}">${E(C.gName(g))} üçün aç</button>`).join('')}<a class="btn g" href="#admin-x-${E(m.id)}">Nəticələrə bax</a></div>` : `<div class="row" style="margin-top:8px"><a class="btn g" href="#admin-x-${E(m.id)}">Nəticələrə bax</a></div>`}`;
      el.querySelector('.kgsc').before(d); d.querySelectorAll('[data-o]').forEach(b => b.onclick = async () => { busy(b, true); try { const pg = [...new Set([...(m.pg || []), b.dataset.o])], pubAt = now(); await api.updateSinaq(m.id, { pg, pubAt }); m.pg = pg; await C.rankOf(m); b.replaceWith(Object.assign(document.createElement('span'), { className: 'sxb ok', textContent: C.gName(b.dataset.o) + ' görür ✓' })); } catch (e) { toast(e.message); busy(b, false); } }); d.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    async function files(e) {
      const F = [...e.target.files], pg = el.querySelector('#kpg'); let n = 0, nf = [], al = ''; for (const [i, f] of F.entries()) {
        pg.textContent = `Oxunur: ${i + 1} / ${F.length}`; await new Promise(r => setTimeout(r, 20));
        try { const im = await createImageBitmap(f, { imageOrientation: 'from-image' }), k = Math.min(1, 3600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, c.width, c.height); const d = x.getImageData(0, 0, c.width, c.height), g = K.toGray(d.data, c.width, c.height), A = K.locate(g, c.width, c.height, ok, 4);
          if (!A.length) { const z = K.locate(g, c.width, c.height, q => alien.has(q)); if (z) al = alien.get(z.code); nf.push(f.name); } for (const X of A) { add(X, snap(d.data, c.width, c.height, X), K.readAnswers(g, c.width, c.height, L, X)); n++; } } catch (er) { nf.push(f.name); } }
      draw(); el.querySelector('#kpg').innerHTML = `${n ? 'Kartlar oxundu.' : ''}${nf.length ? ` <b class="badc">${al ? `Bu kart “${E(al)}” sınağınındır.` : `Kart tapılmadı: ${E(nf.slice(0, 4).join(', '))}${nf.length > 4 ? '…' : ''}. Dörd qara küncün hamısı şəkildə görünməlidir.`}</b>` : ''}`;
    }
    async function camera() {
      stop(); const o = document.createElement('div'); o.className = 'kgcam'; o.innerHTML = `<video playsinline muted autoplay></video><canvas></canvas><div class="kgfr"><i></i></div><div class="kgtop"><button data-x>Bitdi</button><button data-l hidden>İşıq</button></div><div class="kgbt" role="status"><b>Kartı çərçivəyə gətirin</b><small>Dörd qara künc görünməlidir</small></div>`; document.body.append(o); document.documentElement.style.overflow = 'hidden';
      const v = o.querySelector('video'), ov = o.querySelector('canvas'), bt = o.querySelector('.kgbt'), cv = document.createElement('canvas'), x = cv.getContext('2d', { willReadFrequently: true }); let str = null, live = true, cur = null, last = { u: '', t: 0 }, miss = 0, AC = null;
      ST = { close() { live = false; str?.getTracks().forEach(t => t.stop()); o.remove(); document.documentElement.style.overflow = ''; AC?.close?.().catch(() => { }); } }; const end = () => { stop(); draw(); }; o.querySelector('[data-x]').onclick = end;
      const say = (a, b, c = '') => { bt.className = 'kgbt ' + c; bt.innerHTML = `<b>${a}</b><small>${b}</small>`; }, beep = f => { try { AC ||= new (window.AudioContext || window.webkitAudioContext)(); const s = AC.createOscillator(), g = AC.createGain(); s.frequency.value = f; g.gain.setValueAtTime(.12, AC.currentTime); g.gain.exponentialRampToValueAtTime(.001, AC.currentTime + .16); s.connect(g).connect(AC.destination); s.start(); s.stop(AC.currentTime + .17); } catch (e) { } try { navigator.vibrate?.(f > 700 ? 60 : [60, 60, 60]); } catch (e) { } };
      try { str = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } }); } catch (e) { stop(); toast(e.name === 'NotAllowedError' ? 'Kameraya icazə verilməyib. Brauzerin ayarlarından icazə verin və ya “Şəkil seç”dən istifadə edin.' : 'Kamera açılmadı. “Şəkil seç”dən istifadə edin.'); return; }
      if (!live) { str.getTracks().forEach(t => t.stop()); return; } v.srcObject = str; await v.play().catch(() => { });
      const tr = str.getVideoTracks()[0], cap = tr.getCapabilities?.() || {}; if (cap.focusMode?.includes('continuous')) tr.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => { }); if (cap.torch) { const l = o.querySelector('[data-l]'); let t = false; l.hidden = false; l.onclick = () => { t = !t; tr.applyConstraints({ advanced: [{ torch: t }] }).catch(() => { }); l.classList.toggle('on', t); }; }
      const quad = (F, c) => { const q = ov.getContext('2d'); if (ov.width !== cv.width || ov.height !== cv.height) { ov.width = cv.width; ov.height = cv.height; } q.clearRect(0, 0, ov.width, ov.height); if (!F) return; q.strokeStyle = c; q.lineWidth = cv.width / 110; q.lineJoin = 'round'; q.beginPath(); F.D.forEach((p, i) => i ? q.lineTo(p.x, p.y) : q.moveTo(p.x, p.y)); q.closePath(); q.stroke(); };
      const take = (F, d, rd) => { const a = add(F, snap(d.data, cv.width, cv.height, F), rd), r = a.r; last = { u: r.u + (r.u === '*' ? r.id : ''), t: now(), c: F.code }; cur = null; beep(r.D.length || r.u === '*' ? 520 : 940); say(E(nm(r)), r.u === '*' ? 'Oxundu, şagirdi sonra seçəcəksiniz' : r.D.length ? `Oxundu · sual ${[...new Set(r.D.map(z => z.n))].join(', ')} üçün sonra baxın` : `${res(r)} bal${r.full ? '' : ' · yazılı hissə qalır'} ✓`, r.D.length || r.u === '*' ? 'wr' : 'k'); };
      const step = () => {
        if (!live) return; const w = v.videoWidth, h = v.videoHeight; if (!w || v.paused) return setTimeout(step, 120); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } x.drawImage(v, 0, 0, w, h); const d = x.getImageData(0, 0, w, h), g = K.toGray(d.data, w, h), F = K.locate(g, w, h, c => ok(c) || alien.has(c));
        if (F && !ok(F.code)) { quad(F, '#ff5d5d'); say('Başqa sınağın kartı', E(alien.get(F.code)), 'wr'); cur = null; }
        else if (F) { miss = 0; const rd = K.readAnswers(g, w, h, L, F), u = K.who(F.code, list).u, seen = last.c === F.code && now() - last.t < 9e5 && u !== '*' || (u === '*' && last.c === F.code && now() - last.t < 2500); const sg = [...rd.sel].join('');
          if (seen && !(R.find(r => r.u === u && !r.ed && r.D.length > rd.D.length))) quad(F, '#2ecc71');
          else { quad(F, '#ffc531'); if (!cur || cur.c !== F.code) cur = { c: F.code, t: now(), b: null, sg: '' }; const good = !rd.D.length && sg === cur.sg; cur.sg = sg; if (!cur.b || rd.D.length < cur.b.rd.D.length) cur.b = { F, d, rd }; if (good) take(F, d, rd); else if (now() - cur.t > 1500) take(cur.b.F, cur.b.d, cur.b.rd); } }
        else { quad(null); if (++miss === 12) { cur = null; if (now() - last.t > 2200) say('Kartı çərçivəyə gətirin', 'Dörd qara künc görünməlidir'); } }
        setTimeout(step, 30);
      }; step();
    }
    // bir kartın düzəlişi
    const edit = r => modal({ L, key, Q, title: nm(r), img: r.img, sel: r.sel, D: r.D, code: K.codeOf(m.id, r.u), who: r.u === '*' ? list.filter(s => s.u !== '*' && !R.some(x => x.u === s.u)) : null, del: () => { R = R.filter(x => x !== r); keep(); draw(); },
      save: (sel, u) => { if (u) r.u = u; r.sel = sel; r.D = []; r.ed = 1; calc(r); keep(); draw(); }, pts: sel => calc({ sel }) , res });
    draw(); if (R.length) toast('Yazılmamış kartlar saxlanılıb');
  }
  // kart üzərində dairəyə toxunub düzəltmək
  function modal({ L, title, img, sel, D = [], code, who, del, save, pts, res, key }) {
    const s = Uint8Array.from(sel), dn = new Set(D.map(d => d.n)), o = document.createElement('div'); let u = ''; o.className = 'mask kgmk'; document.body.append(o);
    const close = () => { o.remove(); removeEventListener('hashchange', close); }; addEventListener('hashchange', close);
    o.innerHTML = `<div class="kgmd" role="dialog" aria-modal="true" aria-label="${E(title)}"><header><div><h3>${E(title)}</h3><small id="kgs"></small></div><button class="qmx" aria-label="Bağla">✕</button></header>
      ${who ? `<select class="sel" id="kgw"><option value="">Şagirdi seçin</option>${[...who].sort((a, b) => a.name.localeCompare(b.name, 'az')).map(x => `<option value="${E(x.u)}">${E(x.name)} · ${E(C.gName(x.group))}</option>`).join('')}</select>` : ''}
      ${D.length ? `<ul class="kgd">${D.map(d => `<li><b>${d.n}</b> ${E(d.w)}</li>`).join('')}</ul>` : ''}<p class="mt" style="margin:8px 0">Səhv oxunan dairəyə toxunub düzəldin.</p>
      <div class="kgim">${img ? `<img src="${img}" alt="">` : ''}<svg viewBox="0 0 ${K.CW} ${K.CH}">${img ? '' : `<rect width="105" height="148.5" fill="#fff"/>${K.cardSVG(L, { code, name: title, title: '' })}`}<g id="kgv"></g></svg></div>
      <div class="kgft">${del ? '<button class="btn g" data-d>Kartı sil</button>' : ''}<button class="btn" data-k>Düzdür, yadda saxla</button></div></div>`;
    const v = o.querySelector('#kgv'), draw = () => { v.innerHTML = L.B.map((b, i) => `<circle data-i="${i}" cx="${b.x}" cy="${b.y}" r="${b.r + .25}" class="${s[i] ? 'on' : ''} ${dn.has(b.n) ? 'd' : ''}"/>`).join(''); const r = pts(s); o.querySelector('#kgs').textContent = `${res(r)} bal${r.full ? '' : ' (yazılı hissə qalır)'}`; }; draw();
    v.onclick = e => { const i = +e.target.dataset.i; if (!(i >= 0)) return; const b = L.B[i], t = L.T[b.n]; if (!['set', 'match'].includes(t)) { const was = s[i]; L.B.forEach((x, k) => { if (x.n === b.n && x.c === b.c) s[k] = 0; }); s[i] = was ? 0 : 1; } else s[i] = s[i] ? 0 : 1; draw(); };
    const w = o.querySelector('#kgw'); if (w) w.onchange = () => u = w.value; o.querySelector('.qmx').onclick = close; o.onclick = e => { if (e.target === o) close(); };
    o.querySelector('[data-k]').onclick = async e => { if (who && !u) { toast('Şagirdi seçin.'); return; } busy(e.currentTarget, true); try { await save(s, u); close(); } catch (er) { toast(er.message); busy(e.currentTarget, false); } }; const d = o.querySelector('[data-d]'); if (d) d.onclick = () => { close(); del(); };
  }
  // yazılmış nəticəni sonradan düzəltmək
  function fix(m, Q, key, att, then) {
    const L = K.layout(Q, key), W = Q.filter(q => q.t === 'photo').map(q => q.n), g0 = { ...(att.g || {}) }; for (const n in L.T) if (L.T[n] === 'tx') g0[n] = att.a?.[n] === '✗' ? '0' : att.a?.[n] ? '1' : undefined;
    const pts = s => { const x = txFix(L, key, K.fromSel(L, s)); return { ...x, S: score(Q, key, x), full: W.every(n => x.g[n] != null) }; };
    modal({ L, key, Q, title: att.name || att.u, sel: K.toSel(L, att.a, g0), code: K.codeOf(m.id, att.u), pts, res: r => r.full ? f1(r.S.total) : f1(r.S.part), save: async s => { const r = pts(s); await api.paperAtt(m.id, [{ u: att.u, name: att.name, group: att.group, a: r.a, g: r.g, ok: r.full }], att.start); await C.rankOf(m).catch(() => { }); toast('Düzəldildi ✓'); then(); } });
  }
  return { view, fix, totals };
}
