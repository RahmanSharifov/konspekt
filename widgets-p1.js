// ===== Python: özün yaz, özün yoxla =====
{
const X = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
const msg = (c, t) => `<div class="msg ${c}">${t}</div>`, code = s => `<pre class="pyc">${PY.hl(s)}</pre>`;
const norm = s => s.replace(/[ \t]+$/gm, '').replace(/\n+$/, '');
// yalnız print-in yazdığı: input-un mətni və daxil edilənlər sayılmır
const clip = s => { const L = s.split('\n'); return L.length > 8 ? L.slice(0, 6).join('\n') + `\n… və daha ${L.length - 6} sətir` : s; };
const outOf = r => norm(r.rt.out.filter(x => x.t === 'o').map(x => x.s).join(''));
const fix = s => s.replace(/[“”„«»]/g, '"').replace(/[‘’]/g, "'").replace(/\u00a0/g, ' ');

// Kod tapşırığı: T = [{q, start, tests:[{inp, out}], need, ban, ok, tip}]
const codeTask = window.KP.codeTask = (el, title, tag, T, o = {}) => {
  let q = 0, v, res = null, bad = 0; const keys = o.keys || ['print(', '"', '(', ')', '=', ','];
  const set = () => { v = T[q].start; res = null; bad = 0; };
  const check = () => {
    const t = T[q]; v = fix(v); const src = v.replace(/\t/g, '    ');
    if (!src.trim()) return res = { ok: 0, h: 'Əvvəl kodu yaz.' };
    for (const c of t.tests) {
      const r = PY.run(src, c.inp || []), got = outOf(r), exp = norm(c.out), inp = c.inp ? `Daxil edilən: <b>${c.inp.map(X).join(', ')}</b>. ` : '';
      if (r.err) return res = { ok: 0, out: got, h: `${inp}<b>${X(r.err.type)}</b>${r.err.line != null ? `, sətir ${r.err.line + 1}` : ''}: ${X(r.err.message)}${PY.hint(r.err) ? '<br>' + X(PY.hint(r.err)) : ''}` };
      if (r.state === 'input') return res = { ok: 0, out: got, h: inp + 'Məlumat bitdi, amma proqram hələ də input() gözləyir. Dövr vaxtında dayanırmı?' };
      const same = got === exp;
      if (!same) return res = { ok: 0, out: got, exp, h: `${inp}${c.inp ? (exp.includes('\n') ? `Ekranda bu çıxmalı idi:<br><b>${X(exp).replace(/\n/g, '<br>')}</b>` : `Ekranda ${exp ? `<b>${X(exp)}</b>` : 'heç nə'} çıxmalı idi.`) : 'Nəticə fərqlidir. Hər işarəyə bax.'}` };
    }
    if (t.need && !t.need[0].test(src)) return res = { ok: 0, h: t.need[1] };
    if (t.ban && t.ban[0].test(src)) return res = { ok: 0, h: t.ban[1] };
    res = { ok: 1, out: outOf(PY.run(src, t.tests[0].inp || [])) };
  };
  const draw = () => {
    const t = T[q], one = t.tests[0]; el.innerHTML = head(title, T.length > 1 ? `${q + 1} / ${T.length}` : tag) + `<p class="q">${t.q}</p>${t.show === false ? '' : `<div class="cto"><small>Ekranda bu alınmalıdır${one.inp ? ` (daxil edilən: ${one.inp.map(X).join(', ')})` : ''}</small><pre>${X(one.out)}</pre></div>`}<textarea class="ctt" rows="${Math.max(2, v.split('\n').length + 1)}" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Kod">${X(v)}</textarea><div class="ctk">${keys.map(k => Array.isArray(k) ? `<button data-k="${X(k[0])}" aria-label="${k[2]}">${k[1]}</button>` : `<button data-k="${X(k)}">${X(k)}</button>`).join('')}</div><div class="row"><button class="btn g" data-0>Əvvəlki kod</button><button class="btn" data-c>Yoxla</button></div>${res ? (res.out && !res.ok ? `<div class="cto er"><small>Səndə alınan</small><pre>${X(clip(res.out))}</pre></div>` : '') + msg(res.ok ? 'ok' : 'bad', res.ok ? t.ok : res.h + (bad > 1 && t.tip ? `<br><b>İpucu:</b> ${t.tip}` : '')) : ''}${res?.ok && T.length > 1 ? `<button class="btn" data-n style="margin-top:10px">${q < T.length - 1 ? 'Növbəti' : 'Əvvəldən'}</button>` : ''}`;
    const a = el.querySelector('textarea'), g = s => el.querySelector(s); a.addEventListener('beforeinput', e => { if (e.inputType !== 'insertLineBreak' && e.inputType !== 'insertParagraph') return; e.preventDefault(); const l = a.value.slice(0, a.selectionStart).split('\n').pop(), d = /^ */.exec(l)[0] + (/:\s*$/.test(l) ? '    ' : ''); a.setRangeText('\n' + d, a.selectionStart, a.selectionEnd, 'end'); a.oninput(); });
    a.oninput = () => { v = a.value; a.rows = Math.max(2, v.split('\n').length + 1); };
    el.querySelectorAll('[data-k]').forEach(b => { b.onpointerdown = e => e.preventDefault(); b.onclick = () => { const k = b.dataset.k, s = a.selectionStart; if (k === '<') { const p = a.value.lastIndexOf('\n', s - 1) + 1, n = Math.min(4, /^ */.exec(a.value.slice(p))[0].length); a.setRangeText('', p, p + n, 'preserve'); } else if (k === '    ') { const p = a.value.lastIndexOf('\n', s - 1) + 1; a.setRangeText(k, p, p, s === p ? 'end' : 'preserve'); } else a.setRangeText(k, s, a.selectionEnd, 'end'); v = a.value; a.focus({ preventScroll: true }); }; });
    g('[data-0]').onclick = () => { set(); draw(); }; g('[data-c]').onclick = () => { check(); if (!res.ok) bad++; else if (o.done) o.done(); draw(); if (res.ok || res.h) el.querySelector('.msg')?.scrollIntoView?.({ block: 'nearest' }); }; const n = g('[data-n]'); if (n) n.onclick = () => { q = (q + 1) % T.length; set(); draw(); };
  };
  set(); draw();
};

// ---------- sirli açılış: 25 + 30 = 2530 ----------
W.mysteryP1 = el => {
  el.classList.add('mys'); const G = ['Kompüter toplamağı bilmir', 'Ədədləri ədəd kimi görmür', 'Telefon xarabdır'];
  const draw = () => { const g = LS.get('kp_mysp1'); el.innerHTML = `<p class="mys1">Tələbə mağaza üçün proqram yazıb. Kassir 25 və 30 manat daxil edir. Ekranda:</p><div class="chk"><p><span>1-ci mal</span><span>25</span></p><p><span>2-ci mal</span><span>30</span></p><p class="sm"><span>Cəmi</span><span>2530</span></p></div><p class="mys2">Alıcı 2530 manat ödəməlidir? Səncə, nə baş verib?</p><div class="myso">${G.map((t, i) => `<button data-i="${i}" class="${g === i ? 'on' : ''}">${t}</button>`).join('')}</div>${g == null ? '' : '<p class="mys3">Yadda saxladım. Dərsin sonunda bu proqramı özün düzəldəcəksən.</p>'}`; el.querySelectorAll('button').forEach(b => b.onclick = () => { LS.set('kp_mysp1', +b.dataset.i); draw(); }); };
  draw();
};
W.mysteryP1End = el => {
  codeTask(el, 'Kassirin proqramını düzəlt', 'SİRRİN AÇILIŞI', [{ q: '25 və 30 daxil ediləndə proqram 2530 yazır. Elə düzəlt ki, cəm düz çıxsın.', start: 'a = input()\nb = input()\nprint(a + b)', tests: [{ inp: ['25', '30'], out: '55' }, { inp: ['7', '8'], out: '15' }], tip: 'input() həmişə mətn verir. Onu int() ilə bürü.', ok: 'Düzəldi: 55. <b>input()</b> mətn qaytarır, mətnlərdə isə <b>+</b> toplamır, yan-yana yapışdırır: "25" + "30" = "2530". <b>int()</b> onları ədədə çevirdi.' }], { keys: ['int(', '(', ')', 'input()', '+'] });
};

// ---------- hərfi-hərfinə başa düşür ----------
W.bugFix = el => codeTask(el, 'Python səhvi bağışlamır', '', [
  { q: 'Bir hərf səhvdir. Tap və düzəlt.', start: 'Print("Salam")', tests: [{ out: 'Salam' }], tip: 'Əvvəl işlət və xətanın adına bax. Python böyük və kiçik hərfi fərqləndirir.', ok: 'print kiçik hərflə yazılır. Print Python üçün tamam başqa addır.' },
  { q: 'Mətn bağlanmayıb.', start: 'print("Bakı)', tests: [{ out: 'Bakı' }], tip: 'Dırnaq iki dənə olmalıdır.', ok: 'Mətnin əvvəlində və sonunda dırnaq olur.' },
  { q: 'Bu sözü Python dəyişən sanır.', start: 'print(Python)', tests: [{ out: 'Python' }], tip: 'Mətn dırnaq içində yazılır.', ok: 'Dırnaqsız söz dəyişən adıdır, dırnaqlı söz mətndir.' },
  { q: 'Öz sətrini yaz: iki print ilə iki sətir çıxar.', start: 'print("Salam")\n', tests: [{ out: 'Salam\nPython' }], tip: 'İkinci sətirdə print("Python") yaz.', ok: 'Hər print yeni sətirdən başlayır. İlk proqramını yazdın.' }]);

// ---------- iki stəkanı dəyiş ----------
W.swapCups = el => {
  const N = ['a', 'b', 'c']; let v, L, s; const nw = () => { v = ['5', '9', null]; L = []; s = null; }; nw();
  const draw = () => { const ok = v[0] === '9' && v[1] === '5', lost = !v.includes('5') || !v.includes('9');
    el.innerHTML = head('a və b-nin yerini dəyiş', 'QUR') + `<p class="ltx">a-da 9, b-də 5 olmalıdır. Haradan götürürsən, ora toxun, sonra hara yazırsan, ora.</p><div class="cup">${N.map((n, i) => `<button data-i="${i}" class="${s === i ? 'on' : ''} ${v[i] === '5' ? 'x5' : v[i] === '9' ? 'x9' : ''}"><b>${v[i] ?? ''}</b><span>${n}</span></button>`).join('')}</div>${code('a = 5\nb = 9' + (L.length ? '\n' + L.join('\n') : ''))}${msg(ok ? 'ok' : lost ? 'bad' : '', ok ? `${L.length} sətirlə dəyişdin. Köməkçi dəyişən olmasa, qiymətlərdən biri itərdi.` : lost ? `Bir qiymət itdi! Dəyişənə yeni qiymət yazılanda köhnəsi silinir. Əvvəl onu <b>c</b>-də saxla.` : s == null ? (L.length ? 'Davam et.' : 'Üç qutu, üç sətir kifayətdir.') : `${N[s]}-dəki qiyməti hara yazırsan?`)}${L.length ? '<button class="btn g" data-r style="margin-top:10px">Əvvəldən</button>' : ''}`;
    el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const i = +b.dataset.i; if (ok || lost) return; if (s == null) { if (v[i] != null) s = i; } else if (s === i) s = null; else { v[i] = v[s]; L.push(`${N[i]} = ${N[s]}`); s = null; } draw(); }); const r = el.querySelector('[data-r]'); if (r) r.onclick = () => { nw(); draw(); }; };
  draw();
};

