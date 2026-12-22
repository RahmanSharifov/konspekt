// ===== Python Dərs 3: while, break, continue =====
{
const { codeTask } = window.KP;
const X = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
const msg = (c, t) => `<div class="msg ${c}">${t}</div>`, code = s => `<pre class="pyc">${PY.hl(s)}</pre>`;
const outOf = r => r.rt.out.filter(x => x.t === 'o').map(x => x.s).join('').trim();
const nxt = (q, n) => `<button class="btn" data-n style="margin-top:10px">${q < n - 1 ? 'Növbəti' : 'Əvvəldən'}</button>`;
const KEYS = ['while ', 'if ', ':', ['    ', '⇥', 'İçəri çək'], ['<', '⇤', 'Geri çək'], 'break', 'continue', 'print(', '%', '//', '=='];
const t1 = A => A.map(([i, o]) => ({ inp: String(i).split(' '), out: String(o) }));
const row = (l, h = '') => `<code>${'&nbsp;'.repeat(/^ */.exec(l)[0].length)}${PY.hlLine(l.trim())}</code>${h}`;

// ---------- sirli açılış ----------
W.mysteryP3 = el => {
  el.classList.add('mys'); const G = ['Kompüter 3-dən sonrakını bilmir', 'n heç vaxt azalmır', 'Ekran xarabdır']; let k = 0;
  const draw = () => { const g = LS.get('kp_mysp3'); el.innerHTML = `<p class="mys1">Raket buraxılır. Proqram 3, 2, 1, Start yazmalı idi. Ekrana bax:</p><div class="rk3"><pre></pre><svg viewBox="0 0 60 90" aria-hidden="true"><path d="M30 4c12 12 15 30 13 50H17C15 34 18 16 30 4z" fill="#e8ebff"/><circle cx="30" cy="30" r="6" fill="#3a49ff"/><path d="M17 42 6 62l12-6zM43 42l11 20-12-6z" fill="#ff7a59"/></svg></div><p class="mys2">Raket niyə qalxmır?</p><div class="myso">${G.map((t, i) => `<button data-i="${i}" class="${g === i ? 'on' : ''}">${t}</button>`).join('')}</div>${g == null ? '' : '<p class="mys3">Yadda saxladım. Dərsin sonunda raketi özün buraxacaqsan.</p>'}`; el.querySelector('pre').textContent = '3 '.repeat(k); el.querySelectorAll('button').forEach(b => b.onclick = () => { LS.set('kp_mysp3', +b.dataset.i); draw(); }); };
  draw(); k = 6; const t = setInterval(() => { if (!el.isConnected || k > 47) return clearInterval(t); k++; const p = el.querySelector('pre'); if (p) p.textContent = '3 '.repeat(k); }, 160); el.querySelector('pre').textContent = '3 '.repeat(k);
};
W.mysteryP3End = el => { el.innerHTML = '<div class="ct3"></div><div class="rk3 end" hidden></div>'; const R = el.querySelector('.rk3');
  codeTask(el.querySelector('.ct3'), 'Raketi burax', 'SİRRİN AÇILIŞI', [{ q: 'Ekranda 3, 2, 1, Start olmalıdır. Proqram isə 3-də ilişib.', start: 'n = 3\nwhile n > 0:\n    print(n)\nprint("Start")', tests: [{ out: '3\n2\n1\nStart' }], need: [/while/, 'while dövrü qalsın.'], tip: 'Dövrün içində n hər dəfə 1 azalmalıdır: n = n - 1', ok: 'Raket qalxdı! n dəyişmirdi, ona görə <code>n &gt; 0</code> həmişə doğru qalırdı.' }], { keys: ['n', '=', '-', '1', ['    ', '⇥', 'İçəri çək'], ['<', '⇤', 'Geri çək']], done: () => { R.hidden = false; R.innerHTML = '<svg viewBox="0 0 60 90" class="fly" aria-hidden="true"><path d="M30 4c12 12 15 30 13 50H17C15 34 18 16 30 4z" fill="#e8ebff"/><circle cx="30" cy="30" r="6" fill="#3a49ff"/><path d="M17 42 6 62l12-6zM43 42l11 20-12-6z" fill="#ff7a59"/><path d="M22 56h16l-8 30z" fill="#ffc531"/></svg>'; } }); };

// ---------- niyə dövr? ----------
W.loopWhy = el => {
  let n = 5; el.innerHTML = head('Dövr olmasaydı…', 'TƏCRÜBƏ') + `<label>1-dən <b data-v></b>-ə qədər çap et<input type="range" min="0" max="4" value="0" aria-label="n"></label><div class="lw3"><div><small>Dövrsüz</small><b data-a></b><pre class="pyc" data-p></pre></div><div><small>while ilə</small><b data-b></b><pre class="pyc" data-w></pre></div></div><div class="msg" data-m></div>`; const g = s => el.querySelector(s), N = [5, 10, 100, 1000, 1000000];
  const upd = () => { g('[data-v]').textContent = n.toLocaleString('ru'); g('[data-a]').textContent = n.toLocaleString('ru') + ' sətir'; g('[data-b]').textContent = '4 sətir'; g('[data-p]').innerHTML = PY.hl([1, 2, 3, 4].map(i => `print(${i})`).join('\n')) + '\n…\n' + PY.hl(`print(${n})`); g('[data-w]').innerHTML = PY.hl(`i = 1\nwhile i <= ${n}:\n    print(i)\n    i = i + 1`); g('[data-m]').textContent = n === 5 ? 'Sürüşdür və iki tərəfi müqayisə et.' : n < 1000000 ? 'Soldakı uzanır, sağdakında yalnız bir ədəd dəyişir.' : 'Bir milyon print yazmaq bir neçə həftə çəkərdi. while ilə yenə 4 sətirdir.'; };
  g('input').oninput = e => { n = N[+e.target.value]; upd(); }; upd();
};

// ---------- dövrü köklə ----------
W.whileTune = el => {
  const T = [['1 2 3 4 5 6', ''], ['2 4 6 8 10', 'Addım 2-dir.'], ['9 6 3 0', 'Geriyə sayanda işarə &gt; və ya &gt;= olur, dəyişən isə azalır.']], O = ['<', '<=', '>', '>=']; let q = 0, s = [1, '<=', 3, 1];
  const draw = () => { const r = PY.run(`i = ${s[0]}\nwhile i ${s[1]} ${s[2]}:\n    print(i, end=" ")\n    i = i ${s[3] < 0 ? '-' : '+'} ${Math.abs(s[3])}`), inf = r.err, o = outOf(r), ok = !inf && o === T[q][0]; const N = [...Array(13).keys()], sel = (k, A, f = x => x) => `<select class="sel" data-s="${k}" aria-label="${['başlanğıc', 'işarə', 'hədd', 'addım'][k]}">${A.map(a => `<option value="${X(a)}" ${String(a) === String(s[k]) ? 'selected' : ''}>${X(f(a))}</option>`).join('')}</select>`;
    el.innerHTML = head('Dövrü köklə', `${q + 1} / 3`) + `<div class="cto"><small>Ekranda bu alınmalıdır</small><pre>${T[q][0]}</pre></div><div class="tn3"><div><small>başlanğıc</small><span>i = ${sel(0, N)}</span></div><div><small>şərt</small><span>while i ${sel(1, O)} ${sel(2, N)}:</span></div><div class="in"><span>print(i)</span></div><div class="in"><small>dəyişmə</small><span>i = i ${sel(3, [-3, -2, -1, 1, 2, 3], a => (a < 0 ? '- ' : '+ ') + Math.abs(a))}</span></div></div><div class="cto ${ok ? '' : 'er'}"><small>Səndə alınan</small><pre>${inf ? o.slice(0, 26) + '…' : o || '(heç nə)'}</pre></div>${ok || inf || !o ? msg(ok ? 'ok' : 'bad', ok ? 'Alındı. ' + (T[q][1] || 'Başlanğıc, şərt və dəyişmə: hər while bu üç hissədən ibarətdir.') : inf ? '<b>Sonsuz dövr!</b> i şərtdən uzaqlaşır, ona görə şərt heç vaxt yanlış olmur.' : 'Şərt elə başdan yanlışdır, dövr bir dəfə də işləmədi.') : ''}${ok ? nxt(q, 3) : ''}`;
    el.querySelectorAll('[data-s]').forEach(b => b.onchange = () => { const k = +b.dataset.s; s[k] = k === 1 ? b.value : +b.value; draw(); }); const n = el.querySelector('[data-n]'); if (n) n.onclick = () => { q = (q + 1) % 3; s = [1, '<=', 3, 1]; draw(); }; };
  draw();
};

// ---------- cədvəli özün doldur ----------
window.KP.traceFill = (el, T) => {
  let q = 0, V = {}, r = 0;
  const draw = () => { const [c, H, A, why] = T[q], g = (i, j) => (V[i + '' + j] ?? '').trim(), ok = A.every((a, i) => a.every((x, j) => g(i, j) === String(x))); el.innerHTML = head('İzləmə cədvəlini özün doldur', `${q + 1} / 2`) + code(c) + `<table class="dt tf3"><tr><th>Təkrar</th>${H.map(h => `<th>${h}</th>`).join('')}</tr>${A.map((a, i) => `<tr><td>${i + 1}</td>${a.map((x, j) => `<td><input class="sel ${r && g(i, j) !== String(x) ? 'no' : r ? 'ok' : ''}" data-c="${i}${j}" value="${X(V[i + '' + j] ?? '')}" inputmode="numeric" autocomplete="off" aria-label="${i + 1}-ci təkrar, ${H[j]}"></td>`).join('')}</tr>`).join('')}</table><p class="ltx">Hər təkrarın <b>sonundakı</b> qiyməti yaz.</p><button class="btn" data-k style="width:100%">Yoxla</button>${r ? msg(ok ? 'ok' : 'bad', ok ? why : 'Qırmızı xanalara bax. Hər sətir əvvəlki sətrin qiymətlərindən başlayır.') : ''}${r && ok ? nxt(q, 2) : ''}`;
    el.querySelectorAll('[data-c]').forEach(i => i.oninput = () => { V[i.dataset.c] = i.value; i.classList.remove('no', 'ok'); }); el.querySelector('[data-k]').onclick = () => { r = 1; draw(); }; const n = el.querySelector('[data-n]'); if (n) n.onclick = () => { q = 1 - q; V = {}; r = 0; draw(); }; };
  draw();
};
W.traceFill = el => window.KP.traceFill(el, [['s = 0\ni = 1\nwhile i <= 4:\n    s = s + i\n    i = i + 1\nprint(s)', ['s', 'i'], [[1, 2], [3, 3], [6, 4], [10, 5]], 'i = 5 olanda şərt yanlışdır, dövr bitir. Ekranda 10.'], ['a = 20\nb = 0\nwhile a > 3:\n    a = a // 2\n    b = b + 1\nprint(b)', ['a', 'b'], [[10, 1], [5, 2], [2, 3]], '5 // 2 = 2. a = 2 olanda dövr bitir. Ekranda 3.']]);
W.sumTask = el => codeTask(el, 'Dövrü özün yaz', '', [
  { q: '1-dən n-ə qədər ədədlərin cəmini tap.', start: 'n = int(input())\n', tests: t1([[4, 10], [10, 55], [1, 1]]), need: [/while/, 'while ilə et.'], tip: 's = 0, i = 1. Dövrdə: s = s + i, sonra i = i + 1', ok: '4, 10 və 1 ilə yoxladım, düzdür.' },
  { q: '1-dən n-ə qədər neçə ədəd 3-ə bölünür? while və if ilə say.', start: 'n = int(input())\n', tests: t1([[10, 3], [2, 0], [30, 10]]), need: [/while/, 'while ilə et.'], tip: 'if i % 3 == 0: c = c + 1. i = i + 1 isə if-dən kənarda olmalıdır.', ok: 'Düzdür. Say dövrdən əvvəl 0-dan başlayır.' }], { keys: KEYS });

// ---------- günahkar sətir ----------
W.infLine = el => {
  const T = [['x = 1\nwhile x < 10:\n    print(x)\n    x = x - 1', 3, 'x azalır: 1, 0, −1… 10-a heç vaxt çatmır. x = x + 1 olmalıdır.'], ['x = 1\nwhile x < 10:\n    print(x)\nx = x + 1', 3, 'Bu sətir içəri çəkilməyib, ona görə dövrə aid deyil və növbə ona heç çatmır.'], ['x = 1\nwhile x != 10:\n    print(x)\n    x = x + 2', 1, 'x: 1, 3, 5, 7, 9, 11… 10-un üstündən keçir. x &lt; 10 yazmaq daha etibarlıdır.']]; let q = 0, m = null;
  const draw = () => { const [c, a, why] = T[q], ok = m === a; el.innerHTML = head('Dövr dayanmır: günahkar sətri tap', `${q + 1} / 3`) + `<div class="cpu2">${c.split('\n').map((l, i) => `<button data-i="${i}" class="${m === i ? (ok ? 'dn' : 'wr') : ''}" ${ok ? 'disabled' : ''}><em>${m === i && ok ? '✓' : ''}</em>${row(l)}</button>`).join('')}</div>${m == null ? msg('', 'Sətrə toxun.') : msg(ok ? 'ok' : 'bad', ok ? why : 'Bu sətir günahkar deyil. x-in qiymətini bir neçə təkrar üçün yaz və şərtə bax.')}${ok ? nxt(q, 3) : ''}`;
    el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { m = +b.dataset.i; draw(); }); const n = el.querySelector('[data-n]'); if (n) n.onclick = () => { q = (q + 1) % 3; m = null; draw(); }; };
  draw();
};

