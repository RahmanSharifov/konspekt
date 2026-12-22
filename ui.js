// Konspekt PRO — üzlüklər (kodla çəkilmiş) və ikonlar
export const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// [fon, forma 1, forma 2, yazı]
const PAL = [['#3b4dff', '#ffc531', '#94a2ff', '#ffffff'], ['#ff7a59', '#ffe3d8', '#9c2f16', '#2b0b04'], ['#1fc7a3', '#eafff8', '#087560', '#03251c'], ['#ffc531', '#ff6a4a', '#ffffff', '#2a1d00'], ['#ff8dc2', '#ffffff', '#b41e6c', '#33061d'], ['#6cc3ff', '#1a2a6c', '#ffffff', '#06223a'], ['#1d2450', '#6c7bff', '#ffc531', '#ffffff'], ['#b8a4ff', '#ffffff', '#4b2fc0', '#1b0d52']];
const R = (x, y, w, h, r, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`, C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const L = (d, c, w = 12) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ART = {
  db: (a, b) => [0, 1, 2].map(i => `<path d="M34 ${54 + i * 32}v18c0 11 24 18 52 18s52-7 52-18V${54 + i * 32}" fill="${i % 2 ? a : b}"/><ellipse cx="86" cy="${54 + i * 32}" rx="52" ry="17" fill="${i % 2 ? b : a}"/>`).reverse().join(''),
  proses: (a, b) => L('M45 86a42 42 0 0 1 76-24', a, 16) + L('M129 78a42 42 0 0 1-76 28', b, 16) + `<path d="M108 66l27 6 2-29z" fill="${a}"/><path d="M66 102l-27-6-2 29z" fill="${b}"/>` + C(87, 84, 15, a),
  bit: (a, b) => ['1011', '0110', '1101', '0011'].map((r, y) => [...r].map((v, x) => v === '1' ? R(32 + x * 30, 26 + y * 32, 10, 24, 5, a) : `<circle cx="${37 + x * 30}" cy="${38 + y * 32}" r="9" fill="none" stroke="${b}" stroke-width="7"/>`).join('')).join(''),
  cip: (a, b) => [0, 1, 2].map(i => R(58 + i * 22, 22, 10, 128, 5, b) + R(22, 58 + i * 22, 128, 10, 5, b)).join('') + R(42, 42, 88, 88, 18, a) + R(66, 66, 40, 40, 9, b),
  pencere: (a, b) => R(24, 24, 88, 72, 14, b) + R(54, 58, 98, 84, 16, a) + C(70, 74, 5, b) + C(86, 74, 5, b) + R(68, 92, 70, 9, 4, b) + R(68, 111, 46, 9, 4, b),
  qalxan: (a, b) => `<path d="M86 20l54 20v40c0 36-24 60-54 74-30-14-54-38-54-74V40z" fill="${b}"/><path d="M86 38l37 14v28c0 26-16 43-37 54z" fill="${a}"/>` + L('M64 86l16 16 30-32', '#12162b', 12),
  cedvel: (a, b) => R(26, 100, 24, 46, 6, b) + R(58, 74, 24, 72, 6, a) + R(90, 50, 24, 96, 6, b) + R(122, 26, 24, 120, 6, a),
  sebeke: (a, b) => L('M42 46L88 86L136 50M88 86L52 134M88 86L132 130', b, 8) + C(42, 46, 16, a) + C(136, 50, 13, a) + C(52, 134, 13, a) + C(132, 130, 17, a) + C(88, 86, 23, b) + C(88, 86, 10, a),
  teq: (a, b) => L('M58 48L24 86l34 38', a, 16) + L('M114 48l34 38-34 38', a, 16) + L('M98 36L74 136', b, 14),
  qutu: (a, b) => R(28, 62, 82, 82, 18, b) + R(58, 28, 88, 88, 18, a) + `<text x="102" y="92" font-family="Ui,Inter,sans-serif" font-weight="700" font-size="60" text-anchor="middle" fill="${b}">x</text>`,
  sert: (a, b) => L('M86 28v30M86 58C86 92 44 84 44 118M86 58C86 92 128 84 128 118', b, 12) + `<path d="M86 34l28 28-28 28-28-28z" fill="${a}"/>` + C(44, 130, 17, a) + `<rect x="112" y="114" width="33" height="33" rx="8" fill="${a}"/>`,
  dovr: (a, b) => `<circle cx="86" cy="86" r="58" fill="none" stroke="${b}" stroke-width="14"/><circle cx="86" cy="86" r="34" fill="none" stroke="${a}" stroke-width="14" stroke-dasharray="150 64" stroke-linecap="round"/>` + C(86, 86, 10, b) + `<path d="M104 26l34 4-18 28z" fill="${a}"/>`,
  setir: (a, b) => ['a', 'b', 'c'].map((t, i) => R(20 + i * 46, 44 + i * 18, 42, 54, 11, i % 2 ? b : a) + `<text x="${41 + i * 46}" y="${81 + i * 18}" font-family="Ui,Inter,sans-serif" font-weight="700" font-size="30" text-anchor="middle" fill="${i % 2 ? a : b}">${t}</text>`).join(''),
  metn: (a, b) => `<path d="M44 22h58l32 32v96H44z" fill="${a}"/><path d="M102 22v32h32z" fill="${b}"/>` + R(60, 70, 58, 11, 5, b) + R(60, 92, 38, 11, 5, b) + R(60, 114, 50, 11, 5, b) + R(104, 88, 6, 20, 2, b),
  alqo: (a, b) => L('M86 40v18M86 88v18M116 106h26V50h-30', b, 10) + R(54, 16, 64, 30, 15, a) + `<path d="M86 52l36 22-36 22-36-22z" fill="${a}"/>` + `<path d="M62 106h62l-14 36H48z" fill="${b}"/>` + C(86, 74, 7, b),
  xetti: (a, b) => L('M86 40v92', b, 10) + R(50, 18, 72, 32, 16, a) + R(46, 70, 80, 32, 6, b) + `<path d="M62 122h70l-16 34H46z" fill="${a}"/>`,
  qovluq: (a, b) => `<path d="M22 46a12 12 0 0 1 12-12h30l12 14h58a12 12 0 0 1 12 12v68a12 12 0 0 1-12 12H34a12 12 0 0 1-12-12z" fill="${b}"/><path d="M22 68h124v60a12 12 0 0 1-12 12H34a12 12 0 0 1-12-12z" fill="${a}"/>` + R(44, 92, 52, 10, 5, b) + R(44, 112, 34, 10, 5, b),
  kitab: (a, b) => `<path d="M86 48C70 34 46 32 26 38v88c20-6 44-4 60 10z" fill="${a}"/><path d="M86 48c16-14 40-16 60-10v88c-20-6-44-4-60 10z" fill="${b}"/>`
};
const KEY = [[/budaqlan/i, 'sert'], [/x[əe]tti/i, 'xetti'], [/word|m[əe]tnl[əe]rin/i, 'metn'], [/veril[əe]nl[əe]r baz|access/i, 'db'], [/t[əe]hl[üu]k[əe]s|virus/i, 'qalxan'], [/proses/i, 'proses'], [/kodla|say sistem|[öo]l[çc][üu]/i, 'bit'], [/aparat|qur[ğg]u|hardware/i, 'cip'], [/[əe]m[əe]liyyat sis/i, 'qovluq'], [/proqram t/i, 'pencere'], [/excel|elektron c|diaqram|c[əe]dv[əe]l/i, 'cedvel'], [/[şs][əe]b[əe]k|internet/i, 'sebeke'], [/html|veb|sayt/i, 'teq'], [/ilkin|d[əe]yi[şs][əe]n/i, 'qutu'], [/[şs][əe]rt|\bif\b/i, 'sert'], [/d[öo]vr|while|\bfor\b/i, 'dovr'], [/alqoritm/i, 'alqo'], [/s[əe]tir|siyah[ıi]|funksiya/i, 'setir']];
export const artOf = k => (KEY.find(([r]) => r.test((k.title || '').toLocaleLowerCase('az'))) || [0, k.cat === 'py' ? 'teq' : 'kitab'])[1];
export const palOf = i => PAL[((i % PAL.length) + PAL.length) % PAL.length];
export const art = (kind, p, cls = 'art') => `<svg class="${cls}" width="120" height="120" viewBox="0 0 172 172" aria-hidden="true">${(ART[kind] || ART.kitab)(p[1], p[2])}</svg>`;
export const mosaic = () => `<div class="mos" aria-hidden="true">${['db', 'sert', 'qalxan', 'bit', 'dovr', 'cip', 'sebeke', 'pencere', 'cedvel'].map((a, i) => { const p = palOf([0, 3, 2, 4, 6, 1, 5, 7, 0][i]); return `<span style="background:${p[0]}">${art(a, p)}</span>`; }).join('')}</div>`;
const I = d => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const IC = {
  home: I('<path d="M4 11l8-7 8 7v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><path d="M9.5 20.500v-6h5v6"/>'),
  ders: I('<rect x="3.5" y="4" width="7" height="16" rx="2"/><path d="M13.5 6.200l3.9-1a1.5 1.5 0 0 1 1.8 1.100l2.5 10.600a1.5 1.5 0 0 1-1.1 1.800l-2.9.7a1.5 1.5 0 0 1-1.8-1.100z"/>'),
  sinaq: I('<rect x="4.5" y="3.5" width="15" height="17.5" rx="3"/><path d="M8.5 12.500l2.5 2.5 4.5-5"/>'),
  men: I('<circle cx="12" cy="8" r="4"/><path d="M4.5 20.500c.9-4 3.9-6 7.5-6s6.6 2 7.5 6"/>'),
  play: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.200c0-1 1.1-1.6 2-1.100l10 6.800c.8.5.8 1.7 0 2.200l-10 6.800c-.9.5-2-.1-2-1.100z"/></svg>',
  go: I('<path d="M9 5l7 7-7 7"/>'),
  sehv: I('<path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v4.500h4.5"/>'),
  out: I('<path d="M15 4h3.500A1.5 1.5 0 0 1 20 5.500v13a1.5 1.5 0 0 1-1.5 1.500H15M10 16.500L14.5 12 10 7.500M14 12H3.5"/>'),
  sun: I('<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2M12 19.500v2M2.5 12h2M19.5 12h2M5.3 5.300l1.4 1.400M17.3 17.300l1.4 1.400M5.3 18.700l1.4-1.400M17.3 6.700l1.4-1.4"/>'),
  moon: I('<path d="M20 14.500A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.500z"/>')
};
