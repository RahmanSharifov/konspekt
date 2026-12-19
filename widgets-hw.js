// ===== Hardware (Kompüterin aparat təminatı) konspektinin vidjetləri =====
// reader.js-dəki W, head, seg, bindSeg, shuffle, esc, dtable köməkçilərindən istifadə edir.
{
// --- ümumi: bir-bir suallar oyunu
function mcGame(el, title, Q, tag = 'OYUN') {
  let i = 0, sc = 0; Q = shuffle(Q);
  function show() {
    if (i >= Q.length) {
      el.innerHTML = head(title, tag) + `<div class="msg ok">Nəticə: ${sc} / ${Q.length}</div><button class="btn" style="margin-top:10px">Yenidən</button>`;
      el.querySelector('.btn').onclick = () => { i = 0; sc = 0; Q = shuffle(Q); show(); }; return;
    }
    const q = Q[i];
    el.innerHTML = head(`${title} · ${i + 1}/${Q.length}`, tag) + `<p class="q">${q.q}</p><div class="opt">${q.o.map((o, k) => `<button data-k="${k}"${q.c ? ` style="border-left:10px solid ${q.c[k]}"` : ''}>${o}</button>`).join('')}</div><div class="msg" hidden></div>`;
    el.querySelectorAll('.opt button').forEach(b => b.onclick = () => {
      if (el.querySelector('.opt .ok')) return;
      const k = +b.dataset.k, ok = k === q.a; if (ok) sc++;
      b.classList.add(ok ? 'ok' : 'bad'); el.querySelector(`[data-k="${q.a}"]`).classList.add('ok');
      const m = el.querySelector('.msg'); m.hidden = false; m.className = 'msg ' + (ok ? 'ok' : 'bad');
      m.innerHTML = `${ok ? 'Düzdür!' : 'Səhv.'} ${q.e || ''} <button class="btn" style="margin-left:6px">Növbəti ➜</button>`;
      m.querySelector('button').onclick = () => { i++; show(); };
    });
  }
  show();
}
// --- ümumi: qruplara ayırma (hər element üçün kateqoriya seç)
function sortGame(el, title, cats, items, n = 10) {
  mcGame(el, title, shuffle(items).slice(0, n).map(([name, a, e]) => ({ q: name, o: cats, a, e })));
}
window.KP = { mcGame, sortGame };
const K_ = (n, c) => `<span class="kbd">${n}</span>`;

W.hwsw = el => sortGame(el, 'Hardware, yoxsa software?', ['Hardware (aparat)', 'Software (proqram)'], [
  ['Monitor', 0, 'Fiziki qurğu — toxunmaq olar.'], ['Windows', 1, 'Əməliyyat sistemi — proqramdır.'], ['Prosessor', 0, 'Fiziki mikrosxem.'], ['MS Word', 1, 'Mətn redaktoru — proqram.'],
  ['Klaviatura', 0, 'Giriş qurğusu — aparat.'], ['Antivirus', 1, 'Proqram.'], ['Operativ yaddaş (RAM)', 0, 'Ana lövhəyə taxılan modul.'], ['Brauzer (Chrome)', 1, 'Proqram.'],
  ['Printer', 0, 'Çıxış qurğusu — aparat.'], ['Excel', 1, 'Cədvəl prosessoru — proqram.'], ['Sərt disk', 0, 'Xarici yaddaş qurğusu.'], ['BIOS proqramı', 1, 'ROM-da saxlanan proqramdır (özü proqram təminatıdır).']], 8);

W.pcTypes = el => mcGame(el, 'Bu hansı fərdi kompüterdir?', [
  { q: 'Ekranda barmaqla və ya stilus qələmlə işləyir, klaviaturası ekranda görünür.', o: ['Masaüstü', 'Dizüstü', 'Ovuciçi', 'Planşet', 'Fərdi kompüter deyil'], a: 3, e: 'Stilus — planşetdə.' },
  { q: 'Ovuca, cibə yerləşir; cib kompüteri (pocket computer) də adlanır.', o: ['Masaüstü', 'Dizüstü', 'Ovuciçi', 'Planşet', 'Fərdi kompüter deyil'], a: 2, e: 'Ovuciçi — palmtop.' },
  { q: 'İmkanlarını genişləndirmək üçün dok-stansiyadan istifadə olunur.', o: ['Masaüstü', 'Dizüstü', 'Ovuciçi', 'Planşet', 'Fərdi kompüter deyil'], a: 1, e: 'Dok-stansiya — noutbuk üçün.' },
  { q: 'Ən geniş yayılmış növ; periferiya qurğuları əlavə etməklə iş stansiyasına çevirmək olar.', o: ['Masaüstü', 'Dizüstü', 'Ovuciçi', 'Planşet', 'Fərdi kompüter deyil'], a: 0, e: 'Masaüstü kompüter.' },
  { q: 'Meynfreym (böyük kompüter)', o: ['Masaüstü', 'Dizüstü', 'Ovuciçi', 'Planşet', 'Fərdi kompüter deyil'], a: 4, e: 'Super, mini və meynfreym kompüterlər fərdi deyil.' },
  { q: 'Daşınan kompüter (portable computer); şəbəkədən və ya akkumulyatordan işləyir.', o: ['Masaüstü', 'Dizüstü', 'Ovuciçi', 'Planşet', 'Fərdi kompüter deyil'], a: 1, e: 'Dizüstü — noutbuk, laptop.' },
  { q: 'Super kompüter', o: ['Masaüstü', 'Dizüstü', 'Ovuciçi', 'Planşet', 'Fərdi kompüter deyil'], a: 4, e: 'Fərdi kompüter deyil.' }]);

W.neumann = el => {
  const B = { in: [12, 92, 'Giriş qurğuları', '#2d55c8', 'İnformasiyanı kompüterə daxil edir: klaviatura, siçan, skaner…'],
    cu: [128, 20, 'İdarəetmə qurğusu (İQ)', '#a4373a', 'Bütün qurğuların işini idarə edir — proqramın komandalarını ardıcıl icra etdirir.'],
    alu: [128, 92, 'Hesab-məntiq qurğusu (HMQ)', '#a4373a', 'İnformasiyanı emal edir: hesab və məntiqi əməllər.'],
    mem: [128, 170, 'Yaddaş', '#0b7a68', 'Proqramı, ilkin verilənləri, aralıq və son nəticələri saxlayır.'],
    out: [248, 92, 'Çıxış qurğuları', '#c4570c', 'Emalın nəticəsini göstərir: monitor, printer…'] };
  el.innerHTML = head('Fon Neyman sxemi — verilənlərin yolu', 'ANİMASİYA') + `<svg viewBox="0 0 360 230" style="width:100%;display:block">
  <rect x="118" y="10" width="124" height="128" rx="12" fill="none" stroke="#a4373a" stroke-dasharray="5 4"/><text x="248" y="34" font-size="11" font-weight="800" fill="#a4373a">PROSESSOR</text><text x="248" y="50" font-size="11" font-weight="700" fill="#a4373a">= İQ + HMQ</text>
  <path id="np" d="M112 110 H128 M232 110 H248" stroke="var(--mut)" stroke-width="2"/>
  <path d="M112 110 H128" stroke="var(--mut)" stroke-width="2" marker-end="url(#ar)"/><path d="M232 110 H248" stroke="var(--mut)" stroke-width="2" marker-end="url(#ar)"/>
  <path d="M174 128 V170" stroke="var(--mut)" stroke-width="2" marker-end="url(#ar)"/><path d="M186 170 V128" stroke="var(--mut)" stroke-width="2" marker-end="url(#ar)"/>
  <path d="M180 74 V92" stroke="var(--mut)" stroke-width="2" stroke-dasharray="3 3"/>
  <defs><marker id="ar" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="var(--mut)"/></marker></defs>
  ${Object.entries(B).map(([k, [x, y, t, c]]) => `<g data-b="${k}" style="cursor:pointer"><rect x="${x}" y="${y}" width="${k === 'in' || k === 'out' ? 100 : 104}" height="${k === 'mem' ? 44 : 54}" rx="10" fill="${c}"/><text x="${x + (k === 'in' || k === 'out' ? 50 : 52)}" y="${y + (k === 'mem' ? 27 : 24)}" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">${t.split(' (')[0].replace('qurğuları', '').replace('qurğusu', '')}</text>${k === 'mem' ? '' : `<text x="${x + 50}" y="${y + 40}" text-anchor="middle" font-size="10" fill="#fff" opacity=".85">${t.includes('(') ? t.match(/\((.*)\)/)[1] : 'qurğuları'}</text>`}</g>`).join('')}
  ${[0, 1, 2].map(i => `<circle r="5" fill="#ffce54" visibility="hidden"><set attributeName="visibility" to="visible" begin="${i * 1.33}s"/><animateMotion dur="4s" begin="${i * 1.33}s" repeatCount="indefinite" path="M62 120 H180 V190 V120 H298"/></circle>`).join('')}
  </svg><div class="msg">Bloka toxunun. Sarı nöqtələr verilənin yoludur: <b>daxiletmə ➜ emal ➜ saxlama ➜ çıxış</b>.</div>`;
  el.querySelectorAll('[data-b]').forEach(g => g.onclick = () => { const b = B[g.dataset.b]; el.querySelectorAll('[data-b] rect').forEach(r => r.setAttribute('opacity', r.parentNode === g ? 1 : .45)); el.querySelector('.msg').innerHTML = `<b>${b[2]}</b> — ${b[4]}`; });
};

W.ioSort = el => sortGame(el, 'Giriş, çıxış, yoxsa hər ikisi?', ['Giriş', 'Çıxış', 'Həm giriş, həm çıxış', 'Heç biri — emal edir'], [
  ['Klaviatura', 0], ['Siçan', 0], ['Skaner', 0], ['Veb-kamera', 0, 'Görüntünü kompüterə daxil edir.'], ['Mikrofon', 0], ['Digitayzer (qrafik planşet)', 0], ['Trekbol', 0], ['Taçpad', 0], ['Coystik', 0],
  ['Monitor', 1], ['Printer', 1], ['Plotter', 1], ['Proyektor', 1, 'Proyektor — yalnız çıxış.'], ['Səsucaldan', 1], ['Qulaqcıq', 1],
  ['Sensor ekran', 2, 'Həm toxunuşu qəbul edir, həm göstərir.'], ['Modem', 2, 'Həm göndərir, həm qəbul edir.'], ['Fləş yaddaş', 2, 'Yaddaş qurğuları həm yazılır, həm oxunur.'],
  ['Prosessor', 3, 'Prosessor nə giriş, nə çıxış qurğusudur — emal edir!']], 10);

// --- klaviatura
const KG = [['Funksional', '#c3262d', 'F1…F12 — funksiyası proqramdan asılıdır.'], ['Hərf-rəqəm', '#2d55c8', 'Hərflər, rəqəmlər, simvollar, Space.'], ['Kursorun idarəsi', '#0b7a68', 'Oxlar, Home, End, PgUp, PgDn.'], ['Yardımçı rəqəm', '#c4570c', 'Sağdakı kalkulyator hissəsi; ədəd üçün NumLock yanmalıdır.'], ['Xidməti', '#7b3fb0', 'Enter, Esc, Tab, Shift, Ctrl, Alt, CapsLock, Insert, Delete, Backspace.']];
const KF = { Esc: 'əməliyyatdan imtina', Tab: 'abzas boşluğu (girinti)', CapsLock: 'böyük hərf rejimi', Shift: 'kombinasiyalarda; böyük hərf', Ctrl: 'kombinasiyalarda', Alt: 'kombinasiyalarda', Enter: 'abzası bitirir; təsdiq', Backspace: 'kursordan SOLDAKI simvolu silir', Delete: 'kursordan SAĞDAKI simvolu silir', Insert: 'daxiletmə / əvəzetmə rejimi', Home: 'sətrin əvvəlinə', End: 'sətrin sonuna', PgUp: '1 ekran yuxarı', PgDn: '1 ekran aşağı', '←': '1 simvol sola', '→': '1 simvol sağa', '↑': '1 sətir yuxarı', '↓': '1 sətir aşağı', NumLock: 'rəqəm rejimini yandırır', Space: 'boşluq' };
W.kbGroups = el => {
  const R = [[['Esc', 4], ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => ['F' + n, 0])], [['`', 1], ...'1234567890'.split('').map(c => [c, 1]), ['Backspace', 4, 2]], [['Tab', 4, 1.5], ...'QWERTYUIOP'.split('').map(c => [c, 1]), ['Enter', 4, 1.5]], [['CapsLock', 4, 1.8], ...'ASDFGHJKL'.split('').map(c => [c, 1])], [['Shift', 4, 2.2], ...'ZXCVBNM'.split('').map(c => [c, 1]), ['Shift', 4, 2]], [['Ctrl', 4, 1.5], ['Alt', 4, 1.3], ['Space', 1, 6], ['Alt', 4, 1.3], ['Ctrl', 4, 1.5]]];
  const NAV = [[['Insert', 4], ['Home', 2], ['PgUp', 2]], [['Delete', 4], ['End', 2], ['PgDn', 2]], [['', -1], ['↑', 2], ['', -1]], [['←', 2], ['↓', 2], ['→', 2]]];
  const NUM = [[['NumLock', 3], ['/', 3], ['*', 3]], [['7', 3], ['8', 3], ['9', 3]], [['4', 3], ['5', 3], ['6', 3]], [['1', 3], ['2', 3], ['3', 3]]];
  const key = ([t, g, w = 1]) => g < 0 ? `<span style="flex:1"></span>` : `<button class="ky" data-g="${g}" data-t="${esc(t)}" style="flex:${w}">${esc(t)}</button>`;
  const rows = a => a.map(r => `<div class="kr">${r.map(key).join('')}</div>`).join('');
  el.innerHTML = head('Klaviaturanın 5 qrupu') + `<div class="row" style="margin-bottom:8px"><label class="sw"><input type="checkbox" id="kc" checked>Qrupları rənglə</label></div>
  <div class="scroll"><div class="kb"><div class="kbm">${rows(R)}</div><div class="kbs">${rows(NAV)}</div><div class="kbs">${rows(NUM)}</div></div></div>
  <div class="chips" style="margin-top:8px">${KG.map((g, i) => `<span class="chip" style="border-color:${g[1]};color:${g[1]};font-weight:700;font-size:13px">${i + 1}. ${g[0]}</span>`).join('')}</div><div class="msg">Klavişə toxunun.</div>`;
  const paint = () => { const on = el.querySelector('#kc').checked; el.querySelectorAll('.ky').forEach(b => { const c = KG[+b.dataset.g][1]; b.style.background = on ? c : ''; b.style.color = on ? '#fff' : ''; b.style.borderColor = on ? c : ''; }); };
  el.querySelector('#kc').onchange = paint; paint();
  el.querySelectorAll('.ky').forEach(b => b.onclick = () => { const g = KG[+b.dataset.g], t = b.dataset.t; el.querySelectorAll('.ky').forEach(x => x.classList.toggle('kon', x === b)); el.querySelector('.msg').innerHTML = `${K_(t)} — <b style="color:${g[1]}">${g[0]}</b> qrupu. ${KF[t] ? 'Funksiyası: ' + KF[t] + '.' : g[2]}`; });
};
W.kbQuiz = el => sortGame(el, 'Bu klaviş hansı qrupdadır?', KG.map(g => g[0]), [
  ['<span class="kbd">F5</span>', 0], ['<span class="kbd">F12</span>', 0], ['<span class="kbd">Home</span>', 2, 'Home, End, PgUp, PgDn — kursor qrupudur, xidməti deyil!'], ['<span class="kbd">PgDn</span>', 2, 'Kursor qrupu.'], ['<span class="kbd">End</span>', 2, 'Kursor qrupu.'], ['<span class="kbd">←</span>', 2],
  ['<span class="kbd">Tab</span>', 4], ['<span class="kbd">Esc</span>', 4], ['<span class="kbd">CapsLock</span>', 4], ['<span class="kbd">Backspace</span>', 4], ['<span class="kbd">Insert</span>', 4], ['<span class="kbd">Delete</span>', 4],
  ['<span class="kbd">Q</span>', 1], ['<span class="kbd">Space</span> (boşluq)', 1, 'Boşluq hərf-rəqəm qrupundadır.'], ['<span class="kbd">NumLock</span>', 3], ['sağdakı <span class="kbd">7</span>', 3]], 10);

W.cursorSim = el => {
  const L0 = ['Kompüter verilənləri qəbul edir.', 'Prosessor onları emal edir.'];
  let L = L0.slice(), r = 0, c = 8;
  el.innerHTML = head('Kursor simulyatoru', 'SİMULYATOR') + `<div class="cs" id="cs"></div><div class="keys">${['←', '→', '↑', '↓', 'Home', 'End', 'Ctrl+←', 'Ctrl+→', 'Ctrl+Home', 'Ctrl+End', 'Backspace', 'Delete'].map(k => `<button class="kbd kb2" data-k="${k}">${k}</button>`).join('')}<button class="btn g" id="cr">↺</button></div><div class="msg">Klavişə basın.</div>`;
  const draw = () => { el.querySelector('#cs').innerHTML = L.map((s, i) => `<div>${i === r ? esc(s.slice(0, c)) + '<i class="cur"></i>' + esc(s.slice(c)) : esc(s) || '&nbsp;'}</div>`).join(''); };
  const wordL = () => { const s = L[r]; let i = c; while (i > 0 && s[i - 1] === ' ') i--; while (i > 0 && s[i - 1] !== ' ') i--; return i; };
  const wordR = () => { const s = L[r]; let i = c; while (i < s.length && s[i] !== ' ') i++; while (i < s.length && s[i] === ' ') i++; return i; };
  const DO = { '←': () => c > 0 ? c-- : r > 0 && (r--, c = L[r].length), '→': () => c < L[r].length ? c++ : r < L.length - 1 && (r++, c = 0), '↑': () => { if (r > 0) { r--; c = Math.min(c, L[r].length); } }, '↓': () => { if (r < L.length - 1) { r++; c = Math.min(c, L[r].length); } }, Home: () => c = 0, End: () => c = L[r].length, 'Ctrl+←': () => c = wordL(), 'Ctrl+→': () => c = wordR(), 'Ctrl+Home': () => { r = 0; c = 0; }, 'Ctrl+End': () => { r = L.length - 1; c = L[r].length; }, Backspace: () => { if (c > 0) { L[r] = L[r].slice(0, c - 1) + L[r].slice(c); c--; } }, Delete: () => { L[r] = L[r].slice(0, c) + L[r].slice(c + 1); } };
  const INFO = { '←': '1 simvol sola', '→': '1 simvol sağa', '↑': '1 sətir yuxarı', '↓': '1 sətir aşağı', Home: 'sətrin əvvəlinə', End: 'sətrin sonuna', 'Ctrl+←': '1 söz sola', 'Ctrl+→': '1 söz sağa', 'Ctrl+Home': 'sənədin əvvəlinə', 'Ctrl+End': 'sənədin sonuna', Backspace: 'kursordan SOLDAKI simvolu sildi', Delete: 'kursordan SAĞDAKI simvolu sildi' };
  el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; DO[k](); draw(); el.querySelector('.msg').innerHTML = `${K_(k)} — ${INFO[k]}.`; });
  el.querySelector('#cr').onclick = () => { L = L0.slice(); r = 0; c = 8; draw(); el.querySelector('.msg').textContent = 'Mətn bərpa olundu.'; };
  draw();
};