// ---------- mahnı siyahısı: fikir ----------
W.playlist = el => {
  const T = ['Mahnı 1', 'Reklam', 'Mahnı 2', 'Mahnı 3', 'Reklam', 'Mahnı 4']; let S, end; const nw = () => { S = []; end = 0; }; nw();
  const draw = () => { const i = S.length, l = S.at(-1), over = end || i === T.length; el.innerHTML = head('Mahnı siyahısı bir dövrdür', 'TOXUN') + `<ol class="pl3">${T.map((t, k) => `<li class="${k === i && !over ? 'now' : ''} ${S[k] || (end ? 'n' : '')}"><span>${t}</span><em>${{ p: 'çalındı', c: 'atlandı', b: 'söndürüldü' }[S[k]] || (end ? 'növbə çatmadı' : k === i ? 'indi' : '')}</em></li>`).join('')}</ol>${over ? '<button class="btn g" data-r>Yenidən</button>' : '<div class="pb3"><button data-a="p">▶<small>Dinlə</small></button><button data-a="c" class="c">⏭<small>Keç</small></button><button data-a="b" class="b">⏹<small>Söndür</small></button></div>'}${msg(l === 'b' ? 'bad' : l ? 'ok' : '', l === 'b' ? '<b>break</b>: siyahı bitdi. Qalan mahnılara növbə çatmadı.' : over ? 'Siyahı özü bitdi. Bir də yoxla: bu dəfə ortada söndür.' : l === 'c' ? '<b>continue</b>: yalnız bu atlandı, siyahı davam edir.' : l ? 'Çalındı, növbəti gəldi. Reklam gələndə nə edirsən?' : 'Reklamı keç, bezəndə söndür.')}`;
    el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { S.push(b.dataset.a); if (b.dataset.a === 'b') end = 1; draw(); }); const r = el.querySelector('[data-r]'); if (r) r.onclick = () => { nw(); draw(); }; };
  draw();
};