// ---------- sətirləri düz ----------
W.parsons = el => {
  const T = [['Ekrana 12 çıxsın.', ['a = 5', 'b = a + 7', 'print(b)'], '12'], ['Ekrana 16 çıxsın.', ['x = 3', 'x = x + 1', 'x = x * 4', 'print(x)'], '16'], ['Ekrana 7 çıxsın.', ['a = 10', 'b = 3', 'a = a - b', 'print(a)'], '7']]; let q = 0, L, r;
  const nw = () => { do L = shuffle(T[q][1]); while (PY.run(L.join('\n')).out.trim() === T[q][2]); r = null; }; nw();
  const draw = () => { const ok = r && !r.err && r.out.trim() === T[q][2]; el.innerHTML = head('Sətirləri düzgün sıraya düz', `${q + 1} / ${T.length}`) + `<p class="q">${T[q][0]}</p><ol class="prs">${L.map((l, i) => `<li class="${r?.err?.line === i ? 'bad' : ''}"><code>${PY.hlLine(l)}</code><button data-u="${i}" aria-label="Yuxarı" ${i ? '' : 'disabled'}>↑</button><button data-d="${i}" aria-label="Aşağı" ${i < L.length - 1 ? '' : 'disabled'}>↓</button></li>`).join('')}</ol><button class="btn" data-c style="width:100%">İşlət</button>${r ? msg(ok ? 'ok' : 'bad', ok ? `Ekranda ${T[q][2]}. Python yuxarıdan aşağı, sətir-sətir gedir.` : r.err ? `<b>${X(r.err.type)}</b>, sətir ${r.err.line + 1}. Python bu sətrə çatanda dəyişən hələ yaranmamışdı.` : `Ekranda ${X(r.out.trim())} çıxdı. Sıraya bir də bax.`) : ''}${ok ? `<button class="btn" data-n style="margin-top:10px">${q < 2 ? 'Növbəti' : 'Əvvəldən'}</button>` : ''}`;
    const mv = (a, b) => { [L[a], L[b]] = [L[b], L[a]]; r = null; draw(); }; el.querySelectorAll('[data-u]').forEach(b => b.onclick = () => mv(+b.dataset.u, +b.dataset.u - 1)); el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => mv(+b.dataset.d, +b.dataset.d + 1)); el.querySelector('[data-c]').onclick = () => { r = PY.run(L.join('\n')); draw(); }; const n = el.querySelector('[data-n]'); if (n) n.onclick = () => { q = (q + 1) % 3; nw(); draw(); }; };
  draw();
};