W.mouse = el => {
  el.innerHTML = head('Siçanın hissələri') + `<div class="row" style="align-items:flex-start;flex-wrap:nowrap;gap:14px"><svg viewBox="0 0 120 180" style="width:120px;flex:none">
  <path d="M60 6C28 6 10 30 10 66v50c0 34 22 58 50 58s50-24 50-58V66C110 30 92 6 60 6z" fill="var(--pan2)" stroke="var(--ink)" stroke-width="2"/>
  <path data-p="L" d="M58 8C30 10 12 32 12 66v12h46z" fill="#2d55c8" opacity=".25" style="cursor:pointer"/><path data-p="R" d="M62 8c28 2 46 24 46 58v12H62z" fill="#a4373a" opacity=".25" style="cursor:pointer"/>
  <rect data-p="W" x="53" y="24" width="14" height="34" rx="7" fill="var(--ink)" style="cursor:pointer"/><path d="M12 78h96" stroke="var(--ink)" stroke-width="1.5"/></svg>
  <div class="mdemo" id="md"><div class="pg2" id="pg"><p>Sənəd səhifəsi…</p><p>Abzas 1</p><p>Abzas 2</p><p>Abzas 3</p><p>Abzas 4</p><p>Abzas 5</p><p>Abzas 6</p></div><div class="ctx" id="ctx" hidden>Kəs<br>Köçür<br>Yapışdır</div></div></div><div class="msg">Siçanın sol düyməsinə, sağ düyməsinə və ya diyircəyinə toxunun.</div>`;
  const m = el.querySelector('.msg'), pg = el.querySelector('#pg'), ctx = el.querySelector('#ctx'); let y = 0;
  const T = { L: '<b>Sol düymə</b> — əsas düymə: seçmək, əmr vermək. “Çıqqıldatmaq” — sol düyməni basmaq.', R: '<b>Sağ düymə</b> — kontekst menyunu açır.', W: '<b>Diyircək</b> — səhifəni yuxarı-aşağı fırladır.' };
  el.querySelectorAll('[data-p]').forEach(p => p.onclick = () => { const k = p.dataset.p; el.querySelectorAll('[data-p]').forEach(x => x.setAttribute('opacity', x === p ? .8 : .25)); m.innerHTML = T[k]; ctx.hidden = k !== 'R'; if (k === 'W') { y = (y + 40) % 160; pg.style.transform = `translateY(-${y}px)`; } if (k === 'L') { pg.querySelectorAll('p').forEach((x, i) => x.classList.toggle('sel', i === 2)); } });
};

