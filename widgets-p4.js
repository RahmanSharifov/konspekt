// ===== Python Dərs 4: for, range, break, continue =====
{
const { codeTask, traceFill, bcScreen, jump } = window.KP;
const X = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
const msg = (c, t) => `<div class="msg ${c}">${t}</div>`, code = s => `<pre class="pyc">${PY.hl(s)}</pre>`;
const nxt = (q, n) => `<button class="btn" data-n style="margin-top:10px">${q < n - 1 ? 'Növbəti' : 'Əvvəldən'}</button>`;
const KEYS = ['for i in ', 'range(', ')', ':', ',', ['    ', '⇥', 'İçəri çək'], ['<', '⇤', 'Geri çək'], 'if ', 'print(', '%', '=='];
const t1 = A => A.map(([i, o]) => ({ inp: String(i).split(' '), out: String(o) }));
const rng = (a, b, c) => { const o = []; if (c > 0) for (let i = a; i < b; i += c) o.push(i); else if (c < 0) for (let i = a; i > b; i += c) o.push(i); return o; };
const desks = n => `<div class="ds4">${[1, 2, 3, 4, 5].map(i => `<div class="${i <= n ? 'ok' : 'no'}"><svg viewBox="0 0 48 44" aria-hidden="true"><path d="M4 26h40v5H4zM8 31h4v11H8zM36 31h4v11h-4z" class="d"/>${i <= n ? '<path d="M14 10h20v15H14z" class="n"/><path d="M18 14h12M18 18h12" class="l"/>' : ''}</svg><b>${i}</b></div>`).join('')}</div>`;

// ---------- sirli açılış ----------
W.mysteryP4 = el => {
  el.classList.add('mys'); const G = ['Proqram bir dəftəri itirib', 'range 5-ə çatmır', 'Dövr çox tez işləyib']; const draw = () => { const g = LS.get('kp_mysp4'); el.innerHTML = `<p class="mys1">Sinifdə 5 şagird var. Proqram hamıya bir dəftər paylamalı idi:</p>${code('for i in range(1, 5):\n    print("dəftər:", i)')}${desks(4)}<p class="mys2">5-ci şagird niyə dəftərsiz qaldı?</p><div class="myso">${G.map((t, i) => `<button data-i="${i}" class="${g === i ? 'on' : ''}">${t}</button>`).join('')}</div>${g == null ? '' : '<p class="mys3">Yadda saxladım. Dərsin sonunda 5-ci dəftəri özün verəcəksən.</p>'}`; el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { LS.set('kp_mysp4', +b.dataset.i); draw(); }); }; draw();
};
W.mysteryP4End = el => { el.innerHTML = '<div class="ct4"></div><div class="de4"></div>'; const D = el.querySelector('.de4'); D.innerHTML = desks(4);
  codeTask(el.querySelector('.ct4'), '5-ci dəftəri ver', 'SİRRİN AÇILIŞI', [{ q: 'Bu proqram n şagirdə dəftər paylamalıdır, amma həmişə biri əskik qalır. Düzəlt.', start: 'n = int(input())\nfor i in range(1, n):\n    print("dəftər:", i)', tests: [5, 2, 1].map(n => ({ inp: [String(n)], out: rng(1, n + 1, 1).map(i => 'dəftər: ' + i).join('\n') })), need: [/for/, 'for dövrü qalsın.'], tip: 'Son qiymət ardıcıllığa daxil deyil. n-in də daxil olması üçün son 1 vahid böyük olmalıdır.', ok: '<b>range(1, n + 1)</b>. Son qiymət heç vaxt daxil olmur, ona görə 5-də bitmək üçün 6 yazılır.' }], { keys: ['+', '1', 'n', '(', ')', ','], done: () => { D.innerHTML = desks(5); } }); };

