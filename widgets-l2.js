// ===== Dərs 2 (İnformasiya təhlükəsizliyi): yeni təcrübələr =====
{
const X = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const LS = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
const rot = (t, k) => t.replace(/[A-Z]/g, c => String.fromCharCode((c.charCodeAt(0) - 65 + k + 260) % 26 + 65));

// ---------- sirli açılış ----------
const G = ['Tələsir, yazını səhv salıb', 'Bu, başqa dildədir', 'Bu, gizli xəbərdarlıqdır'], SEC = 'BU MEN DEYILEM';
const chat = extra => `<div class="cht"><small>Murad, sinif yoldaşın</small><p>Salam! Kartının nömrəsini at, təcili lazımdır 🙏</p><p class="cx">${extra}</p></div>`;
W.mystery2 = el => {
  el.classList.add('mys');
  const draw = () => { const g = LS.get('kp_mys2'); el.innerHTML = `<p class="mys1">Dostundan iki mesaj gəlir.</p>${chat(rot(SEC, 3))}<p class="mys2">İkinci mesaj səncə nədir?</p><div class="myso">${G.map((t, i) => `<button data-i="${i}" class="${g === i ? 'on' : ''}">${t}</button>`).join('')}</div>${g == null ? '' : '<p class="mys3">Yadda saxladım. Dərsin sonunda onu özün açacaqsan.</p>'}`; el.querySelectorAll('button').forEach(b => b.onclick = () => { LS.set('kp_mys2', +b.dataset.i); draw(); }); };
  draw();
};
W.mystery2End = el => {
  el.classList.add('mys'); const g = LS.get('kp_mys2'); let k = 0;
  const draw = () => {
    const ok = k === 3;
    el.innerHTML = `<p class="mys1">${ok ? (g === 2 ? 'Düz tapmışdın.' : 'Açdın.') : 'Muradın ikinci mesajı Sezar şifri ilə yazılıb. Hərfləri sola sürüşdür və oxu.'}</p>${chat(rot(rot(SEC, 3), -k))}
    <div class="row" style="gap:10px;flex-wrap:nowrap"><button class="btn mysb" data-d="-1" aria-label="k azalt" ${k ? '' : 'disabled'}>−</button><b style="flex:1;text-align:center;font:700 26px var(--disp)">k = ${k}</b><button class="btn mysb" data-d="1" aria-label="k artır" ${k < 25 ? '' : 'disabled'}>+</button></div>
    ${ok ? '<p class="mys3"><b>«Bu mən deyiləm».</b> Muradın hesabı ələ keçirilib və ilk mesajı hücumçu yazıb. Bu, <b>sosial mühəndislikdir</b>: dostuna güvəndiyin üçün tələsirsən. Nə etməli? Kart nömrəsi göndərmə, Murada zəng et, o isə parolunu dəyişib ikimərhələli doğrulamanı açsın.</p>' : ''}`;
    el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { k += +b.dataset.d; draw(); });
  };
  draw();
};