// ---------- hara tullanır? ----------
const jump = window.KP.jump = (el, op, F = 0) => {
  const src = F ? `for i in range(1, 6):\n    if i == 3:\n        ${op}\n    print(i)\nprint("son")` : `i = 0\nwhile i < 5:\n    i = i + 1\n    if i == 3:\n        ${op}\n    print(i)\nprint("son")`, L = src.split('\n'), H = 38, [cW, cI, cF, cO, cP, cE] = F ? [0, -9, 1, 2, 3, 4] : [1, 2, 3, 4, 5, 6]; let rt, ar, C, m, tm, sk;
  const nw = () => { clearInterval(tm); tm = 0; rt = new PY.Runtime(src, []); ar = null; C = {}; sk = 0; m = ['', `i = 3 olanda <b>${op}</b> işləyəcək. Proqram hara tullanacaq?`]; };
  const step = () => { const p = rt.cur; rt.step(); const n = rt.cur, i = Number(rt.G.get('i') ?? 0); ar = null; if (p === cW) sk = 0;
    if (p === cO) { ar = [cO, op === 'break' ? cE : cW, op]; C[i] = 's'; sk = 1; if (op === 'break') { C[4] = C[5] = 'n'; m = ['bad', '<b>break</b>: dövrdən çıxdı, birbaşa print("son") sətrinə düşdü. 4 və 5-ə növbə çatmadı.']; } else m = ['ok', F ? '<b>continue</b>: print(3) atlandı, amma dövr bitmədi. Yuxarı qayıtdı, for özü növbəti ədədi, 4-ü götürəcək.' : '<b>continue</b>: print(3) atlandı, amma dövr bitmədi. Yuxarı qayıtdı, növbə 4-dədir.']; }
    else if (p === cP) { C[i] = 'k'; ar = [cP, cW, '']; m = ['', `${i} çap olundu. Gövdə bitdi, yuxarı qayıdır.`]; } else if (p === cF) m = ['', i === 3 ? 'i == 3 doğrudur. İndi diqqətlə bax.' : `i == 3 yanlışdır (i = ${i}), adi qaydada davam.`]; else if (p === cW) m = ['', F ? (n === cE ? 'Ədədlər bitdi, dövr özü dayandı.' : `for növbəti ədədi götürdü: i = ${i}.`) : n === cE ? 'Şərt yanlış oldu, dövr özü bitdi.' : `Şərt: ${i} &lt; 5 doğrudur, içəri girir.`]; else if (p === cI) m = ['', `i indi ${i}-dir.`]; else if (p === cE) m = ['ok', op === 'break' ? 'Ekranda: <b>1 2 son</b>. break-dən sonra dövr yoxdur.' : 'Ekranda: <b>1 2 4 5 son</b>. Yalnız 3 çatışmır.']; };
  const arrow = ([a, b, k]) => { const y = a * H + H / 2, z = b * H + H / 2, c = k === 'break' ? '#ff6b4a' : k ? '#1fa98c' : '#8f99c7'; return `<svg class="ja3" viewBox="0 0 64 ${L.length * H}" height="${L.length * H}" aria-hidden="true"><path d="M4 ${y} C62 ${y} 62 ${z} 14 ${z}" fill="none" stroke="${c}" stroke-width="${k ? 4 : 2.5}"/><path d="M4 ${z}l12-7v14z" fill="${c}"/></svg>`; };
  const draw = () => { el.innerHTML = head(op === 'break' ? 'break hara aparır?' : 'continue hara aparır?', 'ANİMASİYA') + `<div class="jm3"><div class="jl3">${L.map((l, i) => `<div class="${rt.cur === i && !rt.done ? 'on' : ''} ${i === cO ? op : ''} ${sk && (i === cP || (op === 'break' && i >= cW && i < cO)) ? 'sk' : ''}">${row(l)}</div>`).join('')}</div>${ar ? arrow(ar) : ''}</div><div class="jc3">${[1, 2, 3, 4, 5].map(i => `<span class="${C[i] || ''}">${i}</span>`).join('')}</div>${msg(m[0], m[1])}<div class="row" style="margin-top:10px"><button class="btn g" data-r>Əvvəldən</button><button class="btn g" data-p ${rt.done ? 'disabled' : ''}>${tm ? 'Dayan' : 'Oynat'}</button><button class="btn" data-s style="flex:1" ${rt.done ? 'disabled' : ''}>Addım</button></div>`;
    const g = s => el.querySelector(s); g('[data-r]').onclick = () => { nw(); draw(); }; g('[data-s]').onclick = () => { clearInterval(tm); tm = 0; step(); draw(); }; g('[data-p]').onclick = () => { if (tm) { clearInterval(tm); tm = 0; } else tm = setInterval(() => { if (!el.isConnected || rt.done) { clearInterval(tm); tm = 0; if (el.isConnected) draw(); return; } step(); draw(); }, 1100); draw(); }; };
  nw(); draw();
};
W.jumpBreak = el => jump(el, 'break');
W.jumpCont = el => jump(el, 'continue');