// ---------- sayğac özü götürür ----------
W.forBelt = el => {
  let n = 5, k = 0; const draw = () => { const o = rng(0, k, 1).map(i => i * i), end = k > n; el.innerHTML = head('for ədədləri bir-bir götürür', 'ANİMASİYA') + `<label>range(<b>${n}</b>)<input type="range" min="1" max="8" value="${n}" aria-label="n"></label>${code(`for i in range(${n}):\n    print(i * i)`)}<div class="fb4">${rng(0, n, 1).map(i => `<span class="${i < k - 1 || end ? 'gn4' : i === k - 1 ? 'on' : ''}">${i}</span>`).join('')}</div><div class="fi4"><div><small>i</small><b>${k ? Math.min(k, n) - 1 : '?'}</b></div><div><small>Ekranda</small><b>${o.slice(0, n).join(' ') || '…'}</b></div></div>${msg(end ? 'ok' : '', end ? `Ədədlər bitdi, dövr özü dayandı. ${n} ədəd vardı, ${n} dəfə işlədi. i = i + 1 yazmağa ehtiyac olmadı.` : k ? `i = ${k - 1}, ekrana ${(k - 1) * (k - 1)} yazıldı.` : `range(${n}) bu ədədləri hazırladı. for onları sıra ilə i-yə verəcək.`)}<button class="btn" data-g style="width:100%;margin-top:10px">${end ? 'Əvvəldən' : 'Növbəti ədəd'}</button>`; el.querySelector('input').onchange = e => { n = +e.target.value; k = 0; draw(); }; el.querySelector('[data-g]').onclick = () => { k = end ? 0 : k + 1; draw(); }; }; draw();
};
W.forFix = el => codeTask(el, 'Bir səhv var: tap və düzəlt', '', [
  { q: '0-dan 3-ə qədər çap etməlidir.', start: 'for i = range(4):\n    print(i)', tests: [{ out: '0\n1\n2\n3' }], need: [/for/, 'for ilə et.'], tip: 'for sətrində = yox, in yazılır.', ok: '<b>in</b> sözü «ardıcıllığın içindən götür» deməkdir.' },
  { q: 'İndi də iki işarə çatmır.', start: 'for i in range(3)\nprint(i)', tests: [{ out: '0\n1\n2' }], tip: 'Sətrin sonunda : , print-dən əvvəl isə girinti.', ok: 'if və while-dakı qaydanın eynisidir.' },
  { q: '«Son» sözü bir dəfə çıxmalıdır.', start: 'for i in range(3):\n    print(i)\n    print("Son")', tests: [{ out: '0\n1\n2\nSon' }], need: [/for/, 'for ilə et.'], tip: 'Dövrə aid olmayan sətir girintisiz yazılır.', ok: 'Girintini götürdün, print("Son") dövrdən çıxdı.' }], { keys: KEYS });

// ---------- hansı ədədlər daxildir? ----------
W.rangePick = el => {
  const T = [[0, 6, 1, 'range(6)', '0-dan başlayır, 6 daxil deyil.'], [3, 9, 1, 'range(3, 9)', '3 daxildir, 9 yox.'], [2, 14, 4, 'range(2, 14, 4)', '2, 6, 10. Növbəti 14 olardı, o isə sondur.'], [12, 3, -3, 'range(12, 3, -3)', '12, 9, 6. 3 sondur, daxil deyil.'], [8, 2, 1, 'range(8, 2)', 'Addım +1-dir, 8-dən irəli gedib 2-yə çatmaq olmaz. Ardıcıllıq boşdur, xəta da yoxdur.']]; let q = 0, S = new Set(), r = 0;
  const draw = () => { const A = new Set(rng(...T[q])), ok = A.size === S.size && [...A].every(x => S.has(x)); el.innerHTML = head('Ədədləri yandır', `${q + 1} / 5`) + `<div class="cto"><small>Hansı ədədlər çıxacaq? Boşdursa, heç nəyə toxunma.</small><pre>${T[q][3]}</pre></div><div class="rp4">${rng(0, 16, 1).map(i => `<button data-i="${i}" class="${S.has(i) ? 'on' : ''} ${r && A.has(i) !== S.has(i) ? 'bad' : ''}">${i}</button>`).join('')}</div><button class="btn" data-c style="width:100%;margin-top:10px">Yoxla</button>${r ? msg(ok ? 'ok' : 'bad', ok ? T[q][4] : 'Qırmızılara bax: başlanğıc daxildir, son daxil deyil, addım nə qədərdir?') : ''}${r && ok ? nxt(q, 5) : ''}`;
    el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const i = +b.dataset.i; S.has(i) ? S.delete(i) : S.add(i); r = 0; draw(); }); el.querySelector('[data-c]').onclick = () => { r = 1; draw(); }; const n = el.querySelector('[data-n]'); if (n) n.onclick = () => { q = (q + 1) % 5; S = new Set(); r = 0; draw(); }; };
  draw();
};

