// Cavab kartı: yerləşmə, çap şəkli və şəkildən oxuma. Brauzerdə və testdə eyni kod işləyir.
// Ölçülər millimetrdir: kart A6 (105 × 148,5), bir A4 vərəqdə 4 kart.
export const CW = 105, CH = 148.5;
const MK = [[7, 7], [98, 7], [98, 141.5], [7, 141.5]], MS = 5, MM = [[7, 74.25], [98, 74.25]], MMS = 3.4; // künc və yan nişanlar
const CX = 79.2, CY = 5.2, CC = 2.1, CN = 6; // kod: 6 × 6 xana
const X0 = 11, X1 = 94;
export const WG = [['0', '0'], ['1/3', '⅓'], ['1/2', '½'], ['2/3', '⅔'], ['1', '1']];
// şagird + sınaq → 32 bitlik kod (ad kartda açıq yazılır, kod yalnız tanımaq üçündür)
export function hash(s) { let h = 0x811c9dc5; for (const c of new TextEncoder().encode(s)) { h ^= c; h = Math.imul(h, 0x01000193) >>> 0; } h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d) >>> 0; h ^= h >>> 12; h = Math.imul(h, 0x297a2d39) >>> 0; return (h ^ (h >>> 15)) >>> 0; }
export const codeOf = (sid, user) => hash(sid + '|' + user);
const bitsOf = code => { const B = []; let k = 0; for (let r = 0; r < CN; r++) for (let c = 0; c < CN; c++) { const co = (r === 0 || r === CN - 1) && (c === 0 || c === CN - 1); B.push({ x: CX + c * CC, y: CY + r * CC, v: co ? (r === c ? 1 : 0) : (code >>> k++) & 1, co }); } return B; };
export const isNum = v => /^[–-]?\d+([.,]\d+)?$/.test(String(v).trim());
// sualın kartdakı növü: mc, num, set, match, w (0…1, müəllim), tx (hərflə cavab: müəllim düz/səhv qeyd edir)
export const kt = (q, key) => q.t === 'photo' ? 'w' : q.t !== 'num' ? q.t : String(key?.open?.[q.n]?.v ?? '').split('|').some(isNum) || !key ? 'num' : 'tx';
export function layout(Q, key) {
  const T = Object.fromEntries(Q.map(q => [q.n, kt(q, key)])), mc = Q.filter(q => T[q.n] === 'mc'), nums = Q.filter(q => T[q.n] === 'num'), oth = Q.filter(q => ['set', 'match'].includes(T[q.n])), tch = Q.filter(q => ['w', 'tx'].includes(T[q.n]));
  const len = q => Math.max(0, ...String(key?.open?.[q.n]?.v ?? '').split('|').filter(isNum).map(v => v.replace(/^[–-]/, '').length + (/^[–-]/.test(v) ? 1 : 0))), nb = Math.max(4, ...nums.map(len).filter(n => n <= 5)), nq = q => len(q) > 5 ? Math.min(12, len(q) + 1) : nb, nc = nb; // uzun cavablı sualın sütunu ayrıca genişdir
  const mode = M => {
    const B = [], X = [], L = { T, B, X, mode: M.id }; let y = 21.6; // X: çap üçün yazılar və çərçivələr
    const bub = (n, c, v, x, yy, r, b, l = v) => B.push({ n, c, v, x, y: yy, r, b, l });
    if (mc.length) {
      const rows = Math.ceil(mc.length / M.cols), cw = (X1 - X0) / M.cols; X.push({ t: `${mc[0].n}–${mc[mc.length - 1].n}. Bir variantı rənglə`, x: X0, y: y + 1.6, z: 2.5, w: 700 }); y += 4.2;
      // sütunlar bərabər dolur: 22 sual → 8, 7, 7
      let i = 0; for (let c = 0; c < M.cols; c++) { const k = Math.ceil((mc.length - i) / (M.cols - c)); for (let r = 0; r < k; r++, i++) { const q = mc[i], yy = y + r * M.my + M.mr, x = X0 + c * cw + 5.2; X.push({ t: q.n, x: x - 1.9 - (M.mr - 1.5), y: yy + .9, z: 2.6, w: 800, a: 'end' }); 'ABCDE'.split('').forEach((v, j) => bub(q.n, 0, v, x + j * M.mx + .3, yy, M.mr, 'm' + c)); } }
      y += rows * M.my + 1.4;
    }
    // açıq suallar: ədəd sütunları, sonra seçim və uyğunluq, sonda müəllim hissəsi
    const items = []; const DG = '0123456789'.split('');
    nums.forEach(q => { const nc = nq(q); items.push({ w: nc * M.dx + .9, h: 7.6 + 11 * M.dy, d: (x, yy) => { X.push({ t: q.n, x: x + (nc * M.dx) / 2, y: yy + 2, z: 2.7, w: 800, a: 'middle' });
      for (let c = 0; c < nc; c++) { const cx = x + M.dx * (c + .5); X.push({ r: [cx - M.dx / 2 + .15, yy + 2.7, M.dx - .3, 4] }); [...DG, c ? ',' : '–'].forEach((v, k) => bub(q.n, c, v, cx, yy + 7.6 + M.dy * (k + .5), M.dr, 'n' + q.n)); } } }); });
    oth.forEach(q => { if (T[q.n] === 'match') { const R = q.L?.length || 3, C = q.R?.length || 5; items.push({ w: 3.6 + C * 3.9, h: 3 + R * 4.15, d: (x, yy) => { X.push({ t: q.n, x: x + 3.6 + C * 1.95, y: yy + 2, z: 2.7, w: 800, a: 'middle' }); for (let r = 0; r < R; r++) { const cy = yy + 3 + 4.15 * (r + .5); X.push({ t: r + 1, x: x + 2.4, y: cy + .9, z: 2.6, w: 700, a: 'end' }); 'abcdefgh'.slice(0, C).split('').forEach((v, k) => bub(q.n, r + 1, v, x + 3.6 + 3.9 * (k + .5), cy, 1.6, 'o' + q.n)); } } }); }
      else { const N = q.items?.length || 6, C = Math.ceil(N / 2); items.push({ w: C * 3.9 + .6, h: 3 + 2 * 4.15, d: (x, yy) => { X.push({ t: q.n, x: x + C * 1.95, y: yy + 2, z: 2.7, w: 800, a: 'middle' }); for (let k = 0; k < N; k++) bub(q.n, 0, String(k + 1), x + 3.9 * (k % C + .5), yy + 3 + 4.15 * ((k / C | 0) + .5), 1.6, 'o' + q.n); } }); } });
    if (tch.length) items.push({ w: 26.6, h: 6.2 + tch.length * 4.15, d: (x, yy) => { X.push({ r: [x, yy, 26.6, 6.2 + tch.length * 4.15], rx: 1.2 }, { t: 'Müəllim doldurur', x: x + 13.3, y: yy + 2.6, z: 2.1, w: 700, a: 'middle' }); WG.forEach(([, l], k) => X.push({ t: l, x: x + 7.4 + 3.9 * k, y: yy + 5.4, z: 2.3, w: 600, a: 'middle' }));
      tch.forEach((q, r) => { const cy = yy + 6 + 4.15 * (r + .5); X.push({ t: q.n, x: x + 4.9, y: cy + .9, z: 2.6, w: 800, a: 'end' }); WG.forEach(([v], k) => { if (T[q.n] === 'w' || v === '0' || v === '1') bub(q.n, 0, v, x + 7.4 + 3.9 * k, cy, 1.6, 't', ''); }); }); } });
    // sətirlərə yığ: hündürlər əvvəl, qalan yerə alçaqlar üst-üstə
    if (nums.length || oth.length) { X.push({ t: 'Ədədi xanaya yaz, altında rənglə', x: X0, y: y + 1.6, z: 2.5, w: 700 }); y += 3.4; }
    const tall = items.filter(i => i.h > 30), low = items.filter(i => i.h <= 30); const W = X1 - X0;
    while (tall.length || low.length) {
      const row = []; let w = 0; while (tall.length && w + tall[0].w <= W + .6) { const it = tall.shift(); row.push([it]); w += it.w; }
      const H = row.length ? row[0][0].h : Math.max(...low.map(i => i.h));
      for (let moved = true; moved && low.length;) { moved = false; const last = row[row.length - 1], top = last && last[0].h <= 30 || last?.stack ? last : null;
        if (top) { const tw = Math.max(...top.map(i => i.w)), th = top.reduce((s, i) => s + i.h + 1.6, 0), k = low.findIndex(i => th + i.h <= H && w - tw + Math.max(tw, i.w) <= W + .6); if (k >= 0) { const i = low.splice(k, 1)[0]; w += Math.max(tw, i.w) - tw; top.push(i); moved = true; continue; } }
        const k = low.findIndex(i => w + i.w <= W + .6); if (k >= 0) { const s = [low.splice(k, 1)[0]]; s.stack = 1; row.push(s); w += s[0].w; moved = true; } }
      if (!row.length) return null;
      const gap = row.length > 1 ? Math.min(6, (W - w) / (row.length - 1)) : 0; let x = X0;
      row.forEach(s => { let yy = y; s.forEach(i => { i.d(x, yy); yy += i.h + 1.6; }); x += Math.max(...s.map(i => i.w)) + gap; }); y += H + 1.6;
    }
    L.h = y; return y <= 145.5 ? L : null;
  };
  return mode({ id: 'n', cols: 3, mx: 4.35, my: 4.45, mr: 1.8, dx: nc > 4 ? 3.7 : 3.9, dy: 3.7, dr: 1.6 }) || mode({ id: 'c', cols: 4, mx: 3.38, my: 3.95, mr: 1.47, dx: 3.75, dy: 3.35, dr: 1.47 }) || mode({ id: 'cc', cols: 4, mx: 3.38, my: 3.7, mr: 1.45, dx: 3.55, dy: 3.1, dr: 1.38 });
}
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), n2 = v => +v.toFixed(2);
// bir kartın SVG-si (ad boşdursa, şagird özü yazır)
export function cardSVG(L, o) {
  const t = (x, y, s, z, w = 400, a = 'start', f = '#111') => `<text x="${n2(x)}" y="${n2(y)}" font-size="${z}" font-weight="${w}" text-anchor="${a}" fill="${f}">${esc(s)}</text>`, sq = (x, y, s) => `<rect x="${n2(x - s / 2)}" y="${n2(y - s / 2)}" width="${s}" height="${s}" fill="#000"/>`;
  const cut = (s, n) => s.length > n ? s.slice(0, n - 1) + '…' : s;
  let b = MK.map(([x, y]) => sq(x, y, MS)).join('') + MM.map(([x, y]) => sq(x, y, MMS)).join('') + bitsOf(o.code).filter(c => c.v).map(c => `<rect x="${n2(c.x)}" y="${n2(c.y)}" width="${CC + .03}" height="${CC + .03}"/>`).join('');
  b += o.name ? t(X0 + 1.4, 9, cut(o.name, 26), 4.2, 800) + t(X0 + 1.4, 12.8, cut([o.group, o.title].filter(Boolean).join(' · '), 46), 2.5, 500) : t(X0 + 1.4, 8.4, 'Ad, soyad:', 2.6, 600) + `<path d="M${X0 + 15} 8.8H76"/>` + t(X0 + 1.4, 12.8, cut(o.title, 46), 2.5, 500);
  b += t(X0 + 1.4, 17.4, 'Dairəni tam rənglə', 2.3, 500, 'start', '#444') + `<circle cx="36.3" cy="16.6" r="1.3" fill="#111" stroke="none"/>` + t(39.2, 17.4, 'Belə yox', 2.3, 500, 'start', '#444') + [51.6, 55.4].map((x, i) => `<circle cx="${x}" cy="16.6" r="1.3"/><path d="${i ? `M${x - .8} 15.8l1.6 1.6m0-1.6l-1.6 1.6` : `M${x - .8} 16.6l.6.8 1.1-1.7`}"/>`).join('');
  for (const e of L.X) b += e.r ? `<rect x="${n2(e.r[0])}" y="${n2(e.r[1])}" width="${n2(e.r[2])}" height="${n2(e.r[3])}" rx="${e.rx || 0}" stroke-width=".22"/>` : t(e.x, e.y, e.t, e.z, e.w, e.a);
  for (const c of L.B) b += `<circle cx="${n2(c.x)}" cy="${n2(c.y)}" r="${c.r}"/>` + (c.l ? t(c.x, c.y + c.r * .44, c.l, n2(c.r * 1.25), 400, 'middle', '#8a8a8a') : '');
  return `<g fill="none" stroke="#333" stroke-width=".24" font-family="Inter,Arial,sans-serif"><style>text{stroke:none}rect[fill],rect:not([stroke-width]){stroke:none}</style>${b.replace(/<rect x="([\d.]+)" y="([\d.]+)" width="2.13" height="2.13"\/>/g, '<rect x="$1" y="$2" width="2.13" height="2.13" fill="#000" stroke="none"/>')}</g>`;
}
// A4 vərəqlər: hərəsində 4 kart, kəsmək üçün qırıq xətt
export function sheets(L, cards) {
  const P = []; for (let i = 0; i < cards.length; i += 4) P.push(`<svg xmlns="http://www.w3.org/2000/svg" class="a4" viewBox="0 0 210 297"><path d="M105 0V297M0 148.5H210" stroke="#999" stroke-width=".2" stroke-dasharray="2 2"/>${cards.slice(i, i + 4).map((c, k) => `<g transform="translate(${k % 2 * 105} ${(k / 2 | 0) * 148.5})">${cardSVG(L, c)}</g>`).join('')}</svg>`); return P;
}