// --- piksel / dpi
function pixelator(el, title, mode) {
  const S = mode === 'dpi' ? [[50, 'zəif'], [100, ''], [200, 'standart'], [300, 'standart'], [600, 'yüksək']] : [[32, '32×18'], [64, '64×36'], [160, '160×90'], [320, '320×180'], [640, '640×360']];
  el.innerHTML = head(title, 'ANİMASİYA') + `<canvas width="320" height="180" style="width:100%;max-width:480px;display:block;margin:0 auto;border-radius:10px;image-rendering:pixelated;background:#fff"></canvas><input type="range" min="0" max="4" value="1" style="width:100%;height:36px" aria-label="${title}"><div class="msg"></div>`;
  const cv = el.querySelector('canvas'), x = cv.getContext('2d'), off = document.createElement('canvas'), o = off.getContext('2d');
  function scene(w, h) {
    off.width = w; off.height = h; o.setTransform(w / 320, 0, 0, h / 180, 0, 0);
    if (mode === 'dpi') { o.fillStyle = '#fff'; o.fillRect(0, 0, 320, 180); o.fillStyle = '#1b1d24'; o.font = 'bold 64px Inter,sans-serif'; o.fillText('Aa', 20, 100); o.font = '18px Inter,sans-serif'; o.fillText('Skaner kağızı darayır', 20, 150); o.fillStyle = '#a4373a'; o.beginPath(); o.arc(250, 70, 40, 0, 7); o.fill(); }
    else { const g = o.createLinearGradient(0, 0, 0, 180); g.addColorStop(0, '#7ec8f0'); g.addColorStop(1, '#e9f6ff'); o.fillStyle = g; o.fillRect(0, 0, 320, 180); o.fillStyle = '#ffce54'; o.beginPath(); o.arc(250, 45, 24, 0, 7); o.fill(); o.fillStyle = '#3a6b4b'; o.beginPath(); o.moveTo(0, 180); o.lineTo(90, 70); o.lineTo(170, 180); o.fill(); o.fillStyle = '#4f8a5e'; o.beginPath(); o.moveTo(100, 180); o.lineTo(210, 90); o.lineTo(320, 180); o.fill(); o.fillStyle = '#1b1d24'; o.font = 'bold 22px Inter,sans-serif'; o.fillText('RGB', 16, 30); }
  }
  function draw() { const k = +el.querySelector('input').value, v = S[k][0]; const w = mode === 'dpi' ? Math.round(320 * v / 600) : v, h = Math.round(w * 180 / 320); scene(w, h); x.imageSmoothingEnabled = false; x.clearRect(0, 0, 320, 180); x.drawImage(off, 0, 0, w, h, 0, 0, 320, 180);
    el.querySelector('.msg').innerHTML = mode === 'dpi' ? `Çözümlülük: <b>${v} dpi</b> ${S[k][1] ? '(' + S[k][1] + ')' : ''} — bir düymdə ${v} nöqtə. Çox olduqca görüntü daha aydın.` : `Çözümlülük: <b>${S[k][1]}</b> nöqtə — ${w * h} piksel. Nöqtələr çoxaldıqca şəkil hamarlaşır.`; }
  el.querySelector('input').oninput = draw; draw();
}
W.dpi = el => pixelator(el, 'Skanerin çözümlülüyü (dpi)', 'dpi');
W.resolution = el => pixelator(el, 'Monitorun çözümlülüyü', 'res');