// ---------- ekranda nə qalır? ----------
window.KP.bcScreen = (el, T) => {
  let q = 0, S = new Set(), r = 0;
  const draw = () => { const A = new Set(outOf(PY.run(T[q][0])).split('\n').map(Number)), bad = i => A.has(i) !== S.has(i), ok = [1, 2, 3, 4, 5, 6, 7, 8].every(i => !bad(i)); el.innerHTML = head('Ekranda hansı ədədlər çıxacaq?', `${q + 1} / 4`) + code(T[q][0]) + `<p class="ltx">Çıxacaq ədədlərə toxun:</p><div class="bs3">${[1, 2, 3, 4, 5, 6, 7, 8].map(i => `<button data-i="${i}" class="${S.has(i) ? 'on' : ''} ${r && bad(i) ? 'bad' : ''}">${i}</button>`).join('')}</div><button class="btn" data-c style="width:100%;margin-top:10px">Yoxla</button>${r ? msg(ok ? 'ok' : 'bad', ok ? T[q][1] : 'Qırmızı ədədlərə bir də bax: həmin təkrarda print-ə növbə çatır?') : ''}${r && ok ? nxt(q, 4) : ''}`;
    el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const i = +b.dataset.i; S.has(i) ? S.delete(i) : S.add(i); r = 0; draw(); }); el.querySelector('[data-c]').onclick = () => { r = 1; draw(); }; const n = el.querySelector('[data-n]'); if (n) n.onclick = () => { q = (q + 1) % 4; S = new Set(); r = 0; draw(); }; };
  draw();
};
const B = (c, o) => `i = 0\nwhile i < 8:\n    i = i + 1\n    if ${c}:\n        ${o}\n    print(i)`;
W.bcScreen = el => window.KP.bcScreen(el, [[B('i == 5', 'break'), '5-də dövr bitdi. 5 özü də çıxmadı, çünki print aşağıdadır.'], [B('i == 5', 'continue'), 'Yalnız 5 atlandı, dövr sona qədər getdi.'], [B('i % 2 == 0', 'continue'), 'Hər cüt ədəd atlandı, təklər qaldı.'], ['i = 0\nwhile i < 8:\n    i = i + 1\n    print(i)\n    if i == 5:\n        break', 'print break-dən yuxarıdadır, ona görə 5 çap olunub, sonra çıxıb.']]);
const RD = 's = 0\nwhile True:\n    n = int(input())\n    if n == 0:\n        break\n    s = s + n\nprint(s)';
W.bcTask = el => codeTask(el, 'break və continue ilə yaz', '', [
  { q: '0 yazılana qədər ədədləri topla. ??? yerinə nə yazılmalıdır?', start: RD.replace('break', '???'), tests: t1([['4 7 0', 11], ['0', 0], ['10 -3 5 0', 12]]), tip: '0 gələndə dövr tam bitməlidir.', ok: 'break. 0 gəldi, dövr bitdi, cəm çap olundu.' },
  { q: 'İndi yalnız cüt ədədləri topla: tək ədəd gələndə continue ilə keç.', start: RD, tests: t1([['4 3 6 0', 10], ['1 5 0', 0], ['2 2 0', 4]]), need: [/continue/, 'Nəticə düzdür. İndi continue ilə yaz.'], tip: 's = s + n sətrindən əvvəl: if n % 2 == 1: continue', ok: 'Tək ədəd toplanmadan keçildi, proqram isə növbəti ədədi soruşdu.' },
  { q: '3-dən başqa hamısı çıxmalıdır, amma proqram ilişir. Düzəlt, continue qalsın.', start: 'i = 0\nwhile i < 5:\n    if i == 3:\n        continue\n    print(i)\n    i = i + 1', tests: [{ out: '0\n1\n2\n4' }], need: [/continue/, 'continue qalmalıdır.'], tip: 'i = 3 olanda i = i + 1-ə növbə çatmır. continue-dan əvvəl də i-ni artır.', ok: 'continue aşağıdakı hər şeyi atlayır, o cümlədən i = i + 1-i. Ona görə i əvvəlcədən artmalıdır.' }], { keys: KEYS });

