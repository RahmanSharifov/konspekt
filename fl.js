// Konspekt PRO — blok-sxem: hesablayır, icra edir, çəkir, izləyir və qurdurur
const FL = (() => {
const X = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
class Err extends Error { }
const bad = m => { throw new Err(m); };

// ---------- ifadələr ----------
const LT = 'A-Za-zƏəĞğİıÖöÜüÇçŞş', SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const RX = new RegExp(`\\s*(?:("[^"]*"|“[^”]*”|«[^»]*»)|(\\d+(?:[.,]\\d+)?)|([${LT}_][${LT}_0-9]*)|([${SUP}]+)|(<=|>=|<>|!=|==|\\/\\/|\\*\\*|[-+*/%()|!=<>^,;?√−–·×≤≥≠:]))`, 'y');
const OPN = { '−': '-', '–': '-', '·': '*', '×': '*', ':': '/', '≤': '<=', '≥': '>=', '≠': '!=', '<>': '!=', '==': '=', '^': '**' };
const MEM = new Map();
function lex(s) {
  s = String(s).replace(/\n/g, ' ; ').trim(); const T = []; RX.lastIndex = 0;
  while (RX.lastIndex < s.length) { const at = RX.lastIndex, m = RX.exec(s); if (!m) bad(`«${s.slice(at).trim()[0]}» işarəsini başa düşmədim.`);
    if (m[1]) T.push({ t: 's', v: m[1].slice(1, -1) }); else if (m[2]) T.push({ t: 'n', v: +m[2].replace(',', '.') }); else if (m[3]) T.push({ t: 'i', v: m[3] }); else if (m[4]) T.push({ t: 'o', v: '**' }, { t: 'n', v: +[...m[4]].map(c => SUP.indexOf(c)).join('') }); else T.push({ t: 'o', v: OPN[m[5]] || m[5] }); }
  return T;
}
const FN = { sqrt: Math.sqrt, abs: Math.abs }, num = (v, o) => typeof v === 'number' ? v : bad(`Mətnlə «${o}» əməli olmur.`);
const D0 = b => b === 0 ? bad('Sıfıra bölmək olmaz.') : b;
const BIN = { '+': (a, b) => typeof a === 'string' && typeof b === 'string' ? a + b : num(a, '+') + num(b, '+'), '-': (a, b) => num(a, '−') - num(b, '−'), '*': (a, b) => num(a, '·') * num(b, '·'), '/': (a, b) => num(a, '/') / D0(num(b, '/')), '//': (a, b) => Math.floor(num(a, '//') / D0(num(b, '//'))), '%': (a, b) => { num(a, '%'); D0(num(b, '%')); return a - b * Math.floor(a / b); }, '**': (a, b) => num(a, 'qüvvət') ** num(b, 'qüvvət') };
const EQ = (a, b) => typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a)) : a === b;
const CMP = { '<': (a, b) => a < b && !EQ(a, b), '>': (a, b) => a > b && !EQ(a, b), '<=': (a, b) => a < b || EQ(a, b), '>=': (a, b) => a > b || EQ(a, b), '=': EQ, '!=': (a, b) => !EQ(a, b) };
const WD = { 'və': 'and', and: 'and', 'or': 'or', 'yaxud': 'or', not: 'not' };
function parser(T) {
  let p = 0; const pk = v => T[p] && T[p].t === 'o' && T[p].v === v, wd = w => T[p] && T[p].t === 'i' && WD[T[p].v] === w, eat = v => pk(v) ? (p++, true) : false;
  const or = () => { let a = and(); for (; ;) { if (wd('or')) p++; else if (wd('and') && T[p + 1]?.v === 'ya') p += 2; else return a; const l = a, r = and(); a = e => l(e) || r(e); } };
  const and = () => { let a = not(); while (wd('and') && T[p + 1]?.v !== 'ya') { p++; const l = a, r = not(); a = e => l(e) && r(e); } return a; };
  const not = () => { if (wd('not')) { p++; const a = not(); return e => !a(e); } return cmp(); };
  const cmp = () => { const V = [add()], O = []; while (T[p] && T[p].t === 'o' && CMP[T[p].v]) { O.push(T[p++].v); V.push(add()); } if (!O.length) return V[0]; const f = e => { const v = V.map(x => x(e)); return O.every((o, i) => { if (typeof v[i] !== typeof v[i + 1]) bad('Mətnlə ədəd müqayisə olunmur.'); return CMP[o](v[i], v[i + 1]); }); }; f.c = 1; return f; };
  const bin = (sub, S) => () => { let a = sub(); while (T[p] && T[p].t === 'o' && S.includes(T[p].v)) { const o = BIN[T[p++].v], l = a, r = sub(); a = e => o(l(e), r(e)); } return a; };
  const una = () => { if (eat('-')) { const a = una(); return e => -num(a(e), '−'); } if (eat('+')) return una(); return pow(); };
  const pow = () => { const a = atom(); if (eat('**')) { const b = una(); return e => BIN['**'](a(e), b(e)); } return a; };
  const mul = bin(una, ['*', '/', '//', '%']), add = bin(mul, ['+', '-']);
  const atom = () => { const t = T[p]; if (!t) bad('İfadə yarımçıqdır.');
    if (t.t === 'n') { p++; const n = T[p]; if (n && (n.t === 'i' && !WD[n.v] || pk('('))) { const r = pow(); return e => t.v * num(r(e), '·'); } return () => t.v; }
    if (t.t === 's') { p++; return () => t.v; }
    if (t.t === 'i') { p++; if (FN[t.v] && pk('(')) { p++; const a = or(); eat(')') || bad('Mötərizə bağlanmayıb.'); return e => root(t.v, num(a(e), t.v)); } if (pk('(')) bad(`«${t.v}(» yazılışında vurma işarəsi çatmır.`);
      return e => t.v in e ? e[t.v] : bad(alt(t.v, e)); }
    if (eat('(')) { const a = or(); eat(')') || bad('Mötərizə bağlanmayıb.'); if (pk('(')) { const r = pow(); return e => num(a(e), '·') * num(r(e), '·'); } return a; }
    if (eat('|')) { const a = add(); eat('|') || bad('Modul işarəsi | bağlanmayıb.'); return e => Math.abs(num(a(e), 'modul')); }
    if (eat('√')) { const a = atom(); return e => root('sqrt', num(a(e), '√')); }
    if (pk('?')) bad('«?» yerinə heç nə yazılmayıb.');
    bad(`«${sh(t.v)}» burada ola bilməz.`); };
  const root = (f, v) => f === 'sqrt' && v < 0 ? bad('Mənfi ədədin kvadrat kökü yoxdur.') : FN[f](v);
  const alt = (n, e) => { const o = Object.keys(e).find(k => k.toLowerCase() === n.toLowerCase()); return o ? `«${n}» yazmısan, amma dəyişən «${o}»-dur. Böyük və kiçik hərf fərqlidir.` : `«${n}» dəyişəninin qiyməti yoxdur. Əvvəl ona qiymət ver.`; };
  return { or, get p() { return p; }, set p(v) { p = v; }, end: () => p >= T.length, pk, eat, T };
}
const sh = o => ({ '*': '·', '<=': '≤', '>=': '≥', '!=': '≠', '**': '^' }[o] || o);
const memo = (k, f) => { if (!MEM.has(k)) MEM.set(k, f()); return MEM.get(k); };
const expr = s => memo('e' + s, () => { if (!String(s).trim()) bad('Boş qalıb.'); const P = parser(lex(s)), f = P.or(); if (!P.end()) bad(`«${sh(P.T[P.p].v)}» artıqdır və ya əvvəlində əməl çatmır.`); return f; });
const cond = s => { const f = expr(s); return e => { const v = f(e); return typeof v === 'boolean' ? v : bad('Rombda müqayisə olmalıdır: a > b, n % 2 = 0 kimi.'); }; };
const isCond = s => /[<>=≤≥≠]/.test(s);
const assign = s => memo('a' + s, () => { const P = parser(lex(s)), A = []; if (P.end()) bad('Boş qalıb.');
  while (!P.end()) { if (P.eat(';') || P.eat(',')) continue; const t = P.T[P.p]; if (t.t !== 'i') bad('Əməl belə yazılır: x = x + 1'); P.p++; if (!P.eat('=')) bad(`«${t.v}»-dən sonra = olmalıdır.`); const f = P.or(); if (f.c) bad('Bir əməldə iki = ola bilməz. Ayırmaq üçün ; qoy.'); A.push([t.v, f]); if (!P.end() && !P.pk(';') && !P.pk(',')) bad(`«${sh(P.T[P.p].v)}» artıqdır. Əməlləri ; ilə ayır.`); }
  return A; });
