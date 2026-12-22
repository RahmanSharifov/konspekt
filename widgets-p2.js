// ===== Python Dərs 2: if – elif – else =====
{
const { codeTask } = window.KP;
const X = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
const msg = (c, t) => `<div class="msg ${c}">${t}</div>`, code = s => `<pre class="pyc">${PY.hl(s)}</pre>`;
const outOf = r => r.rt.out.filter(x => x.t === 'o').map(x => x.s).join('').trim();
const nxt = (q, n) => `<button class="btn" data-n style="margin-top:10px">${q < n - 1 ? 'Növbəti' : 'Əvvəldən'}</button>`;
const bt = v => v ? '<span class="p2t">True</span>' : '<span class="p2f">False</span>';
const KEYS = ['if ', 'elif ', 'else:', ':', ['    ', '⇥', 'İçəri çək'], ['<', '⇤', 'Geri çək'], 'print(', '"', '%', '==', 'and ', 'or '];

// ---------- sirli açılış ----------
const BAD = 'bal = int(input())\nif bal > 30:\n    print(3)\nelif bal > 60:\n    print(4)\nelif bal > 80:\n    print(5)\nelse:\n    print(2)';
W.mysteryP2 = el => {
  el.classList.add('mys'); const G = ['Bal səhv daxil edilib', 'Proqram 95-ə çatmamış dayanır', 'Kompüter 95-i kiçik sayır'];
  const draw = () => { const g = LS.get('kp_mysp2'); el.innerHTML = `<p class="mys1">Məktəbin yeni proqramı bala görə qiymət yazır. Bu gün belə bir siyahı çıxıb:</p><div class="chk"><p><span>Aysel, 25 bal</span><span>2</span></p><p><span>Murad, 45 bal</span><span>3</span></p><p class="sm"><span>Leyla, 95 bal</span><span>3</span></p></div><p class="mys2">Leyla 5 almalı idi. Səncə, nə baş verib?</p><div class="myso">${G.map((t, i) => `<button data-i="${i}" class="${g === i ? 'on' : ''}">${t}</button>`).join('')}</div>${g == null ? '' : '<p class="mys3">Yadda saxladım. Dərsin sonunda Leylanın qiymətini özün düzəldəcəksən.</p>'}`; el.querySelectorAll('button').forEach(b => b.onclick = () => { LS.set('kp_mysp2', +b.dataset.i); draw(); }); };
  draw();
};
W.mysteryP2End = el => codeTask(el, 'Leylanın qiymətini düzəlt', 'SİRRİN AÇILIŞI', [{ q: '80-dən çox bal 5, 60-dan çox 4, 30-dan çox 3, qalanı 2 olmalıdır.', start: BAD, tests: [['95', 5], ['70', 4], ['45', 3], ['25', 2], ['81', 5], ['80', 4], ['60', 3], ['30', 2]].map(([a, b]) => ({ inp: [a], out: String(b) })), tip: '95 həm 30-dan, həm 60-dan, həm də 80-dən böyükdür. Bəs hansı şərt birinci yoxlanır?', ok: 'Leylanın qiyməti 5 oldu. 95 &gt; 30 da doğrudur, ona görə proqram birinci pillədə dayanırdı. <b>&gt;</b> ilə yazanda ən böyük həddən başlamaq lazımdır.' }], { keys: KEYS });

// ---------- yalnız True olanlar ----------
W.boolGrid = el => {
  const T = [['7 > 3', '5 == 7', '4 != 4', '2 + 2 == 4', '"a" == "A"', '10 / 2 == 5', '3 == "3"', '9 % 3 == 0', '1 > 1'], ['int("7") == 7', '8 // 3 == 2', '5.0 == 5', '-4 > -2', '"7" == 7', '17 % 5 != 2', '"ok" != "OK"', '6 >= 6', 'abs(-3) == -3']]; let q = 0, S = new Set(), r = 0;
  const draw = () => { const V = T[q].map(e => PY.evalExpr(e).v), ok = V.every((v, i) => v === S.has(i)), miss = V.filter((v, i) => v && !S.has(i)).length; el.innerHTML = head('Yalnız True olanları yandır', `${q + 1} / 2`) + `<div class="bg2">${T[q].map((e, i) => `<button data-i="${i}" class="${S.has(i) ? 'on' : ''} ${r && S.has(i) && !V[i] ? 'bad' : ''}"><code>${X(e)}</code></button>`).join('')}</div><button class="btn" data-c style="width:100%;margin-top:10px">Yoxla</button>${r ? msg(ok ? 'ok' : 'bad', ok ? (q ? 'Hamısı düzdür. 5.0 və 5 bərabərdir, amma "7" mətndir, 7 isə ədəddir.' : 'Hamısı düzdür. 3 == "3" False-dur: biri ədəd, o biri mətndir.') : `${V.some((v, i) => !v && S.has(i)) ? 'Qırmızı olanlar False verir. ' : ''}${miss ? `Hələ ${miss} dənə True sönülü qalıb.` : ''}`) : ''}${r && ok ? nxt(q, 2) : ''}`;
    el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const i = +b.dataset.i; S.has(i) ? S.delete(i) : S.add(i); r = 0; draw(); }); el.querySelector('[data-c]').onclick = () => { r = 1; draw(); }; const n = el.querySelector('[data-n]'); if (n) n.onclick = () => { q = 1 - q; S = new Set(); r = 0; draw(); }; };
  draw();
};