W.rgb = el => {
  const C = [['R', '#ff0000', 'Qırmızı', 120, 70], ['G', '#00ff00', 'Yaşıl', 90, 120], ['B', '#0000ff', 'Mavi', 150, 120]];
  el.innerHTML = head('RGB — rənglərin toplanması', 'ANİMASİYA') + `<svg viewBox="0 0 240 190" style="width:100%;max-width:360px;display:block;margin:0 auto;background:#000;border-radius:12px"><g style="isolation:isolate">${C.map(c => `<circle data-c="${c[0]}" cx="${c[3]}" cy="${c[4]}" r="52" fill="${c[1]}" style="mix-blend-mode:screen;transition:opacity .3s"/>`).join('')}</g></svg>
  <div class="row" style="justify-content:center;margin-top:10px">${C.map(c => `<label class="sw"><input type="checkbox" data-t="${c[0]}" checked>${c[2]}</label>`).join('')}</div><div class="msg"></div>`;
  const NM = { '': 'qara (heç bir işıq yoxdur)', R: 'qırmızı', G: 'yaşıl', B: 'mavi', RG: 'sarı', GB: 'mavi-yaşıl (cyan)', RB: 'bənövşəyi (magenta)', RGB: 'ağ' };
  const draw = () => { const on = C.filter(c => el.querySelector(`[data-t="${c[0]}"]`).checked).map(c => c[0]); C.forEach(c => el.querySelector(`[data-c="${c[0]}"]`).style.opacity = on.includes(c[0]) ? 1 : 0); el.querySelector('.msg').innerHTML = `Yanan işıqlar: <b>${on.join(' + ') || 'heç biri'}</b> ➜ kəsişmədə <b>${NM[on.join('')]}</b>. Monitorun hər pikseli bu üç rəngin qarışığıdır.`; };
  el.querySelectorAll('[data-t]').forEach(i => i.onchange = draw); draw();
};

