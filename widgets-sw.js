// ===== Software (Proqram təminatı) konspektinin vidjetləri =====
{
const { mcGame, sortGame } = window.KP;
const CL = ['Sistem proqramı', 'Tətbiqi proqram', 'Proqramlaşdırma aləti'];

W.swClasses = el => sortGame(el, 'Bu proqram hansı sinfə aiddir?', CL, [
  ['Windows', 0, 'Əməliyyat sistemi.'], ['Linux', 0, 'Əməliyyat sistemi.'], ['Android', 0], ['MS DOS', 0], ['WinRar', 0, 'Arxivator — xidməti proqram.'], ['WinZip', 0], ['Kaspersky', 0, 'Antivirus — xidməti proqram.'], ['Dr.Web', 0], ['Drayver', 0], ['BIOS', 0], ['Scan Disk', 0],
  ['Word', 1], ['Excel', 1], ['PowerPoint', 1], ['Paint', 1], ['Photoshop', 1], ['Corel Draw', 1], ['Scribus', 1, 'Nəşriyyat sistemi.'], ['MySQL', 1, 'VBİS — tətbiqi proqram.'], ['Kompüter oyunu', 1],
  ['Python', 2], ['Pascal', 2], ['C++', 2], ['Basic', 2], ['Logo', 2], ['Kompilyator', 2], ['İnterpretator', 2]], 12);

W.osBoot = el => {
  const ST = [['pw', 'Kompüter işə salınır', 'Enerji verilir.'], ['bios', 'BIOS işə düşür', 'Daimi yaddaşdakı (ROM) BIOS qurğuları yoxlayır.'], ['load', 'ƏS sərt diskdən oxunur', 'Windows faylları diskdən oxunur…'], ['ram', 'ƏS operativ yaddaşa yerləşdirilir', 'Bu, əməliyyat sisteminin yüklənməsidir.'], ['app', 'Word açılır', 'Word də diskdən RAM-a köçürülür — proqramın yüklənməsi.']];
  el.innerHTML = head('Əməliyyat sisteminin yüklənməsi', 'ANİMASİYA') + `<div class="boot"><div class="bx" data-b="rom"><b>ROM</b><span>BIOS</span></div><div class="bx" data-b="hdd"><b>Sərt disk</b><span>Windows · Word</span></div><div class="bx" data-b="cpu"><b>Prosessor</b><span>icra edir</span></div><div class="bx" data-b="ram"><b>RAM</b><span id="ramc">boş</span></div><div class="bx scr" data-b="scr"><b>Ekran</b><span id="scrc">⏻</span></div></div><div class="row"><button class="btn" id="bt">▶ Kompüteri yandır</button></div><div class="msg">Düyməyə basın və mərhələləri izləyin.</div>`;
  const g = id => el.querySelector(id), lit = (...k) => el.querySelectorAll('.bx').forEach(b => b.classList.toggle('lit', k.includes(b.dataset.b)));
  let run = false;
  g('#bt').onclick = () => { if (run) return; run = true; let i = 0; g('#ramc').textContent = 'boş'; g('#scrc').textContent = '⏻';
    const step = () => { const s = ST[i]; el.querySelector('.msg').innerHTML = `<b>${i + 1}. ${s[1]}</b> — ${s[2]}`;
      if (s[0] === 'pw') { lit('scr'); g('#scrc').textContent = '▒▒▒'; } if (s[0] === 'bios') lit('rom', 'cpu'); if (s[0] === 'load') lit('hdd', 'cpu');
      if (s[0] === 'ram') { lit('ram', 'hdd'); g('#ramc').textContent = 'Windows'; g('#scrc').textContent = '🪟 masaüstü'; }
      if (s[0] === 'app') { lit('ram', 'hdd', 'scr'); g('#ramc').textContent = 'Windows · Word'; g('#scrc').textContent = '📝 Word'; }
      i++; if (i < ST.length) setTimeout(step, 1500); else { run = false; g('#bt').textContent = '↺ Yenidən'; el.querySelector('.msg').innerHTML += '<br><b>Proqramın yüklənməsi = xarici yaddaş ➜ operativ yaddaş.</b>'; } };
    step(); };
};

W.archiver = el => {
  const F = [['referat.docx', 820, .22], ['qiymetler.xlsx', 460, .18], ['qeydler.txt', 300, .35], ['foto.jpg', 2400, .97], ['tapsiriq.pdf', 640, .82]];
  let packed = false;
  el.innerHTML = head('Arxivator (WinRar, WinZip)', 'SİMULYATOR') + `<div class="arc"><div id="fl">${F.map((f, i) => `<div class="fi" data-i="${i}">📄 ${f[0]} <small>${f[1]} KB</small></div>`).join('')}</div><div class="zip" id="zp">🗜️<b>arxiv.rar</b><small id="zs">boş</small></div></div><div class="row"><button class="btn" id="ab">Arxivlə ➜</button></div><div class="msg"></div>`;
  const tot = F.reduce((s, f) => s + f[1], 0), z = Math.round(F.reduce((s, f) => s + f[1] * f[2], 0));
  const msg = () => el.querySelector('.msg').innerHTML = packed ? `5 fayl bir <b>arxiv faylında</b> birləşdi: ${tot} KB ➜ <b>${z} KB</b> (${Math.round(100 - z / tot * 100)}% qənaət). Mətn faylları çox, şəkil (jpg) az sıxılır. Arxivdən çıxaranda fayllar <b>dəyişməz</b> qayıdır.` : `5 fayl cəmi <b>${tot} KB</b> yer tutur.`;
  el.querySelector('#ab').onclick = e => { packed = !packed; el.querySelectorAll('.fi').forEach((d, i) => { d.style.transitionDelay = i * .08 + 's'; d.classList.toggle('in', packed); }); el.querySelector('#zp').classList.toggle('full', packed); el.querySelector('#zs').textContent = packed ? z + ' KB' : 'boş'; e.target.textContent = packed ? '↩ Arxivdən çıxar' : 'Arxivlə ➜'; msg(); };
  msg();
};

W.virus = el => {
  const N = 24; let inf = new Set([7]), timer = null, healed = new Set();
  el.innerHTML = head('Virus necə yayılır, antivirus nə edir?', 'SİMULYATOR') + `<div class="vg">${Array.from({ length: N }, (_, i) => `<span data-i="${i}">📄</span>`).join('')}</div><div class="row"><button class="btn" id="sp" style="background:#c3262d">▶ Virusu burax</button><button class="btn" id="av" style="background:#178a3e">🛡 Antivirus</button><button class="btn g" id="rs">↺</button></div><div class="msg">Bir faylda virus var. Burax — o, başqa faylları “yoluxdurub” çoxalacaq.</div>`;
  const draw = () => el.querySelectorAll('.vg span').forEach((s, i) => { s.className = inf.has(i) ? 'inf' : healed.has(i) ? 'ok' : ''; s.textContent = inf.has(i) ? '🦠' : '📄'; });
  const m = t => el.querySelector('.msg').innerHTML = t;
  const spread = () => { const nx = new Set(inf); inf.forEach(i => [i - 1, i + 1, i - 6, i + 6].forEach(j => { if (j >= 0 && j < N && Math.random() < .5) nx.add(j); })); inf = nx; draw(); m(`Yoluxmuş fayl: <b>${inf.size}</b> / ${N}. Virus resursları yeyir, fləş və şəbəkə ilə başqa kompüterlərə keçə bilər.`); if (inf.size >= N) { clearInterval(timer); timer = null; } };
  el.querySelector('#sp').onclick = () => { if (timer) return; timer = setInterval(spread, 700); };
  el.querySelector('#av').onclick = () => { clearInterval(timer); timer = null; const list = [...inf]; let k = 0; m('Antivirus faylları yoxlayır…');
    const t = setInterval(() => { if (k >= list.length) { clearInterval(t); m(`Antivirus <b>${list.length}</b> virusu tapıb zərərsizləşdirdi. Kompüter qorunur ✓`); return; } inf.delete(list[k]); healed.add(list[k]); k++; draw(); }, 120); };
  el.querySelector('#rs').onclick = () => { clearInterval(timer); timer = null; inf = new Set([7]); healed = new Set(); draw(); m('Yenidən başlayın.'); };
  draw();
};

W.driver = el => {
  const D = [['🖨', 'Printer'], ['📷', 'Skaner'], ['🎮', 'Videokart'], ['🔊', 'Səs kartı']]; const on = new Set();
  el.innerHTML = head('Drayver — qurğunu ƏS-ə tanıdır', 'SİMULYATOR') + `<div class="drv">${D.map((d, i) => `<div class="dv" data-i="${i}"><span>${d[0]}</span><b>${d[1]}</b><small>⚠ Naməlum qurğu</small><button class="btn g">Drayveri qur</button></div>`).join('')}</div><div class="msg">Qurğular qoşulub, amma əməliyyat sistemi onları tanımır.</div>`;
  el.querySelectorAll('.dv').forEach(d => d.querySelector('button').onclick = () => { const i = +d.dataset.i; on.add(i); d.classList.add('on'); d.querySelector('small').textContent = '✓ İşləyir'; d.querySelector('button').remove(); el.querySelector('.msg').innerHTML = `<b>${D[i][1]}</b> drayveri quruldu — Windows qurğunu tanıdı və onun işini idarə edə bilir. (${on.size}/${D.length})`; });
};

W.defrag = el => {
  const C = ['#2d55c8', '#0b7a68', '#c4570c', '#7b3fb0'], N = 40;
  let blocks = shuffle([...Array(6).fill(0), ...Array(5).fill(1), ...Array(7).fill(2), ...Array(4).fill(3), ...Array(N - 22).fill(-1)]).map((c, i) => ({ id: i, c }));
  el.innerHTML = head('Disk defraqmentor', 'ANİMASİYA') + `<div class="dg" id="dg"></div><div class="chips" style="margin:8px 0">${['A.docx', 'B.mp3', 'C.jpg', 'D.exe'].map((n, i) => `<span class="chip" style="border-color:${C[i]};color:${C[i]};font-weight:700;font-size:13px">■ ${n}</span>`).join('')}<span class="chip" style="font-size:13px">□ boş</span></div><div class="row"><button class="btn" id="df">▶ Defraqmentasiya et</button><button class="btn g" id="dr">↺ Səpələ</button></div><div class="msg">Faylların hissələri diskə səpələnib — oxuma başlığı çox hərəkət edir, kompüter yavaşlayır.</div>`;
  const dg = el.querySelector('#dg');
  const draw = () => { const first = new Map([...dg.children].map(c => [c.dataset.id, c.getBoundingClientRect()]));
    dg.innerHTML = blocks.map(b => `<span data-id="${b.id}" style="background:${b.c < 0 ? 'var(--pan2)' : C[b.c]}"></span>`).join('');
    [...dg.children].forEach(c => { const f = first.get(c.dataset.id); if (!f) return; const r = c.getBoundingClientRect(), dx = f.left - r.left, dy = f.top - r.top; if (dx || dy) c.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.3,0,.2,1)' }); }); };
  el.querySelector('#df').onclick = () => { blocks = blocks.slice().sort((a, b) => (a.c < 0) - (b.c < 0) || a.c - b.c); draw(); el.querySelector('.msg').innerHTML = 'Hazırdır: hər faylın hissələri <b>yan-yana</b> yazıldı, boş yer bir yerə toplandı. Fayllar daha tez oxunur.'; };
  el.querySelector('#dr').onclick = () => { blocks = shuffle(blocks); draw(); el.querySelector('.msg').textContent = 'Fayllar yenidən səpələndi.'; };
  draw();
};

W.scandisk = el => {
  el.innerHTML = head('Scan Disk və Disk CleanUp', 'SİMULYATOR') + seg(['Scan Disk', 'Disk CleanUp'], 0) + `<div id="sc"></div><div class="msg"></div>`;
  const box = el.querySelector('#sc'), m = el.querySelector('.msg');
  function scan() { const bad = new Set(shuffle([...Array(48).keys()]).slice(0, 4));
    box.innerHTML = `<div class="dg">${Array.from({ length: 48 }, (_, i) => `<span data-i="${i}" style="background:var(--okt)"></span>`).join('')}</div><button class="btn" id="go">▶ Yoxla</button>`; m.textContent = 'Disk blokları yoxlanacaq.';
    box.querySelector('#go').onclick = () => { let i = 0; const s = box.querySelectorAll('.dg span'); const t = setInterval(() => { if (i > 0) s[i - 1].style.outline = ''; if (i >= 48) { clearInterval(t); m.innerHTML = `Yoxlama bitdi: <b>${bad.size} zədələnmiş blok</b> tapıldı və qeyd olundu — bura daha məlumat yazılmayacaq.`; return; } s[i].style.outline = '3px solid var(--gold)'; if (bad.has(i)) { s[i].style.background = '#c3262d'; s[i].textContent = '✕'; } i++; }, 50); }; }
  function clean() { const T = [['Müvəqqəti fayllar (Temp)', 420], ['Səbət (Recycle Bin)', 1200], ['Brauzer keşi', 650], ['Köhnə yeniləmə faylları', 980]];
    box.innerHTML = T.map((t, i) => `<label class="cl"><input type="checkbox" checked data-i="${i}"> ${t[0]} <b>${t[1]} MB</b></label>`).join('') + `<button class="btn" id="cu" style="margin-top:8px">🧹 Təmizlə</button>`; m.textContent = 'Zamanla toplanan lazımsız fayllar.';
    box.querySelector('#cu').onclick = () => { let s = 0; box.querySelectorAll('input:checked').forEach(c => { s += T[+c.dataset.i][1]; c.parentNode.classList.add('gone'); }); m.innerHTML = `Disk CleanUp <b>${s} MB</b> lazımsız faylı sildi — diskdə yer boşaldı.`; }; }
  bindSeg(el, i => i ? clean() : scan()); scan();
};

W.taskman = el => {
  let P = [['Google Chrome', 4, 560], ['Microsoft Word', 1, 98], ['Photoshop', 46, 1290, 1], ['Windows Explorer', 1, 113], ['Spotify', 2, 210]], sel = -1, t;
  el.innerHTML = head('Task Manager (Ctrl+Shift+Esc)', 'SİMULYATOR') + `<div class="tm"><div class="tmh"><div><small>CPU</small><b id="cpu"></b></div><div><small>Yaddaş (RAM)</small><b id="mem"></b></div></div><div id="tl"></div><div class="row" style="justify-content:flex-end;padding:8px"><button class="btn" id="et" disabled>End task</button></div></div><div class="msg">Bir proqram “cavab vermir” — onu tapıb seçin və <b>End task</b> basın.</div>`;
  const draw = () => { const cpu = P.reduce((s, p) => s + p[1], 0) + Math.round(Math.random() * 3), mem = P.reduce((s, p) => s + p[2], 0);
    el.querySelector('#cpu').textContent = Math.min(cpu, 100) + '%'; el.querySelector('#mem').textContent = (mem / 1024).toFixed(1) + ' GB';
    el.querySelector('#tl').innerHTML = `<div class="tr th"><span>Ad</span><span>CPU</span><span>RAM</span></div>` + P.map((p, i) => `<div class="tr ${i === sel ? 'sel' : ''} ${p[3] ? 'hang' : ''}" data-i="${i}"><span>${p[0]}${p[3] ? ' <small>(cavab vermir)</small>' : ''}</span><span>${Math.max(0, p[1] + (p[3] ? Math.round(Math.random() * 8) : 0))}%</span><span>${p[2]} MB</span></div>`).join('');
    el.querySelectorAll('.tr[data-i]').forEach(r => r.onclick = () => { sel = +r.dataset.i; el.querySelector('#et').disabled = false; draw(); }); };
  el.querySelector('#et').onclick = () => { if (sel < 0) return; const p = P[sel]; P = P.filter((_, i) => i !== sel); sel = -1; el.querySelector('#et').disabled = true; draw(); el.querySelector('.msg').className = 'msg ' + (p[3] ? 'ok' : ''); el.querySelector('.msg').innerHTML = p[3] ? `<b>${p[0]}</b> bağlandı — prosessor və yaddaş boşaldı. Donmuş proqramı belə bağlayırlar.` : `<b>${p[0]}</b> bağlandı. (Donmuş proqram hələ işləyir!)`; };
  draw(); t = setInterval(() => { if (!el.isConnected) return clearInterval(t); draw(); }, 1500);
};

W.utilQuiz = el => mcGame(el, 'Hansı alət lazımdır?', [
  { q: 'Proqram dondu, heç nəyə cavab vermir — onu bağlamaq lazımdır.', o: ['Scan Disk', 'Disk CleanUp', 'Disk defraqmentor', 'Task Manager'], a: 3 },
  { q: 'Diskdə səpələnmiş faylları birləşdirmək lazımdır.', o: ['Scan Disk', 'Disk CleanUp', 'Disk defraqmentor', 'Task Manager'], a: 2 },
  { q: 'Zədələnmiş blokları axtarıb qeyd etmək, səhvləri düzəltmək.', o: ['Scan Disk', 'Disk CleanUp', 'Disk defraqmentor', 'Task Manager'], a: 0 },
  { q: 'Zamanla toplanan lazımsız faylları silmək.', o: ['Scan Disk', 'Disk CleanUp', 'Disk defraqmentor', 'Task Manager'], a: 1 },
  { q: 'Fləşdən gələn ziyanverici proqramı zərərsizləşdirmək.', o: ['Arxivator', 'Antivirus', 'Drayver', 'Translyator'], a: 1 },
  { q: 'Yeni printeri əməliyyat sisteminə tanıtmaq.', o: ['Arxivator', 'Antivirus', 'Drayver', 'Translyator'], a: 2 },
  { q: 'Böyük qovluğu e-poçtla göndərmək üçün kiçiltmək.', o: ['Arxivator', 'Antivirus', 'Drayver', 'Translyator'], a: 0 }]);

W.appGroups = el => sortGame(el, 'Bu proqram hansı qrupdadır?', ['Mətn redaktoru', 'Elektron cədvəl', 'Təqdimat', 'Qrafik redaktor', 'Nəşriyyat sistemi', 'VBİS'], [
  ['Microsoft Word', 0], ['WordPad', 0], ['OpenOffice Writer', 0], ['Microsoft Excel', 1], ['OpenOffice Calc', 1], ['PowerPoint', 2], ['OpenOffice Impress', 2],
  ['Paint', 3], ['Photoshop', 3], ['Corel Draw', 3], ['GIMP', 3], ['QuarkXPress', 4], ['Scribus', 4], ['Adobe InDesign', 4], ['MS Access', 5], ['MySQL', 5], ['Oracle', 5], ['Yukon', 5]], 12);

W.sheet = el => {
  const cols = ['A', 'B', 'C', 'D'], rows = 5;
  const V = { A1: 'Fənn', B1: 'Bal 1', C1: 'Bal 2', D1: 'Cəmi', A2: 'Riyaziyyat', B2: '85', C2: '90', D2: '=B2+C2', A3: 'İnformatika', B3: '95', C3: '88', D3: '=B3+C3', A4: 'Fizika', B4: '70', C4: '76', D4: '=B4+C4', A5: 'Orta', B5: '=(B2+B3+B4)/3', C5: '=(C2+C3+C4)/3', D5: '=SUM(D2:D4)' };
  el.innerHTML = head('Elektron cədvəl', 'SİMULYATOR') + `<div class="xl"><div class="fx"><b id="nm">B2</b><input id="fi" class="inp" aria-label="Xananın məzmunu" spellcheck="false"></div><div class="scroll"><table class="xt"><tr><th></th>${cols.map(c => `<th data-c="${c}">${c}</th>`).join('')}</tr>${Array.from({ length: rows }, (_, r) => `<tr><th data-r="${r + 1}">${r + 1}</th>${cols.map(c => `<td data-k="${c}${r + 1}"></td>`).join('')}</tr>`).join('')}</table></div></div><div class="msg">Xanaya toxunun və rəqəmi dəyişin — düsturlar avtomatik yenidən hesablanır.</div>`;
  let cur = 'B2';
  const val = (k, d = 0) => { const s = V[k] ?? ''; if (d > 20) return '#'; if (String(s).startsWith('=')) return calc(s.slice(1), d + 1); const n = parseFloat(s); return isNaN(n) ? s : n; };
  const range = (a, b) => { const c1 = a.charCodeAt(0), c2 = b.charCodeAt(0), r1 = +a.slice(1), r2 = +b.slice(1), o = []; for (let c = c1; c <= c2; c++) for (let r = r1; r <= r2; r++) o.push(String.fromCharCode(c) + r); return o; };
  function calc(f, d) { try { let e = f.toUpperCase().replace(/SUM\(([A-D]\d):([A-D]\d)\)/g, (_, a, b) => '(' + range(a, b).map(k => +val(k, d) || 0).join('+') + ')').replace(/[A-D]\d/g, k => '(' + (+val(k, d) || 0) + ')'); if (!/^[\d+\-*/(). ]+$/.test(e)) return '#XƏTA'; const r = Function('return ' + e)(); return Math.round(r * 100) / 100; } catch (x) { return '#XƏTA'; } }
  const draw = () => { el.querySelectorAll('td[data-k]').forEach(td => { const k = td.dataset.k; td.textContent = val(k); td.classList.toggle('on', k === cur); td.classList.toggle('f', String(V[k] || '').startsWith('=')); td.classList.toggle('n', typeof val(k) === 'number'); });
    el.querySelectorAll('th[data-c]').forEach(t => t.classList.toggle('on', t.dataset.c === cur[0])); el.querySelectorAll('th[data-r]').forEach(t => t.classList.toggle('on', t.dataset.r === cur.slice(1)));
    el.querySelector('#nm').textContent = cur; };
  const pick = k => { cur = k; el.querySelector('#fi').value = V[k] || ''; draw(); const f = String(V[k] || '').startsWith('='); el.querySelector('.msg').innerHTML = `Xana <b>${k}</b>: sütun <b>${k[0]}</b> (hərf), sətir <b>${k.slice(1)}</b> (ədəd). ${f ? 'Burada <b>düstur</b> var: ' + V[k] : ''}`; };
  el.querySelectorAll('td[data-k]').forEach(td => td.onclick = () => pick(td.dataset.k));
  el.querySelector('#fi').oninput = e => { V[cur] = e.target.value; draw(); };
  pick('B2');
};

W.slides = el => {
  const S = [['📊', 'Slayd 1', 'Başlıq və mətn'], ['🖼', 'Slayd 2', 'Şəkil'], ['🎬', 'Slayd 3', 'Video və səs'], ['📈', 'Slayd 4', 'Diaqram']]; let i = 0;
  el.innerHTML = head('Təqdimat = slaydlar', 'ANİMASİYA') + `<div class="pp"><div class="pps">${S.map((s, k) => `<button data-k="${k}">${k + 1}</button>`).join('')}</div><div class="ppm" id="pm"></div></div><div class="row"><button class="btn g" id="pv">◀</button><button class="btn" id="nx">Növbəti slayd ▶</button></div>`;
  const draw = () => { el.querySelector('#pm').innerHTML = `<div class="sl"><span>${S[i][0]}</span><b>${S[i][1]}</b><small>${S[i][2]}</small></div>`; el.querySelectorAll('.pps button').forEach((b, k) => b.classList.toggle('on', k === i)); };
  el.querySelector('#nx').onclick = () => { i = (i + 1) % S.length; draw(); }; el.querySelector('#pv').onclick = () => { i = (i + S.length - 1) % S.length; draw(); };
  el.querySelectorAll('.pps button').forEach(b => b.onclick = () => { i = +b.dataset.k; draw(); }); draw();
};

W.rasterVector = el => {
  el.innerHTML = head('Rastr və vektor: böyüdəndə nə olur?', 'ANİMASİYA') + `<div class="rv"><div><canvas width="160" height="160"></canvas><b>Rastr</b><small>nöqtələrdən (piksel) ibarətdir</small></div><div><svg viewBox="0 0 160 160"><g id="vg"></g></svg><b>Vektor</b><small>xətt və fiqurların düsturları</small></div></div><label class="fld" style="margin-top:8px"><span>Böyütmə: <b id="zv">1×</b></span><input type="range" min="1" max="8" value="1" id="z" style="width:100%"></label><div class="msg"></div>`;
  const cv = el.querySelector('canvas'), x = cv.getContext('2d'), off = document.createElement('canvas'); off.width = off.height = 32; const o = off.getContext('2d');
  o.fillStyle = '#fff'; o.fillRect(0, 0, 32, 32); o.fillStyle = '#a4373a'; o.beginPath(); o.arc(16, 16, 11, 0, 7); o.fill(); o.fillStyle = '#ffce54'; o.fillRect(12, 6, 8, 4);
  const draw = () => { const z = +el.querySelector('#z').value; el.querySelector('#zv').textContent = z + '×'; x.imageSmoothingEnabled = false; x.fillStyle = '#fff'; x.fillRect(0, 0, 160, 160);
    const s = 5 * z, w = 32 * s; x.drawImage(off, 0, 0, 32, 32, 80 - w / 2, 80 - w / 2, w, w);
    el.querySelector('#vg').innerHTML = `<g transform="translate(80 80) scale(${z}) translate(-80 -80)"><circle cx="80" cy="80" r="55" fill="#a4373a"/><rect x="60" y="30" width="40" height="20" fill="#ffce54"/></g>`;
    el.querySelector('.msg').innerHTML = z > 2 ? `Rastr şəkil <b>pilləli</b> oldu — nöqtələr görünür. Vektor şəkil isə <b>hamar qaldı</b>: düsturla yenidən çəkilir.` : 'Böyüdün və fərqi görün.'; };
  el.querySelector('#z').oninput = draw; draw();
};

W.gfxQuiz = el => sortGame(el, 'Rastr, vektor, yoxsa 3D?', ['Rastr', 'Vektor', '3 ölçülü qrafika'], [
  ['Paint', 0], ['Photoshop', 0], ['GIMP', 0], ['TuxPaint', 0], ['PaintNET', 0], ['Corel Draw', 1], ['Adobe Illustrator', 1], ['Macromedia Freehand', 1], ['Inkscape', 1], ['Adobe Flash', 1], ['Google SketchUp', 2], ['OpenOffice.org Draw', 2]], 9);

W.extGame = el => sortGame(el, 'Bu fayl nədir?', ['İcra faylı', 'Mətn faylı', 'Təqdimat', 'Qrafik fayl', 'Səs faylı', 'Video fayl'], [
  ['qurgular<b>.exe</b>', 0], ['start<b>.bat</b>', 0], ['prosessor<b>.docx</b>', 1], ['qeyd<b>.txt</b>', 1], ['referat<b>.doc</b>', 1], ['qurgular<b>.pptx</b>', 2], ['dərs<b>.ppt</b>', 2], ['plata<b>.jpg</b>', 3], ['loqo<b>.png</b>', 3], ['sxem<b>.bmp</b>', 3], ['afişa<b>.cdr</b>', 3, 'Corel Draw faylı — qrafik.'], ['ikon<b>.gif</b>', 3],
  ['kuler_sesi<b>.mp3</b>', 4], ['zəng<b>.wav</b>', 4], ['melodiya<b>.midi</b>', 4], ['ram_qurasdirma<b>.mp4</b>', 5], ['film<b>.avi</b>', 5], ['klip<b>.flv</b>', 5]], 12);

W.machine = el => {
  el.innerHTML = head('Maşın dili və proqramlaşdırma dili', 'MÜQAYİSƏ') + seg(['Python (formal dil)', 'Maşın kodu'], 0) + `<pre class="code" id="cd"></pre><div class="msg"></div>`;
  const show = i => { el.querySelector('#cd').textContent = i ? '10110000 00000101\n10110011 00000011\n00000000 11011000\n11001101 00100001' : 'a = 5\nb = 3\nprint(a + b)'; el.querySelector('.msg').innerHTML = i ? 'Prosessor yalnız <b>0 və 1</b>-i başa düşür. Belə yazmaq çətin, səhvli və yorucudur.' : 'İnsan üçün aydın <b>yüksək səviyyəli dil</b>. Translyator bunu maşın koduna çevirir.'; };
  bindSeg(el, show); show(0);
};

W.translator = el => {
  const SRC = ['a = 5', 'b = 0', 'print("Cəm:", a + b)', 'print("Bölmə:", a / b)', 'print("Son")'];
  const setB = () => { SRC[1] = 'b = ' + (el.querySelector('#er')?.checked === false ? 2 : 0); };
  el.innerHTML = head('İnterpretator və kompilyator', 'SİMULYATOR') + seg(['İnterpretator (Python)', 'Kompilyator (Pascal, C++)'], 0) + `<div class="tg"><div><small>İlkin proqram</small><pre class="code" id="sr"></pre></div><div><small id="mid">Tərcümə</small><pre class="code" id="ob"></pre></div><div><small>Ekran</small><pre class="code out" id="ou"></pre></div></div><div class="row"><button class="btn" id="go">▶ İşə sal</button><label class="sw"><input type="checkbox" id="er" checked>b = 0 (4-cü sətirdə səhv)</label></div><div class="msg"></div>`;
  let mode = 0, busy = false;
  const g = id => el.querySelector(id);
  const src = (h = -1, bad = -1) => (setB(), g('#sr')).innerHTML = SRC.map((l, i) => `<span class="${i === h ? 'hl' : ''} ${i === bad ? 'bad' : ''}">${i + 1}  ${esc(l)}</span>`).join('\n');
  const reset = () => { src(); g('#ob').textContent = ''; g('#ou').textContent = ''; g('#mid').textContent = mode ? 'program.exe (maşın kodu)' : 'sətir-sətir tərcümə'; el.querySelector('.msg').innerHTML = mode ? 'Kompilyator proqramı <b>bütünlükdə</b> tərcümə edir, ayrıca faylda saxlayır, sonra icra olunur.' : 'İnterpretator hər sətri <b>tərcümə edib dərhal icra edir</b>.'; };
  const out = (i) => i === 2 ? 'Cəm: ' + (g('#er').checked ? 5 : 7) : i === 3 ? 'Bölmə: ' + (g('#er').checked ? '' : '2.5') : i === 4 ? 'Son' : '';
  const wait = ms => new Promise(r => setTimeout(r, ms));
  g('#go').onclick = async () => { if (busy) return; busy = true; reset(); const err = g('#er').checked ? 3 : -1; const SR = SRC.slice();
    if (!mode) { for (let i = 0; i < SR.length; i++) { src(i); g('#ob').textContent += `${i + 1}: ${(1e9 + i * 7919).toString(2).slice(-12)}\n`; await wait(700);
        if (i === err) { src(i, i); g('#ou').textContent += 'XƏTA: sıfıra bölmək olmaz (4-cü sətir)\n'; el.querySelector('.msg').innerHTML = 'İnterpretator ilk 3 sətri artıq <b>icra etdi</b>, səhvə çatanda dayandı — səhvi yerindəcə düzəltmək olur.'; busy = false; return; }
        const o = out(i); if (o) g('#ou').textContent += o + '\n'; await wait(300); }
      el.querySelector('.msg').innerHTML = 'Hər sətir tərcümə olunub icra edildi. Yenidən işə salanda <b>hər şey yenidən tərcümə olunacaq</b>.'; }
    else { for (let i = 0; i < SR.length; i++) { src(i); await wait(350); }
      if (err >= 0) { src(-1, err); g('#ob').textContent = 'Kompilyasiya xətası: 4-cü sətir'; el.querySelector('.msg').innerHTML = 'Kompilyator əvvəl <b>bütün proqramı</b> yoxladı — səhv var, ona görə <b>heç bir sətir icra olunmadı</b>.'; busy = false; return; }
      g('#ob').textContent = '✓ program.exe yaradıldı\n' + Array.from({ length: 5 }, (_, i) => (1e9 + i * 7919).toString(2).slice(-12)).join('\n'); await wait(700);
      for (let i = 0; i < SR.length; i++) { const o = out(i); if (o) g('#ou').textContent += o + '\n'; } src();
      el.querySelector('.msg').innerHTML = 'Hazır <b>program.exe</b> dərhal işlədi. Sonrakı dəfələr <b>yenidən tərcüməyə ehtiyac yoxdur</b>.'; }
    busy = false; };
  bindSeg(el, i => { mode = i; reset(); }); g('#er').onchange = reset; reset();
};

W.langQuiz = el => mcGame(el, 'İnterpretator, yoxsa kompilyator?', [
  { q: 'Proqramı sətir-sətir tərcümə edib dərhal icra edir.', o: ['İnterpretator', 'Kompilyator'], a: 0 },
  { q: 'Proqramı bütünlükdə tərcümə edir və ayrıca faylda saxlayır.', o: ['İnterpretator', 'Kompilyator'], a: 1 },
  { q: 'Hər icrada sətirlər yenidən çevrilir → icra müddəti artır.', o: ['İnterpretator', 'Kompilyator'], a: 0 },
  { q: 'Hər icrada yenidən tərcüməyə ehtiyac yoxdur.', o: ['İnterpretator', 'Kompilyator'], a: 1 },
  { q: 'Python', o: ['İnterpretator', 'Kompilyator'], a: 0 }, { q: 'Basic', o: ['İnterpretator', 'Kompilyator'], a: 0 }, { q: 'Logo', o: ['İnterpretator', 'Kompilyator'], a: 0 },
  { q: 'Pascal', o: ['İnterpretator', 'Kompilyator'], a: 1 }, { q: 'C++', o: ['İnterpretator', 'Kompilyator'], a: 1 }]);

W.testBank = el => {
  const B = K.bank || [], KEY = 'kpbank_' + K.id; let A = Array(B.length).fill(null), i = 0;
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.length === B.length) A = s; } catch (e) { }
  const sv = () => { try { localStorage.setItem(KEY, JSON.stringify(A)); } catch (e) { } };
  const L = 'ABCDE', l = 'abcde', X = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const norm = t => String(t).toLowerCase().replace(/\s+/g, '').replace(/,/g, '.').replace(/[−–]/g, '-');
  const mStr = m => m.map((r, k) => `${k + 1} – ${r.length ? r.slice().sort().join(', ') : '?'}`).join('; ');
  const okA = k => { const q = B[k], a = A[k]; if (a == null) return false; if (q.mt) return Array.isArray(a) && q.a.every((r, j) => r.slice().sort().join() === (a[j] || []).slice().sort().join()); if (q.ans != null) return norm(a) === norm(q.ans); return a === q.a; };
  let draft = null;
  function grid() { return `<div class="tbg ${B.length > 60 ? 'tbl9' : ''}">${B.map((q, k) => `<button data-j="${k}" class="${A[k] == null ? '' : okA(k) ? 'ok' : 'bad'} ${k === i ? 'tcur' : ''}">${k + 1}</button>`).join('')}</div>`; }
  function body(q, a) {
    if (q.mt) {
      const m = a || draft || q.mt.L.map(() => []); if (!a) draft = m;
      return `<div class="mtq"><div class="mtc">${q.mt.L.map((t, k) => `<p><b>${k + 1}.</b> ${t}</p>`).join('')}</div><div class="mtc">${q.mt.R.map((t, k) => `<p><b>${l[k]}.</b> ${t}</p>`).join('')}</div></div>
      <div class="mtg">${q.mt.L.map((t, r) => `<div class="mtr"><b>${r + 1} –</b>${q.mt.R.map((_, c) => { const on = m[r].includes(l[c]), ok = a && q.a[r].includes(l[c]); return `<button data-r="${r}" data-c="${l[c]}" class="${a ? (ok ? 'ok' : on ? 'bad' : '') : on ? 'on' : ''}" ${a ? 'disabled' : ''}>${l[c]}</button>`; }).join('')}</div>`).join('')}</div>${a ? '' : '<button class="btn" id="mok" style="width:100%;margin-top:8px">Yoxla</button>'}`;
    }
    if (q.ans != null) return a == null ? `<div class="row" style="gap:8px"><input class="sel" id="oin" inputmode="text" placeholder="Cavabı yaz" style="flex:1;min-width:0"><button class="btn" id="ook">Yoxla</button></div>` : `<div class="msg" style="margin-top:0">Sənin cavabın: <b>${X(a)}</b></div>`;
    return `<div class="qz" style="border:0;padding:0;margin:0"><div class="qo">${q.o.map((o, k) => `<button data-k="${k}" class="${a == null ? '' : k === q.a ? 'ok' : k === a ? 'bad' : ''}"><b>${L[k]})</b>${o.ch ? XL.spec(o.ch) : o}</button>`).join('')}</div></div>`;
  }
  function show() {
    const done = A.filter(x => x != null).length, ok = A.filter((x, k) => okA(k)).length;
    const q = B[i], a = A[i], right = q.mt ? mStr(q.a) : q.ans != null ? q.ans : L[q.a] + ')';
    el.innerHTML = head(`Test bankı · ${done}/${B.length} həll olunub · ${ok} düz`, 'TEST') + grid() + `<p class="q">${i + 1}. ${q.q}</p>${q.t || ''}${q.fl ? `<div id="flq">${FL.view(q.fl)}</div>` : ''}${q.x ? `<div class="xlb n${q.x.c}">${XL.table(q.x)}</div>` : ''}${q.ch ? XL.spec(q.ch) : ''}${body(q, a)}${a == null ? '' : `<div class="msg ${okA(i) ? 'ok' : 'bad'}">${okA(i) ? 'Düzdür!' : 'Səhv. Düzgün cavab: <b>' + right + '</b>'}${q.s ? `<br>${q.s}` : ''}</div>`}${a != null && q.tr ? '<button class="btn g" id="ftr" style="width:100%;margin-top:10px">👣 Addım-addım izlə</button><div id="flw"></div>' : ''}<div class="row" style="margin-top:12px;justify-content:space-between"><button class="btn g" id="pv" ${i ? '' : 'disabled'}>◀</button><button class="btn g" id="rs">↺ Sıfırla</button><button class="btn" id="nx" ${i < B.length - 1 ? '' : 'disabled'}>▶</button></div>`;
    el.querySelectorAll('.qo button').forEach(b => b.onclick = () => { if (A[i] != null) return; A[i] = +b.dataset.k; sv(); show(); });
    el.querySelectorAll('.mtr button').forEach(b => b.onclick = () => { const r = +b.dataset.r, c = b.dataset.c, row = draft[r]; const k = row.indexOf(c); k < 0 ? row.push(c) : row.splice(k, 1); b.classList.toggle('on', k < 0); });
    const mok = el.querySelector('#mok'); if (mok) mok.onclick = () => { if (draft.some(r => !r.length)) { mok.textContent = 'Hər sıra üçün hərf seç'; return; } A[i] = draft; draft = null; sv(); show(); };
    const ook = el.querySelector('#ook'); if (ook) { const inp = el.querySelector('#oin'); const go = () => { if (!inp.value.trim()) return; A[i] = inp.value.trim(); sv(); show(); }; ook.onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); }; }
    const ft = el.querySelector('#ftr'); if (ft) ft.onclick = () => { const z = el.querySelector('#flq') || el.querySelector('#flw'); ft.remove(); FL.trace(z, q.tr === 1 ? q.fl : q.tr, q.inp || [], { env: q.env }); z.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
    const mv = j => { draft = null; i = j; show(); };
    const tg = el.querySelector('.tbl9'), tc = tg?.querySelector('.tcur'); if (tc) tg.scrollTop = tc.offsetTop - 48;
    el.querySelectorAll('.tbg button').forEach(b => b.onclick = () => mv(+b.dataset.j));
    el.querySelector('#pv').onclick = () => mv(i - 1); el.querySelector('#nx').onclick = () => mv(i + 1);
    el.querySelector('#rs').onclick = () => { A = Array(B.length).fill(null); draft = null; i = 0; sv(); show(); };
  }
  show();
};
}