// ---------- jurnalı qoru: 3 prinsip ----------
W.ciaLab = el => {
  const P = [['Gizlilik', 'Jurnala gizli bax', 'Parol qoy', 'Yad adam qiymətləri gördü.', 'Parol soruşdu, yad adam girə bilmədi.'], ['Tamlıq', 'Qiyməti dəyiş', 'Rəqəmli imza qoy', 'Turalın 55 balı 90 oldu, qiyməti 3-dən 5-ə qalxdı. Heç kim fərq etmədi.', 'İmza uyğun gəlmədi, dəyişiklik qəbul olunmadı.'], ['Əlçatanlıq', 'Serveri söndür', 'Ehtiyat server qoş', 'Müəllim jurnalı aça bilmir.', 'Ehtiyat server işə düşdü, jurnal açıqdır.']];
  let sh = [0, 0, 0], hit = -1, done = new Set();
  const draw = () => {
    const br = hit >= 0 && !sh[hit];
    el.innerHTML = head('Elektron jurnalı qoru', 'TƏCRÜBƏ') + `<p class="ltx">Əvvəl hücum et və nəyin pozulduğuna bax. Sonra qorunma əlavə edib yenə hücum et.</p>
    <div class="cij ${br && hit === 2 ? 'off' : ''}">${br && hit === 2 ? '<b>Jurnal açılmır</b>' : `<table><tr><th>Şagird</th><th>Bal</th><th>Qiymət</th></tr><tr><td>Aylin</td><td>90</td><td>5</td></tr><tr class="${br && hit === 1 ? 'chg' : ''}"><td>Tural</td><td>${br && hit === 1 ? 90 : 55}</td><td>${br && hit === 1 ? 5 : 3}</td></tr><tr><td>Nuray</td><td>75</td><td>4</td></tr></table>${br && hit === 0 ? '<span class="eye">👁 yad adam baxır</span>' : ''}`}</div>
    <div class="cil">${P.map((p, i) => `<div class="${br && hit === i ? 'bad' : sh[i] ? 'ok' : ''}"><b>${p[0]}</b><button class="btn" data-h="${i}">${p[1]}</button><label class="sw"><input type="checkbox" data-s="${i}" ${sh[i] ? 'checked' : ''}>${p[2]}</label></div>`).join('')}</div>
    <div class="msg ${hit < 0 ? '' : br ? 'bad' : 'ok'}">${hit < 0 ? 'Hansı hücumdan başlayırsan?' : `<b>${P[hit][0]}${br ? ' pozuldu.' : ' qorundu.'}</b> ${P[hit][br ? 3 : 4]}`}${done.size === 3 ? '<br>Üç qorunma üç fərqli prinsip üçündür. Biri o birini əvəz etmir.' : ''}</div>`;
    el.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { hit = +b.dataset.h; if (sh[hit]) done.add(hit); draw(); });
    el.querySelectorAll('[data-s]').forEach(b => b.onchange = () => { sh[+b.dataset.s] ^= 1; hit = -1; draw(); });
  };
  draw();
};

// ---------- 4 qat mühafizə ----------
W.fortress = el => {
  const D = [['Təşkilati', 'qaydalar və nəzarət', 'İşçi parolunu kağıza yazıb monitora yapışdırdı', 'Qayda qadağan edir, nəzarət kağızı tapdı.'], ['Proqram-aparat', 'antivirus, parol', 'E-poçtdan virus gəldi', 'Antivirus onu dayandırdı.'], ['Mühəndis-texniki', 'kilid, kamera, qapı', 'Gecə kimsə server otağına girmək istədi', 'Qapı kilidli idi, kamera onu çəkdi.'], ['Qanunverici', 'qanun və cəza', 'Keçmiş işçi məlumatları satmaq istədi', 'Məsuliyyət daşıyacağını bilib imtina etdi.']];
  let on = [0, 1, 0, 0], st = -1, bad = [];
  const draw = () => {
    el.innerHTML = head('Məktəbin serverini qoru', 'QUR VƏ YOXLA') + `<p class="ltx">Qatları seç, sonra bir ili keçir. Bir il ərzində dörd hadisə olacaq.</p><div class="frt">${D.map((d, i) => `<button data-i="${i}" class="${on[i] ? 'on' : ''}" ${st >= 0 && st < 4 ? 'disabled' : ''}><b>${d[0]}</b><small>${d[1]}</small></button>`).join('')}</div>
    <button class="btn" data-g style="width:100%;margin-top:10px" ${st >= 0 && st < 4 ? 'disabled' : ''}>Bir ili keçir</button>
    ${st >= 0 ? `<ol class="frl">${D.slice(0, st + 1).map((d, i) => `<li class="${on[i] ? 'ok' : 'bad'}"><b>${d[2]}</b><span>${on[i] ? d[3] : `${d[0]} mühafizə yox idi. Məlumat sızdı.`}</span></li>`).join('')}</ol>` : ''}${st >= 4 ? `<div class="msg ${bad.length ? 'bad' : 'ok'}">${bad.length ? `${bad.length} hadisədə server müdafiəsiz qaldı. Bir qat hər şeyi qorumur, qalanlarını da qoş.` : 'Dörd hadisənin dördü də dayandırıldı. <b>Kompleks mühafizə</b> budur: bütün üsullar birlikdə.'}</div>` : ''}`;
    el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { on[+b.dataset.i] ^= 1; st = -1; draw(); });
    el.querySelector('[data-g]').onclick = async () => { bad = on.map((x, i) => x ? -1 : i).filter(x => x >= 0); for (st = 0; st < 4; st++) { draw(); await sleep(1000); if (!el.isConnected) return; } draw(); };
  };
  draw();
};