// ---------- ekranı eynisi et ----------
W.printArt = el => { const one = [/^(?!(.|\n)*print(.|\n)*print)/, 'Nəticə düzdür, amma bir print ilə etmək lazımdır.']; codeTask(el, 'Ekranı eynisi et', '', [
  { q: 'Yalnız <b>sep</b> əlavə et.', start: 'print("Bakı", "Gəncə", "Şəki")', tests: [{ out: 'Bakı-Gəncə-Şəki' }], need: [/sep/, 'Bunu sep ilə et.'], tip: 'Mötərizənin sonuna , sep="-" yaz.', ok: 'sep məlumatların arasına qoyulur.' },
  { q: 'İki print qalsın, amma nəticə bir sətirdə olsun.', start: 'print("Saat")\nprint(15)', tests: [{ out: 'Saat: 15' }], need: [/end/, 'Bunu end ilə et.'], tip: 'Birinci print-də end=": " yaz.', ok: 'end sətrin sonuna nə qoyulacağını deyir. Onu dəyişəndə növbəti print aşağı düşmür.' },
  { q: 'Bir print ilə üç sətir çıxar.', start: 'print("A")', tests: [{ out: 'A\nB\nC' }], need: one, tip: 'Mətnin içində \\n yeni sətrə keçirir.', ok: '\\n bir simvoldur və yeni sətir deməkdir. sep="\\n" ilə də olardı.' },
  { q: 'Tarixi bir print ilə yaz, dəyişənlərdən istifadə et.', start: 'g = 14\na = 3\nil = 2027\nprint(g, a, il)', tests: [{ out: '14.3.2027' }], tip: 'Aralarına nöqtə qoy: sep="."', ok: 'sep ədədlərin də arasına qoyulur.' }], { keys: ['sep=', 'end=', '"', '\\n', ',', '('] }); };

