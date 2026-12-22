// ===== Python dərsləri: vidjetlər =====
{
const { mcGame, sortGame } = window.KP;
const X = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const TYB = v => { const t = PY.tname(v); return `<em class="ty ${t}">${t}</em>`; };
const ev = src => PY.evalExpr(src);
const show = r => r.err ? `<span style="color:var(--bad);font-weight:700">${X(r.err.type)}</span> <small style="color:var(--mut)">${X(r.err.message)}</small>` : `<code class="v">${X(PY.repr(r.v))}</code> ${TYB(r.v)}`;

// 1. Python harada işlədilir
W.pyAreas = el => flipCards(el, 'Python harada istifadə edilir?', [
  ['🤖', 'Süni intellekt', 'ChatGPT, sürücüsüz avtomobillər və üz tanıma sistemlərinin “beyni” Python ilə yazılır.', 'Maşın öyrənməsi'],
  ['📊', 'Məlumat analitikası', 'Böyük dataların analizi, hava proqnozu, fond birjasının proqnozlaşdırılması.', 'Data Science'],
  ['🌐', 'Veb inkişaf', 'Instagram, Netflix, Spotify kimi platformaların arxa fon (backend) hissəsində Python (Django/Flask) dayanır.', 'Web Development'],
  ['⚙️', 'Avtomatlaşdırma', 'Gündəlik darıxdırıcı işləri (məs. 1000 faylın adını dəyişmək) saniyələr içində edən skriptlər.'],
  ['🛡️', 'Kiber təhlükəsizlik', 'Etik hakerlər və təhlükəsizlik mütəxəssisləri sistemləri qorumaq üçün Python-dan istifadə edirlər.'],
]);

// 2. Dəyişən = qutu
W.varBox = el => {
  const L = ['yas = 16', 'ad = "Leyla"', 'print(ad, yas)', 'yas = 17', 'print(ad, yas)'];
  const NOTE = ['<b>yas</b> adlı qutu yaradılır, içinə <b>16</b> qoyulur.', '<b>ad</b> qutusu yaradılır, içinə mətn qoyulur.', 'print qutuların <b>içindəkini</b> ekrana çıxarır.', 'Qutuya yeni qiymət qoyulur — <b>köhnə qiymət silinir</b>.', 'İndi ekranda yeni qiymət görünür.'];
  let k = 0, rt;
  el.innerHTML = head('Dəyişən — adı yazılmış qutu', 'ANİMASİYA') + `<div class="vb"><pre class="pyc vbcode"></pre><div class="vbshelf"></div></div><div class="msg vbn"></div><div class="pycon" style="margin-top:8px"><div class="ch">▶ Ekran</div><pre class="vbout"> </pre></div><div class="row" style="margin-top:10px"><button class="btn g" data-r>↺</button><button class="btn" data-s style="flex:1">▶ Növbəti sətir</button></div>`;
  const $ = s => el.querySelector(s);
  function draw(pop) {
    $('.vbcode').innerHTML = L.map((l, i) => `<div class="${i === k - 1 ? 'vbl on' : i < k ? 'vbl dn' : 'vbl'}">${PY.hlLine(l)}</div>`).join('');
    const G = rt ? [...rt.G.entries()] : [];
    $('.vbshelf').innerHTML = G.length ? G.map(([n, v]) => `<div class="vbx${pop === n ? ' pop' : ''}"><div class="vbv">${X(PY.repr(v))}</div><div class="vbl2">${n}</div>${TYB(v)}</div>`).join('') : '<p style="color:var(--mut);margin:0;font-size:14px">Yaddaş hələ boşdur</p>';
    $('.vbn').innerHTML = k ? NOTE[k - 1] : '“Növbəti sətir” düyməsinə basın.';
    $('.vbout').textContent = rt ? rt.text() || ' ' : ' ';
    $('[data-s]').disabled = k >= L.length;
  }
  $('[data-s]').onclick = () => { rt = PY.run(L.slice(0, ++k).join('\n')).rt; const a = /^(\w+) =/.exec(L[k - 1]); draw(a && a[1]); };
  $('[data-r]').onclick = () => { k = 0; rt = null; draw(); };
  draw();
};

// 3. Ad yoxlayıcısı
const PKW = ['False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await', 'break', 'class', 'continue', 'def', 'del', 'elif', 'else', 'except', 'finally', 'for', 'from', 'global', 'if', 'import', 'in', 'is', 'lambda', 'nonlocal', 'not', 'or', 'pass', 'raise', 'return', 'try', 'while', 'with', 'yield'];
const BUILT = ['print', 'input', 'int', 'float', 'str', 'type', 'abs', 'list', 'len', 'round', 'max', 'min', 'bool'];
W.nameCheck = el => {
  el.innerHTML = head('Dəyişən adını yoxla', 'YOXLAYICI') + `<input class="inp" id="nm" value="qiymet_orta" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="ad yazın…"><div class="chips" style="margin-top:8px">${['ad', '1ad', '_say', 'test 1', 'qiymet-orta', 'if', 'Say', 'print', 'yaş', 'ad@'].map(x => `<button class="chip" data-x="${X(x)}">${X(x)}</button>`).join('')}</div><div id="nr"></div>`;
  const inp = el.querySelector('#nm');
  const chk = () => {
    const s = inp.value;
    const R = [
      ['Rəqəmlə başlamır', s.length > 0 && !/^\d/.test(s)],
      ['Boşluq yoxdur', !/\s/.test(s)],
      ['Açar söz deyil', !PKW.includes(s)],
      ['Yalnız hərf, rəqəm və _', /^[\p{L}\p{N}_]*$/u.test(s) ? (/^[A-Za-z0-9_]*$/.test(s) ? true : 'warn') : false],
    ];
    const ok = s && R.every(r => r[1]), built = BUILT.includes(s);
    el.querySelector('#nr').innerHTML = `<ul class="nmr">${R.map(([t, v]) => `<li class="${v === true ? 'ok' : v === 'warn' ? 'wn' : 'no'}">${v === true ? '✔' : v === 'warn' ? '!' : '✘'} ${t}${v === 'warn' ? ' <small>— Python ə, ş, ç kimi hərfləri qəbul edir, amma adları ingilis hərfləri ilə yazmaq qəbul olunmuş qaydadır</small>' : ''}</li>`).join('')}</ul>
    <div class="msg ${!s ? '' : ok && !built ? 'ok' : ok ? '' : 'bad'}" ${ok && built ? 'style="background:var(--ambt);color:var(--amb)"' : ''}>${!s ? 'Ad yazın' : !ok ? `<b>${X(s)}</b> — yanlış addır, Python xəta verəcək.` : built ? `<b>${X(s)}</b> — xəta vermir, amma bu, Python-un daxili funksiyasıdır. Belə ad verməyin!` : `<b>${X(s)}</b> — düzgün addır.${/[A-Z]/.test(s) ? ' Yadda saxla: böyük-kiçik hərf fərqlidir.' : ''}`}</div>`;
  };
  inp.oninput = chk; el.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { inp.value = b.dataset.x; chk(); }); chk();
};
W.nameGame = el => sortGame(el, 'Bu dəyişən adı düzgündürmü?', ['✔ Düzgündür', '✘ Yanlışdır'], [
  ['<code>_total_amount</code>', 0], ['<code>2nd_user</code>', 1, 'Rəqəmlə başlayır.'], ['<code>my-variable</code>', 1, '“-” işarəsi olmaz.'], ['<code>user_name</code>', 0], ['<code>First_Name</code>', 0],
  ['<code>while</code>', 1, 'Açar sözdür.'], ['<code>Value1</code>', 0], ['<code>W1_W2</code>', 0], ['<code>ad soyad</code>', 1, 'Boşluq var.'], ['<code>/users</code>', 1, '“/” işarəsi olmaz.'],
  ['<code>True</code>', 1, 'Açar sözdür.'], ['<code>_ad2</code>', 0], ['<code>say$</code>', 1, '“$” işarəsi olmaz.'], ['<code>SAY</code>', 0, 'Düzgündür, amma say və Say-dən fərqli dəyişəndir.'], ['<code>import</code>', 1, 'Açar sözdür.']], 10);