const names = s => memo('i' + s, () => { const T = lex(s), N = T.filter(t => t.t === 'i').map(t => t.v); if (!N.length || T.some(t => t.t !== 'i' && !(t.t === 'o' && ',;'.includes(t.v)))) bad('Girişdə yalnız dəyişənin adı olur: a və ya a, b'); return N; });
const outs = s => memo('o' + s, () => { const raw = String(s).trim(); if (!raw) bad('Boş qalıb.');
  let P, L = []; try { P = parser(lex(raw)); while (!P.end()) { if (P.eat(',') || P.eat(';')) continue; const t = P.T[P.p], q = P.p, f = P.or(); L.push(P.p === q + 1 && t.t === 'i' && t.v.length > 1 ? e => t.v in e ? e[t.v] : t.v : f); if (!P.end() && !P.pk(',') && !P.pk(';')) bad('x'); } } catch (e) { if (new RegExp(`^[${LT}][${LT} .!-]*$`).test(raw) && raw.length > 2) return [() => raw]; throw e; } return L; });
const fmt = v => typeof v === 'number' ? (Number.isInteger(v) ? String(v) : String(+v.toFixed(4))).replace('-', '−').replace('.', ',') : typeof v === 'boolean' ? (v ? 'Hə' : 'Yox') : String(v);

// ---------- icra ----------
// ["s"] ["e"] ["i",ad] ["o",ifadə] ["a",əməl] ["if",şərt,hə[],yox[],{y:'l'}] ["wh",şərt,gövdə[],{n:1 Yox-da təkrar}] ["do",gövdə[],şərt,{n,b:[…]}] ["x",şərt,{n}] dövrdən çıxış
const END = {}, BRK = {};
function run(A, inp = [], o = {}) {
  const env = { ...(o.env || {}) }, out = [], S = [], I = inp.slice(); let c = 0, err = null, loops = 0, ch = 0;
  const st = (p, k, r) => { if (++c > (o.max || 20000)) bad('Dövr bitmir. Şərtdəki dəyişən dövrün içində dəyişirmi?'); if (S.length < 1500) S.push({ p, k, r, v: { ...env }, n: out.length }); };
  const go = (B, pre) => B.forEach((n, i) => { const p = pre + i;
    try { switch (n[0]) {
      case 's': st(p, 's'); break; case 'e': st(p, 'e'); throw END;
      case 'i': for (const x of names(n[1])) { if (!I.length) bad('Giriş üçün daha ədəd qalmayıb.'); env[x] = I.shift(); } st(p, 'i'); break;
      case 'o': for (const f of outs(n[1])) { const v = f(env); out.push(typeof v === 'boolean' ? fmt(v) : v); } st(p, 'o'); break;
      case 'a': for (const [x, f] of assign(n[1])) { const v = f(env); if (typeof v === 'number' && !isFinite(v)) bad('Ədəd həddən artıq böyüdü.'); env[x] = v; } st(p, 'a'); break;
      case 'if': { const v = cond(n[1])(env); ch++; st(p, 'c', v); go(v ? n[2] : n[3] || [], p + (v ? '.y.' : '.n.')); break; }
      case 'x': { const v = cond(n[1])(env); ch++; st(p, 'c', v); if (v === !!(n[2] && n[2].n)) throw BRK; break; }
      case 'wh': for (; ;) { const v = cond(n[1])(env); ch++; st(p, 'c', v); if (v === !!(n[3] && n[3].n)) break; try { go(n[2], p + '.b.'); } catch (e) { if (e === BRK) break; throw e; } loops++; } break;
      case 'do': for (; ;) { go(n[1], p + '.b.'); loops++; const v = cond(n[2])(env); ch++; st(p, 'c', v); if (v === !!(n[3] && n[3].n)) break; if (n[3] && n[3].b) go(n[3].b, p + '.k.'); } break;
    } } catch (e) { if (e instanceof Err && !e.p) e.p = p; throw e; } });
  try { go(A, ''); } catch (e) { if (e === END || e === BRK) { } else if (e instanceof Err) err = { m: e.message, p: e.p }; else throw e; }
  return { out, S, env, err, loops, ch, left: I.length };
}