W.inch = el => {
  el.innerHTML = head('Düym ➜ santimetr', 'KALKULYATOR') + `<svg viewBox="0 0 240 150" style="width:100%;max-width:380px;display:block;margin:0 auto"><rect id="mo" rx="6" fill="var(--pan2)" stroke="var(--ink)" stroke-width="3"/><line id="dg" stroke="#a4373a" stroke-width="2.5" stroke-dasharray="6 4"/><text id="tx" text-anchor="middle" font-size="13" font-weight="800" fill="#a4373a"></text><rect x="108" y="136" width="24" height="10" fill="var(--ink)"/></svg>
  <input type="range" min="10" max="40" value="21" style="width:100%;height:36px" aria-label="Diaqonal, düym"><div class="msg"></div>`;
  const draw = () => { const d = +el.querySelector('input').value, cm = d * 2.54, s = d / 40, w = 220 * s, h = w * 9 / 16, x0 = 120 - w / 2, y0 = 134 - h;
    const r = el.querySelector('#mo'); r.setAttribute('x', x0); r.setAttribute('y', y0); r.setAttribute('width', w); r.setAttribute('height', h);
    const l = el.querySelector('#dg'); l.setAttribute('x1', x0 + 4); l.setAttribute('y1', y0 + h - 4); l.setAttribute('x2', x0 + w - 4); l.setAttribute('y2', y0 + 4);
    const t = el.querySelector('#tx'); t.setAttribute('x', 120); t.setAttribute('y', y0 + h / 2 - 4); t.textContent = `${d}″`;
    el.querySelector('.msg').innerHTML = `<b>${d} düym</b> × 2,54 = <b>${cm.toFixed(2).replace('.', ',')} sm</b> ≈ ${Math.round(cm)} sm`; };
  el.querySelector('input').oninput = draw; draw();
};

W.printers = el => {
  const P = [['Matrisli', 'İynələr rəngləyici lentə vurur, hərf nöqtələrdən yaranır.', 'mx'], ['Şırnaqlı', 'Kiçik CMYK mürəkkəb damcıları kağıza çilənir.', 'ij'], ['Lazerli', 'Lazer şüası barabana təsvir çəkir, toner kağıza köçürülür.', 'lz']];
  el.innerHTML = head('Printer necə çap edir?', 'ANİMASİYA') + seg(P.map(p => p[0]), 0) + `<div class="prn" id="pr"></div><div class="msg"></div>`;
  const A = 'M0 0'; // yer tutucu
  function show(i) {
    const p = P[i], box = el.querySelector('#pr');
    if (p[2] === 'mx') { const dots = []; const L = ['01110', '10001', '11111', '10001', '10001']; L.forEach((row, y) => [...row].forEach((v, x) => v === '1' && dots.push([x, y]))); box.innerHTML = `<svg viewBox="0 0 200 120"><rect x="20" y="20" width="160" height="90" fill="#fff" stroke="var(--line)"/>${dots.map(([x, y], k) => `<circle cx="${80 + x * 9}" cy="${40 + y * 11}" r="3.6" fill="#1b1d24" opacity="0"><animate attributeName="opacity" from="0" to="1" begin="${k * .12}s" dur=".05s" fill="freeze"/></circle>`).join('')}<g><rect x="60" y="2" width="80" height="14" rx="3" fill="#888"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(n => `<rect x="${66 + n * 8}" y="14" width="2" height="8" fill="#555"><animate attributeName="height" values="8;14;8" dur=".2s" begin="${n * .05}s" repeatCount="indefinite"/></rect>`).join('')}</g></svg>`; }
    if (p[2] === 'ij') { const cs = ['#00aeef', '#ec008c', '#ffd400', '#1b1d24']; box.innerHTML = `<svg viewBox="0 0 200 120"><rect x="20" y="30" width="160" height="80" fill="#fff" stroke="var(--line)"/>${cs.map((c, k) => `<rect x="${60 + k * 22}" y="4" width="18" height="16" rx="3" fill="${c}"/>${[0, 1, 2].map(j => `<circle cx="${69 + k * 22}" cy="22" r="2.5" fill="${c}"><animate attributeName="cy" from="22" to="${50 + j * 18}" dur=".6s" begin="${(k * 3 + j) * .15}s" repeatCount="indefinite"/></circle>`).join('')}`).join('')}<text x="100" y="100" text-anchor="middle" font-size="11" fill="var(--mut)">C · M · Y · K</text></svg>`; }
    if (p[2] === 'lz') { box.innerHTML = `<svg viewBox="0 0 200 120"><circle cx="100" cy="50" r="26" fill="#3a3f4b"><animateTransform attributeName="transform" type="rotate" from="0 100 50" to="360 100 50" dur="3s" repeatCount="indefinite"/></circle><circle cx="100" cy="50" r="26" fill="none" stroke="#ffce54" stroke-width="3" stroke-dasharray="8 6"><animateTransform attributeName="transform" type="rotate" from="0 100 50" to="360 100 50" dur="3s" repeatCount="indefinite"/></circle><line x1="20" y1="10" x2="86" y2="34" stroke="#ff2d2d" stroke-width="2"><animate attributeName="opacity" values="1;.3;1" dur=".4s" repeatCount="indefinite"/></line><rect x="40" y="88" width="120" height="8" fill="#fff" stroke="var(--line)"><animate attributeName="x" from="-120" to="200" dur="3s" repeatCount="indefinite"/></rect><text x="160" y="40" font-size="10" fill="var(--mut)">baraban</text><text x="20" y="114" font-size="10" fill="var(--mut)">toner kağıza köçür</text></svg>`; }
    el.querySelector('.msg').innerHTML = `<b>${p[0]} printer</b> — ${p[1]}`;
  }
  bindSeg(el, show); show(0);
};