// ---------- parol yarışı ----------
W.pinRace = el => {
  let v = '', lim = false, n = 0, run = false, res = '';
  const cs = s => /^\d*$/.test(s) ? '0123456789' : /^[a-z]*$/.test(s) ? 'abcdefghijklmnopqrstuvwxyz' : '0123456789abcdefghijklmnopqrstuvwxyz';
  const nth = (i, L, A) => { let s = ''; for (let j = 0; j < L; j++) { s = A[i % A.length] + s; i = Math.floor(i / A.length); } return s; };
  const fmt = x => x.toLocaleString('ru-RU').replace(/\u00a0/g, ' ');
  const draw = () => {
    el.innerHTML = head('Kompüterlə yarış', 'TƏCRÜBƏ') + `<p class="ltx">4 simvola qədər uydurma kod yaz (rəqəm və ya a–z). Kompüter onu təxmin edəcək. Əsl parolunu yazma.</p><input class="sel pnr" maxlength="4" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Uydurma kod" placeholder="məs. 7391" value="${X(v)}" ${run ? 'disabled' : ''}>
    <label class="sw" style="margin:12px 0"><input type="checkbox" ${lim ? 'checked' : ''} ${run ? 'disabled' : ''}>3 səhv cəhddən sonra blokla</label><button class="btn" data-g style="width:100%" ${run ? 'disabled' : ''}>Sındırmağa başla</button><div class="pnv" ${run || res ? '' : 'hidden'}><b></b><small></small></div>${res ? `<div class="msg ${lim ? 'ok' : 'bad'}">${res}</div>` : ''}`;
    const [i, c] = el.querySelectorAll('input'); i.oninput = () => { i.value = v = i.value.toLowerCase().replace(/[^a-z0-9]/g, ''); res = ''; }; c.onchange = () => { lim = c.checked; res = ''; draw(); }; el.querySelector('[data-g]').onclick = go;
  };
  const go = async () => {
    if (!v) { res = ''; draw(); el.querySelector('input').focus(); return; }
    const A = cs(v), L = v.length, tot = A.length ** L; let at = 0; for (const c of v) at = at * A.length + A.indexOf(c);
    run = true; res = ''; draw(); const b = el.querySelector('.pnv b'), s = el.querySelector('.pnv small'), T = Math.min(4200, 500 + Math.log10(at + 2) * 700), t0 = performance.now(), stop = lim && at >= 3 ? 3 : 0;
    if (stop) { for (n = 0; n < 3; n++) { b.textContent = nth(n, L, A); s.textContent = `cəhd № ${n + 1}`; await sleep(600); if (!el.isConnected) return; } run = false; res = `Üç cəhddən sonra giriş bağlandı. ${fmt(tot)} variantdan cəmi üçü yoxlanıldı. Telefon və bank belə qorunur.`; draw(); el.querySelector('.pnv b').textContent = 'Bloklandı'; return; }
    await new Promise(r => { const f = () => { if (!el.isConnected) return; const p = Math.min(1, (performance.now() - t0) / T); n = Math.floor(at * p); b.textContent = nth(n, L, A); s.textContent = `cəhd № ${fmt(n + 1)}`; p < 1 ? requestAnimationFrame(f) : r(); }; f(); });
    if (!el.isConnected) return; run = false; const L2 = L < 8 ? 8 : L; res = `Tapıldı. Yoxlanan variant: ${fmt(at + 1)}. Ümumi variant sayı ${A.length}<sup>${L}</sup> = ${fmt(tot)}. Əsl hücumda bu, saniyənin çox kiçik hissəsidir. Simvol sayı ${L2} olsaydı, variant sayı ${A.length}<sup>${L2}</sup> olardı.`; draw(); el.querySelector('.pnv b').textContent = v; el.querySelector('.pnv small').textContent = `cəhd № ${fmt(at + 1)}`;
  };
  draw();
};