W.solveP3 = el => codeTask(el, 'Özün yaz, proqram yoxlasın', '', [
  { q: 'Parol 1234-dür. Düz yazılana qədər soruş, sonda cəhdlərin sayını çap et.', start: 'c = 0\n', tests: t1([['1111 1234', 2], ['1234', 1], ['5 6 7 1234', 4]]), need: [/while/, 'while ilə et.'], tip: 'while True: n = int(input()), c = c + 1, n == 1234 olanda break', ok: 'Neçə cəhd olacağını əvvəlcədən bilmirdik. while məhz bunun üçündür.' },
  { q: 'Ədədin ən böyük rəqəmini tap.', start: 'n = int(input())\nm = 0\n', tests: t1([[3827, 8], [5, 5], [9012, 9], [111, 1]]), tip: 'Dövrdə r = n % 10. r > m olsa, m = r. Sonra n = n // 10', ok: 'Rəqəmləri sağdan sola bir-bir ayırdın.' },
  { q: 'Neçə dəfə 2-yə bölsək, ədəd tək olar? Məsələn: 40 → 20 → 10 → 5, cavab 3.', start: 'n = int(input())\n', tests: t1([[40, 3], [7, 0], [64, 6], [12, 2]]), tip: 'while n % 2 == 0: n = n // 2, c = c + 1', ok: 'Şərt birbaşa məsələnin özündən gəldi: ədəd cüt olduqca böl.' }], { keys: KEYS });
}