// ---------- çevirmə zənciri ----------
W.convChain = el => {
  const T = [['"7.9"', '7'], ['8', '"8.0"'], ['"12"', '12.0'], ['3.99', '"3"']]; let q = 0, L = [];
  const draw = () => { const S = [T[q][0]]; let e = '', x = T[q][0]; for (const f of L) { x = `${f}(${x})`; const r = PY.evalExpr(x); if (r.err) { e = r.err; break; } S.push(typeof r.v === 'string' ? `"${r.v}"` : PY.repr(r.v)); } const ok = !e && S.at(-1) === T[q][1]; el.innerHTML = head('Çevirmə zənciri', `${q + 1} / ${T.length}`) + `<p class="q"><code>${X(T[q][0])}</code> qiymətindən <code>${X(T[q][1])}</code> al.</p><div class="cvc">${S.map((s, i) => `${i ? `<em>${L[i - 1]}()</em>` : ''}<code>${X(s)}</code>`).join('')}${e ? `<em>${L[S.length - 1]}()</em><code class="er">xəta</code>` : ''}</div><div class="ctk">${['int', 'float', 'str'].map(f => `<button data-f="${f}" ${e || ok || L.length > 4 ? 'disabled' : ''}>${f}()</button>`).join('')}<button data-z ${L.length ? '' : 'disabled'}>Geri</button></div>${msg(ok ? 'ok' : e ? 'bad' : '', ok ? `Alındı: <code>${X(x)}</code>` : e ? `<b>${X(e.type)}</b>: ${X(e.message)}<br>${q === 0 ? 'int() nöqtəli mətni birbaşa götürmür. Əvvəl başqa addım lazımdır.' : 'Geri qayıt və başqa yol seç.'}` : 'Funksiyaları ardıcıl tətbiq et. Dırnaq mətn deməkdir.')}${ok ? `<button class="btn" data-n style="margin-top:10px">${q < 3 ? 'Növbəti' : 'Əvvəldən'}</button>` : ''}`;
    el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { L.push(b.dataset.f); draw(); }); el.querySelector('[data-z]').onclick = () => { L.pop(); draw(); }; const n = el.querySelector('[data-n]'); if (n) n.onclick = () => { q = (q + 1) % 4; L = []; draw(); }; };
  draw();
};