// ---------- barmaq izi laboratoriyası ----------
W.fingerLab = el => {
  const mk = () => ({ cx: .5 + (Math.random() - .5) * .16, cy: .47 + (Math.random() - .5) * .16, m: [0, 1, -1, 2, -2][Math.random() * 5 | 0], a: .8 + Math.random() * .5, b: .55 + Math.random() * .35, p: 3 + Math.random() * 4, q: Math.random() * 6, w: .8 + Math.random() * 1.2 });
  const paint = (cv, f, ang, part) => {
    const n = cv.width, c = cv.getContext('2d'), im = c.createImageData(n, n), ca = Math.cos(ang), sa = Math.sin(ang), col = getComputedStyle(el).color.match(/\d+/g).map(Number);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u0 = x / n - .5, v0 = y / n - .5, u = u0 * ca - v0 * sa + .5, v = u0 * sa + v0 * ca + .5, i = (y * n + x) * 4;
      const e = ((u - .5) / .4) ** 2 + ((v - .5) / .49) ** 2; let al = e < 1 ? Math.min(1, (1 - e) * 9) : 0;
      if (part) { const e2 = ((u0 + part[0]) / .3) ** 2 + ((v0 + part[1]) / .32) ** 2; al *= e2 < 1 ? Math.min(1, (1 - e2) * 3) : 0; }
      const dx = u - f.cx, dy = v - f.cy, r = Math.sqrt(dx * dx * f.a + dy * dy * f.b), s = Math.sin(r * 92 + f.m * Math.atan2(dy, dx) + f.w * Math.sin(u * f.p * 2 + f.q) * 2 + f.w * Math.cos(v * f.p + f.q));
      im.data[i] = col[0]; im.data[i + 1] = col[1]; im.data[i + 2] = col[2]; im.data[i + 3] = 235 * al * Math.max(0, Math.min(1, s * 2.4 + .5));
    }
    c.putImageData(im, 0, 0);
  };
  let F, hid, ang, part, pick, sc = 0, tot = 0, bar;
  const nq = () => { F = [mk(), mk(), mk(), mk()]; F.forEach((f, i) => f.m = [0, 1, -1, 2][i]); F = shuffle(F); hid = Math.random() * 4 | 0; ang = (Math.random() < .5 ? -1 : 1) * (.35 + Math.random() * .5); part = [(Math.random() - .5) * .12, (Math.random() - .5) * .12]; pick = null; };
  const draw = () => {
    el.innerHTML = head('Daktiloskopiya laboratoriyası', 'OYUN') + `<p class="ltx">Qapının dəstəyində yarımçıq və əyri bir iz qalıb. Kimindir?</p><div class="fgs"><canvas width="170" height="170" aria-label="Tapılan iz"></canvas></div><div class="fgr">${['Aysel', 'Orxan', 'Leyla', 'Kənan'].map((t, i) => `<button data-i="${i}" class="${pick == null ? '' : i === hid ? 'ok' : i === pick ? 'bad' : ''}" ${pick == null ? '' : 'disabled'}><canvas width="130" height="130"></canvas><b>${t}</b></button>`).join('')}</div>
    <div class="msg ${pick == null ? '' : pick === hid ? 'ok' : 'bad'}">${pick == null ? 'İzin mərkəzinə bax: halqa, yoxsa burulma? Hansı tərəfə?' : (pick === hid ? 'Düz tapdın. ' : 'Bu deyil, yaşıl çərçivəlidir. ') + 'Skaner də belə edir: çevirir, xətlərin naxışını müqayisə edir. İz uyğun gəlmirsə, giriş bağlıdır.'}</div>${pick == null ? '' : `<button class="btn" data-n style="margin-top:10px">Yeni iz</button> <span class="ltx" style="display:inline">${sc} / ${tot} düz</span>`}`;
    const C = el.querySelectorAll('canvas'); paint(C[0], F[hid], ang, part); F.forEach((f, i) => paint(C[i + 1], f, 0));
    el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { pick = +b.dataset.i; tot++; if (pick === hid) sc++; draw(); }); const nx = el.querySelector('[data-n]'); if (nx) nx.onclick = () => { nq(); draw(); };
  };
  nq(); draw();
};