// ---------- lampalar ----------
W.lamps = el => {
  const T = [[['x > 3', 'x <= 8', 'x != 6', 'x % 2 == 0'], '4 və ya 8'], [['x >= 10', 'x < 16', 'x % 3 == 0', 'x != 12'], 'yalnız 15'], [['x // 4 == 2', 'x % 4 == 1', 'x > 0', 'x != 10'], 'yalnız 9: 9 = 4 · 2 + 1']]; let q = 0, x = 0;
  const draw = () => { const V = T[q][0].map(e => PY.evalExpr(e.replace('x', x)).v), n = V.filter(Boolean).length; el.innerHTML = head('Dörd lampanı birdən yandır', `${q + 1} / 3`) + `<div class="lm2">${T[q][0].map((e, i) => `<div class="${V[i] ? 'on' : ''}"><svg viewBox="0 0 40 48" aria-hidden="true"><path d="M20 3a14 14 0 0 0-8 25.500V34h16v-5.500A14 14 0 0 0 20 3z"/><path class="b" d="M14 38h12M16 43h8"/></svg><code>${X(e)}</code></div>`).join('')}</div><div class="lmx"><button class="btn g" data-d="-1" aria-label="Azalt">−</button><b>x = ${x}</b><button class="btn g" data-d="1" aria-label="Artır">+</button></div>${msg(n === 4 ? 'ok' : '', n === 4 ? `x = ${x} bütün şərtləri ödəyir. Mümkün cavab: ${T[q][1]}.` : `${n} lampa yanır. Lampa şərt True olanda yanır.`)}${n === 4 ? nxt(q, 3) : ''}`;
    el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { x = Math.max(0, Math.min(20, x + +b.dataset.d)); draw(); }); const b = el.querySelector('[data-n]'); if (b) b.onclick = () => { q = (q + 1) % 3; x = 0; draw(); }; };
  draw();
};