// ---------- seyfi aç: rəqəmləri ayır ----------
W.safeDigits = el => {
  const n = 583, G = [[3, 'təkliklər'], [5, 'yüzlüklər'], [8, 'onluqlar']]; let q = 0, t = [], res = null;
  const draw = () => { const done = q > 2, s = t.join(' '); el.innerHTML = head('Seyfin kodu', `${q} / 3`) + `<div class="saf">${G.map((g, i) => `<span class="${i < q ? 'ok' : i === q ? 'on' : ''}">${i < q ? g[0] : '?'}</span>`).join('')}</div>${done ? msg('ok', 'Seyf açıldı! <b>% 10</b> son rəqəmi verir, <b>// 10</b> onu atır. Üçrəqəmli ədədin ortasını almaq üçün ikisi birlikdə işləyir: n // 10 % 10.') + '<button class="btn" data-r style="margin-top:10px">Yenidən</button>' : `<p class="q">n = ${n}. İndi <b>${G[q][1]}</b> rəqəmini (${G[q][0]}) verən ifadə qur.</p><div class="sfe"><code>${X(s) || '…'}</code></div><div class="ctk">${['n', '//', '%', '10', '100'].map(k => `<button data-k="${k}">${k}</button>`).join('')}<button data-z ${t.length ? '' : 'disabled'}>⌫</button></div><button class="btn" data-c style="width:100%" ${t.length ? '' : 'disabled'}>Yoxla</button>${res ? msg(res[0], res[1]) : ''}`}`;
    const r = el.querySelector('[data-r]'); if (r) { r.onclick = () => { q = 0; t = []; res = null; draw(); }; return; } el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { if (t.length < 9) t.push(b.dataset.k); res = null; draw(); }); el.querySelector('[data-z]').onclick = () => { t.pop(); res = null; draw(); };
    el.querySelector('[data-c]').onclick = () => { const e = PY.evalExpr(s.replace(/\bn\b/g, n)); if (e.err) res = ['bad', `<b>${X(e.err.type)}</b>. İfadə yarımçıqdır: n, əməl, ədəd.`]; else if (Number(e.v) === G[q][0] && t.includes('n')) { q++; t = []; res = ['ok', 'Düzdür, bir rəqəm açıldı.']; } else res = ['bad', `Bu ifadə ${X(PY.repr(e.v))} verir, ${G[q][0]} lazımdır.`]; draw(); }; };
  draw();
};