// 4. print laboratoriyası
W.printLab = el => {
  el.innerHTML = head('print() laboratoriyası: sep və end', 'TƏCRÜBƏ') + `<div class="plg"><label>1-ci<input class="inp" data-v value="Bakı"></label><label>2-ci<input class="inp" data-v value="Gəncə"></label><label>3-cü<input class="inp" data-v value="Şəki"></label></div>
  <div class="plg two"><label>sep = <input class="inp" id="psep" value="-"></label><label>end = <input class="inp" id="pend" value="\\n"></label></div>
  <div class="chips">${[['sep=" " (susmaya görə)', ' ', null], ['sep="-"', '-', null], ['sep=""', '', null], ['sep=", "', ', ', null], ['end="!"', null, '!'], ['end="\\n" (susmaya görə)', null, '\\n'], ['sep="\\n"', '\\n', null]].map(([t, a, b], i) => `<button class="chip" data-p="${i}">${X(t)}</button>`).join('')}</div>
  <pre class="pyc" id="pcode"></pre><div class="pycon"><div class="ch">▶ Ekran</div><pre id="pout"></pre></div><p style="font-size:13px;color:var(--mut);margin:6px 0 0"><span class="pl-s">sep</span> — məlumatların arasına, <span class="pl-e">end</span> — çapın sonuna qoyulur. <b>↵</b> yeni sətir deməkdir.</p>`;
  const P = [[' ', null], ['-', null], ['', null], [', ', null], [null, '!'], [null, '\\n'], ['\\n', null]];
  const $ = s => el.querySelector(s), un = s => s.replace(/\\n/g, '\n').replace(/\\t/g, '\t');
  const q = s => '"' + s.replace(/"/g, '\\"') + '"';
  function upd() {
    const V = [...el.querySelectorAll('[data-v]')].map(i => i.value).filter(x => x !== '');
    const sep = $('#psep').value, end = $('#pend').value;
    const args = V.map(q).concat(sep !== ' ' ? [`sep=${q(sep)}`] : []).concat(end !== '\\n' ? [`end=${q(end)}`] : []);
    const code = `print(${args.join(', ')})\nprint("Sumqayıt")`; $('#pcode').innerHTML = PY.hl(code);
    const r = PY.run(code); if (r.err) { $('#pout').innerHTML = `<span style="color:#ff8f94">${X(r.err.type)}: ${X(r.err.message)}</span>`; return; }
    const mk = (s, c) => s.split('\n').map(x => x === '' && c ? '' : x).map((x, i, a) => `<span class="${c}">${X(x).replace(/ /g, c ? '␣' : ' ')}${i < a.length - 1 ? '↵' : ''}</span>`).join('\n');
    let h = ''; V.forEach((v, i) => { h += X(v); if (i < V.length - 1) h += mk(un(sep), 'pl-s'); }); h += mk(un(end), 'pl-e'); h += 'Sumqayıt↵';
    $('#pout').innerHTML = h;
  }
  el.querySelectorAll('input').forEach(i => i.oninput = upd);
  el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const [a, c] = P[+b.dataset.p]; if (a != null) $('#psep').value = a; if (c != null) $('#pend').value = c; upd(); });
  upd();
};

// 5. Tipi tap
W.typeSort = el => sortGame(el, 'Bu qiymətin tipi nədir?', ['int', 'float', 'str', 'list'], [
  ['<code>5</code>', 0], ['<code>-10</code>', 0], ['<code>0</code>', 0], ['<code>3.14</code>', 1], ['<code>2.0</code>', 1, 'Nöqtə varsa — float, hətta .0 olsa belə.'], ['<code>"Python"</code>', 2],
  ['<code>\'2026\'</code>', 2, 'Dırnaq içindədir — rəqəm olsa da mətndir.'], ['<code>"5"</code>', 2, 'Dırnaq içindədir — str.'], ['<code>[1, 5, "alma"]</code>', 3], ['<code>"3.14"</code>', 2, 'Dırnaq içindədir — str.'],
  ['<code>[]</code>', 3, 'Boş siyahı da list-dir.'], ['<code>7 / 7</code>', 1, 'Bölmə həmişə float verir: 1.0'], ['<code>-0.5</code>', 1], ['<code>9 // 2</code>', 0, '4 — iki int-in tam bölməsi int-dir.']], 10);