// ---------- Python kimi sırala ----------
const listUI = (L, bad, f) => `<ol class="prs">${L.map((l, i) => `<li class="${bad.includes(i) ? 'bad' : ''}"><code>${f(l)}</code><button data-u="${i}" aria-label="Yuxarı" ${i ? '' : 'disabled'}>↑</button><button data-d="${i}" aria-label="Aşağı" ${i < L.length - 1 ? '' : 'disabled'}>↓</button></li>`).join('')}</ol>`;
const listOn = (el, L, cb) => { const mv = (a, b) => { [L[a], L[b]] = [L[b], L[a]]; cb(); }; el.querySelectorAll('[data-u]').forEach(b => b.onclick = () => mv(+b.dataset.u, +b.dataset.u - 1)); el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => mv(+b.dataset.d, +b.dataset.d + 1)); };
W.strSort = el => {
  const T = [['100', '25', '9', 'Bir'], ['Alma', 'Nar', 'alma', 'almaz'], ['7up', 'Zebra', 'ana', 'an']]; let q = 0, L, r;
  const nw = () => { do L = shuffle(T[q]); while (L.every((x, i) => !i || L[i - 1] < x)); r = 0; }; nw();
  const draw = () => { const i = L.findIndex((x, k) => k && L[k - 1] > x), ok = i < 0; let why = ''; if (!ok) { const a = L[i - 1], b = L[i]; let d = 0; while (d < a.length && d < b.length && a[d] === b[d]) d++; why = `<code>"${a}" &gt; "${b}"</code> ${bt(true)}<br>${b[d] === undefined ? `"${b}" tez qurtarır, ona görə kiçikdir.` : `İlk fərq: "${a[d]}" (${a.codePointAt(d)}) və "${b[d]}" (${b.codePointAt(d)}).`}`; }
    el.innerHTML = head('Sətirləri Python kimi sırala', `${q + 1} / 3`) + `<p class="q">Ən kiçiyi yuxarıda, ən böyüyü aşağıda olsun. Hamısı mətndir.</p>${listUI(L, r && !ok ? [i - 1, i] : [], x => `"${x}"`)}<button class="btn" data-c style="width:100%">Yoxla</button>${r ? msg(ok ? 'ok' : 'bad', ok ? ['Rəqəmlər hərflərdən əvvəl gəlir. "100" isə "9"-dan kiçikdir, çünki "1" &lt; "9".', 'Bütün böyük hərflər kiçiklərdən əvvəldir, ona görə "Nar" &lt; "alma".', '"an" sözü "ana"dan qısadır, qalanı eynidir: qısa olan kiçikdir.'][q] : why) : ''}${r && ok ? nxt(q, 3) : ''}`;
    listOn(el, L, () => { r = 0; draw(); }); el.querySelector('[data-c]').onclick = () => { r = 1; draw(); }; const n = el.querySelector('[data-n]'); if (n) n.onclick = () => { q = (q + 1) % 3; nw(); draw(); }; };
  draw();
};

// ---------- girintini qur ----------
W.indentLab = el => {
  const T = [[['if x > 10:', 'print("A")', 'print("B")'], [[15, 'A B'], [3, 'B']], 'B həmişə çıxır, deməli if-dən kənardadır.'], [['if x > 10:', 'print("A")', 'print("B")', 'print("C")'], [[15, 'A B C'], [3, 'C']], 'A və B eyni girintidədir, ikisi də if-in içindədir.'], [['if x > 5:', 'print("A")', 'if x > 50:', 'print("B")', 'print("C")'], [[70, 'A B C'], [20, 'A C'], [1, '—']], 'İkinci if birincinin içindədir. C isə yalnız birinci if-dən asılıdır.']]; let q = 0, I, r;
  const nw = () => { I = T[q][0].map(() => 0); r = null; }; nw();
  const src = x => `x = ${x}\n` + T[q][0].map((l, i) => '    '.repeat(I[i]) + l).join('\n');
  const draw = () => { const ok = r && r.every(z => z.ok), er = r && r.find(z => z.err); el.innerHTML = head('Girintini özün qur', `${q + 1} / 3`) + `<div class="scroll"><table class="dt"><tr><th>x</th><th>Çıxmalıdır</th>${r ? '<th>Səndə</th>' : ''}</tr>${T[q][1].map(([x, o], i) => `<tr><td>${x}</td><td>${o}</td>${r ? `<td class="${r[i].ok ? 'p2ok' : 'p2no'}">${r[i].err ? 'xəta' : r[i].o}</td>` : ''}</tr>`).join('')}</table></div><ol class="prs ind">${T[q][0].map((l, i) => `<li class="${er?.line === i + 1 ? 'bad' : ''}"><code style="padding-left:${I[i] * 26}px">${PY.hlLine(l)}</code><button data-l="${i}" aria-label="Geri çək" ${I[i] ? '' : 'disabled'}>⇤</button><button data-r="${i}" aria-label="İçəri çək" ${I[i] < 2 ? '' : 'disabled'}>⇥</button></li>`).join('')}</ol><button class="btn" data-c style="width:100%">İşlət</button>${r ? msg(ok ? 'ok' : 'bad', ok ? T[q][2] : er ? `<b>${X(er.err.type)}</b>, seçilən sətir.<br>${X(PY.hint(er.err))}` : 'Cədvələ bax: hansı x üçün artıq və ya əskik hərf var?') : ''}${ok ? nxt(q, 3) : ''}`;
    const st = (i, d) => { I[i] += d; r = null; draw(); }; el.querySelectorAll('[data-l]').forEach(b => b.onclick = () => st(+b.dataset.l, -1)); el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => st(+b.dataset.r, 1));
    el.querySelector('[data-c]').onclick = () => { r = T[q][1].map(([x, o]) => { const z = PY.run(src(x)); if (z.err) return { err: z.err, line: z.err.line }; const g = outOf(z).split('\n').join(' ') || '—'; return { o: g, ok: g === o }; }); draw(); }; const n = el.querySelector('[data-n]'); if (n) n.onclick = () => { q = (q + 1) % 3; nw(); draw(); }; };
  draw();
};

