// ===== Proqram təminatı: yeni təcrübələr =====
{
const X = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
const msg = (c, t) => `<div class="msg ${c}">${t}</div>`, b8 = c => c.charCodeAt(0).toString(2).padStart(8, '0');
const W6 = [...'SALAM'];

// ---------- sirli açılış ----------
W.mystery6 = el => {
  el.classList.add('mys'); const G = ['Wi-Fi paroludur', 'Kompüterin xətasıdır', 'Adi bir sözdür'];
  const draw = () => { const g = LS.get('kp_mys6'); el.innerHTML = `<p class="mys1">Prosessor bunu bir anda anlayır. Bəs sən?</p><div class="bt6">${W6.map(c => `<code>${b8(c)}</code>`).join('')}</div><p class="mys2">Səncə, bu nədir?</p><div class="myso">${G.map((t, i) => `<button data-i="${i}" class="${g === i ? 'on' : ''}">${t}</button>`).join('')}</div>${g == null ? '' : '<p class="mys3">Yadda saxladım. Dərsin sonunda onu özün tərcümə edəcəksən.</p>'}`; el.querySelectorAll('button').forEach(b => b.onclick = () => { LS.set('kp_mys6', +b.dataset.i); draw(); }); };
  draw();
};
W.mystery6End = el => {
  el.classList.add('mys'); const O = new Set(), g = LS.get('kp_mys6');
  const draw = () => { const ok = O.size === 5; el.innerHTML = `<p class="mys1">${ok ? (g === 2 ? 'Düz tapmışdın.' : 'Tərcümə hazırdır.') : 'Dərsin əvvəlindəki kodu xatırlayırsan? İndi translyator sənsən. Hər sətrə toxun.'}</p><div class="bt6 trz">${W6.map((c, i) => `<button data-i="${i}" class="${O.has(i) ? 'on' : ''}"><code>${b8(c)}</code><b>${O.has(i) ? c : '?'}</b></button>`).join('')}</div>${ok ? '<p class="mys3">Kompüter sənə <b>«SALAM»</b> deyirdi. Proqramçı <b>print("SALAM")</b> yazır, <b>translyator</b> onu 0 və 1-ə çevirir, prosessor isə icra edir. Proqramlaşdırma dilləri buna görə yaranıb.</p>' : ''}`; el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { O.add(+b.dataset.i); draw(); }); };
  draw();
};