// ================= OXUMA =================
export function toGray(d, w, h) { const g = new Uint8Array(w * h); for (let i = 0, j = 0; j < g.length; i += 4, j++) g[j] = (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8; return g; }
function shrink(g, w, h, M) {
  const f = Math.max(1, Math.max(w, h) / M); if (f <= 1.05) return { g, w, h, f: 1 };
  const W = Math.floor(w / f), H = Math.floor(h / f), o = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) { const y0 = Math.floor(y * f), y1 = Math.max(y0 + 1, Math.floor((y + 1) * f)); for (let x = 0; x < W; x++) { const x0 = Math.floor(x * f), x1 = Math.max(x0 + 1, Math.floor((x + 1) * f)); let s = 0; for (let b = y0; b < y1; b++) for (let a = x0; a < x1; a++) s += g[b * w + a]; o[y * W + x] = s / ((y1 - y0) * (x1 - x0)); } }
  return { g: o, w: W, h: H, f };
}
// qara, bütöv dördbucaqlılar: adaptiv hədd + birləşmiş hissələr
function blobs({ g, w, h }, dv = 9) {
  const I = new Float64Array((w + 1) * (h + 1)); for (let y = 0; y < h; y++) { let s = 0; for (let x = 0; x < w; x++) { s += g[y * w + x]; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + s; } }
  const R = Math.max(12, Math.round(Math.min(w, h) / dv)), B = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) { const a = Math.max(0, y - R), b = Math.min(h, y + R + 1); for (let x = 0; x < w; x++) { const c = Math.max(0, x - R), d = Math.min(w, x + R + 1), m = (I[b * (w + 1) + d] - I[a * (w + 1) + d] - I[b * (w + 1) + c] + I[a * (w + 1) + c]) / ((b - a) * (d - c)); if (g[y * w + x] < m * .7 - 2) B[y * w + x] = 1; } }
  const P = [0], A = [null], lab = new Int32Array(w * h), find = i => { while (P[i] !== i) i = P[i] = P[P[i]]; return i; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!B[i]) continue; const l = x ? lab[i - 1] : 0, u = y ? lab[i - w] : 0; if (!l && !u) { P.push(P.length); lab[i] = P.length - 1; } else if (l && u) { const a = find(l), b = find(u); P[Math.max(a, b)] = Math.min(a, b); lab[i] = Math.min(a, b); } else lab[i] = l || u; }
  const S = new Map(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!lab[i]) continue; const r = find(lab[i]); let s = S.get(r); if (!s) S.set(r, s = [0, 0, 0, 0, 0, 0]); s[0]++; s[1] += x; s[2] += y; s[3] += x * x; s[4] += y * y; s[5] += x * y; }
  const O = []; for (const [n, sx, sy, xx, yy, xy] of S.values()) { if (n < 30) continue; const mx = sx / n, my = sy / n, a = xx / n - mx * mx + 1 / 12, b = yy / n - my * my + 1 / 12, c = xy / n - mx * my, q = n / (12 * Math.sqrt(Math.max(1e-9, a * b - c * c))); if (q > .84 && q < 1.12 && Math.max(a, b) / Math.min(a, b) < 4) O.push({ x: mx, y: my, n }); }
  return O.sort((a, b) => b.n - a.n).slice(0, 90);
}
// 4 nöqtə → perspektiv çevrilmə (mm → piksel)
export function homo(S, D) {
  const A = []; for (let i = 0; i < 4; i++) { const [x, y] = S[i], [u, v] = D[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]); }
  for (let c = 0; c < 8; c++) { let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; if (Math.abs(A[p][c]) < 1e-12) return null;[A[c], A[p]] = [A[p], A[c]]; for (let r = 0; r < 8; r++) if (r !== c) { const f = A[r][c] / A[c][c]; if (f) for (let k = c; k < 9; k++) A[r][k] -= f * A[c][k]; } }
  const h = A.map((r, i) => r[8] / r[i]); return (x, y) => { const z = h[6] * x + h[7] * y + 1; return [(h[0] * x + h[1] * y + h[2]) / z, (h[3] * x + h[4] * y + h[5]) / z]; };
}
function quads(O) {
  const exp = MS * MS / (91 * 134.5), R = []; const C = O.slice(0, 26), N = C.length;
  for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) { if (C[b].n * 2.6 < C[a].n) break; for (let c = b + 1; c < N; c++) { if (C[c].n * 2.6 < C[a].n) break; for (let d = c + 1; d < N; d++) {
    if (C[d].n * 2.6 < C[a].n) break; const q = [C[a], C[b], C[c], C[d]], mx = (q[0].x + q[1].x + q[2].x + q[3].x) / 4, my = (q[0].y + q[1].y + q[2].y + q[3].y) / 4;
    q.sort((p, r) => Math.atan2(p.y - my, p.x - mx) - Math.atan2(r.y - my, r.x - mx)); let ar = 0, ok = true; const s = [];
    for (let i = 0; i < 4; i++) { const p = q[i], r = q[(i + 1) % 4], t = q[(i + 2) % 4]; ar += p.x * r.y - r.x * p.y; s.push(Math.hypot(r.x - p.x, r.y - p.y)); if ((r.x - p.x) * (t.y - r.y) - (r.y - p.y) * (t.x - r.x) <= 0) { ok = false; break; } }
    if (!ok) continue; ar /= 2; const m = (q[0].n + q[1].n + q[2].n + q[3].n) / 4, e = Math.abs(Math.log(m / ar / exp)); if (e > .75) continue;
    const s1 = (s[0] + s[2]) / 2, s2 = (s[1] + s[3]) / 2, k = Math.max(s1, s2) / Math.min(s1, s2), par = Math.abs(Math.log(s[0] / s[2])) + Math.abs(Math.log(s[1] / s[3])); if (k < 1.05 || k > 2.1 || par > .9) continue;
    R.push({ q, e: e + Math.abs(Math.log(k / 1.478)) * 1.5 + par * .5 - Math.log(ar) * .02, long: s2 > s1 ? 0 : 1 });
  } } }
  return R.sort((a, b) => a.e - b.e).slice(0, 24);
}
const at = (g, w, h, x, y) => { if (x < 0 || y < 0 || x >= w - 1 || y >= h - 1) return 255; const a = x | 0, b = y | 0, u = x - a, v = y - b, i = b * w + a; return (g[i] * (1 - u) + g[i + 1] * u) * (1 - v) + (g[i + w] * (1 - u) + g[i + w + 1] * u) * v; };
// nişanın dəqiq mərkəzi (tam ölçülü şəkildə)
function centre(g, w, h, x, y, r) { let lo = 255, hi = 0; const R = Math.ceil(r * 1.45), V = []; for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) { const X = Math.round(x + a), Y = Math.round(y + b); if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const v = g[Y * w + X]; if (v < lo) lo = v; if (v > hi) hi = v; V.push(X, Y, v); } const t = (lo + hi) / 2; let s = 0, sx = 0, sy = 0; for (let i = 0; i < V.length; i += 3) { const k = Math.max(0, Math.min(1, (t + (hi - lo) * .18 - V[i + 2]) / ((hi - lo) * .36 || 1))); s += k; sx += k * V[i]; sy += k * V[i + 1]; } return s ? { x: sx / s, y: sy / s, lo, hi, n: s } : null; }
const ham = (a, b) => { let x = (a ^ b) >>> 0, n = 0; while (x) { n += x & 1; x >>>= 1; } return n; };
const med = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0; };
function decode(g, w, h, s, Q, ok) {
    const mmpx = Math.sqrt(Q.q.reduce((a, c) => a + c.n, 0) / 4) / MS * s.f, P = Q.q.map(c => centre(g, w, h, c.x * s.f + s.f / 2 - .5, c.y * s.f + s.f / 2 - .5, MS / 2 * mmpx)); if (P.some(p => !p || p.hi - p.lo < 35)) return null;
  for (let rot = 0; rot < 4; rot++) {
    if ((rot + Q.long) % 2) continue; const D = [0, 1, 2, 3].map(i => P[(i + rot) % 4]), H = homo(MK, D.map(p => [p.x, p.y])); if (!H) continue;
    const B = bitsOf(0).map(c => { let v = 0; for (const a of [.3, .5, .7]) for (const b of [.3, .5, .7]) { const [x, y] = H(c.x + CC * a, c.y + CC * b); v += at(g, w, h, x, y); } return { co: c.co, e: c.v, v: v / 9 }; });
    const co = B.filter(b => b.co), dk = (co[0].v + co[3].v) / 2, lt = (co[1].v + co[2].v) / 2; if (lt - dk < 30 || Math.abs(co[0].v - co[3].v) > (lt - dk) * .7 || Math.abs(co[1].v - co[2].v) > (lt - dk) * .7) continue;
    let code = 0, k = 0, weak = 0; for (const b of B) if (!b.co) { const f = (lt - b.v) / (lt - dk); if (f > .5) code |= 1 << k; if (f > .3 && f < .7) weak++; k++; }
    if (!ok(code >>> 0)) continue;
    // yan nişanlarla əyilmiş kağızı düzəlt: yuxarı və aşağı yarım ayrıca
    const M = MM.map(([x, y]) => { const [a, b] = H(x, y); let bst = null; for (let dy = -3.2; dy <= 3.2; dy += .4) for (let dx = -2; dx <= 2; dx += .4) { const [u, v] = H(x + dx, y + dy); let z = 0; for (const p of [-.9, 0, .9]) for (const r of [-.9, 0, .9]) { const [c, d] = H(x + dx + p, y + dy + r); z += at(g, w, h, c, d); } z += Math.hypot(dx, dy) * 6; if (!bst || z < bst.z) bst = { z, u, v }; } const c = centre(g, w, h, bst.u, bst.v, MMS / 2 * mmpx); return c && c.hi - c.lo > 35 && Math.hypot(c.x - a, c.y - b) < 4 * mmpx ? [c.x, c.y] : null; });
    let map = H; if (M[0] && M[1]) { const U = homo([MK[0], MK[1], MM[1], MM[0]], [[D[0].x, D[0].y], [D[1].x, D[1].y], M[1], M[0]]), W = homo([MM[0], MM[1], MK[2], MK[3]], [M[0], M[1], [D[2].x, D[2].y], [D[3].x, D[3].y]]); if (U && W) map = (x, y) => y < 74.25 ? U(x, y) : W(x, y); }
    return { code: code >>> 0, weak, map, mmpx, D, dark: med(D.map(p => p.lo)), lite: med(D.map(p => p.hi)) };
  }
  return null;
}
// şəkildəki kartlar: ok(kod) — bu kod tanınırmı; max — bir şəkildə neçə kart axtarılsın
export function locate(g, w, h, ok = () => true, max = 1) {
  const s = shrink(g, w, h, max > 1 ? 1500 : 1000), out = [];
  for (const dv of [9, 24, 4]) { // işıq qeyri-bərabər və ya masa tünd olanda başqa pəncərə ölçüsü ilə yenidən
    let O = blobs(s, dv); const inn = (F, o) => { const x = o.x * s.f, y = o.y * s.f, q = F.Q; let c = 0; for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; if ((b.x - a.x) * (y / s.f - a.y) - (b.y - a.y) * (x / s.f - a.x) >= -2 * Math.hypot(b.x - a.x, b.y - a.y)) c++; } return c === 4; };
    out.forEach(F => O = O.filter(o => !inn(F, o)));
    for (let again = true; again && O.length >= 4 && out.length < max;) { again = false; for (const Q of quads(O)) { const F = decode(g, w, h, s, Q, ok); if (F) { F.Q = Q.q; out.push(F); O = O.filter(o => !inn(F, o)); again = true; break; } } }
    if (out.length >= max) break;
  }
  return max > 1 ? out : out[0] || null;
}
// dairələrin rənglənmə dərəcəsi (0…1)
function fills(g, w, h, L, F) {
  const blk = {}; L.B.forEach((b, i) => (blk[b.b] ||= []).push(i)); const out = new Float32Array(L.B.length), RG = Array.from({ length: 16 }, (_, i) => [Math.cos(i * Math.PI / 8), Math.sin(i * Math.PI / 8)]), DS = []; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) if (a * a + b * b <= 9.5) DS.push([a / 3.1, b / 3.1]);
  const px = (x, y) => { const p = F.map(x, y); return at(g, w, h, p[0], p[1]); };
  for (const I of Object.values(blk)) {
    // blok bir az sürüşübsə, çap olunmuş çevrələrə görə düz yerini tap
    let best = null; const S = I.length > 34 ? I.filter((_, i) => i % Math.ceil(I.length / 34) === 0) : I; const ev = (dx, dy) => { let s = 0; for (const i of S) { const b = L.B[i]; for (let k = 0; k < 16; k += 2) { const [c, d] = RG[k]; s += px(b.x + dx + c * (b.r + .42), b.y + dy + d * (b.r + .42)) - px(b.x + dx + c * b.r, b.y + dy + d * b.r); } } return s - (dx * dx + dy * dy) * S.length * 6; };
    for (let dy = -1; dy <= 1; dy += .33) for (let dx = -1; dx <= 1; dx += .33) { const v = ev(dx, dy); if (!best || v > best.v) best = { v, dx, dy }; } { const { dx: a, dy: b } = best; for (const dy of [-.16, 0, .16]) for (const dx of [-.16, 0, .16]) { const v = ev(a + dx, b + dy); if (v > best.v) best = { v, dx: a + dx, dy: b + dy }; } }
    // ağ: dairələrin arasındakı kağız
    const W = []; for (const i of I) { const b = L.B[i]; for (let k = 0; k < 16; k += 4) { const [c, d] = RG[k + 2]; W.push(px(b.x + best.dx + c * (b.r + .5), b.y + best.dy + d * (b.r + .5))); } } W.sort((a, b) => a - b); const wh = W[Math.floor(W.length * .7)], bl = F.dark * Math.min(1.25, Math.max(.6, wh / F.lite));
    for (const i of I) { const b = L.B[i]; let s = 0; for (const [a, c] of DS) s += px(b.x + best.dx + a * b.r * .78, b.y + best.dy + c * b.r * .78); out[i] = Math.max(0, Math.min(1.2, (wh - s / DS.length) / Math.max(20, wh - bl))); }
  }
  return out;
}
// seçilmiş dairələr → cavablar: a — şagird, g — müəllim qiyməti (w və tx)
export function fromSel(L, sel) {
  const A = {}, G = {}, by = {}; L.B.forEach((b, i) => { if (sel[i]) ((by[b.n] ||= {})[b.c] ||= []).push(b.v); });
  for (const [n, C] of Object.entries(by)) { const t = L.T[n], K = Object.keys(C).map(Number).sort((x, y) => x - y);
    if (t === 'mc') A[n] = C[0][0]; else if (t === 'num') { const s = K.map(c => C[c][0]).join('').replace('–', '-'); if (s) A[n] = s; } else if (t === 'set') A[n] = C[0].join(''); else if (t === 'match') A[n] = Object.fromEntries(K.map(r => [r, C[r].join('')])); else G[n] = C[0][0]; }
  return { a: A, g: G };
}
// əksinə: yazılmış cavabları kartda göstərmək üçün
export function toSel(L, a = {}, g = {}) {
  const S = new Uint8Array(L.B.length); L.B.forEach((b, i) => { const t = L.T[b.n], v = a[b.n]; if (t === 'mc') S[i] = v === b.v; else if (t === 'num') S[i] = String(v ?? '').replace('-', '–').replace('.', ',')[b.c] === b.v; else if (t === 'set') S[i] = String(v ?? '').includes(b.v); else if (t === 'match') S[i] = String(v?.[b.c] ?? '').includes(b.v); else S[i] = g[b.n] === b.v; }); return S;
}
// D — şübhəli yerlər (müəllim baxmalıdır), W — balı yazılmamış yazılı suallar
export function readAnswers(g, w, h, L, F) {
  const f = fills(g, w, h, L, F), base = med(f);
  // hədd: kartdakı rənglənmiş dairələrin öz tündlüyünə görə (karandaş açıq, qələm tünd olur)
  const top = [...f].sort((x, y) => y - x).slice(0, 16).filter(v => v > base + .17), mF = top.length > 2 ? med(top) : .75, sp = Math.min(.75, mF - base), T = base + Math.max(.13, sp * .5), bw = Math.max(.035, sp * .13), lo = T - bw, hi = T + bw;
  const sel = new Uint8Array(L.B.length), D = [], W = [], by = {}, no = (n, w) => { if (!D.some(d => d.n === n && d.w === w)) D.push({ n, w }); }; L.B.forEach((b, i) => ((by[b.n] ||= {})[b.c] ||= []).push({ v: b.v, f: f[i], i }));
  const one = (C, n) => { const S = [...C].sort((a, b) => b.f - a.f), a = S[0], b = S[1]; if (a.f < T) { if (a.f > lo || a.f - (b?.f ?? 0) > .1) no(n, 'zəif rənglənib'); return null; } if (b && b.f >= T) { if (a.f - b.f > .3 && b.f < hi + .08) { no(n, 'ikinci dairədə də iz var'); return a; } no(n, 'iki dairə rənglənib'); return null; } if (a.f < hi || (b && b.f > lo + .04 && a.f - b.f < .25)) no(n, 'zəif rənglənib'); return a; };
  for (const [k, C] of Object.entries(by)) {
    const n = +k, t = L.T[n], K = Object.keys(C).map(Number).sort((a, b) => a - b), on = x => { if (x) sel[x.i] = 1; return x; };
    if (t === 'mc') on(one(C[0], n));
    else if (t === 'num') { const V = K.map(c => on(one(C[c], n))?.v || ''), s = V.join(''), i0 = V.findIndex(x => x), i1 = V.length - 1 - [...V].reverse().findIndex(x => x); if (s) { if (V.slice(i0, i1 + 1).some(x => !x)) no(n, 'ortada boş sütun var'); else if (!isNum(s)) no(n, 'ədəd alınmır'); } }
    else if (t === 'set' || t === 'match') K.forEach(c => C[c].forEach(x => { if (x.f >= T) on(x); if (x.f > lo && x.f < hi) no(n, 'zəif rənglənib'); }));
    else { const d0 = D.length, x = on(one(C[0], n)); if (!x && D.length === d0) W.push(n); }
  }
  return { ...fromSel(L, sel), sel, D: D.sort((a, b) => a.n - b.n), W, f, T };
}
// kartın düzəldilmiş şəkli (müəllim baxsın deyə): z piksel/mm
export function rectify(d, w, h, F, z = 5) {
  const W = Math.round(CW * z), H = Math.round(CH * z), o = new Uint8ClampedArray(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const [u, v] = F.map((x + .5) / z, (y + .5) / z), a = Math.round(u), b = Math.round(v), i = (y * W + x) * 4; if (a < 0 || b < 0 || a >= w || b >= h) { o[i] = o[i + 1] = o[i + 2] = 230; } else { const j = (b * w + a) * 4; o[i] = d[j]; o[i + 1] = d[j + 1]; o[i + 2] = d[j + 2]; } o[i + 3] = 255; } return { d: o, w: W, h: H };
}
// kodu siyahıdakı şagirdlərlə tutuşdur
export function who(code, list) { let b = null, c = 99; for (const x of list) { const d = ham(code, x.code); if (!b || d < b.d) { c = b ? b.d : 99; b = { ...x, d }; } else if (d < c) c = d; } return b && b.d <= 2 && c - b.d >= 3 ? b : null; }