// ---------- hansı ədəd? ----------
W.findNum = el => {
  const C = 'n = int(input())\nif n > 20:\n    print("A")\n    if n % 2 == 0:\n        print("B")\n        if n < 30:\n            print("C")\nprint("D")', T = [['D', 'Birinci şərt ödənmədi: 20 və ondan kiçik istənilən ədəd olar.'], ['A D', '20-dən böyük tək ədəd: 21, 33, 45…'], ['A B D', 'Cüt, amma 30-dan kiçik deyil: 30, 32, 40…'], ['A B C D', 'Bütün şərtlər ödənir: 22, 24, 26, 28.']]; let D = {}, v = '', r = null;
  const draw = () => { const all = Object.keys(D).length === 4; el.innerHTML = head('Elə n tap ki…', `${Object.keys(D).length} / 4`) + code(C) + `<div class="fn2">${T.map(([o], i) => `<span class="${D[o] != null ? 'ok' : ''}"><b>${o}</b>${D[o] != null ? `n = ${D[o]}` : 'n = ?'}</span>`).join('')}</div>${all ? msg('ok', 'Dörd yolun dördünü də tapdın. İçəridəki if-ə çatmaq üçün bütün xarici şərtlər ödənməlidir.') : `<div class="fn3"><input class="sel" type="text" inputmode="numeric" value="${X(v)}" aria-label="n"><button class="btn" data-c>İşlət</button></div>${r ? msg(r[0], r[1]) : ''}`}${all ? '<button class="btn g" data-z style="margin-top:10px">Əvvəldən</button>' : ''}`;
    const z = el.querySelector('[data-z]'); if (z) { z.onclick = () => { D = {}; r = null; draw(); }; return; } const i = el.querySelector('.sel'), go = () => { v = i.value.trim(); if (!/^-?\d+$/.test(v)) { r = ['bad', 'Tam ədəd yaz.']; return draw(); } const o = outOf(PY.run(C, [v])).split('\n').join(' '), t = T.find(t => t[0] === o); r = D[o] != null ? ['', `n = ${v} yenə ${o} verir. Başqa yol axtar.`] : ['ok', `n = ${v}: ekranda ${o}. ${t[1]}`]; D[o] ??= v; v = ''; draw(); }; el.querySelector('[data-c]').onclick = go; i.onkeydown = e => { if (e.key === 'Enter') go(); }; };
  draw();
};

