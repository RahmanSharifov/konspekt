// Konspekt PRO 5.6 — "Nar" görünüşü: nar xəritəsi və 5.6 açılışı
const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// bir dənə: yumru altıbucaq (mərkəz 0,0; hündürlük ~ 2)
const SEED = 'M0-.98C.34-.98.8-.68.88-.4C.97-.1.95.3.82.52C.68.76.28.98 0 .98C-.28.98-.68.76-.82.52C-.95.3-.97-.1-.88-.4C-.8-.68-.34-.98 0-.98Z';
const rnd = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
// ən yaxın halqalardan başlayaraq altıbucaqlı düzülüş
function hexes(n) {
  const all = []; for (let q = -9; q <= 9; q++) for (let r = -9; r <= 9; r++) { const x = q + r / 2, y = r * .87; all.push([x, y, Math.hypot(x, y)]); }
  all.sort((a, b) => a[2] - b[2] || Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]));
  const R = [3.65, 4.4, 5.3, 6.3].find(r => all.filter(p => p[2] <= r).length >= n) || 7.3;
  return { R, P: all.filter(p => p[2] <= R) };
}
// items: [{t: başlıq, pc: 0–100, k: 'k'|'s', go: hash}] — go yoxdursa sadəcə bəzək
export function narSvg(items = [], label = '') {
  const { R, P } = hexes(items.length), W = 200, s = 80 / (R + .5), rs = s * .56;
  let g = '', bl = '';
  P.forEach(([x, y], i) => {
    const it = items[i], cx = (100 + x * s).toFixed(1), cy = (118 + y * s).toFixed(1), rot = ((rnd(i) - .5) * 26).toFixed(0), sc = (rs * (.93 + rnd(i + 50) * .1)).toFixed(2);
    const tr = `translate(${cx} ${cy}) rotate(${rot}) scale(${sc})`;
    if (!it) { bl += `<path class="nb" d="${SEED}" transform="${tr}"/>`; return; }
    const pc = Math.max(0, Math.min(100, it.pc || 0)), y0 = 1 - pc / 50;
    g += `<g class="nd ${it.k === 's' ? 'ns' : 'nk'}${pc >= 100 ? ' nf' : ''}"${it.go ? ` data-nar="${E(it.go)}" tabindex="0" role="link" aria-label="${E(it.t)}${it.k === 's' ? '' : ', ' + pc + '% oxunub'}"` : ''} transform="translate(${cx} ${cy})"><title>${E(it.t)}${it.k === 's' ? '' : ' — ' + pc + '%'}</title><g transform="rotate(${rot}) scale(${sc})"><path class="n0" d="${SEED}"/>${pc ? `<path class="n1" d="${SEED}" style="clip-path:polygon(-100% ${((y0 + .98) / 1.96 * 100).toFixed(0)}%,200% ${((y0 + .98) / 1.96 * 100).toFixed(0)}%,200% 200%,-100% 200%)"/>` : ''}<ellipse class="nh" cx="-.3" cy="-.5" rx=".26" ry=".14" transform="rotate(-28 -.3 -.5)"/></g></g>`;
  });
  return `<svg class="nar" viewBox="0 0 ${W} 214" ${label ? `role="group" aria-label="${E(label)}"` : 'aria-hidden="true"'}><path class="nq" d="M100 30C156 30 190 70 190 119C190 172 150 208 100 208C50 208 10 172 10 119C10 70 44 30 100 30Z"/><path class="nt" d="M76 33C78 22 72 12 66 5C75 8 82 11 86 14C88 9 91 4 94 0C97 4 99 8 101 12C104 8 107 4 111 1C113 6 115 10 116 14C121 11 128 8 136 6C130 13 123 22 125 33C109 29 92 29 76 33Z"/>${bl}${g}</svg>`;
}
export function narBind(el) {
  el.querySelectorAll('[data-nar]').forEach(b => { const f = () => location.hash = b.dataset.nar; b.addEventListener('click', f); b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); });
}
export const seedIcon = (pc, txt) => `<span class="sdi" style="--pc:${pc}%"><svg viewBox="-1 -1 2 2" aria-hidden="true"><path class="n0" d="${SEED}"/><path class="n1" d="${SEED}" style="clip-path:inset(${100 - pc}% -10% -10% -10%)"/></svg><i>${txt}</i></span>`;
// ---------- 5.6 açılışı: bir dəfə göstərilir ----------
export async function welcome56(name, teacher) {
  try { if (localStorage.getItem('kp56')) return; } catch (e) { return; }
  if (document.querySelector('.w56,.mask')) return;
  try { localStorage.setItem('kp56', '1'); } catch (e) { }
  try { await Promise.race([document.fonts.load('600 100px Nar', '5.6'), new Promise(r => setTimeout(r, 1500))]); } catch (e) { }
  const W = 330, H = 150, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d', { willReadFrequently: true }); x.font = '600 128px Nar, Inter, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const w = x.measureText('5.6').width; if (w > W - 10) x.font = `600 ${Math.floor(128 * (W - 10) / w)}px Nar, Inter, sans-serif`;
  x.fillText('5.6', W / 2, H / 2 + 4);
  const D = x.getImageData(0, 0, W, H).data, st = 7.6; let g = '', i = 0;
  for (let r = 0, y = 4; y < H; y += st * .87, r++) for (let X = 3 + (r % 2) * st / 2; X < W; X += st) {
    if (D[((y | 0) * W + (X | 0)) * 4 + 3] < 130) continue; i++;
    const a = rnd(i) * 6.283, d = 120 + rnd(i + 9) * 160;
    g += `<g transform="translate(${X.toFixed(1)} ${y.toFixed(1)})"><path d="${SEED}" class="w${rnd(i + 3) > .86 ? 'g' : (i % 3)}" style="--x:${(Math.cos(a) * d).toFixed(0)}px;--y:${(Math.sin(a) * d).toFixed(0)}px;--d:${(X / W * .5 + rnd(i + 7) * .35).toFixed(2)}s"/></g>`;
  }
  const m = document.createElement('div'); m.className = 'w56'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'Konspekt PRO 5.6');
  m.innerHTML = `<div><svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${g}</svg><h2>Yeni görünüş hazırdır</h2><p>${teacher ? `${E(name)}, paneliniz yenilənib. Bölmələr və məlumatlar öz yerindədir.` : `${E(name)}, bu nar sənin dərslərindir: hər dənə bir dərsdir və oxuduqca dolur. Qızılı dənələr sınaqlardır.`}</p><button class="go">${teacher ? 'Panelə keç' : 'Narıma bax'}</button></div>`;
  document.body.append(m); const b = m.querySelector('button'); b.focus({ preventScroll: true });
  const bye = () => { m.classList.add('bye'); setTimeout(() => m.remove(), 320); removeEventListener('keydown', esc); }, esc = e => { if (e.key === 'Escape') bye(); };
  b.onclick = bye; addEventListener('keydown', esc); addEventListener('hashchange', bye, { once: true });
}