// ---------- epidemiyanı dayandır ----------
const NP = [[40, 40], [130, 26], [222, 44], [300, 30], [26, 120], [112, 112], [198, 124], [288, 112], [52, 202], [140, 196], [226, 208], [306, 196]], NE = [[0, 1], [1, 2], [2, 3], [0, 4], [1, 5], [2, 6], [3, 7], [4, 5], [6, 7], [4, 8], [5, 9], [7, 11], [8, 9], [9, 10], [10, 11]];
window.KP_NET = { NP, NE };
W.outbreak = el => {
  let S, turn, over, best = null; const nb = i => NE.filter(e => e.includes(i)).map(e => e[0] === i ? e[1] : e[0]);
  const nw = () => { S = Array(12).fill(0); S[[0, 3, 8, 11][Math.random() * 4 | 0]] = 1; turn = 0; over = false; };
  const spread = () => { const h = new Set(); S.forEach((x, i) => { if (x === 1) nb(i).forEach(j => { if (!S[j]) h.add(j); }); }); h.forEach(j => S[j] = 1); return h.size; };
  const draw = () => {
    const sick = S.filter(x => x === 1).length;
    el.innerHTML = head('Epidemiyanı dayandır', 'STRATEGİYA') + `<p class="ltx">Hər gedişdə bir sağlam kompüterə antivirus qoy. Sonra virus qonşu kompüterlərə keçir.</p><svg viewBox="0 0 332 236" class="ntw">${NE.map(([a, b]) => `<line x1="${NP[a][0]}" y1="${NP[a][1]}" x2="${NP[b][0]}" y2="${NP[b][1]}" class="${S[a] === 1 && S[b] === 1 ? 'hot' : ''}"/>`).join('')}${NP.map(([x, y], i) => `<g data-i="${i}" class="s${S[i]}" ${S[i] || over ? '' : `role="button" tabindex="0" aria-label="${i + 1}-ci kompüterə antivirus qoy"`}><circle cx="${x}" cy="${y}" r="21"/><rect x="${x - 10}" y="${y - 9}" width="20" height="13" rx="2"/><path d="M${x - 5} ${y + 8}h10"/></g>`).join('')}</svg>
    <div class="nlg"><span class="a">sağlam</span><span class="b">yoluxub</span><span class="c">qorunur</span></div><div class="msg ${over ? (sick <= 4 ? 'ok' : 'bad') : ''}">${over ? `Xilas olan: ${12 - sick}, yoluxan: ${sick}. ${sick <= 4 ? 'Virusun yolunu kəsdin.' : 'Yoluxmuşun yanını yox, onun getdiyi yolu bağlamağa çalış.'}${best != null ? ` Ən yaxşı nəticən: ${best}.` : ''}` : turn ? `${turn} gediş oldu. Yoluxan: ${sick}.` : 'Qırmızı kompüterə virus düşüb. Birinci hansını qoruyursan?'}</div>${over ? '<button class="btn" data-n style="margin-top:10px">Yeni şəbəkə</button>' : ''}`;
    if (!over) el.querySelectorAll('g.s0').forEach(g => { const f = () => { S[+g.dataset.i] = 2; turn++; if (!spread()) over = true; if (!S.includes(0)) over = true; if (over) { const w = S.filter(x => x !== 1).length; best = Math.max(best ?? 0, w); } draw(); }; g.onclick = f; g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }; });
    const n = el.querySelector('[data-n]'); if (n) n.onclick = () => { nw(); draw(); };
  };
  nw(); draw();
};