// ---------- kompüter ol ----------
W.beCpu = el => {
  const T = ['x = 8\nif x > 10:\n    print("A")\nelse:\n    print("B")\nprint("C")', 'x = 15\nif x > 20:\n    print("A")\nelif x > 10:\n    print("B")\nelif x > 5:\n    print("C")\nelse:\n    print("D")\nprint("E")', 'x = 12\nif x % 2 == 0:\n    x = x + 5\n    if x > 15:\n        print("A")\n    else:\n        print("B")\nif x == 12:\n    print("C")\nprint(x)']; let q = 0, P, k, m, sl;
  const nw = () => { const rt = new PY.Runtime(T[q], []); P = []; let s = 'ok'; while (s === 'ok' && rt.cur >= 0 && P.length < 30) { P.push(rt.cur); s = rt.step(); } k = 0; m = ['', 'Kompüter birinci hansı sətri icra edir? Ona toxun.']; sl = 0; }; nw();
  const why = (i, L) => { const p = P[k - 1], ln = L[i].trim(); if (/^else/.test(ln)) return 'else-in şərti yoxdur. Kompüter birbaşa onun içindəki sətrə keçir.'; if (P.slice(0, k).includes(i)) return 'Bu sətir artıq icra olunub. Burada geri qayıtmaq yoxdur.'; const v = p != null && /^\s*(if|elif)/.test(L[p]); return v ? `Əvvəlcə bax: <code>${X(L[p].trim())}</code> doğrudur, ya yanlış? Doğrudursa içəri gir, yanlışdırsa növbəti pilləyə keç.` : 'Bu sətrə hələ növbə çatmayıb, ya da o, işləməyən budaqdadır.'; };
  const draw = () => { const L = T[q].split('\n'), end = k === P.length; el.innerHTML = head('Kompüter sənsən', `${q + 1} / 3`) + `<div class="cpu2">${L.map((l, i) => { const o = P.slice(0, k).indexOf(i); return `<button data-i="${i}" class="${o >= 0 ? 'dn' : ''}" ${end ? 'disabled' : ''}><em>${o >= 0 ? o + 1 : ''}</em><code>${l.replace(/^ +/, s => '&nbsp;'.repeat(s.length)).replace(/^((?:&nbsp;)*)(.*)$/, (_, a, b) => a + PY.hlLine(b))}</code></button>`; }).join('')}</div>${end ? msg('ok', `${sl ? `Bitdi, ${sl} səhvlə.` : 'Heç bir səhv etmədin.'} Ekranda: <b>${outOf(PY.run(T[q])).split('\n').join(', ')}</b>. ${['else yalnız if-in şərti yanlış olanda işləyir.', 'İkinci şərt doğru çıxdı, ona görə x &gt; 5 heç yoxlanmadı.', 'x dəyişdi və 17 oldu, ona görə sonuncu if-in şərti artıq yanlışdır.'][q]}`) + nxt(q, 3) : msg(m[0], m[1])}`;
    el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const i = +b.dataset.i; if (i === P[k]) { const c = /^\s*(?:if|elif) (.*):$/.exec(L[i]); k++; let r = ''; if (c) { const rt = new PY.Runtime(T[q], []); for (let j = 0; j < k - 1; j++) rt.step(); r = `<code>${X(c[1])}</code> ${bt(PY.evalExpr(c[1].replace(/x/g, PY.repr(rt.G.get('x')))).v)} `; } m = ['ok', r + 'Düzdür. Sonra hara?']; } else { sl++; m = ['bad', why(i, L)]; } draw(); }); const n = el.querySelector('[data-n]'); if (n) n.onclick = () => { q = (q + 1) % 3; nw(); draw(); }; };
  draw();
};

// ---------- budaqları sırala ----------
W.elifSort = el => {
  const B = [['t < 0', 'buz'], ['t < 15', 'soyuq'], ['t < 25', 'ilıq'], ['t < 35', 'isti']], X0 = [[-5, 'buz'], [10, 'soyuq'], [20, 'ilıq'], [30, 'isti'], [40, 'bürkü']]; let L, r;
  do L = shuffle([0, 1, 2, 3]); while (L[0] === 0);
  const src = t => `t = ${t}\n` + L.map((k, i) => `${i ? 'elif' : 'if'} ${B[k][0]}:\n    print("${B[k][1]}")`).join('\n') + '\nelse:\n    print("bürkü")';
  const draw = () => { const ok = r && r.every((o, i) => o === X0[i][1]), i = r ? r.findIndex((o, i) => o !== X0[i][1]) : -1; el.innerHTML = head('Pillələri düzgün sırala', 'QUR') + `<p class="q">Termometr hər temperatura düz söz deməlidir.</p>${listUI(L, [], k => `${L.indexOf(k) ? 'elif' : 'if'} ${X(B[k][0])}: <b>${B[k][1]}</b>`)}<p class="ltx"><code>else: bürkü</code></p><div class="tm2">${X0.map(([t, w], j) => `<span class="${r ? (r[j] === w ? 'ok' : 'no') : ''}"><b>${t}°</b>${r ? r[j] : w}</span>`).join('')}</div><button class="btn" data-c style="width:100%">Hamısını yoxla</button>${r ? msg(ok ? 'ok' : 'bad', ok ? '&lt; işarəsi ilə yazanda ən kiçik həddən başlayırsan. &gt; olsaydı, əksinə, ən böyükdən.' : `${X0[i][0]}° üçün "${r[i]}" çıxdı, "${X0[i][1]}" olmalı idi. ${X0[i][0]} hansı şərtlərin hamısına uyğundur və onlardan hansı birincidir?`) : ''}`;
    listOn(el, L, () => { r = null; draw(); }); el.querySelector('[data-c]').onclick = () => { r = X0.map(([t]) => outOf(PY.run(src(t)))); draw(); }; };
  draw();
};