W.ppm = el => {
  el.innerHTML = head('Printer neçə səhifə çap edər?', 'KALKULYATOR') + `<div class="row"><label class="fld" style="flex:1;margin:0"><span>Sürət (PPM — səhifə/dəqiqə)</span><input type="number" id="ps" value="22" min="1" max="200" class="sel"></label><label class="fld" style="flex:1;margin:0"><span>Vaxt</span><input type="number" id="pt" value="180" min="1" max="3600" class="sel"></label><label class="fld" style="flex:1;margin:0"><span>Vahid</span><select id="pu" class="sel"><option value="s">saniyə</option><option value="m">dəqiqə</option></select></label></div><div class="pages" id="pp"></div><div class="msg"></div>`;
  const g = id => el.querySelector('#' + id);
  const run = () => { const s = +g('ps').value || 0, t = +g('pt').value || 0, u = g('pu').value, min = u === 's' ? t / 60 : t, n = s * min;
    g('pp').innerHTML = Array.from({ length: Math.min(Math.floor(n), 60) }, (_, i) => `<i style="animation-delay:${i * 20}ms"></i>`).join('') + (n > 60 ? `<b> +${Math.floor(n) - 60}</b>` : '');
    el.querySelector('.msg').innerHTML = `${u === 's' ? `${t} san = ${min.toLocaleString('az')} dəq ⇒ ` : ''}${s} · ${min.toLocaleString('az')} = <b>${Number.isInteger(n) ? n : n.toFixed(1)} səhifə</b>`; };
  ['ps', 'pt', 'pu'].forEach(i => g(i).oninput = run); run();
};

W.boardSort = el => sortGame(el, 'Ana lövhənin üzərindədir?', ['Ana lövhənin üzərində', 'Ana lövhədə deyil (kabellə qoşulur)'], [
  ['Mikroprosessor', 0], ['Operativ yaddaş (RAM)', 0], ['Daimi yaddaş (ROM, BIOS)', 0], ['Genişləndirmə yuvaları (slotlar)', 0], ['Səs kartı', 0], ['Şəbəkə kartı', 0], ['Portlar', 0],
  ['Sərt disk (HDD)', 1, 'Sistem blokunun içindədir, amma ana lövhəyə kabellə qoşulur.'], ['SSD', 1], ['CD/DVD sürücüsü', 1], ['Disket', 1], ['Plotter', 1], ['Printer', 1], ['Klaviatura', 1], ['Coystik', 1]], 10);

W.cpuClock = el => {
  el.innerHTML = head('Takt tezliyi və nüvələr', 'SİMULYATOR') + `<div class="row"><label class="fld" style="flex:1;margin:0"><span>Takt tezliyi: <b id="fv"></b></span><input type="range" id="f" min="1" max="50" value="36" style="width:100%"></label><label class="fld" style="flex:1;margin:0"><span>Nüvələr: <b id="cv"></b></span><input type="range" id="c" min="1" max="16" value="4" style="width:100%"></label></div><div class="cores" id="co"></div><div class="msg"></div>`;
  const run = () => { const f = +el.querySelector('#f').value / 10, c = +el.querySelector('#c').value; el.querySelector('#fv').textContent = f.toFixed(1) + ' GHz'; el.querySelector('#cv').textContent = c;
    el.querySelector('#co').innerHTML = Array.from({ length: c }, (_, i) => `<span style="animation-duration:${(1.6 / f).toFixed(2)}s;animation-delay:${i * .05}s">${i + 1}</span>`).join('');
    const t = f * 1e9; el.querySelector('.msg').innerHTML = `${f.toFixed(1)} GHz = saniyədə <b>${(t).toLocaleString('az')}</b> takt (hər nüvədə). ${c} nüvə paralel işləyir ➜ ümumi ≈ <b>${(t * c / 1e9).toLocaleString('az', { maximumFractionDigits: 1 })} milyard</b> elementar əməliyyat/san.`; };
  el.querySelectorAll('input').forEach(i => i.oninput = run); run();
};

W.memPyramid = el => {
  const L = [['Keş (L1, L2, L3)', 'prosessorun içində · ən sürətli, ən kiçik', '#a4373a', 'daxili'], ['RAM (operativ)', 'ana lövhədə · sürətli, sönəndə silinir', '#c4570c', 'daxili'], ['SSD', 'fləş çiplər · xarici, sürətli', '#0b7a68', 'xarici'], ['HDD (sərt disk)', 'fırlanan disklər · tutumlu, yavaş', '#2d55c8', 'xarici'], ['Optik disk, fləş, lent', 'daşınan, ən yavaş', '#5d6170', 'xarici']];
  el.innerHTML = head('Yaddaş iyerarxiyası', 'ANİMASİYA') + `<div class="pyr">${L.map((l, i) => `<button data-i="${i}" style="width:${40 + i * 15}%;background:${l[2]};animation-delay:${i * .1}s">${l[0]}</button>`).join('')}</div><div class="row" style="justify-content:space-between;font-size:13px;color:var(--mut);margin-top:6px"><span>▲ sürətli, kiçik, bahalı</span><span>▼ yavaş, tutumlu, ucuz</span></div><div class="msg">Səviyyəyə toxunun.</div>`;
  el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const l = L[+b.dataset.i]; el.querySelector('.msg').innerHTML = `<b>${l[0]}</b> — ${l[1]} (<b>${l[3]}</b> yaddaş).`; });
};

W.memPower = el => {
  let on = true;
  el.innerHTML = head('Kompüteri söndür — nə qalır?', 'SİMULYATOR') + `<button class="btn" id="pw" style="background:#178a3e">⏻ Söndür</button><div class="mems"><div class="mc"><b>RAM</b><small>operativ</small><div data-m="ram">Word · sənəd.docx · Chrome</div></div><div class="mc"><b>ROM</b><small>daimi</small><div data-m="rom">BIOS</div></div><div class="mc"><b>Keş</b><small>prosessorda</small><div data-m="cache">tez lazım olanlar</div></div></div><div class="msg">Kompüter işləyir. Düyməyə basın.</div>`;
  const b = el.querySelector('#pw'), m = el.querySelector('.msg');
  b.onclick = () => { on = !on; b.textContent = on ? '⏻ Söndür' : '⏻ Yandır'; b.style.background = on ? '#178a3e' : '#c3262d';
    el.querySelector('[data-m=ram]').classList.toggle('gone', !on); el.querySelector('[data-m=cache]').classList.toggle('gone', !on);
    if (!on) m.innerHTML = 'Elektrik kəsildi: <b>RAM və keş silindi</b>, <b>ROM-dakı BIOS qaldı</b> — o, yalnız oxunur və silinmir.';
    else { el.querySelector('[data-m=ram]').textContent = 'əməliyyat sistemi yüklənir…'; m.innerHTML = 'Yandırıldı: <b>BIOS</b> (ROM) qurğuları yoxlayır və əməliyyat sistemini diskdən <b>RAM</b>-a yükləyir.'; setTimeout(() => { if (on) el.querySelector('[data-m=ram]').textContent = 'Windows · boş masaüstü'; }, 1400); }
  };
};

