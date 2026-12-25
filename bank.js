// Konspekt PRO — test bankı (toplu): cavab bir dəfə verilir, buludda saxlanır; səhvlər «Səhvlərim»ə düşür
const KPB = (() => {
  const L = 'ABCDEFGH', l = 'abcdefgh', X = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const norm = t => String(t).toLowerCase().replace(/\s+/g, '').replace(/,/g, '.').replace(/[−–]/g, '-');
  const row = r => (r || []).slice().sort().join('');
  // ---- sualın açarı: mətni dəyişməyən sualın cavabı bank yenilənəndə də qalır (həll və izah nəzərə alınmır)
  const KS = new WeakMap(), hash = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return 'q' + (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
  const keys = B => { let k = KS.get(B); if (!k) { const n = {}; k = B.map(q => { const h = hash(JSON.stringify([q.q, q.o, q.mt, q.t, q.c, q.fl, q.x, q.ch])); n[h] = (n[h] || 0) + 1; return n[h] > 1 ? h + '_' + n[h] : h; }); KS.set(B, k); } return k; };
  const enc = (q, a) => q.mt ? a.map(row).join('|') : a, dec = (q, v) => v == null ? null : q.mt ? String(v).split('|').map(s => [...s]) : v;
  const nset = s => [...new Set(String(s).match(/\d/g) || [])].sort().join(); // yazı nömrələri: «2, 3, 5», «2 3 5», «5;2;3» eynidir
  const okA = (q, a) => { if (a == null) return false; if (q.mt) return Array.isArray(a) && q.a.every((r, j) => row(r) === row(a[j])); if (q.ns) return nset(a) === nset(q.ans); if (q.ans != null) return norm(a) === norm(q.ans); if (q.o) return a === q.a; const m = typeof q.a === 'number' && norm(a).match(/^(-?\d+(?:\.\d+)?)\D*$/); return m ? +m[1] === q.a : String(a).trim() === String(q.a); };
  const right = q => q.mt ? q.a.map(r => r.slice()) : q.ans != null ? q.ans : q.a;
  const rText = q => q.mt ? q.a.map((r, k) => `${k + 1} – ${r.slice().sort().join(', ')}`).join('; ') : q.ans != null ? X(q.ans) : q.o ? L[q.a] + ')' : X(q.a);

  // ---- saxlama: telefon + bulud (birinci cavab qalır)
  let U = null, IO = null, D = {}, out = {}, ok = false, tm = null, run = null;
  const LK = () => 'kpbk_' + U, OLD = id => 'kpbank_' + id;
  const sl = () => { try { localStorage.setItem(LK(), JSON.stringify(D)); } catch (e) { } };
  const old = (id, n) => { try { const s = JSON.parse(localStorage.getItem(OLD(id)) || 'null'); return Array.isArray(s) && (!n || s.length === n) ? s : null; } catch (e) { return null; } };
  function init(u, io) { clearTimeout(tm); tm = null; U = u; IO = io; D = {}; out = {}; ok = false; if (U) try { D = JSON.parse(localStorage.getItem(LK()) || '{}') || {}; } catch (e) { } }
  function cloud(bk) { // buluddakı cavab əsasdır; telefonda qalıb buluda çatmayanlar göndərilir
    ok = true; out = {}; for (const id in D) for (const k in D[id]) if (bk?.[id]?.[k] == null) (out[id] ??= {})[k] = D[id][k];
    for (const id in bk || {}) D[id] = { ...D[id], ...bk[id] };
    sl(); if (Object.keys(out).length) later(500);
  }
  const later = ms => { clearTimeout(tm); tm = setTimeout(flush, ms); };
  function flush() {
    clearTimeout(tm); tm = null; if (!U || !IO || run) return run;
    const u = U, io = IO;
    return run = (async () => {
      try {
        if (!ok) { const p = await io.load(); if (U !== u) return; cloud(p.bk); clearTimeout(tm); tm = null; }
        const S = out; out = {};
        for (const id in S) try { await io.save(id, S[id]); } catch (e) { if (U === u) out[id] = { ...S[id], ...out[id] }; throw e; }
      } catch (e) { if (U === u) later(30e3); }
    })().finally(() => { run = null; if (U === u && Object.keys(out).length && !tm) later(1500); });
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && tm) flush(); });
  function get(id, B) {
    if (!U) return old(id, B.length) || Array(B.length).fill(null); // müəllim: yalnız bu brauzerdə
    const ks = keys(B), s = old(id, B.length);
    if (s) { s.forEach((a, i) => { if (a != null && D[id]?.[ks[i]] == null) set(id, B, i, a); }); try { localStorage.removeItem(OLD(id)); } catch (e) { } }
    return B.map((q, i) => dec(q, D[id]?.[ks[i]]));
  }
  function set(id, B, i, a) { const k = keys(B)[i], v = enc(B[i], a); if (D[id]?.[k] != null) return; (D[id] ??= {})[k] = v; (out[id] ??= {})[k] = v; sl(); later(2500); }
  const put = (id, B, i, A) => { if (U) set(id, B, i, A[i]); else try { localStorage.setItem(OLD(id), JSON.stringify(A)); } catch (e) { } };

  // ---- sualın görünüşü (bankda və «Səhvlərim»də eyni)
  const need = Q => { const F = new Set(); Q.forEach(q => { if (q.c || q.tc) F.add('py.js'); if (q.fl || q.tr) F.add('fl.js'); if (q.x || q.ch || q.o?.some(o => o?.ch)) F.add('xl.js'); }); return Promise.all([...F].map(window.kpLoad)); };
  // qısa düstur sətirdə bölünmür: «y = 10», «10 · b + a» (uzun olsa, bölünə bilər)
  const OP = /^(=|==|≠|!=|\+|–|-|−|·|\*|\/|\/\/|%|:|<|>|≤|≥|&lt;|&gt;|&le;|&ge;|&lt;=|&gt;=|➜|→)$/, AT = /^[(["“«√–-]*(\p{L}|\p{L}?\d[\d.,]*|[A-Z]{2,3}\d*|\?)[²³]?[)\]"”».,;:?]*$/u;
  const nb = h => typeof h !== 'string' || !/ [^ \p{L}\d]{1,5} /u.test(h) ? h : h.split(/(<[^>]*>)/).map(p => {
    if (p[0] === '<') return p; const w = p.split(' '); let r = w[0], n = w[0].length;
    for (let i = 1; i < w.length; i++) {
      const g = OP.test(w[i]) && i + 1 < w.length && AT.test(w[i + 1]) && (AT.test(w[i - 1]) || w[i] === '=' && /^[\p{L}\d_()]{1,8}$/u.test(w[i - 1]));
      if (!g) { r += ' ' + w[i]; n = w[i].length; continue; }
      const t = w[i].length + w[i + 1].length + 2, c = n + t <= 26; r += (c ? '\u00a0' : ' ') + w[i] + '\u00a0' + w[i + 1]; n = c ? n + t : t; i++;
    }
    return r;
  }).join('');
  const view = (q, a, o = {}) => {
    const F = a == null, opt = v => v?.ch ? XL.spec(v.ch) : q.m ? X(v) : nb(v); let b;
    if (q.mt) { const m = a || q.mt.L.map(() => []); b = `<div class="mtq"><div class="mtc">${q.mt.L.map((t, k) => `<p><b>${k + 1}.</b> ${t}</p>`).join('')}</div><div class="mtc">${q.mt.R.map((t, k) => `<p><b>${l[k]}.</b> ${t}</p>`).join('')}</div></div>
      <div class="mtg">${q.mt.L.map((_, r) => `<div class="mtr"><b>${r + 1} –</b>${q.mt.R.map((_, c) => { const on = m[r]?.includes(l[c]), k = !F && q.a[r].includes(l[c]); return `<button data-r="${r}" data-c="${l[c]}" class="${F ? '' : k ? 'ok' : on ? 'bad' : ''}" ${F ? '' : 'disabled'}>${l[c]}</button>`; }).join('')}</div>`).join('')}</div>${F ? '<button class="btn" id="mok" style="width:100%;margin-top:8px">Yoxla</button>' : ''}`; }
    else if (q.o) b = `<div class="qz" style="border:0;padding:0;margin:0"><div class="qo">${q.o.map((v, k) => `<button data-k="${k}" class="${F ? '' : k === q.a ? 'ok' : k === a ? 'bad' : ''}"><b>${L[k]})</b>${q.m ? `<span class="pyo">${opt(v)}</span>` : opt(v)}</button>`).join('')}</div></div>`;
    else b = F ? `<div class="row" style="gap:8px"><input class="sel" id="oin" inputmode="${q.ans == null && !isNaN(q.a) ? 'numeric' : 'text'}" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="${q.ns ? 'Məsələn: 1, 4' : 'Cavabı yaz'}" style="flex:1;min-width:0"><button class="btn" id="ook">Yoxla</button></div>` : `<div class="msg" style="margin-top:0">${o.shown ? 'Düzgün cavab' : 'Sənin cavabın'}: <b>${X(a)}</b></div>`;
    const good = okA(q, a), tr = !F && (q.tr || (q.c || q.tc) && !q.nt);
    return `<p class="q">${o.n ? o.n + '. ' : ''}${nb(q.q)}</p>${q.t || ''}${q.c ? `<pre class="pyc">${PY.hl(q.c)}</pre>` : ''}${q.fl ? `<div id="flq">${FL.view(q.fl)}</div>` : ''}${q.x ? `<div class="xlb n${q.x.c}">${XL.table(q.x)}</div>` : ''}${q.ch ? XL.spec(q.ch) : ''}${b}${F ? '' : `<div class="msg ${good ? 'ok' : 'bad'}">${o.shown ? 'Düzgün cavab: <b>' + rText(q) + '</b>' : good ? o.good || 'Düzdür!' : (o.bad || 'Səhv.') + ' Düzgün cavab: <b>' + rText(q) + '</b>'}${q.s ? `<br>${nb(q.s)}` : ''}</div>`}${!F && q.vd ? kpYT(q.vd[0], q.vd[1], q.vd[2], 'Müəllimin video həlli') : ''}${tr ? `<button class="btn g" id="ftr" style="width:100%;margin-top:10px">👣 ${q.tr ? 'Addım-addım izlə' : 'Kodu addım-addım izlə'}</button><div id="flw"></div>` : ''}`;
  };
  function bind(el, q, a, done) {
    if (a == null) {
      const d = q.mt ? q.mt.L.map(() => []) : null;
      el.querySelectorAll('.qo button').forEach(b => b.onclick = () => done(+b.dataset.k));
      el.querySelectorAll('.mtr button').forEach(b => b.onclick = () => { const r = d[+b.dataset.r], k = r.indexOf(b.dataset.c); k < 0 ? r.push(b.dataset.c) : r.splice(k, 1); b.classList.toggle('on', k < 0); });
      const m = el.querySelector('#mok'); if (m) m.onclick = () => { if (d.some(r => !r.length)) { m.textContent = 'Hər sıra üçün hərf seç'; return; } done(d); };
      const k = el.querySelector('#ook'); if (k) { const i = el.querySelector('#oin'), go = () => { if (i.value.trim()) done(i.value.trim()); }; k.onclick = go; i.onkeydown = e => { if (e.key === 'Enter') go(); }; }
    }
    const t = el.querySelector('#ftr'); if (t) t.onclick = () => {
      if (q.tr) { const z = el.querySelector('#flq') || el.querySelector('#flw'); t.remove(); FL.trace(z, q.tr === 1 ? q.fl : q.tr, q.inp || [], { env: q.env }); z.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
      else { t.remove(); PY.mount(el.querySelector('#flw'), { code: q.tc || q.c, inp: q.inp || [], title: 'Kodu izlə' }); }
    };
  }

  // ---- dərsin sonundakı bank
  W.testBank = W.pyBank = el => {
    const B = K.bank || [], id = K.id, A = get(id, B); let i = Math.max(0, A.findIndex(a => a == null)), back = U && i > 0 && A[i] == null; // qayıdan şagird ilk cavabsız sualdan davam edir
    const show = () => {
      const n = A.filter(a => a != null).length, k = B.filter((q, j) => okA(q, A[j])).length, w = n - k, q = B[i], a = A[i];
      el.innerHTML = head(`Test bankı · ${n}/${B.length} həll olunub · ${k} düz`, 'TEST') + (U ? `<p class="bkn">${back ? `Qaldığın yerdən davam edirsən: sual ${i + 1}.` : 'Hər suala bir dəfə cavab verilir, sonra dəyişdirmək olmur.'}</p>` : '')
        + `<div class="tbw"><div class="tbg ${B.length > 30 ? 'tbl9' : ''}">${B.map((q, j) => `<button data-j="${j}" class="${A[j] == null ? '' : okA(q, A[j]) ? 'ok' : 'bad'} ${j === i ? 'tcur' : ''}">${j + 1}</button>`).join('')}</div></div>`
        + view(q, a, { n: i + 1 }) + `<div class="row" style="margin-top:12px;justify-content:space-between"><button class="btn g" id="pv" aria-label="Əvvəlki sual" ${i ? '' : 'disabled'}>◀</button>${U ? '' : '<button class="btn g" id="rs">↺ Sıfırla</button>'}<button class="btn" id="nx" aria-label="Növbəti sual" ${i < B.length - 1 ? '' : 'disabled'}>▶</button></div>`
        + (U && w ? `<button class="btn g bkm" id="bkm">Toplunun çətin sualları: ${w}</button>` : '');
      bind(el, q, a, v => { if (A[i] != null) return; A[i] = v; put(id, B, i, A); show(); });
      const tg = el.querySelector('.tbl9'), tc = tg?.querySelector('.tcur'); if (tc) { const f = () => { tg.classList.toggle('up', tg.scrollTop > 4); tg.classList.toggle('dn', tg.scrollTop + tg.clientHeight < tg.scrollHeight - 4); }; tg.scrollTop = tc.offsetTop > 20 ? tc.offsetTop - 24 : 0; tg.onscroll = f; f(); }
      el.querySelectorAll('.tbg button').forEach(b => b.onclick = () => { i = +b.dataset.j; show(); });
      el.querySelector('#pv').onclick = () => { i--; show(); }; el.querySelector('#nx').onclick = () => { i++; show(); };
      const rs = el.querySelector('#rs'); if (rs) rs.onclick = () => { A.fill(null); i = 0; try { localStorage.removeItem(OLD(id)); } catch (e) { } show(); };
      const bm = el.querySelector('#bkm'); if (bm) bm.onclick = () => { try { sessionStorage.mk_src = 'b'; sessionStorage.mk_tpb = id; } catch (e) { } location.hash = 'sehv'; };
    };
    show(); back = false;
  };
  const stat = (id, B) => { if (!U || !B?.length) return null; const A = get(id, B); return { n: A.filter(a => a != null).length, of: B.length }; };

  return { nb, stat, init, cloud, flush, get, keys, okA, right, view, bind, need, has: id => !!(D[id] && Object.keys(D[id]).length) || !!(U && old(id)?.some(a => a != null)), pending: () => !!tm || !!run };
})();
window.KPB = KPB;