// ---------- nə daxil etməli? ----------
W.inputBack = el => {
  const T = [['a = int(input())\nprint(a * 2 + 1)', 1, '15', 'Geriyə get: 15 − 1 = 14, 14 : 2 = 7.'], ['a = input()\nb = input()\nprint(a + b)', 2, '2027', 'Burada int yoxdur, ona görə mətnlər yapışır: 20 və 27, 202 və 7 də olar.'], ['a = int(input())\nb = int(input())\nprint(a // b, a % b)', 2, '3 2', 'Qalıq 2-dirsə, b ən azı 3 olmalıdır: məsələn, 11 və 3.']]; let q = 0, v = ['', ''], r = null;
  const draw = () => { const [c, k, out, why] = T[q], ok = r && !r.err && outOf(r) === out; el.innerHTML = head('Nə daxil etmək lazımdır?', `${q + 1} / ${T.length}`) + `${code(c)}<div class="cto"><small>Ekranda bu çıxmalıdır</small><pre>${out}</pre></div><div class="ibk">${Array.from({ length: k }, (_, i) => `<label>${i + 1}-ci input<input class="sel" data-i="${i}" value="${X(v[i])}" autocomplete="off" inputmode="numeric"></label>`).join('')}</div><button class="btn" data-c style="width:100%;margin-top:10px">İşlət</button>${r ? msg(ok ? 'ok' : 'bad', ok ? 'Tapdın. ' + why : r.err ? `<b>${X(r.err.type)}</b>: ${X(PY.hint(r.err) || r.err.message)}` : `Ekranda <b>${X(outOf(r))}</b> çıxdı.`) : ''}${ok ? `<button class="btn" data-n style="margin-top:10px">${q < 2 ? 'Növbəti' : 'Əvvəldən'}</button>` : ''}`;
    el.querySelectorAll('[data-i]').forEach(i => { i.oninput = () => v[+i.dataset.i] = i.value; i.onkeydown = e => { if (e.key === 'Enter') go(); }; }); const go = () => { r = PY.run(c, v.slice(0, k)); draw(); }; el.querySelector('[data-c]').onclick = go; const n = el.querySelector('[data-n]'); if (n) n.onclick = () => { q = (q + 1) % 3; v = ['', '']; r = null; draw(); }; };
  draw();
};

// ---------- math ilə ----------
W.mathTask = el => codeTask(el, 'Hazır funksiya tap', '', [
  { q: 'Proqram niyə işləmir? Çatışmayan sətri əlavə et.', start: 'print(math.sqrt(81))', tests: [{ out: '9.0' }], tip: 'Ən yuxarıda import math yaz.', ok: 'math moduldur, onu əvvəl import etmək lazımdır.' },
  { q: '18 və 24-ün ƏBOB-unu çap et.', start: 'import math\n', tests: [{ out: '6' }], need: [/gcd/, 'math.gcd ilə et.'], tip: 'math.gcd(18, 24)', ok: 'gcd ƏBOB, lcm isə ƏKOB verir.' },
  { q: 'Termometrdə −12 və 7. Fərqi müsbət ədəd kimi çap et.', start: 'a = -12\nb = 7\nprint(a - b)', tests: [{ out: '19' }], need: [/abs/, 'abs() ilə et ki, hansı böyük olsa da işləsin.'], tip: 'abs(a - b)', ok: 'abs üçün import lazım deyil.' }], { keys: ['import math', 'math.', 'abs(', 'print(', '(', ')', ','] });

// ---------- öz həllini yoxla ----------
W.solveP1 = el => codeTask(el, 'Özün yaz, proqram yoxlasın', '', [
  { q: 'Dəqiqə verilir. Neçə saat, neçə dəqiqə olduğunu çap et.', start: 'n = int(input())\n', tests: [{ inp: ['135'], out: '2 15' }, { inp: ['60'], out: '1 0' }, { inp: ['59'], out: '0 59' }], tip: 'Saat: n // 60. Qalan dəqiqə: n % 60.', ok: 'Üç fərqli ədədlə yoxladım, hamısı düzdür.' },
  { q: 'İkirəqəmli ədədin rəqəmləri cəmini tap.', start: 'n = int(input())\n', tests: [{ inp: ['47'], out: '11' }, { inp: ['90'], out: '9' }, { inp: ['99'], out: '18' }], tip: 'a = n // 10, b = n % 10', ok: '47, 90 və 99 ilə yoxladım, düzdür.' },
  { q: 'Düzbucaqlının tərəfləri verilir. Sahəni və perimetri bir sətirdə çap et.', start: '', tests: [{ inp: ['4', '6'], out: '24 20' }, { inp: ['5', '5'], out: '25 20' }], tip: 'print(a * b, 2 * (a + b))', ok: 'Düzdür. input, hesablama və print: hər proqramın üç hissəsi.' }], { keys: ['int(input())', 'print(', '//', '%', '(', ')', ',', '='] });
}