W.cacheDemo = el => {
  const seq = ['A', 'B', 'A', 'C', 'A', 'B', 'D', 'A', 'B', 'A', 'E', 'A'];
  let i = 0, cache = [], t = 0, hit = 0, timer = null;
  el.innerHTML = head('Keş necə işləyir?', 'SİMULYATOR') + `<div class="cflow"><div class="cb2"><b>Prosessor</b><span id="rq">—</span></div><div class="cb2 kc"><b>Keş (3 yer)</b><span id="kc"></span></div><div class="cb2"><b>RAM</b><span>A B C D E</span></div></div><div class="row"><button class="btn" id="nx">Növbəti sorğu</button><button class="btn g" id="au">▶ Avtomatik</button><button class="btn g" id="rs">↺</button></div><div class="msg">Prosessor əvvəl keşə baxır. Orada varsa — 1 ns, yoxdursa RAM-dan gətirir — 100 ns.</div>`;
  const g = id => el.querySelector('#' + id);
  const draw = () => { g('kc').innerHTML = cache.map(x => `<i>${x}</i>`).join('') || '<small>boş</small>'; };
  const step = () => { if (i >= seq.length) { clearInterval(timer); timer = null; g('au').textContent = '▶ Avtomatik'; el.querySelector('.msg').className = 'msg ok'; el.querySelector('.msg').innerHTML = `Bitdi: ${seq.length} sorğudan <b>${hit}</b>-i keşdə tapıldı. Ümumi vaxt <b>${t} ns</b> (keşsiz ${seq.length * 100} ns olardı).`; return; }
    const x = seq[i++], h = cache.includes(x); g('rq').textContent = x;
    if (h) { hit++; t += 1; cache = [x, ...cache.filter(y => y !== x)]; } else { t += 100; cache = [x, ...cache].slice(0, 3); }
    draw(); el.querySelector('.cb2.kc').classList.remove('hit', 'miss'); void el.offsetWidth; el.querySelector('.cb2.kc').classList.add(h ? 'hit' : 'miss');
    el.querySelector('.msg').className = 'msg'; el.querySelector('.msg').innerHTML = `Sorğu <b>${x}</b>: ${h ? '<span class="D">keşdə var</span> — 1 ns' : '<span class="Y">keşdə yoxdur</span> — RAM-dan gətirildi, 100 ns'} · cəmi ${t} ns, tapılan ${hit}/${i}`; };
  g('nx').onclick = step; g('au').onclick = () => { if (timer) { clearInterval(timer); timer = null; g('au').textContent = '▶ Avtomatik'; } else { timer = setInterval(step, 700); g('au').textContent = '⏸ Dayan'; } };
  g('rs').onclick = () => { clearInterval(timer); timer = null; i = 0; cache = []; t = 0; hit = 0; g('rq').textContent = '—'; g('au').textContent = '▶ Avtomatik'; draw(); el.querySelector('.msg').className = 'msg'; el.querySelector('.msg').textContent = 'Yenidən başlayın.'; };
  draw();
};

W.disk = el => {
  const T = 4, S = 8, cx = 110, cy = 110;
  const arc = (r1, r2, a1, a2) => { const p = (r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)]; const [x1, y1] = p(r2, a1), [x2, y2] = p(r2, a2), [x3, y3] = p(r1, a2), [x4, y4] = p(r1, a1); return `M${x1} ${y1}A${r2} ${r2} 0 0 1 ${x2} ${y2}L${x3} ${y3}A${r1} ${r1} 0 0 0 ${x4} ${y4}Z`; };
  let segs = ''; for (let t = 0; t < T; t++) for (let s = 0; s < S; s++) segs += `<path data-t="${t + 1}" data-s="${s + 1}" d="${arc(30 + t * 20, 48 + t * 20, s * Math.PI / 4 + .02, (s + 1) * Math.PI / 4 - .02)}" fill="var(--pan2)" stroke="var(--bg)" stroke-width="1.5" style="cursor:pointer"/>`;
  el.innerHTML = head('Cığırlar və sektorlar', 'ANİMASİYA') + `<div class="row" style="flex-wrap:nowrap;align-items:center;gap:12px"><svg viewBox="0 0 220 220" style="width:220px;max-width:55%;flex:none"><g id="pl">${segs}<animateTransform attributeName="transform" type="rotate" from="0 110 110" to="360 110 110" dur="12s" repeatCount="indefinite"/></g><circle cx="110" cy="110" r="22" fill="var(--ink)"/><path d="M200 210 L150 120" stroke="#888" stroke-width="6" stroke-linecap="round"/><circle cx="150" cy="120" r="5" fill="#ffce54"/></svg><div style="flex:1"><div class="msg" style="margin:0">Sektora toxunun. Disk fırlanır, başlıq (sarı) diskə toxunmur — hava yastığı üzərindədir.</div></div></div>
  <h4 style="margin:14px 0 6px">Məntiqi disklərə bölmək (600 GB)</h4><input type="range" min="1" max="3" value="3" id="pn" style="width:100%"><div class="part" id="pa"></div>`;
  el.querySelectorAll('[data-t]').forEach(p => p.onclick = () => { el.querySelectorAll('[data-t]').forEach(x => x.setAttribute('fill', x.dataset.t === p.dataset.t ? 'var(--bluet)' : 'var(--pan2)')); p.setAttribute('fill', '#a4373a'); el.querySelector('.msg').innerHTML = `<b>Cığır ${p.dataset.t}</b> (mavi halqa), <b>sektor ${p.dataset.s}</b> (qırmızı) — ən kiçik yaddaş bloku, adətən <b>512 bayt</b>.`; });
  const pd = () => { const n = +el.querySelector('#pn').value, L = 'CDE'; el.querySelector('#pa').innerHTML = Array.from({ length: n }, (_, i) => `<span style="flex:1;background:${['#2d55c8', '#0b7a68', '#c4570c'][i]}">${L[i]}: ${600 / n} GB</span>`).join(''); };
  el.querySelector('#pn').oninput = pd; pd();
};