// ---------- sən antivirussan ----------
W.avHunt = el => {
  const H = () => (Math.random() * 256 | 0).toString(16).toUpperCase().padStart(2, '0'), SG = ['E8', '1F', '4C']; let step = 0, note = '', by, at, fl, ch, tx, ok = false;
  const init = () => { step = 0; ok = false; note = ''; by = Array.from({ length: 36 }, () => { let h; do h = H(); while (SG.includes(h)); return h; }); at = 7 + (Math.random() * 24 | 0); if (at % 6 > 3) at -= 2; SG.forEach((s, i) => by[at + i] = s); by[(at + 14) % 36] = 'E8'; if ((at + 14) % 36 >= at && (at + 14) % 36 < at + 3) by[at + 2] = '4C'; fl = [['oyun.exe', 842], ['word.exe', 1204], ['kalkulyator.exe', 96], ['foto.exe', 517], ['musiqi.exe', 388]]; ch = Math.random() * 5 | 0; tx = [...'DƏRS CƏDVƏLİ'].map(c => [c, 0]); [2, 6, 9].forEach((p, i) => tx.splice(p + i, 0, ['#%&'[i], 1])); };
  const T = ['Detektor', 'Müfəttiş', 'Doktor'];
  const draw = () => {
    el.innerHTML = head('Sən antivirussan', 'OYUN') + `<div class="wst">${T.map((t, i) => `<span class="${i === step && !ok ? 'on' : i < step || ok ? 'dn' : ''}">${t}</span>`).join('')}</div>` +
      (step === 0 ? `<p class="ltx">Bazanda bir virusun kodu var: <code class="sg">${SG.join(' ')}</code>. Onu faylda tap və birinci hissəsinə toxun.</p><div class="hx">${by.map((b, i) => `<button data-i="${i}">${b}</button>`).join('')}</div>`
        : step === 1 ? `<p class="ltx">Bu virus bazanda yoxdur. Amma dünənki ölçüləri yadda saxlamısan. Hansı fayl dəyişib?</p><div class="fls">${fl.map(([n, s], i) => `<button data-i="${i}"><b>${n}</b><span>dünən ${s} KB</span><span>bu gün ${s + (i === ch ? 3 : 0)} KB</span></button>`).join('')}</div>`
          : `<p class="ltx">Virus fayla artıq simvollar yazıb. Onlara toxunub sil, fayl əvvəlki halına qayıtsın.</p><div class="hx txm">${tx.map(([c], i) => `<button data-i="${i}">${c === ' ' ? '&nbsp;' : X(c)}</button>`).join('')}</div>`) +
      `${note ? `<div class="msg ${ok || note[0] === 'D' ? 'ok' : 'bad'}">${note}</div>` : ''}${ok ? '<button class="btn" data-n style="margin-top:10px">Yenidən oyna</button>' : ''}`;
    el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
      if (ok) return; const i = +b.dataset.i;
      if (step === 0) { if (i >= at && i < at + 3) { step = 1; note = 'Düzdür. <b>Detektor</b> yalnız bazasında olan virusu tapır.'; } else note = 'Burada yoxdur. Üç hissə yan-yana olmalıdır.'; }
      else if (step === 1) { if (i === ch) { step = 2; note = 'Düzdür. <b>Müfəttiş</b> əvvəlki vəziyyətlə müqayisə edir və naməlum virusun izini də görür.'; } else note = 'Bu faylın ölçüsü dəyişməyib.'; }
      else if (tx[i][1]) { tx.splice(i, 1); note = ''; if (!tx.some(t => t[1])) { ok = true; note = 'Fayl sağaldı. <b>Doktor</b> virusu silir və faylı ilkin halına qaytarır.'; } } else note = 'Bu, faylın öz hərfidir. Silsən, fayl korlanar.';
      draw();
    });
    const n = el.querySelector('[data-n]'); if (n) n.onclick = () => { init(); draw(); };
  };
  init(); draw();
};