// 6. Çevirmə maşını
W.convLab = el => {
  el.innerHTML = head('Tip çevirmə maşını', 'TƏCRÜBƏ') + `<p style="margin:0 0 6px;font-size:14px;color:var(--mut)">Qiyməti yazın (mətni dırnaqla) və ya hazırlardan seçin, sonra funksiyanı seçin.</p><input class="inp" id="cv" value="5.9" autocapitalize="off" spellcheck="false"><div class="chips" style="margin-top:8px">${['5.9', '"10"', '8', '"3.14"', '"on"', '-2.7', '25', '"25"', '12.5'].map(x => `<button class="chip" data-x='${X(x)}'>${X(x)}</button>`).join('')}</div>
  <div class="cvm">${['int', 'float', 'str'].map(f => `<button class="btn${f === 'int' ? '' : ' g'}" data-f="${f}">${f}( )</button>`).join('')}</div><div class="cvres"></div>`;
  let f = 'int';
  const NT = (v, fn, r) => {
    if (r.err) return 'Bu mətni ədədə çevirmək mümkün deyil — proqram dayanır.';
    if (fn === 'int' && PY.tname(v) === 'float') return Number(v) % 1 ? 'Nöqtədən sonrakı hissə sadəcə atıldı — yuvarlaqlaşdırılmadı!' : 'Kəsr hissə sıfır idi, sadəcə atıldı.';
    if (fn === 'float' && PY.tname(v) === 'int') return 'Tam ədədin sonuna .0 əlavə olundu.';
    if (fn === 'str') return 'Sanki kənarlarına dırnaq qoyuldu — artıq mətndir.';
    if (PY.tname(v) === 'str') return 'Dırnaq içindəki yazı ədədə çevrildi.';
    return '';
  };
  const run = () => {
    const src = el.querySelector('#cv').value.trim(); const a = ev(src);
    if (a.err) { el.querySelector('.cvres').innerHTML = `<div class="msg bad">Bu yazılış düzgün deyil. Mətni dırnaq içində yazın: <code>"10"</code></div>`; return; }
    const r = ev(`${f}(${src})`);
    el.querySelector('.cvres').innerHTML = `<div class="cvf"><div>${show(a)}</div><span class="cva">➜ <b>${f}()</b> ➜</span><div>${show(r)}</div></div><div class="msg ${r.err ? 'bad' : 'ok'}">${NT(a.v, f, r)}</div>`;
  };
  el.querySelector('#cv').oninput = run;
  el.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { el.querySelector('#cv').value = b.dataset.x; run(); });
  el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { f = b.dataset.f; el.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('g', x !== b)); run(); });
  run();
};

// 7. Operator kalkulyatoru
W.opCalc = el => {
  el.innerHTML = head('7 operator bir baxışda', 'KALKULYATOR') + `<div class="plg two"><label>a = <input class="inp" id="oa" value="9" inputmode="decimal"></label><label>b = <input class="inp" id="ob" value="2" inputmode="decimal"></label></div><div class="chips">${[['9', '2'], ['8', '2'], ['7', '3'], ['-7', '2'], ['7.5', '2'], ['2', '10'], ['5', '0']].map(([a, b]) => `<button class="chip" data-a="${a}" data-b="${b}">${a} və ${b}</button>`).join('')}</div><div class="scroll"><table class="t opct"><thead><tr><th>Operator</th><th>İfadə</th><th>Nəticə</th></tr></thead><tbody></tbody></table></div>`;
  const NM = [['+', 'Toplama'], ['-', 'Çıxma'], ['*', 'Vurma'], ['/', 'Bölmə'], ['//', 'Tam bölmə'], ['%', 'Qalıq'], ['**', 'Qüvvət']];
  const upd = () => {
    const a = el.querySelector('#oa').value.trim() || '0', b = el.querySelector('#ob').value.trim() || '0';
    const bb = /^-/.test(b) ? `(${b})` : b, aa = /^-/.test(a) ? `(${a})` : a;
    el.querySelector('tbody').innerHTML = NM.map(([o, n]) => { const r = ev(`${aa} ${o} ${bb}`); return `<tr class="${o === '/' ? 'hl' : ''}"><td><b style="font-family:JetBrains Mono,monospace;font-size:18px">${X(o)}</b><br><small>${n}</small></td><td><code>${X(a)} ${X(o)} ${X(b)}</code></td><td>${show(r)}</td></tr>`; }).join('');
  };
  el.querySelectorAll('input').forEach(i => i.oninput = upd);
  el.querySelectorAll('[data-a]').forEach(c => c.onclick = () => { el.querySelector('#oa').value = c.dataset.a; el.querySelector('#ob').value = c.dataset.b; upd(); });
  upd();
};

// 8. Alma: // və %
W.apples = el => {
  let a = 7, b = 3, busy = false;
  el.innerHTML = head('// və %: almaları uşaqlara bölək', 'ANİMASİYA') + `<div class="plg two"><label>Alma: <b id="aa">7</b><input type="range" min="0" max="20" value="7" id="ar"></label><label>Uşaq: <b id="bb">3</b><input type="range" min="1" max="6" value="3" id="br"></label></div><div class="apbowl"></div><div class="apkids"></div><div class="aprs"></div><button class="btn" id="ago" style="width:100%;margin-top:10px">🍎 Böl</button>`;
  const $ = s => el.querySelector(s);
  function base() {
    $('.apbowl').innerHTML = `<span class="apl">Səbət:</span>` + Array.from({ length: a }, () => '<i>🍎</i>').join('');
    $('.apkids').innerHTML = Array.from({ length: b }, (_, i) => `<div class="apk"><div class="aph">🧒</div><div class="apc"></div><small>${i + 1}</small></div>`).join('');
    $('.aprs').innerHTML = '';
  }
  async function go() {
    if (busy) return; busy = true; base(); const kids = el.querySelectorAll('.apc'); const bowl = $('.apbowl');
    const q = Math.floor(a / b);
    for (let r = 0; r < q; r++) for (let i = 0; i < b; i++) { const ap = bowl.querySelector('i:last-of-type'); ap.remove(); kids[i].insertAdjacentHTML('beforeend', '<i class="apn">🍎</i>'); await new Promise(s => setTimeout(s, Math.max(60, 420 - a * 15))); }
    $('.aprs').innerHTML = `<div class="cvf" style="justify-content:space-around"><div style="text-align:center"><code class="v" style="font-size:20px">${a} // ${b} = ${q}</code><br><small>hər uşağa neçə tam alma düşdü</small></div><div style="text-align:center"><code class="v" style="font-size:20px">${a} % ${b} = ${a % b}</code><br><small>səbətdə neçə alma qaldı</small></div></div>`;
    bowl.querySelectorAll('i').forEach(i => i.classList.add('left'));
    busy = false;
  }
  $('#ar').oninput = e => { a = +e.target.value; $('#aa').textContent = a; if (!busy) base(); };
  $('#br').oninput = e => { b = +e.target.value; $('#bb').textContent = b; if (!busy) base(); };
  $('#ago').onclick = go; base();
};