// ---------- qurbağa ----------
W.frog = el => {
  const T = [[[0, 1, 2, 3, 4], ''], [[2, 5, 8, 11], 'Son üçün 12, 13 və 14 də olar: hamısında 11 sonuncudur.'], [[10, 8, 6, 4], 'Geriyə getmək üçün addım mənfidir, son isə 4-dən kiçikdir.'], [[12, 8, 4, 0], '0-ı da götürmək üçün son 0-dan kiçik olmalıdır, məsələn −1.']]; let q = 0, s = [0, 3, 1];
  const x0 = v => 12 + v * 21.6, draw = () => { const V = rng(...s), t = T[q][0], ok = V.join() === t.join(), sel = (k, A) => `<select class="sel" data-s="${k}" aria-label="${['başlanğıc', 'son', 'addım'][k]}">${A.map(a => `<option ${a === s[k] ? 'selected' : ''}>${a}</option>`).join('')}</select>`, U = V.filter(v => v >= 0 && v <= 14), L = U.length ? U.at(-1) : null;
    el.innerHTML = head('Qurbağanı zanbaqlarla apar', `${q + 1} / 4`) + `<svg class="fr4" viewBox="0 0 326 96" role="img" aria-label="Hədəf: ${t.join(', ')}"><rect width="326" height="96" rx="14" fill="#0f3d5c"/>${rng(0, 15, 1).map(v => `<ellipse cx="${x0(v)}" cy="66" rx="9.500" ry="6" fill="${t.includes(v) ? '#38c989' : '#2b5f80'}"/><text x="${x0(v)}" y="88" text-anchor="middle" font-size="10" font-weight="700" fill="${t.includes(v) ? '#fff' : '#8fb4cc'}">${v}</text>`).join('')}${U.slice(1).map((v, i) => `<path d="M${x0(U[i])} 58Q${(x0(U[i]) + x0(v)) / 2} ${Math.max(8, 50 - Math.abs(x0(v) - x0(U[i])) * .6)} ${x0(v)} 58" fill="none" stroke="#ffc531" stroke-width="2.500" stroke-dasharray="4 3"/>`).join('')}${U.map(v => `<circle cx="${x0(v)}" cy="62" r="3" fill="${t.includes(v) ? '#ffc531' : '#ff6b4a'}"/>`).join('')}${L != null ? `<g transform="translate(${x0(L)} 52)"><ellipse cy="4" rx="10" ry="7" fill="#8be04e"/><circle cx="-5" cy="-4" r="4" fill="#8be04e"/><circle cx="5" cy="-4" r="4" fill="#8be04e"/><circle cx="-5" cy="-4" r="1.800" fill="#123"/><circle cx="5" cy="-4" r="1.800" fill="#123"/><path d="M-4 5q4 3 8 0" stroke="#123" stroke-width="1.300" fill="none"/></g>` : ''}</svg><div class="rs4"><code>range(</code>${sel(0, rng(0, 15, 1))}<code>,</code>${sel(1, rng(-3, 18, 1))}<code>,</code>${sel(2, [-4, -3, -2, -1, 1, 2, 3, 4])}<code>)</code></div>${msg(ok ? 'ok' : '', ok ? `Bütün zanbaqlardan keçdi: ${V.join(', ')}. ${T[q][1]}` : V.length ? `Qurbağa: ${V.slice(0, 16).join(', ')}` : 'Ardıcıllıq boşdur, qurbağa yerindən tərpənmir.')}${ok ? nxt(q, 4) : ''}`;
    el.querySelectorAll('[data-s]').forEach(b => b.onchange = () => { s[+b.dataset.s] = +b.value; draw(); }); const n = el.querySelector('[data-n]'); if (n) n.onclick = () => { q = (q + 1) % 4; s = [0, 3, 1]; draw(); }; };
  draw();
};

W.traceFor = el => traceFill(el, [['p = 1\nfor i in range(1, 5):\n    p = p * i\nprint(p)', ['i', 'p'], [[1, 1], [2, 2], [3, 6], [4, 24]], '1 · 2 · 3 · 4 = 24. 5 daxil deyil. Bu, 4!-dır (4 faktorial).'], ['c = 0\nfor i in range(3, 12, 2):\n    if i % 3 == 0:\n        c = c + 1\nprint(c)', ['i', 'c'], [[3, 1], [5, 1], [7, 1], [9, 2], [11, 2]], '3 və 9 üçə bölünür. Ekranda 2.']]);
W.forTask = el => codeTask(el, 'for ilə hesabla', '', [
  { q: 'n! tap: 1 · 2 · … · n.', start: 'n = int(input())\n', tests: t1([[5, 120], [1, 1], [7, 5040]]), need: [/for/, 'for ilə et.'], tip: 'p = 1, for i in range(1, n + 1): p = p * i', ok: '5, 1 və 7 ilə yoxladım, düzdür.' },
  { q: 'n-in neçə böləni var?', start: 'n = int(input())\n', tests: t1([[12, 6], [7, 2], [1, 1], [36, 9]]), need: [/for/, 'for ilə et.'], tip: 'c = 0, for i in range(1, n + 1): n % i == 0 olsa, c = c + 1', ok: 'Düzdür. 7-nin iki böləni çıxdı, deməli sadə ədəddir.' }], { keys: KEYS });