// ---------- fişinq: şübhəli yerləri tap ----------
W.phishSpot = el => {
  const H = [['Ünvan başqa saytdandır. Bank öz adını belə yazmaz.', 1], ['Ad yoxdur. Bankın səni adınla tanıyır.', 1], ['Qorxudur və tələsdirir ki, düşünməyəsən.', 1], ['Yazılan ünvan ilə açılan ünvan fərqlidir.', 1], ['Heç bir bank kartın arxasındakı kodu və SMS kodunu istəmir.', 1]]; let f = new Set(), n = '', bad = false, w = 0;
  const s = (i, t) => `<button data-i="${i}" class="${f.has(i) ? 'on' : ''}">${t}</button>`, z = t => `<button data-z>${t}</button>`;
  const draw = () => {
    el.innerHTML = head('Fişinq məktubunu ifşa et', `${f.size} / 5`) + `<p class="ltx">Bu məktubda beş şübhəli yer var. Hər birinə toxun.</p><div class="eml"><p><small>Kimdən</small> Nümunə Bank ${s(0, 'destek@numune-bank.xyz-secure.top')}</p><p><small>Mövzu</small> ${z('Kartınız haqqında')}</p><hr><p>${s(1, 'Hörmətli müştəri,')}</p><p>${z('Kartınızda əməliyyat qeydə alınıb.')} ${s(2, '2 saat ərzində təsdiqləməsəniz, hesabınız həmişəlik bağlanacaq!')}</p><p>${s(3, 'www.numunebank.az <small>(açılır: bit.ly/x7kQ)</small>')}</p><p>${s(4, 'Kartın nömrəsini, arxasındakı 3 rəqəmi və SMS kodunu daxil edin.')}</p><p>${z('Hörmətlə, müştəri xidməti')}</p></div>
    ${n ? `<div class="msg ${bad ? 'bad' : 'ok'}">${n}</div>` : ''}${f.size === 5 ? `<div class="msg ok">Beşini də tapdın${w ? `, ${w} səhv toxunuşla` : ', heç səhv etmədən'}. Belə məktub gəlsə: linkə basma, bankın tətbiqini özün aç və ya kartın üzərindəki nömrəyə zəng et.</div>` : ''}`;
    el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { f.add(+b.dataset.i); n = H[+b.dataset.i][0]; bad = false; draw(); }); el.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { n = 'Bu hissə adi məktubda da ola bilər. Başqa yerə bax.'; bad = true; w++; draw(); });
  };
  draw();
};