// ---------- ədəd oxunu rənglə ----------
W.linePaint = el => {
  const T = [[x => x >= 5 && x <= 12, 'Hər iki şərt eyni anda ödənməlidir: and.'], [x => x < 4 || x > 15, 'İki ayrı parçadır. Heç bir ədəd ikisində birdən ola bilməz, ona görə or.'], [x => x !== 10, 'x &lt; 10 or x &gt; 10 elə x != 10 deməkdir.']], O = ['>', '>=', '<', '<=']; let q = 0, s = ['>', 0, 'and', '<', 20];
  const draw = () => { const f = `x ${s[0]} ${s[1]} ${s[2]} x ${s[3]} ${s[4]}`, V = Array.from({ length: 21 }, (_, x) => PY.evalExpr(f.replace(/x/g, x)).v), ok = V.every((v, x) => v === T[q][0](x)); const sel = (i, A) => `<select class="sel" data-s="${i}" aria-label="${i % 3 ? 'ədəd' : 'işarə'}">${A.map(a => `<option ${String(a) === String(s[i]) ? 'selected' : ''}>${X(a)}</option>`).join('')}</select>`, N = [...Array(21).keys()];
    el.innerHTML = head('Ədəd oxunu şərtlə rənglə', `${q + 1} / 3`) + `<p class="ltx">Belə alınmalıdır:</p><div class="nl2">${N.map(x => `<span class="${T[q][0](x) ? 'on' : ''}">${x}</span>`).join('')}</div><p class="ltx">Sənin şərtin:</p><div class="nl2 me">${N.map(x => `<span class="${V[x] ? 'on' : ''} ${V[x] !== T[q][0](x) ? 'df' : ''}">${x}</span>`).join('')}</div><div class="lp2"><b>x</b>${sel(0, O)}${sel(1, N)}</div><div class="lp2 mid">${sel(2, ['and', 'or'])}</div><div class="lp2"><b>x</b>${sel(3, O)}${sel(4, N)}</div>${msg(ok ? 'ok' : '', ok ? `<code>${X(f)}</code><br>${T[q][1]}` : `<code>${X(f)}</code><br>${V.some(Boolean) ? 'Çərçivəli xanalar fərqlidir.' : 'Heç bir ədəd ödəmir.'}`)}${ok ? nxt(q, 3) : ''}`;
    el.querySelectorAll('[data-s]').forEach(b => b.onchange = () => { s[+b.dataset.s] = b.value; draw(); }); const n = el.querySelector('[data-n]'); if (n) n.onclick = () => { q = (q + 1) % 3; s = ['>', 0, 'and', '<', 20]; draw(); }; };
  draw();
};

// ---------- qapıçı ----------
W.doorman = el => {
  const P = [['Ayan', 10, true], ['Tural', 14, true], ['Nigar', 15, false], ['Orxan', 8, false], ['Səbinə', 12, true]], T = [['yas >= 12 and bilet', (y, b) => y >= 12 && b, 'and: həm yaş, həm bilet lazımdır.'], ['yas >= 12 or bilet', (y, b) => y >= 12 || b, 'or: biri kifayətdir. Yalnız Orxanda heç biri yoxdur.'], ['yas < 12 and not bilet', (y, b) => y < 12 && !b, 'not bilet: bileti olmayanlar. Üstəlik 12-dən kiçik olmalıdır.']]; let q = 0, S = new Set(), r = 0;
  const draw = () => { const V = P.map(p => T[q][1](p[1], p[2])), ok = V.every((v, i) => v === S.has(i)); el.innerHTML = head('Qapıçı sənsən: kimi buraxırsan?', `${q + 1} / 3`) + code(`if ${T[q][0]}:\n    print("keç")`) + `<div class="dm2">${P.map(([n, y, b], i) => `<button data-i="${i}" class="${S.has(i) ? 'on' : ''} ${r && V[i] !== S.has(i) ? 'bad' : ''}"><b>${n}</b><span>yas = ${y}</span><span>bilet = ${b ? 'True' : 'False'}</span></button>`).join('')}</div><button class="btn" data-c style="width:100%;margin-top:10px">Yoxla</button>${r ? msg(ok ? 'ok' : 'bad', ok ? T[q][2] : (i => `${P[i][0]}: ${V[i] ? 'keçməli idi' : 'keçməməli idi'}. <code>${P[i][1]} ${q < 2 ? '&gt;=' : '&lt;'} 12</code> ${bt(q < 2 ? P[i][1] >= 12 : P[i][1] < 12)}, <code>${q < 2 ? 'bilet' : 'not bilet'}</code> ${bt(q < 2 ? P[i][2] : !P[i][2])}`)(V.findIndex((v, i) => v !== S.has(i)))) : ''}${r && ok ? nxt(q, 3) : ''}`;
    el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const i = +b.dataset.i; S.has(i) ? S.delete(i) : S.add(i); r = 0; draw(); }); el.querySelector('[data-c]').onclick = () => { r = 1; draw(); }; const n = el.querySelector('[data-n]'); if (n) n.onclick = () => { q = (q + 1) % 3; S = new Set(); r = 0; draw(); }; };
  draw();
};