// ---------- çəkmək ----------
const CW = 8.45, HDR = 20;
function draw(A, o = {}) {
  const B = !!o.edit, G = B ? 50 : 26, L = [], N = [], T = [], SL = [];
  const ln = d => L.push(`<path d="${d}"/>`), ar = (x, y, d = 'd') => L.push(`<path class="ah" d="${d === 'd' ? `M${x - 5} ${y - 9}h10L${x} ${y}z` : d === 'r' ? `M${x - 9} ${y - 5}v10L${x} ${y}z` : `M${x + 9} ${y - 5}v10L${x} ${y}z`}"/>`);
  const lab = (x, y, t, a = 'start') => T.push(`<text class="ylb" x="${x}" y="${y}" text-anchor="${a}">${t}</text>`);
  const slot = (x, y, bp, i) => { if (B) SL.push(`<g class="fp ${o.sl === bp + '|' + i ? 'on' : ''}" data-s="${bp}|${i}" role="button" tabindex="0" aria-label="Blok əlavə et"><circle cx="${x}" cy="${y}" r="21" fill="transparent"/><circle class="c" cx="${x}" cy="${y}" r="11"/><path d="M${x - 5} ${y}h10M${x} ${y - 5}v10"/></g>`); };
  const txt = s => { const t = String(s ?? '').split('\n'); return { t, w: Math.max(...t.map(z => z.length)) * CW }; };
  const tx = (x, y, t, c = '') => t.map((z, i) => `<text x="${x}" y="${y + 5 + (i - (t.length - 1) / 2) * 20}" class="${c}">${X(z)}</text>`).join('');
  // şagirdin səhv seçdiyi fiqur olduğu kimi çəkilir (o.shp: yol → fiqur)
  const SHP = { rect: (x, y, w, h) => `<rect x="${x - w / 2}" y="${y}" width="${w}" height="${h}" rx="3"/>`, oval: (x, y, w, h) => `<rect x="${x - w / 2}" y="${y}" width="${w}" height="${h}" rx="${h / 2}"/>`, para: (x, y, w, h) => `<path d="M${x - w / 2 + 15} ${y}H${x + w / 2}L${x + w / 2 - 15} ${y + h}H${x - w / 2}z"/>`, romb: (x, y, w, h) => `<path d="M${x} ${y}L${x + w / 2} ${y + h / 2}L${x} ${y + h}L${x - w / 2} ${y + h / 2}z"/>`, hex: (x, y, w, h) => `<path d="M${x - w / 2} ${y + h / 2}L${x - w / 2 + 18} ${y}H${x + w / 2 - 18}L${x + w / 2} ${y + h / 2}L${x + w / 2 - 18} ${y + h}H${x - w / 2 + 18}z"/>` };
  const node = (p, k, x, y, w, h, shape0, t, c, shape = SHP[o.shp?.[p]]?.(x, y, w, h) ?? shape0) => N.push(`<g class="fn k-${k} ${o.shp?.[p] && o.shp[p] !== 'hex' ? 'wr' : ''} ${o.cur === p ? 'cur' : ''} ${o.err === p ? 'er' : ''}" data-p="${p}" ${B ? 'role="button" tabindex="0"' : ''}>${shape}${tx(x, y + h / 2, t, c)}</g>`);
  const romb = (x, y, w, h) => `<path d="M${x} ${y}L${x + w / 2} ${y + h / 2}L${x} ${y + h}L${x - w / 2} ${y + h / 2}z"/>`;
  const rs = s => { const t = txt(s || (B ? '?' : '')); return { t: t.t, w: Math.max(96, t.w * 1.22 + 48), h: 56 }; };
  const simple = (n, p) => { const k = n[0], q = txt(k === 's' ? 'Başlanğıc' : k === 'e' ? 'Son' : n[1] || (B ? '?' : ' ')), h = k === 's' || k === 'e' ? 36 : 20 + 20 * q.t.length, w = k === 's' ? 112 : k === 'e' ? 74 : k === 'a' ? Math.max(78, q.w + 28) : Math.max(84, q.w + 52);
    return { l: w / 2, r: w / 2, h, end: k === 'e', w, draw(x, y) { ar(x, y); const a = x - w / 2; node(p, k, x, y, w, h, k === 's' || k === 'e' ? `<rect x="${a}" y="${y}" width="${w}" height="${h}" rx="18"/>` : k === 'a' ? `<rect x="${a}" y="${y}" width="${w}" height="${h}" rx="3"/>` : `<path d="M${a + 15} ${y}H${a + w}L${a + w - 15} ${y + h}H${a}z"/>`, q.t, k === 's' || k === 'e' ? 'sn' : ''); } }; };
  const isS = n => 'seioa'.includes(n[0]);
  let brk = null;
  // blok: ardıcıl düyünlər. top = ən üst səviyyə
  function seq(bl, pre, top) {
    const bp = pre.slice(0, -1);
    if (!bl.length) return { l: B ? 24 : 8, r: B ? 24 : 8, h: B ? 40 : 4, empty: 1, draw(x, y) { ln(`M${x} ${y}V${y + this.h}`); slot(x, y + 20, bp, 0); } };
    const I = []; for (let i = 0; i < bl.length; i++) { const n = bl[i], rest = bl.slice(i + 1), side = n[0] === 'wh' && !B && rest.length && rest.length <= 3 && rest.every(isS) && (top || rest[rest.length - 1][0] === 'e') && !hasX(n[2]); let it = null; if (side) { it = item(n, pre + i, restSeq(rest, pre, i + 1, top)); if (it.l + it.r > 455) it = null; } I.push(it || item(n, pre + i, null)); if (it) break; }
    const l = Math.max(...I.map(z => z.l)), r = Math.max(...I.map(z => z.r)), h = I.reduce((a, z) => a + z.h, 0) + G * (I.length - 1), lead = B && !top ? 40 : 0, tail = B && !top ? 40 : 0, last = I[I.length - 1];
    return { l, r, h: h + lead + tail, end: last.end, side: last.side, draw(x, y) { if (lead) { ln(`M${x} ${y}V${y + lead}`); slot(x, y + 17, bp, 0); y += lead; } I.forEach((z, i) => { if (i) { ln(`M${x} ${y}V${y + G}`); slot(x, y + G / 2 - 3, bp, i); y += G; } z.draw(x, y); y += z.h; }); if (tail && !last.end) { ln(`M${x} ${y}V${y + tail}`); slot(x, y + 20, bp, I.length); } } };
  }
  // sağda duran son bloklar: yolları (p) düzgün qalsın deyə sıra sürüşdürülür
  const restSeq = (rest, pre, off, top) => { const z = rest.map((n, j) => simple(n, pre + (off + j))), l = Math.max(...z.map(q => q.l)), r = Math.max(...z.map(q => q.r)); return { l, r, h: z.reduce((q, y) => q + y.h, 0) + G * (z.length - 1), end: z[z.length - 1].end, draw(x, y) { z.forEach((q, j) => { if (j) { ln(`M${x} ${y}V${y + G}`); y += G; } q.draw(x, y); y += q.h; }); } }; };
  const hasX = b => b.some(n => n[0] === 'x' || n[0] === 'if' && (hasX(n[2]) || hasX(n[3] || [])));
  function item(n, p, side) {
    if (isS(n)) return simple(n, p);
    const k = n[0];
    if (k === 'x') { const R = rs(n[1]), ny = n[2] && n[2].n; return { l: R.w / 2, r: R.w / 2 + 14, h: R.h + 8, draw(x, y) { ar(x, y); node(p, 'c', x, y, R.w, R.h, romb(x, y, R.w, R.h), R.t); lab(x + R.w / 2 + 3, y + R.h / 2 - 6, ny ? 'Hə' : 'Yox'); lab(x + 7, y + R.h + 12, ny ? 'Yox' : 'Hə'); ln(`M${x} ${y + R.h}v8`); brk && brk.push([x + R.w / 2, y + R.h / 2]); } }; }
    if (k === 'if') {
      const R = rs(n[1]), opt = n[4] || {}, Y = seq(n[2], p + '.y.'), Z = seq(n[3] || [], p + '.n.'), one = !B && (Y.empty || Z.empty) && !(Y.empty && Z.empty), D = 18;
      if (one) { const M = Y.empty ? Z : Y, s = opt.y === 'l' ? -1 : 1, d = Math.max(R.w / 2 + 34, (s > 0 ? M.l : M.r) + 22), t = Y.empty ? ['Yox', 'Hə'] : ['Hə', 'Yox'], h = R.h + 14 + M.h + 22;
        return { l: s > 0 ? R.w / 2 : d + M.l, r: s > 0 ? d + M.r : R.w / 2, h, draw(x, y) { ar(x, y); node(p, 'c', x, y, R.w, R.h, romb(x, y, R.w, R.h), R.t); const m = y + R.h / 2, bx = x + s * d, by = y + R.h + 14; ln(`M${x + s * R.w / 2} ${m}H${bx}V${by}`); lab(x + s * (R.w / 2 + 4), m - 6, t[0], s > 0 ? 'start' : 'end'); lab(x - s * 7, y + R.h + 15, t[1], s > 0 ? 'end' : 'start'); M.draw(bx, by); ln(`M${x} ${y + R.h}V${y + h}`); if (!M.end) { ln(`M${bx} ${by + M.h}v10H${x}`); ar(x + (s > 0 ? 1 : -1), by + M.h + 10, s > 0 ? 'l' : 'r'); } } }; }
      const s = opt.y === 'l' ? 1 : -1, LB = s > 0 ? Y : Z, RB = s > 0 ? Z : Y, dl = Math.max(R.w / 2 + D, LB.r + 11), dr = Math.max(R.w / 2 + D, RB.l + 11), h0 = R.h + 14, bh = Math.max(LB.h, RB.h), end = LB.end && RB.end, h = h0 + bh + (end ? 0 : 18);
      return { l: dl + LB.l, r: dr + RB.r, h, end, draw(x, y) { ar(x, y); node(p, 'c', x, y, R.w, R.h, romb(x, y, R.w, R.h), R.t); const m = y + R.h / 2, by = y + h0; ln(`M${x - R.w / 2} ${m}H${x - dl}V${by}M${x + R.w / 2} ${m}H${x + dr}V${by}`); lab(x - R.w / 2 - 3, m - 6, s > 0 ? 'Hə' : 'Yox', 'end'); lab(x + R.w / 2 + 3, m - 6, s > 0 ? 'Yox' : 'Hə'); LB.draw(x - dl, by); RB.draw(x + dr, by); const yb = by + bh + 10; if (!LB.end) ln(`M${x - dl} ${by + LB.h}V${yb}H${x}`); if (!RB.end) ln(`M${x + dr} ${by + RB.h}V${yb}H${x}`); if (!end) ln(`M${x} ${yb}V${y + h}`); } };
    }
    if (k === 'wh') {
      const R = rs(n[1]), opt = n[3] || {}, sv = brk; const BD = seq(n[2], p + '.b.'), lb = Math.max(BD.l, R.w / 2) + 20, rb = Math.max(BD.r, R.w / 2) + 18, h0 = HDR + R.h + 22, y0 = opt.n ? 'Yox' : 'Hə', n0 = opt.n ? 'Hə' : 'Yox', base = h0 + BD.h + 12; brk = sv;
      const ax = side ? Math.max(rb + side.l, R.w / 2 + 34) : 0, sy = HDR + R.h + 4, h = side ? Math.max(base, sy + side.h) : base + 16;
      return { l: lb, r: side ? ax + side.r : rb, h, end: !!side, side, draw(x, y) { const Q = brk = []; const ry = y + HDR, m = ry + R.h / 2; ln(`M${x} ${y}V${ry}`); ar(x, ry); node(p, 'c', x, ry, R.w, R.h, romb(x, ry, R.w, R.h), R.t); ln(`M${x} ${ry + R.h}V${y + h0}`); lab(x + 7, ry + R.h + 14, y0); BD.draw(x, y + h0); const yb = y + base - 4; ln(`M${x} ${y + h0 + BD.h}V${yb}H${x - lb}V${y + 5}H${x}`); ar(x - 1, y + 5, 'r'); lab(x + R.w / 2 + 3, m - 6, n0);
        if (side) { ln(`M${x + R.w / 2} ${m}H${x + ax}V${y + sy}`); side.draw(x + ax, y + sy); if (!side.end) { const z = y + sy + side.h; ln(`M${x + ax} ${z}v20`); ar(x + ax, z + 22); } } else { ln(`M${x + R.w / 2} ${m}H${x + rb}V${y + h - 6}H${x}V${y + h}`); Q.forEach(([a, b]) => { ln(`M${a} ${b}H${x + rb}`); ar(x + rb, b, 'r'); }); } brk = null; } };
    }
    if (k === 'do') {
      const BD = seq(n[1], p + '.b.'), R = rs(n[2]), opt = n[3] || {}, bk = opt.b ? simple(opt.b[0], p + '.k.0') : null, s = bk || opt.r ? 1 : -1, y0 = opt.n ? 'Yox' : 'Hə', n0 = opt.n ? 'Hə' : 'Yox', gp = B ? 10 : G, ry0 = HDR + BD.h + gp, h = ry0 + R.h + 12, d = Math.max(s > 0 ? BD.r : BD.l, R.w / 2 + (bk ? 0 : 16)) + 20 + (bk ? bk.w / 2 + 14 : 0);
      return { l: s < 0 ? d : Math.max(BD.l, R.w / 2), r: s > 0 ? d + (bk ? bk.w / 2 : 0) : Math.max(BD.r, R.w / 2), h, draw(x, y) { ln(`M${x} ${y}V${y + HDR}`); BD.draw(x, y + HDR); const ry = y + ry0, m = ry + R.h / 2, bx = x + s * d; ln(`M${x} ${y + HDR + BD.h}V${ry}`); ar(x, ry); node(p, 'c', x, ry, R.w, R.h, romb(x, ry, R.w, R.h), R.t); if (!opt.q) { lab(x + s * (R.w / 2 + 3), m - 6, y0, s > 0 ? 'start' : 'end'); lab(x + 7, ry + R.h + 13, n0); } ln(`M${x} ${ry + R.h}V${y + h}`);
        if (bk) { const by = m - bk.h / 2; ln(`M${x + R.w / 2} ${m}H${bx - bk.w / 2 + 7}`); const z = L.length; bk.draw(bx, by); L.splice(z, 1); ar(bx - bk.w / 2 + 8, m, 'r'); ln(`M${bx} ${by}V${y + 6}H${x}`); } else ln(`M${x + s * R.w / 2} ${m}H${bx}V${y + 6}H${x}`); ar(x + (s > 0 ? 1 : -1), y + 6, s > 0 ? 'l' : 'r'); } };
    }
    return simple(['a', '?'], p);
  }
  const M = seq(A, '', true), P = 10, s0 = A[0] && A[0][0] === 's' ? 0 : 20, w = M.l + M.r + 2 * P, x = M.l + P; let h = M.h + s0 + 6;
  if (s0) ln(`M${x} 0V${s0}`); M.draw(x, s0 + 1); if (s0 === 0) L.shift(); // başlanğıcın üstündə ox olmur
  if (!M.end) { ln(`M${x} ${s0 + 1 + M.h}v18`); ar(x, s0 + M.h + 21); } h += M.end && !M.side ? 0 : 22;
  return `<svg class="flc" viewBox="0 0 ${Math.ceil(w)} ${Math.ceil(h)}" style="width:${Math.ceil(w)}px;min-width:${Math.ceil(w * (o.min || .62))}px" role="img" aria-label="Blok-sxem"><g class="ln">${L.join('')}</g>${N.join('')}<g>${T.join('')}</g>${SL.join('')}</svg>`;
}
const view = (A, o) => `<div class="flx">${draw(A, o)}</div>`;