// ---------- proqramsız kompüter ----------
W.noSoft = el => {
  const P = [['Əməliyyat sistemi', 'core'], ['Printer drayveri', 'core'], ['Paint', 'in'], ['Excel', 'in']]; let on = [0, 0, 0, 0], n = 'Yeni kompüterdir, içində heç bir proqram yoxdur. Bir iş gördürməyə çalış.', c = '', dn = new Set();
  const T = [['Şəkil çək', () => !on[0] ? 'Ekran boşdur. Əməliyyat sistemi yoxdur, proqram açmağa heç nə yoxdur.' : !on[2] ? 'Masaüstü açıldı, amma şəkil çəkən proqram yoxdur.' : ''], ['Cədvəl hesabla', () => !on[0] ? 'Kompüter yanır, amma heç nə başlamır: əməliyyat sistemi yoxdur.' : !on[3] ? 'Hesablama üçün tətbiqi proqram lazımdır.' : ''], ['Printerdə çap et', () => !on[0] ? 'Əməliyyat sistemi olmadan printer işləmir.' : !on[1] ? 'Printer qoşulub, amma sistem onu tanımır: drayver yoxdur.' : !on[2] && !on[3] ? 'Printer hazırdır, amma çap etməyə sənəd yoxdur. Tətbiqi proqram quraşdır.' : '']];
  const draw = () => { el.innerHTML = head('Proqramsız kompüter', 'TƏCRÜBƏ') + `<div class="lay6"><div class="k-in"><small>Tətbiqi proqramlar</small>${on[2] ? '<b>Paint</b>' : ''}${on[3] ? '<b>Excel</b>' : ''}</div><div class="k-core"><small>Sistem proqramları</small>${on[0] ? '<b>Əməliyyat sistemi</b>' : ''}${on[1] ? '<b>Drayver</b>' : ''}</div><div class="hw6"><small>Aparat</small><b>prosessor, yaddaş, printer</b></div></div>
    <p class="ltx" style="margin-top:12px">Quraşdır:</p><div class="mpc">${P.map((p, i) => `<button data-p="${i}" class="${on[i] ? 'pk' : ''}">${p[0]}</button>`).join('')}</div><p class="ltx" style="margin-top:12px">İş gördür:</p><div class="job6">${T.map((t, i) => `<button class="btn ${dn.has(i) ? '' : 'g'}" data-t="${i}">${dn.has(i) ? '✓ ' : ''}${t[0]}</button>`).join('')}</div>${msg(c, dn.size === 3 ? 'Üç iş də görüldü. Aparatın üstündə <b>sistem</b>, onun üstündə <b>tətbiqi</b> proqramlar durur. Alt qat olmasa, üstdəki işləmir.' : n)}`;
    el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const i = +b.dataset.p; if (!on[i] && i && !on[0]) { c = 'bad'; n = `${P[i][0]} quraşdırılmadı. Əvvəl əməliyyat sistemi lazımdır.`; } else { on[i] ^= 1; dn.clear(); if (!i && !on[0]) on = [0, 0, 0, 0]; c = ''; n = on[i] ? `${P[i][0]} quraşdırıldı.` : i ? `${P[i][0]} silindi.` : 'Əməliyyat sistemi silindi, onunla birlikdə hər şey getdi.'; } draw(); });
    el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const i = +b.dataset.t, r = T[i][1](); if (r) { c = 'bad'; n = r; } else { dn.add(i); c = 'ok'; n = `${T[i][0]}: oldu.`; } draw(); }); };
  draw();
};

// ---------- sən əməliyyat sistemisən ----------
W.cpuSlice = el => {
  const P = [['Oyun', 3, 7, '#ff7a59'], ['Musiqi', 5, 5, '#3b4dff'], ['Yükləmə', 7, 4, '#1fc7a3']]; let w, d, st, over, hist; const nw = () => { w = [0, 0, 0]; d = [0, 0, 0]; st = 0; over = ''; hist = []; };
  const draw = () => { const win = d.every((x, i) => x >= P[i][2]);
    el.innerHTML = head('Sən əməliyyat sistemisən', 'STRATEGİYA') + `<p class="ltx">Prosessor bir anda bir işlə məşğul olur. Növbəni sən ver: heç bir proqram çox gözləyib donmasın.</p><div class="slc">${P.map((p, i) => { const l = p[1] - w[i], f = d[i] >= p[2]; return `<button data-i="${i}" class="${over && over === p[0] ? 'fz' : ''}" ${f || over || win ? 'disabled' : ''} style="--c:${p[3]}"><b>${p[0]}</b><span class="pr6"><i style="width:${d[i] / p[2] * 100}%"></i></span><small>${f ? 'bitdi' : over === p[0] ? 'dondu' : l === 1 ? 'indi növbə ver!' : `${l} addım gözləyə bilər`}</small></button>`; }).join('')}</div><div class="tl6">${hist.map(i => `<i style="background:${P[i][3]}"></i>`).join('')}</div>${msg(win ? 'ok' : over ? 'bad' : '', win ? `Üçü də bitdi, ${st} addıma. İstifadəçiyə elə gəldi ki, hamısı eyni anda işləyir. Bu, <b>çoxməsələli</b> əməliyyat sistemidir.` : over ? `${over} çox gözlədi və dondu. Ən səbirsiz proqrama daha tez-tez növbə ver.` : st ? `Addım ${st}. Aşağıdakı lent prosessorun kimə işlədiyini göstərir.` : 'Hansı proqramdan başlayırsan?')}${win || over ? '<button class="btn" data-r style="margin-top:10px">Yenidən</button>' : ''}`;
    el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const i = +b.dataset.i; st++; hist.push(i); d[i]++; w = w.map((x, k) => k === i || d[k] >= P[k][2] ? 0 : x + 1); const k = w.findIndex((x, k) => x >= P[k][1]); if (k >= 0) over = P[k][0]; draw(); }); const r = el.querySelector('[data-r]'); if (r) r.onclick = () => { nw(); draw(); }; };
  nw(); draw();
};