W.cdQuiz = el => mcGame(el, 'Bu disklə nə etmək olar?', [
  { q: 'CD-ROM', o: ['yalnız oxunur', '1 dəfə yazılır, sonra oxunur', 'dəfələrlə yazılır və silinir'], a: 0, e: 'ROM — read only memory.' },
  { q: 'DVD-R', o: ['yalnız oxunur', '1 dəfə yazılır, sonra oxunur', 'dəfələrlə yazılır və silinir'], a: 1, e: 'R — bir dəfə yazmaq.' },
  { q: 'CD-RW', o: ['yalnız oxunur', '1 dəfə yazılır, sonra oxunur', 'dəfələrlə yazılır və silinir'], a: 2, e: 'RW — rewritable.' },
  { q: 'DVD-ROM', o: ['yalnız oxunur', '1 dəfə yazılır, sonra oxunur', 'dəfələrlə yazılır və silinir'], a: 0 },
  { q: '52X32X52 yazısında birinci 52 nədir?', o: ['oxuma sürəti', 'yazma sürəti', 'təkrar yazma sürəti'], a: 1, e: 'Ardıcıllıq: yazma ➜ təkrar yazma ➜ oxuma.' },
  { q: '32X nə deməkdir?', o: ['32 GB tutum', 'ilk CD-ROM qurğusundan 32 dəfə sürətli', '32 dəqiqə yazı'], a: 1, e: 'X — nisbi sürət vahidi.' }]);

W.jacks = el => mcGame(el, 'Səs kartı: hansı yuvaya taxılır?', [
  { q: 'Mikrofon', o: ['yaşıl', 'mavi', 'çəhrayı'], c: ['#2fae4e', '#2d7fd3', '#f07aa8'], a: 2, e: 'Mikrofon — çəhrayı (qırmızı).' },
  { q: 'Səsucaldan və ya qulaqlıq (Line Out)', o: ['yaşıl', 'mavi', 'çəhrayı'], c: ['#2fae4e', '#2d7fd3', '#f07aa8'], a: 0, e: 'Line Out — yaşıl.' },
  { q: 'Səsi rəqəmsallaşdırmaq üçün stereosistem (Line In)', o: ['yaşıl', 'mavi', 'çəhrayı'], c: ['#2fae4e', '#2d7fd3', '#f07aa8'], a: 1, e: 'Line In — mavi, göy.' }], 'PORTLAR');

W.portQuiz = el => mcGame(el, 'Hansı port lazımdır?', [
  { q: 'Video və çoxkanallı səsi bir kabellə ötürmək', o: ['HDMI', 'DVI', 'VGA', 'USB', 'Ethernet (RJ-45)'], a: 0, e: 'HDMI — rəqəmsal video + audio.' },
  { q: 'Rəqəmsal video, amma səs ötürmür', o: ['HDMI', 'DVI', 'VGA', 'USB', 'Ethernet (RJ-45)'], a: 1 },
  { q: 'Köhnə analoq monitor və ya proyektor', o: ['HDMI', 'DVI', 'VGA', 'USB', 'Ethernet (RJ-45)'], a: 2 },
  { q: 'Fləş yaddaş, klaviatura, siçan, xarici disk', o: ['HDMI', 'DVI', 'VGA', 'USB', 'Ethernet (RJ-45)'], a: 3, e: 'USB — universal port.' },
  { q: 'Kabel şəbəkəsinə qoşulmaq (CAT6 kabeli)', o: ['HDMI', 'DVI', 'VGA', 'USB', 'Ethernet (RJ-45)'], a: 4, e: 'Şəbəkə kartı (NIC) lazımdır.' },
  { q: 'Hansı daha sürətlidir?', o: ['USB 2.0', 'USB 3.0', 'eynidir'], a: 1, e: 'USB 3.0 — USB 2.0-dan daha sürətlidir.' }], 'PORTLAR');

W.perfGame = el => sortGame(el, 'Məhsuldarlığa təsir edir?', ['Təsir edir', 'Təsir etmir'], [
  ['Prosessorun takt tezliyi', 0], ['Nüvələrin sayı', 0], ['RAM-ın həcmi', 0], ['Videosistem (videokart)', 0], ['HDD əvəzinə SSD', 0, 'SSD proqramları daha tez açır.'],
  ['Monitorun diaqonalı', 1], ['Monitorun rəng imkanları', 1], ['Monitorun çözümlülüyü', 1], ['Printerin növü', 1], ['Veb-kameranın pikselləri', 1], ['Klaviaturanın rəngi', 1]], 9);

W.spec = el => {
  const P = ['Intel Core i7, 3.6 GHz / 16GB DDR4 / RTX 3060 6GB / 1 TB HDD / 15.6″', 'Intel Core i9-14900HX, 5.8 GHz / 32GB DDR5 / RTX 4070 8GB / 1 TB SSD / 16″', 'AMD Ryzen 5, 3.2 GHz / 8GB DDR4 / Radeon Vega / 512 GB SSD / 14″'];
  const R = [[/ghz|mhz|core|ryzen|celeron|pentium|intel|amd|apple m/i, 'Prosessor', 'tipi və takt tezliyi', '#a4373a'], [/ddr|ram/i, 'Operativ yaddaş', 'həcmi və növü (DDR nəsli)', '#c4570c'], [/rtx|gtx|radeon|iris|uhd|geforce|gpu|vega/i, 'Videokart', 'GPU və video-yaddaş', '#7b3fb0'], [/hdd|ssd|tb|nvme/i, 'Xarici yaddaş', 'sərt disk / SSD tutumu', '#0b7a68'], [/″|"|düym|inch|^\s*\d{2}(\.\d)?\s*$/i, 'Ekran', 'diaqonal (düym)', '#2d55c8']];
  el.innerHTML = head('Parametr oxuyucu', 'SİMULYATOR') + `<input class="inp" id="si" aria-label="Kompüterin parametrləri" autocomplete="off" spellcheck="false"><div class="chips" id="sp">${P.map((p, i) => `<button class="chip" data-i="${i}" style="font-size:13px">Nümunə ${i + 1}</button>`).join('')}</div><div id="so"></div>`;
  const run = () => { const parts = el.querySelector('#si').value.split('/').map(s => s.trim()).filter(Boolean);
    el.querySelector('#so').innerHTML = parts.map((p, i) => { const r = R.find(x => x[0].test(p)); return `<div class="spc" style="border-left-color:${r ? r[3] : 'var(--line)'};animation-delay:${i * .08}s"><b>${esc(p)}</b><span>${r ? `<b style="color:${r[3]}">${r[1]}</b> — ${r[2]}` : 'tanınmadı'}</span></div>`; }).join(''); };
  el.querySelector('#si').oninput = run; el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { el.querySelector('#si').value = P[+b.dataset.i]; run(); });
  el.querySelector('#si').value = P[0]; run();
};
}