// 9. Ədədin rəqəmləri
W.digits = el => {
  el.innerHTML = head('// və % ilə rəqəmləri ayırmaq', 'TƏCRÜBƏ') + `<label>n = <input class="inp" id="dn" value="4567" inputmode="numeric" style="width:9em;display:inline-block"></label><div class="dgb"></div><div class="dgx"></div>`;
  const NM = ['təklik', 'onluq', 'yüzlük', 'minlik', 'on minlik', 'yüz minlik'];
  const upd = () => {
    const s = el.querySelector('#dn').value.replace(/\D/g, '').slice(0, 6) || '0', n = s.length;
    el.querySelector('.dgb').innerHTML = [...s].map((d, i) => `<div class="dgd" data-p="${n - 1 - i}"><b>${d}</b><small>${NM[n - 1 - i]}</small></div>`).join('');
    const E = []; for (let p = 0; p < n; p++) { const pw = 10 ** p; const ex = p === 0 ? 'n % 10' : p === n - 1 ? `n // ${pw}` : `n // ${pw} % 10`; E.push([p, ex, ev(`${s} ${p === 0 ? '% 10' : p === n - 1 ? `// ${pw}` : `// ${pw} % 10`}`).v]); }
    el.querySelector('.dgx').innerHTML = E.map(([p, ex, v]) => `<button class="dge" data-p="${p}"><code>${ex}</code> ➜ <b>${PY.repr(v)}</b> <small>(${NM[p]} rəqəmi)</small></button>`).join('') + (n > 1 ? `<button class="dge" data-p="cut"><code>n // 10</code> ➜ <b>${ev(`${s} // 10`).v}</b> <small>(sonuncu rəqəm atılır)</small></button>` : '');
    el.querySelectorAll('.dge').forEach(b => b.onclick = () => { el.querySelectorAll('.dgd').forEach(d => d.classList.toggle('on', b.dataset.p === 'cut' ? d.dataset.p !== '0' : d.dataset.p === b.dataset.p)); el.querySelectorAll('.dge').forEach(x => x.classList.toggle('on', x === b)); });
  };
  el.querySelector('#dn').oninput = upd; upd();
};

// 10. Nəticəni tap (ifadələr)
W.exprGame = el => {
  const Q = [['4 / 2', ['2', '2.0', '2.5', 'Error']], ['5 + 2.0', ['7', '7.0', '52.0', 'Error']], ['"Salam" + "Bakı"', ['"Salam Bakı"', '"SalamBakı"', 'Error', '"Salam"']], ['"A" * 3', ['"AAA"', '"A3"', '"A A A"', 'Error']],
    ['"A" + 5', ['"A5"', '"A" * 5', 'TypeError', '5']], ['9 // 2', ['4.5', '4', '5', '1']], ['9 % 2', ['4', '1', '4.5', '0']], ['-7 // 2', ['-3', '-4', '-3.5', '3']], ['7.5 // 2', ['3', '3.0', '3.75', '4.0']],
    ['2 ** 3', ['6', '8', '9', '5']], ['8 / 2', ['4', '4.0', '16', '0']], ['17 // 5 + 17 % 5', ['3', '5', '2', '5.4']], ['int(5.9)', ['6', '5', '5.9', '5.0']], ['float(8)', ['8', '8.0', '"8"', 'Error']]];
  mcGame(el, 'Nəticə nə olacaq?', Q.map(([e, o]) => { const r = ev(e); const ans = r.err ? (o.includes(r.err.type) ? r.err.type : 'Error') : PY.repr(r.v).replace(/'/g, '"'); return { q: `<code style="font-size:20px">${X(e)}</code>`, o: o.map(X), a: o.indexOf(ans), e: r.err ? `${r.err.type}: ${X(r.err.message)}` : `Nəticə: <b>${X(PY.repr(r.v))}</b> (${PY.tname(r.v)})` }; }).filter(q => q.a >= 0), 'OYUN');
};

// 11. input(): str və int fərqi
W.inputDuo = el => {
  el.innerHTML = head('input() həmişə mətn qaytarır', 'MÜQAYİSƏ') + `<label>İstifadəçi yazır: <input class="inp" id="iv" value="12" style="width:8em;display:inline-block" autocapitalize="off"></label><div class="duo"><div><pre class="pyc">${PY.hl('x = input()\nprint(x * 2)')}</pre><div class="pycon"><div class="ch">▶ Ekran</div><pre data-o="0"></pre></div></div><div><pre class="pyc">${PY.hl('x = int(input())\nprint(x * 2)')}</pre><div class="pycon"><div class="ch">▶ Ekran</div><pre data-o="1"></pre></div></div></div><div class="msg" id="im"></div>`;
  const upd = () => {
    const v = el.querySelector('#iv').value;
    ['x = input()\nprint(x * 2)', 'x = int(input())\nprint(x * 2)'].forEach((c, i) => { const r = PY.run(c, [v]); el.querySelector(`[data-o="${i}"]`).innerHTML = X(r.out) + (r.err ? `<span style="color:#ff8f94">${X(r.err.type)}: ${X(r.err.message)}</span>` : ''); });
    el.querySelector('#im').innerHTML = /^\s*-?\d+\s*$/.test(v) ? `Solda <b>"${X(v)}"</b> mətndir — <b>* 2</b> onu iki dəfə təkrarlayır. Sağda int() onu ədədə çevirib — həqiqətən 2-yə vurulur.` : 'Sağdakı proqram xəta verdi: bu mətn tam ədədə çevrilmir (ValueError).';
  };
  el.querySelector('#iv').oninput = upd; upd();
};

// 12. math laboratoriyası
W.mathLab = el => {
  const F = [['math.sqrt', 1, ['16']], ['math.pi', 0, []], ['math.factorial', 1, ['5']], ['math.gcd', 2, ['12', '18']], ['math.lcm', 2, ['12', '18']], ['abs', 1, ['-10']]];
  let f = 0;
  el.innerHTML = head('math modulu laboratoriyası', 'TƏCRÜBƏ') + `<div class="chips">${F.map((x, i) => `<button class="chip${i ? '' : ' on'}" data-i="${i}">${x[0]}</button>`).join('')}</div><div class="mlargs"></div><pre class="pyc mlcode"></pre><div class="mlres"></div>`;
  const upd = () => {
    const [n, k] = F[f], A = [...el.querySelectorAll('.mlargs input')].map(i => i.value.trim() || '0');
    const ex = k ? `${n}(${A.join(', ')})` : n; el.querySelector('.mlcode').innerHTML = PY.hl(`import math\nprint(${ex})`);
    const r = ev(ex); el.querySelector('.mlres').innerHTML = `<div class="msg ${r.err ? 'bad' : 'ok'}" style="font-size:17px">Nəticə: ${show(r)}${r.err ? `<br><small>${X(PY.hint(r.err))}</small>` : ''}</div>`;
  };
  const sel = i => { f = i; el.querySelectorAll('[data-i]').forEach(b => b.classList.toggle('on', +b.dataset.i === i)); el.querySelector('.mlargs').innerHTML = F[i][2].map((v, j) => `<label style="display:inline-flex;align-items:center;gap:6px;margin-right:10px">${F[i][1] > 1 ? 'ab'[j] : 'x'} = <input class="inp" value="${v}" style="width:6em" inputmode="decimal"></label>`).join(''); el.querySelectorAll('.mlargs input').forEach(x => x.oninput = upd); upd(); };
  el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => sel(+b.dataset.i)); sel(0);
};

// 13. Python test bankı (kod izləmə ilə)
W.pyBank = el => {
  const B = K.bank || [], KEY = 'kpbank_' + K.id, L = 'ABCDE'; let A = Array(B.length).fill(null), i = 0;
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.length === B.length) A = s; } catch (e) { }
  const sv = () => { try { localStorage.setItem(KEY, JSON.stringify(A)); } catch (e) { } };
  const okA = k => A[k] != null && (B[k].o ? A[k] === B[k].a : String(A[k]).trim() === String(B[k].a));
  const grid = () => `<div class="tbg">${B.map((q, k) => `<button data-j="${k}" class="${A[k] == null ? '' : okA(k) ? 'ok' : 'bad'} ${k === i ? 'cur' : ''}">${k + 1}</button>`).join('')}</div>`;
  function draw() {
    const done = A.filter(x => x != null).length, ok = B.filter((_, k) => okA(k)).length, q = B[i], a = A[i];
    const body = q.o ? `<div class="qz" style="border:0;padding:0;margin:0"><div class="qo">${q.o.map((o, k) => `<button data-k="${k}" class="${a == null ? '' : k === q.a ? 'ok' : k === a ? 'bad' : ''}"><b>${L[k]})</b><span class="${q.m ? 'pyo' : ''}">${q.m ? X(o) : o}</span></button>`).join('')}</div></div>`
      : `<div class="row" style="gap:8px"><input class="inp" id="ba" inputmode="${isNaN(q.a) ? 'text' : 'numeric'}" autocapitalize="off" autocomplete="off" placeholder="Cavabı yazın" value="${a == null ? '' : X(a)}" ${a != null ? 'disabled' : ''} style="flex:1"><button class="btn" id="bk" ${a != null ? 'disabled' : ''}>Yoxla</button></div>`;
    el.innerHTML = head(`Test bankı · ${done}/${B.length} həll olunub · ${ok} düz`, 'TEST') + grid() + `<p class="q">${i + 1}. ${q.q}</p>${q.c ? `<pre class="pyc">${PY.hl(q.c)}</pre>` : ''}${body}${a == null ? '' : `<div class="msg ${okA(i) ? 'ok' : 'bad'}">${okA(i) ? 'Düzdür!' : 'Səhv. Düzgün cavab: ' + (q.o ? L[q.a] + ')' : '<b>' + X(q.a) + '</b>')}${q.s ? '<br>' + q.s : ''}</div>`}${a != null && (q.c || q.tc) && !q.nt ? `<button class="btn g" id="btr" style="width:100%;margin-top:10px">👣 Kodu addım-addım izlə</button><div id="btw"></div>` : ''}<div class="row" style="margin-top:12px;justify-content:space-between"><button class="btn g" id="pv" ${i ? '' : 'disabled'}>◀</button><button class="btn g" id="rs">↺ Sıfırla</button><button class="btn" id="nx" ${i < B.length - 1 ? '' : 'disabled'}>▶</button></div>`;
    el.querySelectorAll('.qo button').forEach(b => b.onclick = () => { if (A[i] != null) return; A[i] = +b.dataset.k; sv(); draw(); });
    const bk = el.querySelector('#bk'); if (bk) { const go = () => { const v = el.querySelector('#ba').value.trim(); if (!v) return; A[i] = v; sv(); draw(); }; bk.onclick = go; el.querySelector('#ba').onkeydown = e => { if (e.key === 'Enter') go(); }; }
    const tr = el.querySelector('#btr'); if (tr) tr.onclick = () => { tr.remove(); PY.mount(el.querySelector('#btw'), { code: q.tc || q.c, inp: q.inp || [], title: 'Kodu izlə' }); };
    el.querySelectorAll('.tbg button').forEach(b => b.onclick = () => { i = +b.dataset.j; draw(); });
    el.querySelector('#pv').onclick = () => { i--; draw(); }; el.querySelector('#nx').onclick = () => { i++; draw(); };
    el.querySelector('#rs').onclick = () => { A = Array(B.length).fill(null); i = 0; sv(); draw(); };
  }
  draw();
};

// ===== Dərs 2: şərt operatoru =====
const BT = v => `<span class="bt ${v ? 't' : 'f'}">${v ? 'True' : 'False'}</span>`;
W.cmpLab = el => {
  el.innerHTML = head('6 müqayisə operatoru', 'TƏCRÜBƏ') + `<div class="plg two"><label>a = <input class="inp" id="ca" value="10" inputmode="decimal"></label><label>b = <input class="inp" id="cb" value="10" inputmode="decimal"></label></div><div class="chips">${[['10', '10'], ['7', '3'], ['4', '4.0'], ['-5', '2'], ['"abc"', '"abd"'], ['"2"', '"10"']].map(([a, b]) => `<button class="chip" data-a='${X(a)}' data-b='${X(b)}'>${X(a)} və ${X(b)}</button>`).join('')}</div><div class="cmpg"></div>`;
  const upd = () => {
    const a = el.querySelector('#ca').value.trim() || '0', b = el.querySelector('#cb').value.trim() || '0';
    el.querySelector('.cmpg').innerHTML = ['==', '!=', '>', '<', '>=', '<='].map(o => { const r = ev(`(${a}) ${o} (${b})`); return `<div><code>${X(a)} ${o} ${X(b)}</code>${r.err ? `<small style="color:var(--bad)">${X(r.err.type)}</small>` : BT(r.v)}</div>`; }).join('');
  };
  el.querySelectorAll('input').forEach(i => i.oninput = upd);
  el.querySelectorAll('[data-a]').forEach(c => c.onclick = () => { el.querySelector('#ca').value = c.dataset.a; el.querySelector('#cb').value = c.dataset.b; upd(); });
  upd();
};
W.strCmp = el => {
  el.innerHTML = head('Sətirlər simvol-simvol müqayisə olunur', 'TƏCRÜBƏ') + `<div class="plg two"><label>1-ci sətir<input class="inp" id="s1" value="2" autocapitalize="off" spellcheck="false"></label><label>2-ci sətir<input class="inp" id="s2" value="10" autocapitalize="off" spellcheck="false"></label></div><div class="chips">${[['2', '10'], ['92', '1191919'], ['abc', 'abd'], ['Alma', 'alma'], ['Kitab', 'kitab'], ['əl', 'zoo'], ['alma', 'almaz']].map(([a, b]) => `<button class="chip" data-a="${X(a)}" data-b="${X(b)}">"${X(a)}" və "${X(b)}"</button>`).join('')}</div><div id="sv"></div>`;
  const upd = () => {
    const a = [...el.querySelector('#s1').value], b = [...el.querySelector('#s2').value], n = Math.max(a.length, b.length);
    let d = -1; for (let i = 0; i < n; i++) if (a[i] !== b[i]) { d = i; break; }
    const row = (A) => `<div class="sc">${Array.from({ length: n }, (_, i) => A[i] === undefined ? `<span class="no">∅<small>yoxdur</small></span>` : `<span class="${i < d || d < 0 ? 'eq' : i === d ? 'df' : 'no'}">${X(A[i])}<small>${A[i].codePointAt(0)}</small></span>`).join('')}</div>`;
    const sa = a.join(''), sb = b.join(''), gt = sa > sb, eq = sa === sb;
    let why;
    if (eq) why = 'Bütün simvollar eynidir — sətirlər bərabərdir.';
    else if (a[d] === undefined || b[d] === undefined) why = `İlk ${d} simvol eynidir, amma ${a[d] === undefined ? '1-ci' : '2-ci'} sətir qurtardı. Qısa olan sətir kiçik sayılır.`;
    else why = `İlk fərqli simvol ${d + 1}-ci yerdədir: "${X(a[d])}" (${a[d].codePointAt(0)}) və "${X(b[d])}" (${b[d].codePointAt(0)}). Kodu böyük olan böyükdür.`;
    el.querySelector('#sv').innerHTML = row(a) + row(b) + `<div class="msg ${eq ? '' : 'ok'}">${why}<br><b style="font-family:JetBrains Mono,monospace">"${X(sa)}" ${eq ? '==' : gt ? '>' : '<'} "${X(sb)}"</b> → <code>"${X(sa)}" &gt; "${X(sb)}"</code> ${BT(gt)}</div>`;
  };
  el.querySelectorAll('input').forEach(i => i.oninput = upd);
  el.querySelectorAll('[data-a]').forEach(c => c.onclick = () => { el.querySelector('#s1').value = c.dataset.a; el.querySelector('#s2').value = c.dataset.b; upd(); });
  upd();
};
function traceLines(code) { const rt = new PY.Runtime(code, []); const seen = new Set(); if (rt.cur >= 0) seen.add(rt.cur); let st; for (let i = 0; i < 500; i++) { st = rt.step(); if (rt.cur >= 0) seen.add(rt.cur); if (st !== 'ok') break; } return { seen, out: rt.text(), err: rt.err }; }
W.ifPath = el => {
  const V = [['if', 'x = {X}\nif x > 10:\n    print("böyük")\nprint("son")'], ['if – else', 'x = {X}\nif x > 10:\n    print("böyük")\nelse:\n    print("kiçik və ya bərabər")\nprint("son")'], ['if – elif – else', 'x = {X}\nif x > 10:\n    print("böyük")\nelif x > 5:\n    print("orta")\nelse:\n    print("kiçik")\nprint("son")']];
  let k = 0, x = 7;
  el.innerHTML = head('Proqram hansı yolla gedir?', 'ANİMASİYA') + `<div class="ctabs t3">${V.map((v, i) => `<button data-k="${i}" class="${i ? '' : 'on'}" style="font-family:JetBrains Mono,monospace">${v[0]}</button>`).join('')}</div><label>x = <b id="xv">7</b><input type="range" min="0" max="20" value="7" id="xr" style="width:100%"></label><div class="pybox" style="margin-top:8px"><div class="pycode ifp"></div></div><div class="pycon" style="margin-top:8px"><div class="ch">▶ Ekran</div><pre class="ifo"></pre></div><p style="font-size:13px;color:var(--mut);margin:6px 0 0">Yaşıl sətirlər icra olunur, solğun sətirlər keçilir.</p>`;
  const upd = () => {
    const code = V[k][1].replace('{X}', x), L = code.split('\n'), t = traceLines(code);
    el.querySelector('.ifp').innerHTML = L.map((l, i) => {
      const ws = /^ */.exec(l)[0].length; let badge = '';
      const m = /^\s*(if|elif) (.*):$/.exec(l); if (m) badge = t.seen.has(i) ? ' ' + BT(ev(`${x} ${m[2].replace(/^x/, '')}`).v) : ' <span class="bt" style="background:#6b7280">yoxlanmadı</span>';
      const on = t.seen.has(i) || (/^\s*else:/.test(l) && L.slice(i + 1).some((q, j) => t.seen.has(i + 1 + j) && /^\s{4}/.test(q) && !L.slice(i + 1, i + 1 + j).some(z => /^\S/.test(z))));
      return `<div class="ln ${on ? 'ls' : ''}" style="${on ? '' : 'opacity:.4'}"><span class="n">${i + 1}</span><span class="tx">${ws ? `<span class="ws">${'·'.repeat(ws)}</span>` : ''}${PY.hlLine(l.slice(ws))}${badge}</span></div>`;
    }).join('');
    el.querySelector('.ifo').textContent = t.out;
  };
  el.querySelector('#xr').oninput = e => { x = +e.target.value; el.querySelector('#xv').textContent = x; upd(); };
  el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { k = +b.dataset.k; el.querySelectorAll('[data-k]').forEach(z => z.classList.toggle('on', z === b)); upd(); });
  upd();
};
W.elifLab = el => {
  const C = [[90, 'A'], [80, 'B'], [70, 'C'], [60, 'D'], [50, 'E']];
  el.innerHTML = head('elif pilləkəni: yalnız ilk doğru şərt işləyir', 'ANİMASİYA') + `<label>score = <b id="sv2">85</b><input type="range" min="0" max="100" value="85" id="sr" style="width:100%"></label><div class="ladder"></div><div class="msg" id="lm"></div>`;
  const upd = () => {
    const sc = +el.querySelector('#sr').value; el.querySelector('#sv2').textContent = sc;
    let hit = C.findIndex(([v]) => sc >= v); if (hit < 0) hit = C.length;
    el.querySelector('.ladder').innerHTML = C.map(([v, g], i) => `<div class="${i < hit ? 'lf' : i === hit ? 'lt' : 'ls'}"><code>${i ? 'elif' : 'if'} score &gt;= ${v}: print("${g}")</code><b>${i < hit ? 'False' : i === hit ? 'True ✔ icra olunur' : 'yoxlanmadı'}</b></div>`).join('') + `<div class="${hit === C.length ? 'lt' : 'ls'}"><code>else: print("F")</code><b>${hit === C.length ? '✔ icra olunur' : 'keçildi'}</b></div>`;
    el.querySelector('#lm').innerHTML = `Ekrana: <b style="font-family:JetBrains Mono,monospace">${hit < C.length ? C[hit][1] : 'F'}</b>. ${hit > 0 && hit < C.length ? `Aşağıdakı şərtlər də doğru ola bilərdi, amma onlar <b>yoxlanmır</b> — ilk doğru şərt tapılan kimi pilləkəndən çıxılır.` : ''}`;
  };
  el.querySelector('#sr').oninput = upd; upd();
};
W.truthLab = el => {
  let A = true, B = false;
  el.innerHTML = head('and, or, not: düymələrə toxun', 'TƏCRÜBƏ') + `<div class="tt2"><button id="ta"></button><button id="tb"></button></div><div class="cmpg" id="tr"></div>`;
  const upd = () => {
    const s = (b, n, v) => { b.textContent = `${n} = ${v ? 'True' : 'False'}`; b.style.background = v ? '#178a3e' : '#c3262d'; };
    s(el.querySelector('#ta'), 'A', A); s(el.querySelector('#tb'), 'B', B);
    el.querySelector('#tr').innerHTML = [['A and B', A && B], ['A or B', A || B], ['not A', !A], ['not B', !B]].map(([e, v]) => `<div><code>${e}</code>${BT(v)}</div>`).join('');
  };
  el.querySelector('#ta').onclick = () => { A = !A; upd(); }; el.querySelector('#tb').onclick = () => { B = !B; upd(); }; upd();
};

// ===== Dərs 3–4: dövrlər =====
W.rangeLab = el => {
  el.innerHTML = head('range() laboratoriyası', 'TƏCRÜBƏ') + `<div class="plg"><label>başlanğıc<input class="inp" id="ra" value="1" inputmode="numeric"></label><label>son<input class="inp" id="rb" value="10" inputmode="numeric"></label><label>addım<input class="inp" id="rc" value="3" inputmode="numeric"></label></div><div class="chips">${[['', '5', ''], ['2', '6', ''], ['1', '10', '3'], ['4', '16', '4'], ['10', '0', '-2'], ['5', '1', ''], ['3', '30', '5'], ['1', '5', '0']].map(([a, b, c]) => `<button class="chip" data-a="${a}" data-b="${b}" data-c="${c}">range(${[a, b, c].filter(x => x !== '').join(', ')})</button>`).join('')}</div><pre class="pyc" id="rcode"></pre><div class="rax"></div><div class="msg" id="rmsg"></div>`;
  const $ = s => el.querySelector(s);
  const upd = () => {
    const a = $('#ra').value.trim(), b = $('#rb').value.trim(), c = $('#rc').value.trim();
    const args = (a === '' && c === '' ? [b] : c === '' ? [a, b] : [a || '0', b, c]).filter(x => x !== '');
    const ex = `range(${args.join(', ')})`; $('#rcode').innerHTML = PY.hl(`for i in ${ex}:\n    print(i, end=" ")`);
    const r = ev(`list(${ex})`);
    if (r.err) { $('.rax').innerHTML = ''; $('#rmsg').className = 'msg bad'; $('#rmsg').innerHTML = `<b>${X(r.err.type)}</b>: ${X(r.err.message)}<br><small>${X(PY.hint(r.err))}</small>`; return; }
    const V = r.v.map(Number), A = args.map(Number), st = A.length === 1 ? 0 : A[0], en = A.length === 1 ? A[0] : A[1], sp = A.length === 3 ? A[2] : 1;
    const lo = Math.min(st, en, ...V), hi = Math.max(st, en, ...V), span = Math.max(1, hi - lo);
    if (span > 60) { $('.rax').innerHTML = ''; } else {
      const X0 = v => 14 + (v - lo) / span * 300;
      let svg = `<svg viewBox="0 0 330 70" class="rsvg"><line x1="6" y1="44" x2="324" y2="44" stroke="currentColor" opacity=".35"/>`;
      for (let v = lo; v <= hi; v++) svg += `<line x1="${X0(v)}" y1="40" x2="${X0(v)}" y2="48" stroke="currentColor" opacity=".35"/>${span <= 20 || v % 5 === 0 ? `<text x="${X0(v)}" y="62" font-size="9" text-anchor="middle" fill="currentColor" opacity=".6">${v}</text>` : ''}`;
      V.forEach((v, i) => { if (i) svg += `<path d="M${X0(V[i - 1])} 38 Q ${(X0(V[i - 1]) + X0(v)) / 2} ${14} ${X0(v)} 38" fill="none" stroke="var(--blue)" stroke-width="1.6" class="rarc" style="animation-delay:${i * .25}s"/>`; });
      V.forEach((v, i) => { svg += `<circle cx="${X0(v)}" cy="44" r="7" fill="var(--blue)" class="rdot" style="animation-delay:${i * .25}s"/><text x="${X0(v)}" y="47.5" font-size="8" text-anchor="middle" fill="#fff" class="rdot" style="animation-delay:${i * .25}s">${v}</text>`; });
      svg += `<text x="${X0(en)}" y="48" font-size="14" text-anchor="middle" fill="var(--bad)" font-weight="800">✕</text><text x="${X0(en)}" y="28" font-size="8" text-anchor="middle" fill="var(--bad)">son</text></svg>`;
      $('.rax').innerHTML = svg;
    }
    $('#rmsg').className = 'msg ' + (V.length ? 'ok' : '');
    $('#rmsg').innerHTML = V.length ? `Ardıcıllıq: <b style="font-family:JetBrains Mono,monospace">${V.join(' ')}</b><br>Dövr <b>${V.length}</b> dəfə işləyir. Son qiymət (${en}) daxil deyil.` : `Ardıcıllıq <b>boşdur</b> — dövrün gövdəsi bir dəfə də icra olunmur (xəta yoxdur). ${sp > 0 ? 'Addım müsbətdir, deməli başlanğıc sondan kiçik olmalıdır.' : 'Addım mənfidir, deməli başlanğıc sondan böyük olmalıdır.'}`;
  };
  el.querySelectorAll('input').forEach(i => i.oninput = upd);
  el.querySelectorAll('[data-b]').forEach(c => c.onclick = () => { $('#ra').value = c.dataset.a; $('#rb').value = c.dataset.b; $('#rc').value = c.dataset.c; upd(); });
  upd();
};
function traceTable(el, title, code, cols, loopLine) {
  el.innerHTML = head(title, 'İZLƏMƏ CƏDVƏLİ') + `<pre class="pyc">${PY.hl(code)}</pre><div class="scroll"><table class="t ttab"><thead><tr><th>Təkrar</th>${cols.map(c => `<th>${X(c[0])}</th>`).join('')}</tr></thead><tbody></tbody></table></div><div class="msg ttm" hidden></div><div class="row" style="margin-top:10px"><button class="btn g" data-r>↺</button><button class="btn" data-n style="flex:1">Növbəti təkrar ▶</button><button class="btn g" data-all>Hamısı</button></div>`;
  let rows = [], k = 0, fin = '';
  const build = () => {
    rows = []; const rt = new PY.Runtime(code, []);
    for (let g = 0; g < 4000 && !rt.done; g++) {
      if (rt.cur === loopLine) { const snap = {}; rt.G.forEach((v, n) => snap[n] = v); const c = ev(`${cols.find(c => c[2])?.[2] || 'True'}`.replace(/\b[a-z_]\w*\b/gi, n => n in snap ? PY.repr(snap[n]) : n)); rows.push(cols.map(c => c[1](snap)));
      }
      rt.step();
    }
    fin = rt.text();
  };
  const tb = el.querySelector('tbody'), m = el.querySelector('.ttm');
  const draw = () => {
    tb.innerHTML = rows.slice(0, k).map((r, i) => `<tr class="${i === k - 1 ? 'tnew' : ''}"><td>${i === rows.length - 1 ? '—' : i + 1}</td>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('');
    el.querySelector('[data-n]').disabled = k >= rows.length;
    m.hidden = k < rows.length; m.innerHTML = `Şərt ödənmədi — dövr bitdi. Ekranda: <b style="font-family:JetBrains Mono,monospace;white-space:pre-wrap">${X(fin.trim().replace(/\n/g, ' '))}</b>`;
  };
  el.querySelector('[data-n]').onclick = () => { k++; draw(); };
  el.querySelector('[data-all]').onclick = () => { k = rows.length; draw(); };
  el.querySelector('[data-r]').onclick = () => { k = 0; draw(); };
  build(); draw();
}
const R_ = v => X(PY.repr(v));
const CND = (e, s) => { const r = ev(e.replace(/\b([a-z_]\w*)\b/gi, n => n in s ? PY.repr(s[n]) : n)); return r.err ? '?' : `<code>${X(e.replace(/\b([a-z_]\w*)\b/gi, n => n in s ? PY.repr(s[n]) : n))}</code> → ${r.v ? '<b style="color:var(--ok)">True</b>' : '<b style="color:var(--bad)">False</b>'}`; };
W.trW15 = el => traceTable(el, '1-dən 5-ə qədər: kompüter necə “oxuyur”?', 'i = 1\nwhile i <= 5:\n    print(i)\n    i = i + 1', [['i', s => R_(s.i)], ['Şərt i <= 5', s => CND('i <= 5', s)], ['print(i)', s => s.i <= 5n ? R_(s.i) : '—']], 1);
W.trSum = el => traceTable(el, 'Cəm: hər təkrarda x və sum', 'sum = 0\nx = 10\nwhile x > 0:\n    sum = sum + x\n    x = x - 1\nprint(sum)', [['x', s => R_(s.x)], ['sum', s => R_(s.sum)], ['Şərt x > 0', s => CND('x > 0', s)]], 2);
W.trFor = el => traceTable(el, 'for: neçə dəfə təkrarlanır?', 's = 0\nfor i in range(1, 6):\n    s = s + i\nprint(s)', [['i', s => 'i' in s ? R_(s.i) : '—'], ['s (gövdədən əvvəl)', s => R_(s.s)]], 1);
W.bcLab = el => {
  let mode = 'break', k = 5, busy = false;
  el.innerHTML = head('break və continue: fərqi gör', 'ANİMASİYA') + `<div class="ctabs"><button data-m="break" class="on">break</button><button data-m="continue">continue</button></div><label>şərt: i == <b id="bk">5</b><input type="range" min="1" max="9" value="5" id="bkr" style="width:100%"></label><pre class="pyc bcc"></pre><div class="bcb">${Array.from({ length: 9 }, (_, i) => `<span data-i="${i + 1}">${i + 1}</span>`).join('')}</div><div class="pycon" style="margin-top:8px"><div class="ch">▶ Ekran</div><pre class="bco"> </pre></div><div class="msg bcm"></div><button class="btn" id="bgo" style="width:100%;margin-top:8px">▶ İşlət</button>`;
  const $ = s => el.querySelector(s);
  const code = () => `for i in range(1, 10):\n    if i == ${k}:\n        ${mode}\n    print(i, end=" ")`;
  const reset = () => { $('.bcc').innerHTML = PY.hl(code()); el.querySelectorAll('.bcb span').forEach(s => s.className = ''); $('.bco').textContent = ' '; $('.bcm').innerHTML = mode === 'break' ? '<b>break</b> → «bəsdir, dövrdən çıx!»' : '<b>continue</b> → «bu dəfəni burax, növbətinə keç!»'; };
  $('#bgo').onclick = async () => {
    if (busy) return; busy = true; reset(); let out = '';
    for (let i = 1; i <= 9; i++) {
      const sp = el.querySelector(`[data-i="${i}"]`); sp.className = 'cur'; await new Promise(r => setTimeout(r, 380));
      if (i === k) { sp.className = mode === 'break' ? 'stop' : 'skip'; if (mode === 'break') { for (let j = i + 1; j <= 9; j++) el.querySelector(`[data-i="${j}"]`).className = 'never'; $('.bcm').innerHTML = `i = ${k}: <b>break</b> işlədi — dövr dayandı, ${k} və sonrakılar çap olunmadı.`; break; } $('.bcm').innerHTML = `i = ${k}: <b>continue</b> — print atlandı, dövr davam edir.`; continue; }
      sp.className = 'done'; out += i + ' '; $('.bco').textContent = out;
    }
    busy = false;
  };
  $('#bkr').oninput = e => { k = +e.target.value; $('#bk').textContent = k; reset(); };
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; el.querySelectorAll('[data-m]').forEach(z => z.classList.toggle('on', z === b)); reset(); });
  reset();
};
}