// ---------- izləmə ----------
const isLoop = A => JSON.stringify(A).includes('["wh"') || JSON.stringify(A).includes('["do"');
const inpList = s => (String(s).match(/"[^"]*"|-?\d+(?:[.,]\d+)?|[^\s,;]+/g) || []).map(z => /^-?\d/.test(z.replace('−', '-')) ? +z.replace('−', '-').replace(',', '.') : z.replace(/"/g, ''));
const hasIn = A => /\["i",/.test(JSON.stringify(A));
function trace(el, A, inp = [], o = {}) {
  let R = null, k = -1, tm = null; const hi = hasIn(A), inTx = inp.map(v => typeof v === 'number' ? String(v).replace('.', ',') : v).join('  ');
  el.innerHTML = `${hi ? `<label class="fli">Giriş<input class="inp" value="${X(inTx)}" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="text" aria-label="Giriş qiymətləri"></label>` : ''}<div class="flx trc">${draw(A)}</div><div class="flv"></div><div class="row flb"><button class="btn g" data-b aria-label="Əvvəlki addım">‹</button><button class="btn" data-f>Növbəti addım</button><button class="btn g" data-a aria-label="Avtomatik">▶ Avto</button></div><div class="flt"></div>`;
  const box = el.querySelector('.flx'), V = el.querySelector('.flv'), f = el.querySelector('[data-f]'), b = el.querySelector('[data-b]'), au = el.querySelector('[data-a]'), tb = el.querySelector('.flt'), I = el.querySelector('.fli input'), loop = isLoop(A);
  const stop = () => { clearInterval(tm); tm = null; au.textContent = '▶ Avto'; };
  const start = () => { R = run(A, I ? inpList(I.value) : inp, { env: o.env }); k = -1; };
  const paint = () => {
    const s = R && k >= 0 ? R.S[k] : null, endd = R && k >= R.S.length - 1, vs = R ? [...new Set(R.S.flatMap(z => Object.keys(z.v)))] : [], pv = k > 0 ? R.S[k - 1].v : {};
    el.querySelectorAll('.fn').forEach(g => { g.classList.toggle('cur', !!s && g.dataset.p === s.p); g.classList.toggle('er', !!(endd && R.err && R.err.p === g.dataset.p)); });
    const c = el.querySelector('.fn.cur') || (endd && el.querySelector('.fn.er')); if (c) { const q = c.getBoundingClientRect(), z = box.getBoundingClientRect(); if (q.top < z.top + 20 || q.bottom > z.bottom - 20) box.scrollTo({ top: box.scrollTop + q.top - z.top - z.height / 2 + q.height / 2, behavior: 'smooth' }); if (q.left < z.left || q.right > z.right) box.scrollLeft += q.left - z.left - 20; }
    V.innerHTML = !s ? '<p class="mt">Düyməyə bas: hansı blok işləyir, qiymətlər necə dəyişir?</p>' : `<div class="flvs">${vs.map(x => `<span class="${s.v[x] !== pv[x] && x in s.v ? 'nw' : ''}"><small>${X(x)}</small><b>${x in s.v ? X(fmt(s.v[x])) : '—'}</b></span>`).join('')}${s.k === 'c' ? `<span class="${s.r ? 'yy' : 'nn'}"><small>şərt</small><b>${s.r ? 'Hə' : 'Yox'}</b></span>` : ''}</div>${R.out.length && s.n ? `<div class="cto"><small>Çıxış</small><pre>${R.out.slice(0, s.n).map(v => X(fmt(v))).join('   ')}</pre></div>` : ''}${endd ? R.err ? `<div class="msg bad">${X(R.err.m)}</div>` : `<div class="msg ok">Alqoritm bitdi.${loop ? ` Dövr ${R.loops} dəfə icra olundu.` : ''}</div>` : ''}`;
    f.textContent = endd && s ? 'Əvvəldən' : 'Növbəti addım'; b.disabled = k < 1;
    // izləmə cədvəli: dövrdə hər şərt yoxlanışı, digərlərində hər əməl
    if (s && vs.length) { const rows = R.S.slice(0, k + 1).filter(z => loop ? z.k === 'c' : 'aio'.includes(z.k)).slice(-40); tb.innerHTML = rows.length ? `<details ${tb.querySelector('details')?.open ? 'open' : ''}><summary>İzləmə cədvəli</summary><div class="scroll"><table class="t"><tr>${vs.map(x => `<th>${X(x)}</th>`).join('')}${loop ? '<th>şərt</th>' : ''}</tr>${rows.map(z => `<tr>${vs.map(x => `<td>${x in z.v ? X(fmt(z.v[x])) : '—'}</td>`).join('')}${loop ? `<td>${z.r ? 'Hə' : 'Yox'}</td>` : ''}</tr>`).join('')}</table></div></details>` : ''; } else tb.innerHTML = '';
  };
  const step = () => { if (!R || k >= R.S.length - 1 && k >= 0) { if (R && tm) return stop(); start(); if (!R.S.length) { V.innerHTML = `<div class="msg bad">${X(R.err ? R.err.m : 'Boşdur')}</div>`; R = null; return stop(); } } k++; paint(); if (k >= R.S.length - 1) stop(); };
  f.onclick = () => { stop(); step(); }; b.onclick = () => { stop(); if (k > 0) { k--; paint(); } };
  au.onclick = () => { if (tm) return stop(); step(); if (R && k < R.S.length - 1) { au.textContent = '❚❚ Dayan'; tm = setInterval(() => { if (!el.isConnected) return clearInterval(tm); step(); }, R.S.length > 80 ? 300 : 750); } };
  if (I) I.oninput = () => { stop(); R = null; k = -1; paint(); };
  paint();
}

// ---------- Python yazılışı ----------
function py(A) {
  const L = [], E = s => { const T = lex(s); return T.map((t, i) => t.t === 's' ? JSON.stringify(t.v) : t.t === 'n' ? (T[i + 1] && (T[i + 1].t === 'i' && !WD[T[i + 1].v] || T[i + 1].v === '(') ? t.v + ' * ' : String(t.v)) : t.t === 'i' ? WD[t.v] || t.v : t.v === '=' ? '==' : t.v === '√' ? 'math.sqrt' : t.v).join(' ').replace(/\( /g, '(').replace(/ \)/g, ')').replace(/(sqrt|abs) \(/g, '$1(').replace(/ \*  /g, ' * ').replace(/(^|[(=*/%<>] )- /g, '$1-').replace(/\| (.+?) \|/g, 'abs($1)').replace(/ \*\* /g, '**'); };
  const as = s => { const T = String(s).split(/[\n;]|,(?=\s*[^\d\s])/).map(z => z.trim()).filter(Boolean); return T.map(z => { const m = z.match(/^(\S+?)\s*=\s*(.*)$/); return `${m[1]} = ${E(m[2])}`; }); };
  const neg = (c, n) => n ? `not (${E(c)})` : E(c);
  const go = (B, d) => { const q = '    '.repeat(d); if (!B.length) L.push(q + 'pass'); B.forEach(n => { switch (n[0]) {
    case 'i': names(n[1]).forEach(x => L.push(`${q}${x} = float(input())`)); break; case 'o': L.push(`${q}print(${String(n[1]).split(/[,;](?=(?:[^"]*"[^"]*")*[^"]*$)/).map(z => E(z.trim())).join(', ')})`); break;
    case 'a': as(n[1]).forEach(z => L.push(q + z)); break;
    case 'if': if (!n[2].length) { L.push(`${q}if not (${E(n[1])}):`); go(n[3] || [], d + 1); } else { L.push(`${q}if ${E(n[1])}:`); go(n[2], d + 1); if (n[3] && n[3].length) { L.push(`${q}else:`); go(n[3], d + 1); } } break;
    case 'x': L.push(`${q}if ${neg(n[1], !(n[2] && n[2].n))}:`, q + '    break'); break;
    case 'wh': L.push(`${q}while ${neg(n[1], n[3] && n[3].n)}:`); go(n[2], d + 1); break;
    case 'do': L.push(`${q}while True:`); go(n[1], d + 1); L.push(`${q}    if ${neg(n[2], !(n[3] && n[3].n))}:`, `${q}        break`); if (n[3] && n[3].b) go(n[3].b, d + 1); break; } }); };
  go(A, 0); const s = L.join('\n'); return (s.includes('math.') ? 'import math\n' : '') + s;
}

// ---------- yoxlama ----------
const nrm = v => String(v).toLocaleLowerCase('az').replace(/[^a-zəğıöüçş0-9]/g, '');
function same(o, e, ord) {
  if (e.every(v => typeof v === 'number')) { const n = o.flatMap(v => typeof v === 'number' ? [v] : /^\s*-?\d+([.,]\d+)?\s*$/.test(v) ? [+String(v).replace(',', '.')] : []); if (n.length !== e.length) return false; const f = (x, y) => ord ? 0 : x - y, a = [...n].sort(f), b = [...e].sort(f); return a.every((v, i) => Math.abs(v - b[i]) <= 1e-6 * Math.max(1, Math.abs(b[i]))); }
  return o.map(nrm).join('') === e.map(nrm).join('');
}
function check(A, T) { // T = {t:[girişlər…], sol}
  if (T.nd === 'L' && !isLoop(A)) return { ok: false, i: [], e: [], r: { out: [] }, m: 'Bu məsələni dövr bloku ilə həll et.' };
  for (const i of T.t) { const e = run(T.sol, i).out, r = run(A, i); if (r.err) return { ok: false, i, e, r, m: r.err.m, p: r.err.p }; if (!same(r.out, e, T.ord)) return { ok: false, i, e, r, m: r.out.length ? '' : 'Heç nə çıxışa verilmədi.' }; }
  return { ok: true };
}

// ---------- lövhə: şagird özü qurur ----------
const TY = [['i', 'Giriş', 'dəyişənə qiymət daxil edilir'], ['a', 'Əməl', 'hesablama, mənimsətmə'], ['o', 'Çıxış', 'nəticə göstərilir'], ['if', 'Şərt', 'iki qola ayrılır'], ['wh', 'Dövr: əvvəl şərt', 'şərt ödəndikcə təkrarlanır'], ['do', 'Dövr: sonra şərt', 'gövdə ən azı 1 dəfə işləyir']];
const ICN = k => `<svg viewBox="0 0 46 30" class="fic k-${k === 'if' || k === 'wh' || k === 'do' ? 'c' : k}" aria-hidden="true">${{ i: '<path d="M10 5H43L36 25H3z"/>', o: '<path d="M10 5H43L36 25H3z"/>', a: '<rect x="4" y="5" width="38" height="20" rx="2"/>', if: '<path d="M23 3L43 15L23 27L3 15z"/>', wh: '<path d="M27 3L44 12L27 21L10 12z"/><path class="l" d="M27 21v6H4V2h23"/>', do: '<path d="M27 10L44 19L27 28L10 19z"/><path class="l" d="M10 19H4V3h23v7"/>' }[k]}</svg>`;
const NEW = { i: () => ['i', ''], a: () => ['a', ''], o: () => ['o', ''], if: () => ['if', '', [], []], wh: () => ['wh', '', []], do: () => ['do', [], ''] };
const HINT = { i: 'Məsələn: a, b', a: 'Məsələn: s = s + i', o: 'Məsələn: s və ya "Müsbət"', if: 'Məsələn: a > b', wh: 'Məsələn: i ≤ n', do: 'Məsələn: i ≤ n' };
const KEYS = { i: [',', 'a', 'b', 'c', 'n', 'x'], a: ['=', '+', '−', '·', '/', '//', '%', '(', ')', '√(', '^', ';'], o: ['"', ','], c: ['<', '>', '=', '≤', '≥', '≠', '%', '+', '−', '(', ')', ' və ', '^'] };
const sub = (n, k) => n[0] === 'if' ? n[k === 'y' ? 2 : 3] : n[0] === 'wh' ? n[2] : n[1];
const blk = (A, bp) => { if (!bp) return A; const q = bp.split('.'); let B = A; for (let i = 0; i < q.length; i += 2) B = sub(B[+q[i]], q[i + 1]); return B; };
const loc = (A, p) => { const i = p.lastIndexOf('.'); return i < 0 ? [A, +p, ''] : [blk(A, p.slice(0, i)), +p.slice(i + 1), p.slice(0, i)]; };
const cN = n => n[0] === 'do' ? 2 : 1;
const vars = A => { const S = new Set(); JSON.stringify(A, (k, v) => { if (Array.isArray(v) && typeof v[0] === 'string') { try { if (v[0] === 'i') names(v[1]).forEach(x => S.add(x)); if (v[0] === 'a') assign(v[1]).forEach(x => S.add(x[0])); } catch (e) { } } return v; }); return [...S]; };
function build(el, o = {}) {
  const KEY = o.key && 'kp_fl_' + o.key; let A = null; try { A = KEY && JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { } A = A || JSON.parse(JSON.stringify(o.start || [['s'], ['e']])); let U = [], res = null, run1 = false;
  const save = () => { try { KEY && localStorage.setItem(KEY, JSON.stringify(A)); } catch (e) { } }, push = () => { U.push(JSON.stringify(A)); if (U.length > 40) U.shift(); };
  const close = () => { document.querySelector('.flsh')?.remove(); };
  const sheet = h => { close(); const d = document.createElement('div'); d.className = 'flsh'; d.innerHTML = `<div class="flbx" role="dialog" aria-modal="true">${h}</div>`; document.body.append(d); d.onclick = e => { if (e.target === d) close(); }; addEventListener('hashchange', close, { once: true }); d.querySelector('[data-x]')?.addEventListener('click', close); return d; };
  const pick = s => { const [bp, i] = s.split('|'), T = TY.filter(t => !o.only || o.only.includes(t[0])); const d = sheet(`<p class="q">Hansı blok?</p><div class="fty">${T.map(([k, t, z]) => `<button data-k="${k}">${ICN(k)}<b>${t}</b><small>${z}</small></button>`).join('')}</div><button class="btn g" data-x>Bağla</button>`);
    d.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { push(); const B = blk(A, bp); B.splice(+i, 0, NEW[b.dataset.k]()); save(); res = null; draw1(); edit((bp ? bp + '.' : '') + i, true); }); };
  const edit = (p, fresh) => { const [B, i] = loc(A, p), n = B[i]; if (!n || n[0] === 's' || n[0] === 'e') return; const ci = cN(n), c = ['if', 'wh', 'do'].includes(n[0]), ty = TY.find(t => t[0] === n[0]), oi = c && n[0] !== 'if' ? 3 : 0, rp = oi && !!(n[oi] && n[oi].n), V = vars(A), ks = [...V.filter(v => !KEYS[c ? 'c' : n[0]].includes(v)), ...KEYS[c ? 'c' : n[0]]];
    const d = sheet(`<p class="q">${ICN(n[0])} ${ty[1]}</p><input class="inp" value="${X(n[ci])}" placeholder="${X(HINT[n[0]])}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="${ty[1]}"><div class="flk">${ks.map(k => `<button data-t="${X(k)}">${X(k.trim())}</button>`).join('')}<button data-t="⌫" aria-label="Sil">⌫</button></div>${oi ? `<div class="flq"><span>Nə vaxt təkrarlansın?</span><button data-r="0" class="${rp ? '' : 'on'}">Hə</button><button data-r="1" class="${rp ? 'on' : ''}">Yox</button></div>` : ''}<div class="msg bad" hidden></div><div class="row"><button class="btn g" data-del>Bloku sil</button><button class="btn" data-ok style="flex:1">Hazırdır</button></div>`);
    const I = d.querySelector('input'), M = d.querySelector('.msg'); let rr = rp; setTimeout(() => { I.focus(); I.setSelectionRange(I.value.length, I.value.length); }, 30);
    d.querySelectorAll('[data-t]').forEach(b => { b.onpointerdown = e => e.preventDefault(); b.onclick = () => { const a = I.selectionStart ?? I.value.length, z = I.selectionEnd ?? a; if (b.dataset.t === '⌫') { if (a === z && a) I.setRangeText('', a - 1, a, 'end'); else I.setRangeText('', a, z, 'end'); } else I.setRangeText(b.dataset.t, a, z, 'end'); I.focus({ preventScroll: true }); M.hidden = true; }; });
    d.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { rr = b.dataset.r === '1'; d.querySelectorAll('[data-r]').forEach(z => z.classList.toggle('on', z === b)); });
    const ok = () => { const v = I.value.trim(); try { if (n[0] === 'i') names(v); else if (n[0] === 'a') assign(v); else if (n[0] === 'o') outs(v); else { expr(v); if (!isCond(v)) bad('Rombda müqayisə olmalıdır: a > b, n % 2 = 0 kimi.'); } } catch (e) { M.hidden = false; M.textContent = e.message; return I.focus(); } if (!fresh) push(); n[ci] = v; if (oi) { if (rr) n[oi] = { ...(n[oi] || {}), n: 1 }; else if (n[oi]) { delete n[oi].n; } } save(); res = null; close(); draw1(); };
    d.querySelector('[data-ok]').onclick = ok; I.onkeydown = e => { if (e.key === 'Enter') ok(); if (e.key === 'Escape') close(); }; I.oninput = () => { M.hidden = true; };
    d.querySelector('[data-del]').onclick = () => { if (!fresh) push(); B.splice(i, 1); save(); res = null; close(); draw1(); }; };
  const ex = o.task ? o.task.t[0] : [];
  function draw1() {
    const n = A.length > 2 || JSON.stringify(A).length > 22, m = res && !res.ok ? res : null, y = el.querySelector('.flx')?.scrollTop || 0;
    el.innerHTML = `<div class="flbar"><button class="btn g" data-u ${U.length ? '' : 'disabled'} aria-label="Son dəyişikliyi geri qaytar">↶</button><button class="btn g" data-c ${n ? '' : 'disabled'}>Təmizlə</button><button class="btn g ${run1 ? 'on' : ''}" data-g ${n ? '' : 'disabled'}>▶ İşlət</button>${o.task ? `<button class="btn" data-k ${n ? '' : 'disabled'}>Yoxla</button>` : ''}</div>${n ? '' : '<p class="mt">Oxun üstündəki + işarəsinə toxun və birinci bloku seç.</p>'}
    ${run1 ? '<div class="flrun"></div>' : `<div class="flx ed">${draw(A, { edit: 1, err: m && m.p, min: .62 })}</div>`}${m ? `<div class="msg bad">${m.i.length ? `<b>Giriş:</b> ${X(m.i.slice(0, 12).map(fmt).join('  ') + (m.i.length > 12 ? ' …' : ''))}<br>` : ''}${m.m ? X(m.m) + '<br>' : ''}${m.e.length ? `<b>Çıxmalıdır:</b> ${X(m.e.map(fmt).join('  '))}` : ''}${m.r.out.length ? `<br><b>Səndə çıxdı:</b> ${X(m.r.out.map(fmt).slice(0, 8).join('  '))}` : ''}</div>` : res ? `<div class="msg ok">Düzdür! ${o.task.t.length} fərqli girişlə yoxladım, hamısında doğru nəticə verdi.</div>` : ''}`;
    const f = el.querySelector('.flx'); if (f) f.scrollTop = y;
    el.querySelectorAll('[data-s]').forEach(g => { g.onclick = () => pick(g.dataset.s); g.onkeydown = e => { if (e.key === 'Enter') pick(g.dataset.s); }; });
    if (!run1) el.querySelectorAll('.fn').forEach(g => { g.onclick = () => edit(g.dataset.p); g.onkeydown = e => { if (e.key === 'Enter') edit(g.dataset.p); }; });
    el.querySelector('[data-u]').onclick = () => { A = JSON.parse(U.pop()); save(); res = null; run1 = false; draw1(); };
    el.querySelector('[data-c]').onclick = () => { push(); A = JSON.parse(JSON.stringify(o.start || [['s'], ['e']])); save(); res = null; run1 = false; draw1(); };
    el.querySelector('[data-g]').onclick = () => { run1 = !run1; res = null; draw1(); };
    const k = el.querySelector('[data-k]'); if (k) k.onclick = () => { run1 = false; res = check(A, o.task); draw1(); o.done && o.done(res.ok, A); el.querySelector('.msg')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
    if (run1) { trace(el.querySelector('.flrun'), A, m ? m.i : ex); el.querySelector('[data-g]').textContent = '✎ Sxemə qayıt'; }
  }
  draw1(); return { get: () => A };
}
return { run, draw, view, trace, build, check, same, py, fmt, inpList, expr, assign, cond, names, outs, isLoop, X };
})();
if (typeof module !== 'undefined') module.exports = FL; else window.FL = FL;