// ---------- özün arxivlə ----------
W.rle6 = el => {
  const M = [['Göy və dəniz', [[0, 9], [1, 3], [0, 4], [2, 8]]], ['Rəngli xalça', [[0, 1], [3, 1], [1, 1], [2, 2], [3, 1], [0, 1], [2, 1], [1, 1], [3, 2], [0, 1], [1, 1], [2, 1], [0, 1], [3, 1], [1, 2], [2, 1], [0, 2], [3, 1], [2, 1], [1, 1]]]], C = ['#28a8d8', '#ffc531', '#2747c4', '#ff7a59'], N = ['M', 'S', 'G', 'N']; let m = 0, pk = new Set(), back = false;
  const draw = () => { const R = M[m][1], tot = R.reduce((s, r) => s + r[1], 0), now = R.reduce((s, r, i) => s + (pk.has(i) ? 2 : r[1]), 0), all = pk.size === R.length;
    el.innerHTML = head('Sən arxivatorsan', 'TƏCRÜBƏ') + `<div class="ctabs">${M.map((x, i) => `<button data-m="${i}" class="${i === m ? 'on' : ''}">${x[0]}</button>`).join('')}</div><p class="ltx">Eyni rəngli ardıcıl nöqtələrə toxun: onları «say + rəng» kimi qısa yaz.</p><div class="rl6">${R.map((r, i) => `<button data-i="${i}" class="${pk.has(i) ? 'pk6' : ''}" aria-label="${r[1]} nöqtə">${pk.has(i) ? `${r[1]}<i style="background:${C[r[0]]}"></i>` : `<i style="background:${C[r[0]]}"></i>`.repeat(r[1])}</button>`).join('')}</div><div class="nwq"><i style="width:${Math.min(100, now / Math.max(tot, R.length * 2) * 100)}%;background:${now < tot ? 'var(--ok)' : now > tot ? 'var(--bad)' : 'var(--redb)'}"></i></div><p class="ltx" style="margin-top:6px">Həcm: <b>${now}</b> simvol, əvvəl ${tot}</p>
    <div class="row"><button class="btn g" data-a ${all ? 'disabled' : ''}>Hamısını sıx</button><button class="btn" data-o ${pk.size ? '' : 'disabled'}>Arxivi aç</button></div>${msg(all ? (now < tot ? 'ok' : 'bad') : '', back ? 'Açıldı: hər nöqtə yerindədir. Arxivləmə zamanı <b>ilkin informasiya dəyişmir</b>.' : all ? (now < tot ? `${Math.round((1 - now / tot) * 100)}% kiçildi. Təkrar çox olanda fayl yaxşı sıxılır.` : `Kiçilmədi, hətta böyüdü! Təkrar yoxdursa, bu üsul işləmir. JPG və MP3 də buna görə az sıxılır: onlar artıq sıxılıb.`) : pk.size ? 'Davam et.' : 'Uzun sıralardan başla.')}`;
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { m = +b.dataset.m; pk.clear(); back = false; draw(); }); el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const i = +b.dataset.i; pk.has(i) ? pk.delete(i) : pk.add(i); back = false; draw(); }); el.querySelector('[data-a]').onclick = () => { R.forEach((_, i) => pk.add(i)); back = false; draw(); }; el.querySelector('[data-o]').onclick = () => { pk.clear(); back = true; draw(); }; };
  draw();
};