W.jumpBreak4 = el => jump(el, 'break', 1);
W.jumpCont4 = el => jump(el, 'continue', 1);
W.bcScreen4 = el => bcScreen(el, [['for i in range(1, 9):\n    if i == 4:\n        break\n    print(i)', '4-də dövr bitdi, 4 özü də çıxmadı.'], ['for i in range(1, 9):\n    if i % 3 == 0:\n        continue\n    print(i)', '3 və 6 atlandı, dövr 8-ə qədər getdi.'], ['for i in range(8, 0, -1):\n    if i == 5:\n        break\n    print(i)', '8-dən geriyə: 8, 7, 6. 5-də dayandı, kiçiklərə növbə çatmadı.'], ['for i in range(1, 9):\n    if i < 3:\n        continue\n    if i == 6:\n        break\n    print(i)', '1 və 2 atlandı, 6-da dövr bitdi: 3, 4, 5.']]);
W.bcTask4 = el => codeTask(el, 'break və continue ilə yaz', '', [
  { q: 'a-dan başlayıb 7-yə bölünən ilk ədədi tap. Proqram isə hamısını yazır.', start: 'a = int(input())\nfor i in range(a, a + 100):\n    if i % 7 == 0:\n        print(i)', tests: t1([[10, 14], [21, 21], [100, 105]]), need: [/break/, 'break ilə et.'], tip: 'Tapan kimi dayandır: print(i)-dən sonra eyni girintidə break yaz.', ok: 'İlkini tapdı və axtarışı dayandırdı.' },
  { q: '1-dən n-ə qədər 5-ə bölünməyən ədədlərin cəmini tap. continue işlət.', start: 'n = int(input())\ns = 0\nfor i in range(1, n + 1):\n    s = s + i\nprint(s)', tests: t1([[10, 40], [4, 10], [5, 10]]), need: [/continue/, 'Nəticə düzdür. İndi continue ilə yaz.'], tip: 's = s + i sətrindən əvvəl: if i % 5 == 0: continue', ok: '5 və 10 atlandı. for-da i özü artır, ona görə while-dakı tələ burada yoxdur.' }], { keys: ['break', 'continue', ...KEYS] });

// ---------- while <-> for ----------
W.convLoop = el => codeTask(el, 'Bir dövrü o birinə çevir', '', [
  { q: 'while-ı for ilə əvəz et, nəticə eyni qalsın.', start: 'i = 2\nwhile i <= 10:\n    print(i, end=" ")\n    i = i + 4', tests: [{ out: '2 6 10' }], need: [/for/, 'for ilə yaz.'], ban: [/while/, 'while qalmamalıdır.'], tip: 'Başlanğıc 2, addım 4, son isə 10-dan böyük olmalıdır.', ok: 'Dörd sətir iki sətir oldu: başlanğıc, son və addım bir yerə yığıldı.' },
  { q: 'İndi əksinə: for-u while ilə yaz.', start: 'for i in range(9, 0, -3):\n    print(i, end=" ")', tests: [{ out: '9 6 3' }], need: [/while/, 'while ilə yaz.'], ban: [/for/, 'for qalmamalıdır.'], tip: 'i = 9, while i > 0:, sonda i = i - 3', ok: 'for-un içində gizlənən üç hissəni özün yazdın.' }], { keys: ['while ', ...KEYS] });

W.solveP4 = el => codeTask(el, 'Özün yaz, proqram yoxlasın', '', [
  { q: 'n pilləli ulduz pilləkəni çək.', start: 'n = int(input())\n', tests: [3, 1, 5].map(n => ({ inp: [String(n)], out: rng(1, n + 1, 1).map(i => '*'.repeat(i)).join('\n') })), need: [/for/, 'for ilə et.'], tip: 'Mətni ədədə vurmaq olar: "*" * i', ok: 'Hər təkrarda i ulduz. Dərs 1-dəki str * int burada işə yaradı.' },
  { q: '1-dən n-ə qədər neçə ədəd həm 3-ə, həm də 5-ə bölünür?', start: 'n = int(input())\n', tests: t1([[30, 2], [14, 0], [100, 6]]), need: [/for/, 'for ilə et.'], tip: 'if i % 3 == 0 and i % 5 == 0', ok: '15, 30, 45… Yəni 15-ə bölünənlər.' },
  { q: 'n-in özündən kiçik ən böyük bölənini tap.', start: 'n = int(input())\n', tests: t1([[12, 6], [15, 5], [7, 1], [49, 7]]), need: [/for/, 'for ilə et.'], tip: 'n - 1-dən geriyə say: range(n - 1, 0, -1). Birinci böləndə break.', ok: 'Düzdür. Geriyə sayanda birinci tapılan elə ən böyükdür.' }], { keys: ['break', '*', ...KEYS] });
}