// ---------- kod yaz ----------
const t1 = A => A.map(([i, o]) => ({ inp: String(i).split(' '), out: String(o) }));
W.ifTask = el => codeTask(el, 'if-i özün yaz', '', [
  { q: 'Proqram xəta verir. İki yeri düzəlt.', start: 'x = 7\nif x > 5\nprint("böyük")', tests: [{ out: 'böyük' }], tip: 'Şərtin sonunda : olmalıdır, print isə içəri çəkilməlidir.', ok: 'İki nöqtə və girinti. Ən çox unudulan iki şey budur.' },
  { q: 'Ədəd 10-a qalıqsız bölünürsə, "hə" yaz. Bölünmürsə, heç nə yazma.', start: 'n = int(input())\n', tests: t1([[50, 'hə'], [7, ''], [100, 'hə'], [55, '']]), tip: 'if n % 10 == 0:', ok: '50, 7, 100 və 55 ilə yoxladım, düzdür.' }], { keys: KEYS });
W.elseTask = el => codeTask(el, 'else və elif ilə yaz', '', [
  { q: 'Ədəd cütdürsə "cüt", təkdirsə "tək" yaz.', start: 'n = int(input())\n', tests: t1([[8, 'cüt'], [7, 'tək'], [0, 'cüt']]), tip: 'if n % 2 == 0: … else: …', ok: 'Düzdür. İki haldan biri mütləq olur, ona görə else kifayətdir.' },
  { q: 'İki ədəddən böyüyünü çap et. Bərabərdirsə, "bərabər" yaz.', start: 'a = int(input())\nb = int(input())\n', tests: t1([['4 9', 9], ['12 3', 12], ['5 5', 'bərabər'], ['-7 -2', -2]]), tip: 'if a > b: … elif b > a: … else: …', ok: 'Üç hal, üç budaq. Mənfi ədədlərlə də yoxladım.' }], { keys: KEYS });
W.solveP2 = el => codeTask(el, 'Özün yaz, proqram yoxlasın', '', [
  { q: 'Üç ədədin ən böyüyünü çap et.', start: 'a = int(input())\nb = int(input())\nc = int(input())\n', tests: t1([['3 9 5', 9], ['8 2 1', 8], ['1 2 7', 7], ['4 4 2', 4], ['-5 -1 -3', -1]]), tip: 'if a >= b and a >= c: … elif b >= c: … else: …', ok: 'Beş üçlüklə yoxladım, bərabər ədədlər də daxil. Düzdür.' },
  { q: 'İl uzun ildirsə "uzun", deyilsə "adi" yaz. Uzun il 4-ə bölünür, amma 100-ə bölünmür. 400-ə bölünənlər isə hamısı uzundur.', start: 'n = int(input())\n', tests: t1([[2024, 'uzun'], [2027, 'adi'], [1900, 'adi'], [2000, 'uzun'], [2028, 'uzun']]), tip: 'n % 4 == 0 and n % 100 != 0 or n % 400 == 0', ok: '1900 və 2000 də düz çıxdı. Çox adam məhz bu iki ildə səhv edir.' }], { keys: KEYS });
}