// ---------- hansı açarla? ----------
W.keyLab = el => {
  const K4 = ['Muradın açıq açarı', 'Muradın gizli açarı', 'Ayselin açıq açarı', 'Ayselin gizli açarı']; let k = null;
  const R = [[0, 1, 0, 'Yalnız Murad açır, çünki onun gizli açarı başqa heç kimdə yoxdur. Asimmetrik şifrələmə belə işləyir.', 'ok'], [0, 0, 0, 'Aysel bunu edə bilməz: Muradın gizli açarı yalnız Muraddadır.', 'bad'], [1, 0, 0, 'Məktubu yalnız Aysel özü aça bilər. Murad oxuya bilmir.', 'bad'], [1, 1, 1, 'Hamı aça bilər, çünki Ayselin açıq açarı hamıdadır. Məktub gizli deyil, amma bəlli olur ki, onu məhz Aysel yazıb. Rəqəmli imza bunun üzərində qurulub.', '']];
  const draw = () => { const r = k == null ? null : R[k];
    el.innerHTML = head('Məktubu hansı açarla bağlayaq?', 'TƏCRÜBƏ') + `<p class="ltx">Aysel Murada elə məktub göndərmək istəyir ki, onu yalnız Murad oxusun. Kanalı yad adam da dinləyir. Açarı seç:</p><div class="kyb">${K4.map((t, i) => `<button data-i="${i}" class="${i % 2 ? 'kpv' : ''} ${k === i ? 'on' : ''}">${t}<small>${i % 2 ? 'yalnız özündədir' : 'hamıda var'}</small></button>`).join('')}</div>
    <div class="kyr">${['Aysel', 'Murad', 'Yad adam'].map((t, i) => `<div class="${r == null || k === 1 ? '' : r[i] ? 'y' : 'n'}"><b>${t}</b><span>${r == null || k === 1 ? '?' : r[i] ? '«Saat 5-də görüşək»' : 'X9#k2@…'}</span></div>`).join('')}</div><div class="msg ${r ? r[4] : ''}">${r ? r[3] : 'Bir açarla bağlanan məktub yalnız onun cütü ilə açılır.'}</div>`;
    el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { k = +b.dataset.i; draw(); }); };
  draw();
};

// ---------- öz təhlükəsizlik yoxlaman ----------
W.selfAudit = el => {
  const Q = [['Hər hesabda fərqli parolum var', 'Ən vacib hesabından başla: e-poçtun parolunu bu gün dəyiş. Qalan hesablar ona bağlıdır.'], ['İkimərhələli doğrulama açıqdır', 'E-poçtun və WhatsApp-ın ayarlarında ikimərhələli doğrulamanı aç. Parol oğurlansa da, kodsuz girmək olmur.'], ['Telefonum ekran kilidi ilə açılır', 'Ekran kilidi qoy: PIN və ya barmaq izi.'], ['Yeniləmələri təxirə salmıram', 'Gözləyən yeniləməni bu axşam quraşdır. O, tapılmış boşluqları bağlayır.'], ['Şəkillərimin ehtiyat nüsxəsi var', 'Şəkillərini buluda və ya xarici diskə köçür. Telefon itsə, qalacaq.'], ['Naməlum linkə basmıram', 'Növbəti dəfə linkə basmazdan əvvəl göndərənə zəng elə.']]; const S = new Set(LS.get('kp_aud') || []);
  const draw = () => { const m = Q.findIndex((_, i) => !S.has(i)); el.innerHTML = head('Mən necə qorunuram?', 'ÖZ YOXLAMAN') + `<p class="ltx">Səmimi işarələ. Cavablar yalnız bu telefonda qalır, müəllim görmür.</p><div class="aud">${Q.map(([t], i) => `<label class="sw"><input type="checkbox" data-i="${i}" ${S.has(i) ? 'checked' : ''}>${t}</label>`).join('')}</div><div class="nwq"><i style="width:${S.size / 6 * 100}%;background:${S.size > 4 ? 'var(--ok)' : S.size > 2 ? '#d9a400' : 'var(--bad)'}"></i></div><div class="msg ${m < 0 ? 'ok' : ''}">${m < 0 ? 'Altısı da var. İndi evdəkilərin telefonunu yoxla.' : `<b>${S.size} / 6. İlk addımın:</b> ${Q[m][1]}`}</div>`; el.querySelectorAll('[data-i]').forEach(c => c.onchange = () => { const i = +c.dataset.i; S.has(i) ? S.delete(i) : S.add(i); LS.set('kp_aud', [...S]); draw(); }); };
  draw();
};
}
