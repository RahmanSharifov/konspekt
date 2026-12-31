// Yeni il təbriki: hər şagirdə bir dəfə. 11 lampa = 11 bit: 2026 = 11111101010, sonuncu lampa yananda 2027 = 11111101011
const Y = 2027, OLD = (Y - 1).toString(2), NEW = Y.toString(2), COL = ['#ffc531', '#ff7a59', '#1fc7a3', '#8fa0ff'];
const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CSS = `.nyr{position:fixed;inset:0;z-index:70;background:linear-gradient(#0b1030,#1a2460 62%,#33439a);color:#fff;overflow:auto;overscroll-behavior:contain;animation:nyin .45s ease}
.nyr canvas,.nyr .nyt{position:fixed;left:0;right:0;bottom:0;width:100%;pointer-events:none}.nyr canvas{top:0;height:100%}.nyr .nyt{height:min(24vh,190px);overflow:visible}
.nyb{position:relative;z-index:2;min-height:100%;max-width:620px;margin:0 auto;padding:max(6px,env(safe-area-inset-top)) 20px calc(28px + env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.nyg{width:calc(100% + 24px);margin:0 -12px;display:block;overflow:visible}.nyg text{font:700 17px Ui,Inter,sans-serif;text-anchor:middle;fill:#8e9ad6}.nyg .l{fill:#2a3672;stroke:#5a68b8;stroke-width:1.4;transition:fill .25s,stroke .25s}.nyg .h{opacity:0;transition:opacity .35s}
.nyg g.on .l{fill:var(--c);stroke:#fff8}.nyg g.on .h{opacity:.34}.nyg g.on text{fill:#fff}
.nyn{font:700 clamp(84px,27vw,168px)/1 Ui,Inter,sans-serif;letter-spacing:-.03em;margin:10px 0 0;font-variant-numeric:tabular-nums;min-height:1em}.nyn.nyo{animation:nyp .6s cubic-bezier(.2,1.5,.4,1)}
.nym{opacity:0;transform:translateY(14px);transition:opacity .5s,transform .5s;visibility:hidden}.nyr.fin .nym{opacity:1;transform:none;visibility:visible}
.nyc{margin:6px 0 0;color:#c3ccff;font-size:15px}.nym h2{font:700 clamp(28px,7.6vw,42px)/1.12 Ui,Inter,sans-serif;margin:24px 0 10px;text-wrap:balance}.nym .nyw{margin:0 auto;max-width:30em;font-size:17px;line-height:1.55;text-wrap:balance}.nym .nys{margin:10px 0 0;color:#c3ccff;font-size:15px}
.nym button{margin-top:24px;min-height:54px;padding:0 30px;border:0;border-radius:16px;background:#ffc531;color:#12162b;font:700 17px Ui,Inter,sans-serif}.nym button:focus-visible{outline:3px solid #fff;outline-offset:3px}
@keyframes nyin{from{opacity:0}}@keyframes nyp{0%{transform:scale(.86)}100%{transform:none}}
@media(max-height:560px){.nyn{font-size:76px}.nym h2{margin-top:12px;font-size:26px}.nym button{margin-top:14px}.nyg{max-width:400px}.nyc{margin-top:0}}@media(max-height:460px){.nyr .nyt,.nyc,.nym .nys{display:none}.nyb{padding-bottom:12px}.nyg{max-width:310px}.nyn{font-size:60px;margin-top:4px}.nym h2{margin:8px 0 4px;font-size:24px}.nym .nyw{font-size:15px}.nym button{min-height:48px}}`;
const lamp = (i, b) => { const x = 20 + i * 36, y = 14 + 34 * (1 - ((x - 200) / 200) ** 2); return `<g data-i="${i}" style="--c:${COL[i % 4]}"><circle class="h" cx="${x}" cy="${y + 21}" r="19" fill="var(--c)"/><rect x="${x - 4}" y="${y - 2}" width="8" height="8" rx="2" fill="#5a68b8"/><path class="l" d="M${x - 4.5} ${y + 6}h9c5 6 6.5 10 6.5 14.5a11 11 0 0 1-22 0c0-4.5 1.5-8.5 6.5-14.5z"/><text x="${x}" y="${y + 53}">${b}</text></g>`; };
const fir = (x, s, c) => `<g transform="translate(${x} 190) scale(${s})" fill="${c}"><path d="M-5 0h10v-16h-10z"/><path d="M0-128l26 40h-14l24 34h-16l28 40H-48l28-40h-16l24-34h-14z"/><path d="M0-128l12 18.5c-8 5-16 5-24 0z" fill="#fff" opacity=".85"/></g>`;
export function greet(name, seen) {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, back = document.activeElement, m = document.createElement('div'), T = [];
  m.className = 'nyr'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Yeni il təbriki');
  m.innerHTML = `<style>${CSS}</style><svg class="nyt" viewBox="0 0 800 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${fir(60, 1.1, '#141c4d')}${fir(140, .8, '#1b2561')}${fir(700, 1.2, '#141c4d')}${fir(625, .75, '#1b2561')}${fir(260, .55, '#223075')}${fir(540, .5, '#223075')}<path d="M0 162C130 140 250 178 400 166S660 146 800 166V190H0z" fill="#eef1ff"/></svg><canvas aria-hidden="true"></canvas>
  <div class="nyb"><svg class="nyg" viewBox="0 0 400 104" aria-hidden="true"><path d="M-14 6Q200 90 414 6" fill="none" stroke="#5a68b8" stroke-width="2"/>${[...OLD].map((b, i) => lamp(i, 0)).join('')}</svg><div class="nyn" aria-hidden="true">0</div>
  <div class="nym"><p class="nyc">Cəmi bir bit dəyişdi, 2026 oldu 2027.</p><h2>Yeni ilin mübarək${name ? ', ' + E(name) : ''}!</h2><p class="nyw">Sənə can sağlığı, sevinc və imtahanlarda yüksək nəticə arzulayıram.</p><p class="nys">Müəlliminiz Rəhman Şərifov</p><button>Təşəkkür edirəm</button></div></div>`;
  document.body.append(m); const root = document.documentElement, ov = root.style.cssText; root.style.overflow = 'hidden'; root.style.scrollbarGutter = 'auto';
  const n = m.querySelector('.nyn'), G = [...m.querySelectorAll('.nyg g')], cv = m.querySelector('canvas'), c = cv.getContext('2d'), btn = m.querySelector('button');
  let W, H, raf = 0, sum = 0, end = false, P = [];
  const size = () => { const r = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * r; cv.height = H * r; c.setTransform(r, 0, 0, r, 0, 0); };
  size(); addEventListener('resize', size);
  const S = Array.from({ length: Math.min(90, Math.round(W / 7)) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 2.2, v: .35 + Math.random() * .9, p: Math.random() * 6.3 }));
  const boom = (x, y, k = 46) => { const q = COL[Math.random() * 4 | 0]; for (let i = 0; i < k; i++) { const a = i / k * 6.283, v = 1.6 + Math.random() * 3.4; P.push({ x, y, u: Math.cos(a) * v, v: Math.sin(a) * v, t: 1, d: .011 + Math.random() * .009, c: Math.random() < .3 ? '#fff' : q }); } };
  let was = 0; const tick = now => {
    const f = Math.min(3, (now - (was || now)) / 16.7); was = now; c.clearRect(0, 0, W, H); c.fillStyle = '#fff';
    for (const s of S) { s.y += s.v * f; s.p += .012 * f; s.x += Math.sin(s.p) * .35 * f; if (s.y > H + 4) { s.y = -4; s.x = Math.random() * W; } c.globalAlpha = .3 + s.r * .16; c.beginPath(); c.arc(s.x, s.y, s.r, 0, 6.3); c.fill(); }
    P = P.filter(p => p.t > 0); for (const p of P) { p.x += p.u * f; p.y += p.v * f; p.v += .035 * f; p.u *= .985; p.t -= p.d * f; c.globalAlpha = Math.max(0, p.t); c.fillStyle = p.c; c.beginPath(); c.arc(p.x, p.y, 2.7, 0, 6.3); c.fill(); }
    c.globalAlpha = 1; raf = requestAnimationFrame(tick);
  };
  const bit = i => { const g = G[i], on = OLD[i] === '1'; g.classList.toggle('on', on); g.querySelector('text').textContent = OLD[i]; if (on) sum += 2 ** (10 - i); n.textContent = sum; };
  const fin = () => {
    if (end) return; end = true; seen?.(); T.forEach(clearTimeout); T.length = 0;
    G.forEach((g, i) => { g.classList.toggle('on', NEW[i] === '1'); g.querySelector('text').textContent = NEW[i]; });
    n.textContent = Y; n.classList.add('nyo'); m.classList.add('fin'); setTimeout(() => btn.focus({ preventScroll: true }), 60);
    if (!calm) { const r = G[10].getBoundingClientRect(); boom(r.x + r.width / 2, r.y + r.height / 3, 34); [[.22, .2], [.78, .16], [.5, .11], [.15, .36], [.86, .34], [.35, .14], [.68, .24]].forEach(([x, y], i) => T.push(setTimeout(() => boom(W * x, H * y), 350 + i * 480))); }
  };
  const close = () => { cancelAnimationFrame(raf); T.forEach(clearTimeout); removeEventListener('resize', size); removeEventListener('keydown', key); root.style.cssText = ov; m.remove(); back?.focus?.({ preventScroll: true }); if (!end) seen?.(); };
  const key = e => { if (e.key === 'Escape') close(); else if (e.key === 'Tab') { e.preventDefault(); if (end) btn.focus(); } };
  addEventListener('keydown', key); btn.onclick = e => { e.stopPropagation(); close(); }; m.onclick = fin; // toxunsa, gözləmədən sona keçir
  if (calm) return fin();
  raf = requestAnimationFrame(tick); G.forEach((g, i) => T.push(setTimeout(() => bit(i), 500 + i * 190))); T.push(setTimeout(fin, 500 + 11 * 190 + 850));
}
