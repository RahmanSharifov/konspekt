// ===== Mini Excel: düstur hesablayıcısı, cədvəl və diaqram =====
window.XL = (() => {
const X = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const c2n = s => [...s.toUpperCase()].reduce((a, c) => a * 26 + c.charCodeAt(0) - 64, 0), n2c = n => { let s = ''; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = (n - m - 1) / 26; } return s; };
const ad = (c, r) => n2c(c) + r, pa = s => { const m = /^\$?([A-Z]{1,3})\$?(\d+)$/i.exec(s); return m ? [c2n(m[1]), +m[2]] : null; };
const E = e => ({ e }), N = (n, d) => Number.isFinite(n) ? { n, ...(d ? { d: 1 } : {}) } : E('#NUM!'), BL = { b: 1 };
const ser = (y, m, d) => Math.round(Date.UTC(y, m - 1, d) / 864e5) + 25569, unser = n => { const t = new Date((Math.floor(n) - 25569) * 864e5); return [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()]; };
const p2 = x => String(x).padStart(2, '0'), dstr = n => { const [y, m, d] = unser(n); return `${p2(d)}.${p2(m)}.${y}`; };
const num = (n, k = 4) => { const a = Math.abs(n); if (a && (a >= 1e11 || a < 1e-4)) return n.toExponential(4).replace('.', ',').replace('e', 'E'); return String(+n.toFixed(k)).replace('.', ',').replace('-', '−'); };
const fmt = v => !v || v.b ? '' : v.e || (v.t != null ? v.t : v.d ? dstr(v.n) : num(v.n));
const today = () => { const t = new Date(); return ser(t.getFullYear(), t.getMonth() + 1, t.getDate()); };
const FN = ['SUM', 'AVERAGE', 'MAX', 'MIN', 'COUNT', 'PI', 'SQRT', 'ABS', 'SIN', 'COS', 'TAN', 'RADIANS', 'DATE', 'TODAY', 'RAND', 'INT', 'RANDBETWEEN'];
function toks(src) {
  let s = src.replace(/−/g, '-').trim().slice(1), T = [], semi = s.includes(';'), F = []; const err = m => { throw Object.assign(new Error(m), { xl: 1 }); };
  while (s) {
    let m; if (m = /^\s+/.exec(s)) { s = s.slice(m[0].length); continue; }
    if (m = /^([A-Z]+)\s*(?=\()/i.exec(s)) { const f = m[1].toUpperCase(); if (!FN.includes(f)) throw Object.assign(new Error(`${m[1]} adlı funksiya tanınmır`), { code: '#NAME?' }); T.push({ k: 'f', v: f }); }
    else if (m = /^(\$?[A-Z]{1,3}\$?\d+)\s*:\s*(\$?[A-Z]{1,3}\$?\d+)(?![\w$(])/i.exec(s)) { const a = pa(m[1]), b = pa(m[2]); if (!a[1] || !b[1]) err('Sətir nömrəsi 1-dən başlayır'); T.push({ k: 'r', c1: Math.min(a[0], b[0]), c2: Math.max(a[0], b[0]), r1: Math.min(a[1], b[1]), r2: Math.max(a[1], b[1]) }); }
    else if (m = /^\$?([A-Z]{1,3})\s*:\s*\$?([A-Z]{1,3})(?![\w$(])/i.exec(s)) { const a = c2n(m[1]), b = c2n(m[2]); T.push({ k: 'r', c1: Math.min(a, b), c2: Math.max(a, b), r1: 1, r2: 1048576 }); }
    else if (m = /^\$?(\d+)\s*:\s*\$?(\d+)(?![\w$(])/.exec(s)) T.push({ k: 'r', c1: 1, c2: 16384, r1: Math.min(+m[1], +m[2]), r2: Math.max(+m[1], +m[2]) });
    else if (m = /^\$?[A-Z]{1,3}\$?\d+(?![\w$(])/i.exec(s)) { const a = pa(m[0]); if (!a[1]) err('Sətir nömrəsi 1-dən başlayır'); T.push({ k: 'c', c: a[0], r: a[1] }); }
    else if (m = /^\d+([.,]\d+)?/.exec(s)) { if (m[1]?.[0] === ',' && !semi && F.includes('f')) m = [/^\d+/.exec(s)[0]]; if (/^\s*[A-Z$]/i.test(s.slice(m[0].length))) err('Ədədlə xananın arasında əməl işarəsi yoxdur'); T.push({ k: 'n', v: +m[0].replace(',', '.') }); }
    else if (m = /^#REF!/.exec(s)) throw Object.assign(new Error('Ünvan cədvəldən kənara çıxıb'), { code: '#REF!' });
    else if (m = /^[-+*/^();,%]/.exec(s)) { const o = m[0]; if (o === '(') F.push(T.at(-1)?.k === 'f' ? 'f' : 'p'); if (o === ')') F.pop(); T.push({ k: o === ',' ? ';' : o }); }
    else if (m = /^[A-Z$\d]+/i.exec(s)) err(`“${m[0]}” düzgün ünvan deyil`); else err(`“${s[0]}” işarəsi düsturda işləmir`);
    s = s.slice(m[0].length);
  }
  return T;
}
function parse(src) {
  const T = toks(src); let i = 0; const pk = () => T[i]?.k, er = m => { throw Object.assign(new Error(m), { xl: 1 }); };
  const ex = () => { let a = tm(); while (pk() === '+' || pk() === '-') { const o = T[i++].k; a = { o, a, b: tm() }; } return a; }, tm = () => { let a = pw(); while (pk() === '*' || pk() === '/') { const o = T[i++].k; a = { o, a, b: pw() }; } return a; }, pw = () => { let a = un(); while (pk() === '^') { i++; a = { o: '^', a, b: un() }; } return a; }, un = () => { if (pk() === '-') { i++; return { o: 'neg', a: un() }; } if (pk() === '+') { i++; return un(); } let a = pr(); while (pk() === '%') { i++; a = { o: '%', a }; } return a; };
  const pr = () => { const t = T[i++]; if (!t) er('Düstur yarımçıqdır'); if (t.k === '(') { const a = ex(); if (T[i++]?.k !== ')') er('Mötərizə bağlanmayıb'); return a; } if (t.k === 'f') { i++; const A = []; if (pk() !== ')') { A.push(ex()); while (pk() === ';') { i++; A.push(ex()); } } if (T[i++]?.k !== ')') er('Mötərizə bağlanmayıb'); return { f: t.v, A }; } if ('ncr'.includes(t.k)) return t; er('Əməl işarəsinin yerinə bax'); };
  if (!T.length) er('= işarəsindən sonra ifadə yaz'); const a = ex(); if (i < T.length) er(T[i].k === ')' ? 'Artıq mötərizə var' : T[i].k === ';' ? '; yalnız funksiyanın içində işlənir' : 'Əməl işarəsi çatmır'); return a;
}
const raw = v => { if (v == null || v === '') return BL; if (typeof v === 'number') return N(v); const s = String(v).trim(); let m; if (/^[-−]?\d+([.,]\d+)?$/.test(s)) return N(+s.replace('−', '-').replace(',', '.')); if (m = /^[-−]?(\d+([.,]\d+)?)%$/.exec(s)) return N(+m[1].replace(',', '.') / 100); if (m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(s)) return N(ser(+m[3], +m[2], +m[1]), 1); return { t: s }; };
function sheet(D, o = {}) {
  const M = {}, busy = new Set();
  const get = a => { if (M[a]) return M[a]; const v = D[a]; if (typeof v !== 'string' || v[0] !== '=') return M[a] = raw(v); if (busy.has(a)) return E('#DAİRƏ!'); busy.add(a); const r = calc(v); busy.delete(a); return M[a] = r; };
  const list = n => { if (n.k === 'c') return [get(ad(n.c, n.r))]; const L = []; for (const k in D) { const p = pa(k); if (p && p[0] >= n.c1 && p[0] <= n.c2 && p[1] >= n.r1 && p[1] <= n.r2) L.push(get(k)); } return L; };
  const V = n => { const v = ev(n); return v.e ? v : v.b ? N(0) : v.t != null ? E('#VALUE!') : v; };
  const ev = n => {
    if (n.k === 'n') return N(n.v); if (n.k === 'c') return get(ad(n.c, n.r)); if (n.k === 'r') return n.c1 === n.c2 && n.r1 === n.r2 ? get(ad(n.c1, n.r1)) : E('#VALUE!');
    if (n.f) { const f = n.f; if (['SUM', 'AVERAGE', 'MAX', 'MIN', 'COUNT'].includes(f)) { const L = []; let bad, dt = 0; for (const a of n.A) if (a.k === 'c' || a.k === 'r') for (const v of list(a)) { if (v.e) bad ??= v; else if (v.n != null) { L.push(v.n); if (v.d) dt = 1; } } else { const v = V(a); if (v.e) bad ??= v; else L.push(v.n); } if (f === 'COUNT') return N(L.length); if (bad) return bad; const s = L.reduce((a, b) => a + b, 0); return f === 'SUM' ? N(s) : f === 'AVERAGE' ? (L.length ? N(s / L.length) : E('#DIV/0!')) : N(L.length ? Math[f.toLowerCase()](...L) : 0, dt); }
      const need = { PI: 0, TODAY: 0, RAND: 0, DATE: 3, RANDBETWEEN: 2 }[f] ?? 1; if (n.A.length !== need) return E('#ARQUMENT!'); const A = n.A.map(V), b = A.find(a => a.e); if (b) return b; const [x, y, z] = A.map(a => a.n);
      return f === 'PI' ? N(Math.PI) : f === 'TODAY' ? N(o.today ?? today(), 1) : f === 'RAND' ? N(Math.random()) : f === 'DATE' ? N(ser(x, y, z), 1) : f === 'INT' ? N(Math.floor(x)) : f === 'RADIANS' ? N(x * Math.PI / 180) : f === 'RANDBETWEEN' ? N(Math.floor(Math.random() * (y - x + 1)) + x) : N(+Math[f.toLowerCase()](x).toFixed(14)); }
    const a = V(n.a); if (a.e) return a; if (n.o === 'neg') return N(-a.n); if (n.o === '%') return N(a.n / 100); const b = V(n.b); if (b.e) return b;
    if (n.o === '+') return N(a.n + b.n, a.d || b.d); if (n.o === '-') return N(a.n - b.n, a.d && !b.d); if (n.o === '*') return N(a.n * b.n); if (n.o === '/') return b.n ? N(a.n / b.n) : E('#DIV/0!'); return N(a.n ** b.n);
  };
  const calc = f => { try { return ev(parse(f)); } catch (e) { return { e: e.code || '#SƏHV!', m: e.message }; } };
  return { get, calc };
}
const area = s => { try { const S = new Set(), T = toks('=' + s.replace(/,/g, ';')); for (const t of T) { if (t.k === 'c') S.add(ad(t.c, t.r)); else if (t.k === 'r') { for (let c = t.c1; c <= Math.min(t.c2, 26); c++) for (let r = t.r1; r <= Math.min(t.r2, 40); r++) S.add(ad(c, r)); } else if (t.k !== ';') return null; } return S; } catch (e) { return null; } };
const RX = /(\$?)\b([A-Z]{1,3})(\$?)(\d+)(?![\w(])/gi;
const shift = (f, dc, dr) => f.replace(/(\$?)\b([A-Z]{1,3}):(\$?)([A-Z]{1,3})(?![\w$(])/gi, (m, a, c, b, d) => { const p = a ? c2n(c) : c2n(c) + dc, q = b ? c2n(d) : c2n(d) + dc; return p < 1 || q < 1 ? '#REF!' : a + n2c(p) + ':' + b + n2c(q); }).replace(RX, (m, a, c, b, r) => { const p = a ? c2n(c) : c2n(c) + dc, q = b ? +r : +r + dr; return p < 1 || q < 1 ? '#REF!' : a + n2c(p) + b + q; });
const move = (f, from, to) => { const a = pa(from), b = pa(to); return shift(f, b[0] - a[0], b[1] - a[1]); };
const CO = ['#3b4dff', '#d9541e', '#0f8f74', '#8a3fd1', '#b07d00', '#c2256e'];
const hl = f => { const S = []; return X(f).replace(/(\$?\b[A-Z]{1,3}\$?\d+(?::\$?[A-Z]{1,3}\$?\d+)?)(?![\w(])|\b([A-Z]+)(?=\()/g, (m, r, fn) => { if (fn) return `<b class="xfn">${fn}</b>`; const k = r.replace(/\$/g, ''); let i = S.indexOf(k); if (i < 0) i = S.push(k) - 1; return `<span class="xr${i % 6}">${r.replace(/\$/g, '<i>$</i>')}</span>`; }); };
const refs = f => { const S = []; for (const m of f.matchAll(/\$?\b[A-Z]{1,3}\$?\d+(?::\$?[A-Z]{1,3}\$?\d+)?(?![\w(])/gi)) { const k = m[0].replace(/\$/g, ''); if (!S.includes(k)) S.push(k); } return S.map(k => area(k)); };
// cədvəl HTML-i: {c,r,data,sel,cls(a),show:'f'|Set, bar}
function table(o) {
  const S = o.S || sheet(o.data, o), sel = o.sel, R = o.mark ? refs(o.mark) : [], [c0, r0] = o.from || [1, 1]; let h = '';
  if (o.bar) h += `<div class="xfb"><b>${sel || ''}</b><i>fx</i>${o.bar === true ? `<span>${sel ? (String(o.data[sel] ?? '')[0] === '=' ? hl(o.data[sel]) : X(o.data[sel] ?? '')) : ''}</span>` : o.bar}</div>`;
  const cs = Array.from({ length: o.c }, (_, i) => c0 + i), sp = sel && pa(sel);
  h += `<div class="xgs"><table class="xg"><tr><th class="k"></th>${cs.map(c => `<th data-c="${n2c(c)}" class="${sp?.[0] === c ? 'on' : ''}">${n2c(c)}</th>`).join('')}</tr>${Array.from({ length: o.r }, (_, i) => r0 + i).map(r => `<tr><th data-r="${r}" class="${sp?.[1] === r ? 'on' : ''}">${r}</th>${cs.map(c => { const a = ad(c, r), w = o.data[a], F = typeof w === 'string' && w[0] === '=', sf = F && (o.show === 'f' || o.show?.has?.(a)), v = sf ? null : S.get(a), ri = R.findIndex(x => x?.has(a)); return `<td data-a="${a}" class="${sf ? 'f' : v.e ? 'e' : v.n != null ? 'n' : 't'}${a === sel ? ' sel' : ''}${ri >= 0 ? ' xm' + ri % 6 : ''} ${o.cls?.(a) || ''}">${sf ? hl(w) : X(fmt(v))}</td>`; }).join('')}</tr>`).join('')}</table></div>`;
  return h;
}
// ---------- diaqram ----------
const PC = ['#3b4dff', '#ffc531', '#1fc7a3', '#ff7a59', '#9b6bff', '#6cc3ff', '#ff8dc2'];
function chart(type, L, V, o = {}) {
  const W = 320, H = 210, MS = Array.isArray(V[0]), M = Math.max(...V.flat(), 0.0001), g = 10 ** Math.floor(Math.log10(M)), st = [.2, .5, 1, 2, 5].map(k => k * g).find(k => M / k <= 6), top = Math.ceil(M / st) * st, tk = Array.from({ length: Math.round(top / st) + 1 }, (_, i) => +(i * st).toFixed(6)); let b = '';
  if (type === 'pie') { const s = V.reduce((a, c) => a + c, 0) || 1; let a = -Math.PI / 2; V.forEach((v, i) => { const e = a + v / s * 2 * Math.PI, m = (a + e) / 2, R = 88, P = t => `${160 + R * Math.cos(t)} ${105 + R * Math.sin(t)}`; const dx = o.ex === i ? [14 * Math.cos(m), 14 * Math.sin(m)] : [0, 0]; b += `<g transform="translate(${dx})">`; b += v / s > .9999 ? `<circle cx="160" cy="105" r="${R}" fill="${PC[i % 7]}"/>` : v > 0 ? `<path d="M160 105L${P(a)}A${R} ${R} 0 ${e - a > Math.PI ? 1 : 0} 1 ${P(e)}z" fill="${PC[i % 7]}" stroke="var(--bg)" stroke-width="2" data-i="${i}"/>` : ''; if (v / s > .045 && o.lab !== 0) b += `<text x="${160 + 58 * Math.cos(m)}" y="${109 + 58 * Math.sin(m)}" text-anchor="middle" class="pl ${[0, 4].includes(i % 7) ? 'w' : ''}">${Array.isArray(o.lab) ? X(o.lab[i]) : o.lab === 'i' ? X(L[i]) : num(v / s * 100, 1) + '%'}</text>`; b += '</g>'; a = e; }); const lg = o.lgd ? `<g transform="translate(226 20)"><rect x="-6" y="-10" width="${o.lgw || 97}" height="${o.lgd.length * 15 + 6}" rx="5" fill="none" stroke="#ff7a59" stroke-width="2"/>${o.lgd.map((t, i) => `<rect y="${i * 15 - 4}" width="8" height="8" fill="${PC[i % 7]}"/><text x="12" y="${i * 15 + 4}" style="font-size:9px">${X(t)}</text>`).join('')}<path d="M38 ${o.lgd.length * 15 + 26}V${o.lgd.length * 15 + 2}m-5 7l5-7 5 7" fill="none" stroke="#ff7a59" stroke-width="3"/></g>` : ''; return `<svg class="xcv9" viewBox="0 0 ${W} ${H}" role="img" aria-label="Dairəvi diaqram">${o.lgd ? `<g transform="translate(-56 0)">${b}</g>` : b}${lg}</svg>`; }
  if (type === 'fun') { const h = 170 / V.length; V.forEach((v, i) => { const w = v / M * 250; b += `<rect x="${180 - w / 2}" y="${16 + i * h}" width="${w}" height="${h - 3}" fill="${PC[0]}"/><text x="180" y="${16 + i * h + h / 2 + 4}" text-anchor="middle" class="pl w">${num(v)}</text><text x="30" y="${16 + i * h + h / 2 + 4}">${X(L[i])}</text>`; }); return `<svg class="xcv9" viewBox="0 0 ${W} ${H}" role="img" aria-label="Qıf diaqramı">${b}</svg>`; }
  if (type === 'bar') { const h = 176 / V.length; tk.forEach(t => { const x = 34 + t / top * 270; b += `<path d="M${x} 8V186" class="gr"/><text x="${x}" y="202" text-anchor="middle">${num(t)}</text>`; }); V.forEach((v, i) => { const y = 186 - (i + 1) * h + h * .18; b += `<rect x="34" y="${y}" width="${Math.max(0, v / top * 270)}" height="${h * .64}" rx="3" fill="${PC[0]}"/><text x="28" y="${y + h * .32 + 4}" text-anchor="end">${X(L[i])}</text>`; }); return `<svg class="xcv9" viewBox="0 0 ${W} ${H}" role="img" aria-label="Zolaqlı diaqram">${b}</svg>`; }
  const w = 276 / L.length, Y = v => 184 - v / top * 170, xm = i => 38 + w * (i + .5); tk.forEach(t => { b += `<path d="M38 ${Y(t)}H314" class="gr"/><text x="32" y="${Y(t) + 4}" text-anchor="end">${num(t)}</text>`; }); L.forEach((l, i) => { if (L.length < 9 || i % 2 === 0) b += `<text x="${xm(i)}" y="201" text-anchor="middle">${X(l)}</text>`; });
  if (type === 'col' && MS) V.forEach((S, j) => S.forEach((v, i) => b += `<rect x="${xm(i) - w * .36 + j * w * .36}" y="${Y(v)}" width="${w * .34}" height="${184 - Y(v)}" fill="${PC[j]}"/>${o.val ? `<text x="${xm(i) - w * .19 + j * w * .36}" y="${Y(v) - 4}" text-anchor="middle">${num(v)}</text>` : ''}`));
  else if (type === 'col') V.forEach((v, i) => b += `<rect x="${xm(i) - w * .32}" y="${Y(v)}" width="${w * .64}" height="${184 - Y(v)}" rx="3" fill="${PC[0]}"/>${o.val ? `<text x="${xm(i)}" y="${Y(v) - 4}" text-anchor="middle" style="font-size:13px;fill:var(--ink)">${num(v)}</text>` : ''}`);
  else { const P = V.map((v, i) => `${xm(i)} ${Y(v)}`); if (type === 'area') b += `<path d="M${xm(0)} 184L${P.join('L')}L${xm(V.length - 1)} 184z" fill="${PC[0]}" opacity=".35"/>`; if (type !== 'dots') b += `<path d="M${P.join('L')}" fill="none" stroke="${PC[0]}" stroke-width="3"/>`; if (type !== 'area') V.forEach((v, i) => b += `<circle cx="${xm(i)}" cy="${Y(v)}" r="4.5" fill="${PC[3]}"/>`); }
  return `<svg class="xcv9" viewBox="0 0 ${W} ${H}" role="img" aria-label="Diaqram">${b}</svg>`;
}
const spec = c => `<div class="xcs9">${chart(c.t, c.l || (Array.isArray(c.v[0]) ? c.v[0] : c.v).map((_, i) => i + 1), c.v, c)}${c.ser ? `<p class="xsr9">${c.ser.map((t, i) => `<i style="background:${PC[i]}"></i>${X(t)}`).join(' ')}</p>` : ''}${c.cap ? `<small>${X(c.cap)}</small>` : ''}</div>`;
return { spec, X, c2n, n2c, ad, pa, ser, unser, dstr, num, fmt, sheet, parse, area, shift, move, hl, table, chart, PC, FN };
})();