// ---------- səhifəni yığ (nəşriyyat) ----------
W.pageLay = el => {
  const B = ['Başlıq', 'Mətn: əvvəli', 'Mətn: davamı', 'Şəkil', 'Şəkilaltı yazı'], Z = ['z1', 'z2', 'z3', 'z4', 'z5']; let put = {}, sel = null, res = null;
  const chk = () => { const at = b => +Object.keys(put).find(z => put[z] === b), e = []; if (at(0) !== 0) e.push('Başlıq səhifənin yuxarısında olmalıdır.'); if (!(at(3) === 2 && at(4) === 3)) e.push('Şəkilaltı yazı şəklin dərhal altında olmalıdır.'); if (at(1) > at(2)) e.push('Mətnin əvvəli davamından əvvəl oxunmalıdır.'); return e; };
  const draw = () => { const full = Object.keys(put).length === 5; el.innerHTML = head('Məktəb qəzetini səhifələ', 'YIĞ') + `<p class="ltx">Hissə seç, sonra səhifədə yerinə toxun.</p><div class="pg6">${Z.map((z, i) => `<button data-z="${i}" class="${z} ${put[i] != null ? 'f f' + put[i] : ''}">${put[i] != null ? (put[i] === 0 ? 'Kompüter günü' : put[i] === 3 ? '' : put[i] === 4 ? 'Məktəbin yeni sinfi' : '<i></i><i></i><i></i><i></i>') : ''}</button>`).join('')}</div><div class="mpc">${B.map((b, i) => Object.values(put).includes(i) ? '' : `<button data-b="${i}" class="${sel === i ? 'pk' : ''}">${b}</button>`).join('')}</div>${full ? '<button class="btn" data-c style="width:100%;margin-top:10px">Çapa göndər</button>' : ''}${msg(res ? (res.length ? 'bad' : 'ok') : '', res ? (res.length ? res.join('<br>') : 'Səhifə çapa hazırdır. Bu işə <b>səhifələmə</b> deyilir. QuarkXPress, Scribus və InDesign bunun üçündür.') : full ? 'Dolu yerə toxunsan, hissə geri qayıdır.' : 'Oxucu gözü yuxarıdan aşağı, soldan sağa gedir.')}`;
    el.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { sel = +b.dataset.b; draw(); }); el.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { const z = +b.dataset.z; res = null; if (put[z] != null) delete put[z]; else if (sel != null) { put[z] = sel; sel = null; } draw(); }); const c = el.querySelector('[data-c]'); if (c) c.onclick = () => { res = chk(); draw(); }; };
  draw();
};

// ---------- bazadan tap (VBİS) ----------
W.dbFind = el => {
  const D = [['Aylin', 10, 91], ['Tural', 11, 78], ['Nuray', 10, 64], ['Kənan', 9, 88], ['Ləman', 11, 95], ['Orxan', 10, 83], ['Səid', 9, 52], ['Günel', 11, 69]], T = [['10-cu sinifdən 80-dən çox bal yığanları tap.', r => r[1] === 10 && r[2] > 80], ['11-ci sinfin bütün şagirdlərini tap.', r => r[1] === 11], ['Sinfindən asılı olmayaraq 90-dan çox yığanları tap.', r => r[2] > 90]]; let q = 0, s = 0, b = 0, so = 0;
  const draw = () => { let R = D.filter(r => (!s || r[1] === s) && r[2] > b); if (so) R = [...R].sort((x, y) => y[2] - x[2]); const W0 = D.filter(T[q][1]), ok = R.length === W0.length && W0.every(r => R.includes(r)); const o = (v, c, t) => `<option value="${v}" ${v === c ? 'selected' : ''}>${t}</option>`;
    el.innerHTML = head('Bazaya sual ver', `${q + 1} / ${T.length}`) + `<p class="q">${T[q][0]}</p><div class="dbf"><label>Sinif<select class="sel" data-s>${o(0, s, 'hamısı')}${[9, 10, 11].map(v => o(v, s, '= ' + v)).join('')}</select></label><label>Bal<select class="sel" data-b>${o(0, b, 'hamısı')}${[60, 70, 80, 90].map(v => o(v, b, '> ' + v)).join('')}</select></label></div><label class="sw" style="margin:10px 0"><input type="checkbox" ${so ? 'checked' : ''}>Bala görə nizamla</label><table class="dt db6"><tr><th>Ad</th><th>Sinif</th><th>Bal</th></tr>${R.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table>${msg(ok ? 'ok' : '', ok ? `Tapıldı: ${R.length} yazı. 8 nəfərdə gözlə də olar, 80 000 nəfərdə isə yalnız VBİS ilə.` : `Bazadan çıxan yazı: ${R.length}. Şərti dəqiqləşdir.`)}${ok ? `<button class="btn" data-n style="margin-top:10px">${q < 2 ? 'Növbəti sorğu' : 'Əvvəldən'}</button>` : ''}`;
    el.querySelector('[data-s]').onchange = e => { s = +e.target.value; draw(); }; el.querySelector('[data-b]').onchange = e => { b = +e.target.value; draw(); }; el.querySelector('input').onchange = e => { so = e.target.checked; draw(); }; const n = el.querySelector('[data-n]'); if (n) n.onclick = () => { q = (q + 1) % 3; s = b = 0; draw(); }; };
  draw();
};

// ---------- itmiş uzantı ----------
W.extFix = el => {
  const F = [['mahni', 'İçində: 3 dəqiqə 20 saniyə səs', 'wav mp3 au aiff midi', 'səs'], ['referat', 'İçində: 4 səhifə mətn, başlıqlar', 'doc docx txt', 'mətn'], ['usaqliq', 'İçində: 1200 × 800 piksel', 'bmp jpg jpeg png odg wmf tiff gif ai cdr', 'qrafik'], ['ders5', 'İçində: 12 slayd', 'ppt pptx', 'təqdimat'], ['oyun', 'İçində: prosessor üçün əmrlər', 'exe bat', 'icra'], ['toy', 'İçində: hərəkətli şəkil və səs', 'avi mpg flv mp4', 'video']], A = F.map(f => f[2].split(' ')); let v = F.map(() => ''), r = F.map(() => 0);
  const own = x => A.findIndex(a => a.includes(x));
  const draw = () => { const k = r.filter(x => x === 1).length; el.innerHTML = head('İtmiş uzantılar', `${k} / 6`) + `<p class="ltx">Faylların uzantısı silinib və açılmırlar. İçinə baxıb uzantını özün yaz.</p><div class="xf6">${F.map((f, i) => `<div class="${r[i] === 1 ? 'ok' : r[i] === -1 ? 'bad' : ''}"><label><b>${f[0]}.</b><input data-i="${i}" maxlength="4" autocapitalize="off" autocomplete="off" spellcheck="false" aria-label="${f[0]} faylının uzantısı" placeholder="???" value="${X(v[i])}" ${r[i] === 1 ? 'disabled' : ''}></label><small>${r[i] === 1 ? `Açıldı: ${f[3]} faylı. Başqa variantlar: ${A[i].filter(x => x !== v[i]).slice(0, 3).join(', ')}` : r[i] === -1 ? (own(v[i]) >= 0 ? `.${X(v[i])} ${F[own(v[i])][3]} faylıdır. ${f[1]}.` : `.${X(v[i])} cədvəldə yoxdur. ${f[1]}.`) : f[1]}</small></div>`).join('')}</div>${k === 6 ? msg('ok', 'Hamısı açıldı. Sistem hansı proqramı işə salacağını uzantıdan bilir.') : '<button class="btn" data-c style="width:100%;margin-top:10px">Faylları aç</button>'}`;
    const c = el.querySelector('[data-c]'), go = () => { r = v.map((x, i) => r[i] === 1 ? 1 : !x ? 0 : A[i].includes(x) ? 1 : -1); draw(); }; if (c) c.onclick = go; el.querySelectorAll('input').forEach(n => { n.oninput = () => v[+n.dataset.i] = n.value = n.value.toLowerCase().replace(/[^a-z0-9]/g, ''); n.onkeydown = e => { if (e.key === 'Enter') go(); }; }); };
  draw();
};

// ---------- maşın dilində bir hərf yaz ----------
W.byteWrite = el => {
  const T = ['A', 'B', 'K']; let q = 0, b = [0, 1, 0, 0, 0, 0, 0, 0], n = 0; const V = [128, 64, 32, 16, 8, 4, 2, 1];
  const draw = () => { const s = b.reduce((a, x, i) => a + x * V[i], 0), ch = s > 32 && s < 127 ? String.fromCharCode(s) : '', ok = ch === T[q], t = T[q].charCodeAt(0); el.innerHTML = head('Maşın dilində yaz', `${q + 1} / ${T.length}`) + `<p class="ltx">Prosessora «${T[q]}» hərfini ötür. Kodu ${t}-dir, 0 və 1-ləri özün düz.</p><div class="by6">${b.map((x, i) => `<button data-i="${i}" class="${x ? 'on' : ''}" aria-label="${V[i]} mərtəbəsi: ${x}"><small>${V[i]}</small>${x}</button>`).join('')}</div><p class="by6r">${s}${ch ? ` = «${X(ch)}»` : ''}</p>${msg(ok ? 'ok' : '', ok ? (q === 2 ? 'Üç hərf üçün 24 rəqəm düzdün. Pythonda bu, <b>print("ABK")</b> deməkdir. Yüksək səviyyəli dillər buna görə var.' : 'Prosessor anladı.') : `Cəm ${s < t ? 'azdır' : 'çoxdur'}: ${t} lazımdır.`)}${ok ? `<button class="btn" data-n style="margin-top:10px">${q < 2 ? 'Növbəti hərf' : 'Əvvəldən'}</button>` : ''}`;
    el.querySelectorAll('[data-i]').forEach(x => x.onclick = () => { b[+x.dataset.i] ^= 1; n++; draw(); }); const g = el.querySelector('[data-n]'); if (g) g.onclick = () => { q = (q + 1) % 3; b = [0, 1, 0, 0, 0, 0, 0, 0]; draw(); }; };
  draw();
};

// ---------- hansı tərcümə üsulu qazanır ----------
W.runRace = el => {
  el.innerHTML = head('Neçə dəfə işə salacaqsan?', 'MÜQAYİSƏ') + `<p class="ltx">Şərti proqram: tərcüməsi 6 saniyə, icrası 1 saniyə çəkir.</p><label class="ltx">İşə salma sayı: <b></b><input type="range" min="1" max="10" value="1" style="width:100%"></label><div class="rr6"></div><div class="msg"></div>`;
  const g = s => el.querySelector(s), r = g('input'), seg6 = (n, once) => Array.from({ length: n }, (_, i) => `${!once || !i ? '<i class="t" style="flex:6"></i>' : ''}<i class="x" style="flex:1"></i>`).join('');
  const draw = () => { const n = +r.value, a = 7 * n, c = 6 + n; g('.ltx b').textContent = n; g('.rr6').innerHTML = [['İnterpretator', a, 0], ['Kompilyator', c, 1]].map(([t, s, o]) => `<div><span>${t}<b>${s} san</b></span><div style="width:${s / 70 * 100}%">${seg6(n, o)}</div></div>`).join('') + '<small><i class="t"></i> tərcümə <i class="x"></i> icra</small>'; g('.msg').innerHTML = n === 1 ? 'Bir dəfəlik fərq yoxdur. Sayı artır.' : `İnterpretator hər dəfə yenidən tərcümə edir: ${n} × 7 = ${a} san. Kompilyator bir dəfə tərcümə edib faylda saxlayır: 6 + ${n} = ${c} san. Buna görə hazır proqramlar adətən kompilyasiya olunur, öyrənəndə isə interpretator rahatdır.`; };
  r.oninput = draw; draw();
};
}
