// ===== Dərs 1: yeni təcrübələr (şagird özü edir) =====
{
const X = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const LS = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };

// ---------- sirli açılış və açılışın cavabı ----------
const MY = ['Kiminsə telefon nömrəsidir', 'Oyunda yığılan xallardır', 'Bir insanın sağlamlıq göstəriciləridir'];
W.mystery = el => {
  const draw = () => {
    const g = LS.get('kp_mys');
    el.classList.add('mys');
    el.innerHTML = `<p class="mys1">Təsəvvür et: gecə saat 3-də telefonuna bu mesaj gəlir.</p><div class="mysn"><span>39,6</span><span>128</span><span>91</span></div>
    <p class="mys2">Nə izah var, nə ad. Səncə, bu nədir?</p><div class="myso">${MY.map((t, i) => `<button data-i="${i}" class="${g === i ? 'on' : ''}">${t}</button>`).join('')}</div>
    ${g == null ? '' : '<p class="mys3">Yadda saxladım. Cavabı dərsin sonunda görəcəksən. Yolboyu özün də tapa bilərsən.</p>'}`;
    el.querySelectorAll('button').forEach(b => b.onclick = () => { LS.set('kp_mys', +b.dataset.i); draw(); });
  };
  draw();
};
W.mysteryEnd = el => {
  const g = LS.get('kp_mys'); el.classList.add('mys');
  const St = [['39,6 · 128 · 91', 'Üç rəqəm. Bu, hələ <b>verilən</b>dir.'], ['39,6 °C · 128 vurğu/dəq · 91%', 'Nənənin ağıllı saatı temperaturu, nəbzi və oksigeni ölçüb. Ad və vahid gəldi: bu, <b>informasiya</b>dır.'], ['Təcili yardım: 103', 'Nəvə «bu, təhlükəlidir» deyib 103-ə zəng edir. Bu, <b>bilik</b>dir: informasiyaya əsasən düzgün qərar.']];
  let i = -1;
  const draw = () => {
    el.innerHTML = i < 0 ? `<p class="mys1">Dərsin əvvəlindəki mesajı xatırlayırsan?</p><div class="mysn"><span>39,6</span><span>128</span><span>91</span></div><button class="btn mysb">Cavabı aç</button>`
      : `<p class="mys1">${g === 2 ? 'Düz tapmışdın.' : g == null ? 'Cavab belədir.' : `Sən «${MY[g]}» demişdin.`}</p>${St.slice(0, i + 1).map(([a, b], k) => `<div class="mysr ${k === i ? 'nw' : ''}"><b>${a}</b><span>${b}</span></div>`).join('')}${i < 2 ? '<button class="btn mysb">Davamı</button>' : '<p class="mys3">Saat məlumatı <b>qəbul</b> etdi, <b>emal</b> etdi, <b>saxladı</b> və <b>ötürdü</b>. Dərsin dörd prosesi bir hadisədə.</p>'}`;
    const b = el.querySelector('.mysb'); if (b) b.onclick = () => { i++; draw(); };
  };
  draw();
};

// ---------- hava stansiyası: rəqəm → informasiya → qərar ----------
W.weather = el => {
  const F = [['Yer', 'Bakı'], ['Vahid', '°C, hava temperaturu'], ['Vaxt', '3, 4, 5 avqust']]; let on = [0, 0, 0], ans = null;
  const Q = [['Günorta məşqini axşama keçirirəm', 1], ['Qalın gödəkcə götürürəm', 0], ['Heç nə dəyişmirəm', 0]];
  const draw = () => {
    const n = on.filter(Boolean).length, full = n === 3, st = ans === 0 ? 2 : full ? 1 : 0, V = [38, 39, 40], D = ['3 avq', '4 avq', '5 avq'];
    el.innerHTML = head('Hava stansiyası', 'TƏCRÜBƏ') + `<p class="ltx">Stansiyadan yalnız üç rəqəm gəlib. Çatışmayan hissələri əlavə et.</p>
    <div class="wst">${['Verilən', 'İnformasiya', 'Bilik'].map((t, i) => `<span class="${i === st ? 'on' : i < st ? 'dn' : ''}">${t}</span>`).join('')}</div>
    <div class="wbx">${V.map((v, i) => `<div><i style="height:${full ? 84 + i * 8 : 0}px"></i><b>${v}${on[1] ? '<small>°C</small>' : ''}</b><em>${on[2] ? D[i] : '?'}</em></div>`).join('')}</div><p class="wcp">${on[0] ? 'Bakı' : '?'}${on[1] ? ', hava temperaturu' : ''}</p>
    <div class="wch">${F.map(([a, b], i) => `<button data-f="${i}" class="${on[i] ? 'on' : ''}"><small>${a}</small>${b}</button>`).join('')}</div>
    ${full ? `<p class="q" style="margin-top:14px">İndi rəqəmlərin mənası var. Nə edirsən?</p><div class="opt" style="grid-template-columns:1fr">${Q.map(([t, ok], i) => `<button data-q="${i}" class="${ans === i ? (ok ? 'ok' : 'bad') : ''}">${t}</button>`).join('')}</div>` : ''}
    <div class="msg ${ans == null ? '' : Q[ans][1] ? 'ok' : 'bad'}">${ans != null ? (Q[ans][1] ? 'Bu, <b>bilik</b>dir: informasiyanı anlayıb ona görə qərar verdin.' : 'Məlumatın var, amma qərar ona uyğun deyil. Bir də düşün: üç gün 38–40 °C gözlənilir.') : full ? 'Bu artıq <b>informasiya</b>dır: harada, nə, nə vaxt — hamısı aydındır.' : n ? `Hələ aydın deyil. Daha ${3 - n} hissə çatmır.` : '38, 39, 40. Bəlkə ayaqqabı ölçüsüdür? Məna yoxdursa, bu, <b>verilən</b>dir.'}</div>`;
    el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { on[+b.dataset.f] ^= 1; ans = null; draw(); });
    el.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { ans = +b.dataset.q; draw(); });
  };
  draw();
};

// ---------- telefonunu yoxla ----------
W.phoneSense = el => {
  el.innerHTML = head('Telefonun nəyi hiss edir?', 'TƏCRÜBƏ') + `<p class="ltx">Beş informasiya növünü telefonunda sına. Heç nə yazılmır və heç yerə göndərilmir.</p>
  <div class="phs">${[['👁', 'Görmə', 'Kamera'], ['👂', 'Səs', 'Mikrofon'], ['✋', 'Taktil', 'Ekran və sensor'], ['👃', 'Qoxu', '?'], ['👅', 'Dad', '?']].map(([i, t, d], k) => `<div class="ph" data-k="${k}"><button><span>${i}</span><b>${t}</b><small>${d}</small></button><div class="pho" hidden></div></div>`).join('')}</div><input type="file" accept="image/*" capture="environment" hidden><div class="msg phm">Birinə toxun.</div>`;
  const out = k => { const o = el.querySelector(`[data-k="${k}"] .pho`); o.hidden = false; return o; }, msg = t => el.querySelector('.phm').innerHTML = t, seen = new Set();
  const mark = (k, ok) => { el.querySelector(`[data-k="${k}"]`).classList.add(ok ? 'ok' : 'no'); seen.add(k); if (seen.size === 5) msg('Hamısını yoxladın. İnsan 5 növ informasiya alır, telefon isə yalnız <b>görmə, səs və taktil</b> informasiyanı. Qoxu və dad üçün adi telefonda sensor yoxdur.'); };
  const f = el.querySelector('input');
  f.onchange = () => { const x = f.files[0]; if (!x) return; const u = URL.createObjectURL(x); out(0).innerHTML = `<img src="${u}" alt="Çəkdiyin şəkil">`; mark(0, 1); if (seen.size < 5) msg('Kamera işığı qəbul etdi və onu rəqəmsal şəklə çevirdi. Bu, <b>görmə</b> informasiyasıdır.'); };
  let mic = null;
  const run = {
    0: () => f.click(),
    1: async () => {
      if (mic) { mic.stop(); return; }
      try {
        const s = await navigator.mediaDevices.getUserMedia({ audio: true }), C = new (window.AudioContext || window.webkitAudioContext)(), an = C.createAnalyser(); C.createMediaStreamSource(s).connect(an); an.fftSize = 256; const d = new Uint8Array(an.frequencyBinCount), o = out(1); o.innerHTML = `<div class="phb">${'<i></i>'.repeat(20)}</div><small>Danış və ya əl çal. Dayandırmaq üçün yenə toxun.</small>`;
        mic = { stop() { s.getTracks().forEach(t => t.stop()); C.close(); mic = null; o.innerHTML = '<small>Mikrofon söndürüldü.</small>'; } }; mark(1, 1); if (seen.size < 5) msg('Mikrofon hava titrəyişini qəbul edir. Bu, <b>səs</b> informasiyasıdır.');
        const bars = [...o.querySelectorAll('i')], t0 = Date.now(), loop = () => { if (!mic) return; if (!el.isConnected || Date.now() - t0 > 60e3) return mic.stop(); an.getByteFrequencyData(d); bars.forEach((b, i) => b.style.height = 4 + d[i * 3] / 255 * 44 + 'px'); requestAnimationFrame(loop); }; loop();
      } catch (e) { out(1).innerHTML = '<small>Mikrofona icazə verilmədi və ya cihazda yoxdur.</small>'; mark(1, 1); if (seen.size < 5) msg('Problem deyil: mikrofon <b>səs</b> informasiyasını qəbul edən qurğudur.'); }
    },
    2: async () => {
      const o = out(2); o.innerHTML = '<div class="phd"><b>Bura toxun, barmağını gəzdir</b></div><small class="pht"></small>'; const p = o.querySelector('.phd');
      p.onpointermove = p.onpointerdown = e => { const r = p.getBoundingClientRect(), s = document.createElement('i'); s.style.left = e.clientX - r.left + 'px'; s.style.top = e.clientY - r.top + 'px'; p.append(s); setTimeout(() => s.remove(), 700); if (e.type === 'pointerdown') try { navigator.vibrate?.(30); } catch (_) { } };
      mark(2, 1); if (seen.size < 5) msg('Ekran toxunuşu, sensor isə telefonun əyilməsini hiss edir. Bu, <b>taktil</b> informasiyadır.');
      try { if (window.DeviceOrientationEvent?.requestPermission) await DeviceOrientationEvent.requestPermission(); const h = e => { if (!el.isConnected) return removeEventListener('deviceorientation', h); if (e.gamma != null) o.querySelector('.pht').textContent = `Əyilmə: ${Math.round(e.gamma)}° sağa-sola, ${Math.round(e.beta)}° irəli-geri`; }; addEventListener('deviceorientation', h); } catch (_) { }
    },
    3: () => { out(3).innerHTML = '<small>Ətir çilə… Telefon heç nə hiss etmir.</small>'; mark(3, 0); if (seen.size < 5) msg('Qoxunu burnumuz qəbul edir. Telefonda <b>qoxu</b> sensoru yoxdur.'); },
    4: () => { out(4).innerHTML = '<small>Limonu dilimiz tanıyır, telefon yox.</small>'; mark(4, 0); if (seen.size < 5) msg('Dadı dilimiz qəbul edir. Telefonda <b>dad</b> sensoru yoxdur.'); }
  };
  el.querySelectorAll('.ph > button').forEach(b => b.onclick = () => run[+b.parentElement.dataset.k]());
};

// ---------- xəbər redaktoru ----------
W.newsEd = el => {
  const P = ['Tamlıq', 'Aktuallıq', 'Etibarlılıq', 'Obyektivlik', 'Anlaşıqlılıq'];
  const WHY = ['Saat və otaq yoxdur. Gəlmək istəyən hara gedəcəyini bilmir.', 'Tarix keçib. Məlumat köhnəlib.', 'Mənbə məlum deyil. İnanmaq olmaz.', 'Şəxsi rəy və reklam qarışıb. Fakt deyil.', 'Sadə şey mürəkkəb sözlərlə yazılıb. Şagird başa düşmür.'];
  const text = b => { const d = b[1] ? '14 mart 2019' : 'bu cümə'; return `<b>${b[4] ? 'Fakültativ kiberpedaqoji məşğələnin realizasiyası' : 'İnformatika dərnəyi açılır'}</b><br>${b[4] ? 'İştirakçıların kommutasiyası' : 'Görüş'} ${d}${b[0] ? '.' : ', saat 15:00, 12-ci otaq.'}${b[3] ? ' Dünyanın ən möhtəşəm dərnəyi, qalanların hamısı boşdur!' : ''}<br><small>Mənbə: ${b[2] ? 'kimsə qrupda yazıb' : 'məktəbin rəsmi səhifəsi'}</small>`; };
  let mode = 0, b = [0, 0, 0, 0, 0], hid = 0, pick = null, last = -1, sc = [0, 0];
  const nq = () => { do hid = Math.random() * 5 | 0; while (hid === last); last = hid; pick = null; };
  const draw = () => {
    const cur = mode ? P.map((_, i) => i === hid ? 1 : 0) : b, n = 5 - cur.filter(Boolean).length;
    el.innerHTML = head('Xəbər redaktoru', mode ? 'OYUN' : 'TƏCRÜBƏ') + `<div class="ctabs"><button data-m="0" class="${mode ? '' : 'on'}">Elanı poz</button><button data-m="1" class="${mode ? 'on' : ''}">Səhvi tap</button></div>
    <div class="nws">${text(cur)}</div>
    ${mode ? `<p class="q">Hansı xassə pozulub?</p><div class="opt">${P.map((t, i) => `<button data-p="${i}" class="${pick == null ? '' : i === hid ? 'ok' : i === pick ? 'bad' : ''}">${t}</button>`).join('')}</div>${pick == null ? '' : `<div class="msg ${pick === hid ? 'ok' : 'bad'}">${pick === hid ? 'Düz tapdın. ' : `Bu, ${P[hid].toLowerCase()} idi. `}${WHY[hid]}</div><button class="btn" data-n style="margin-top:10px">Növbəti elan</button>`}<p class="ltx" style="margin:10px 0 0">${sc[0]} / ${sc[1]} düz</p>`
      : `<div class="nwt">${P.map((t, i) => `<label class="sw"><input type="checkbox" data-i="${i}" ${b[i] ? '' : 'checked'}>${t}</label>`).join('')}</div><div class="nwq"><i style="width:${n * 20}%;background:${n > 3 ? 'var(--ok)' : n > 1 ? '#d9a400' : 'var(--bad)'}"></i></div><div class="msg">${n === 5 ? 'Keyfiyyətli informasiya: beş xassə də var. Birini söndür və elana bax.' : b.map((x, i) => x ? `<b>${P[i]}:</b> ${WHY[i]}` : '').filter(Boolean).join('<br>')}</div>`}`;
    el.querySelectorAll('[data-m]').forEach(x => x.onclick = () => { mode = +x.dataset.m; if (mode) nq(); draw(); });
    el.querySelectorAll('[data-i]').forEach(x => x.onchange = () => { b[+x.dataset.i] ^= 1; draw(); });
    el.querySelectorAll('[data-p]').forEach(x => x.onclick = () => { if (pick != null) return; pick = +x.dataset.p; sc[1]++; if (pick === hid) sc[0]++; draw(); });
    const nx = el.querySelector('[data-n]'); if (nx) nx.onclick = () => { nq(); draw(); };
  };
  draw();
};

// ---------- mesajın yolu ----------
W.msgPath = el => {
  const P = [['Qəbul', 'Ekran barmağının toxunuşunu hiss edir'], ['Emal', 'Hərflər 0 və 1-ə çevrilir'], ['Saxlanma', 'Mesaj telefonun yaddaşına yazılır'], ['Ötürülmə', 'Mesaj radio dalğaları ilə gedir']];
  const MISS = ['Telefon toxunuşu qəbul etmədi. Mesaj heç yazılmadı.', 'Hərflər rəqəmsal koda çevrilmədi. Telefon mətnlə işləyə bilmir.', 'Mesaj saxlanmadı. İnternet bir anlıq kəsildi və mesaj itdi.', 'Hər şey hazırdır, amma mesaj telefondan çıxmadı. Dostun heç nə görmür.'];
  const bin = t => [...new TextEncoder().encode(t)].slice(0, 5).map(x => x.toString(2).padStart(8, '0')).join(' ');
  let put = [], ord = shuffle([0, 1, 2, 3]), txt = 'Salam', step = -1, busy = false, note = '', off = null, done = false;
  const draw = () => {
    el.innerHTML = head('Mesajın yolu', 'QUR VƏ GÖNDƏR') + `<label class="ltx">Dostuna mesaj yaz:<input class="sel" maxlength="18" value="${X(txt)}" ${busy ? 'disabled' : ''}></label>
    <div class="mpw"><div class="mpp">Sən</div><div class="mps">${[0, 1, 2, 3].map(i => { const k = put[i]; return `<div class="${k == null ? 'em' : ''} ${step === i ? 'act' : step > i ? 'dn' : ''} ${off === k && k != null ? 'off' : ''}" data-s="${i}">${k == null ? i + 1 : `<b>${P[k][0]}</b><small>${step >= i && k === 1 && off !== k ? bin(txt || 'Salam') + '…' : P[k][1]}</small>`}</div>`; }).join('')}</div><div class="mpp ${done ? 'got' : ''}">${done ? X(txt || 'Salam') : 'Dost'}</div></div>
    ${put.length < 4 ? `<p class="ltx">Mərhələləri düzgün sıra ilə seç:</p><div class="mpc">${ord.filter(k => !put.includes(k)).map(k => `<button data-k="${k}">${P[k][0]}</button>`).join('')}</div>` : `<div class="row" style="gap:8px;margin-top:10px"><button class="btn" data-go2 ${busy ? 'disabled' : ''}>Göndər</button><button class="btn g" data-rs ${busy ? 'disabled' : ''}>Yenidən qur</button></div><p class="ltx" style="margin-top:12px">İndi bir mərhələni çıxar və yenə göndər:</p><div class="mpc">${P.map((p, k) => `<button data-o="${k}" class="${off === k ? 'on' : ''}" ${busy ? 'disabled' : ''}>${p[0]}</button>`).join('')}</div>`}
    ${note ? `<div class="msg ${done ? 'ok' : 'bad'}">${note}</div>` : ''}`;
    el.querySelector('input').oninput = e => { txt = e.target.value; };
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = +b.dataset.k; if (k === put.length) { put.push(k); note = ''; } else note = `Hələ yox. ${put.length ? `${P[put.length - 1][0]}dan sonra nə gəlir?`.replace('Emaldan', 'Emaldan').replace('Qəbuldan', 'Qəbuldan').replace('Saxlanmadan', 'Saxlanmadan') : 'Telefon əvvəlcə nə yazdığını bilməlidir.'}`; done = false; draw(); });
    el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const k = +b.dataset.o; off = off === k ? null : k; step = -1; done = false; note = ''; draw(); });
    const g = el.querySelector('[data-go2]'); if (g) g.onclick = async () => {
      busy = true; done = false; note = '';
      for (step = 0; step < 4; step++) { draw(); await sleep(850); if (!el.isConnected) return; if (off === step) { note = MISS[step]; busy = false; draw(); return; } }
      done = true; busy = false; note = 'Mesaj çatdı. Dostunun telefonu da eyni işi görür: qəbul edir, emal edir, saxlayır və ekranda göstərir.'; draw();
    };
    const r = el.querySelector('[data-rs]'); if (r) r.onclick = () => { put = []; ord = shuffle([0, 1, 2, 3]); step = -1; off = null; done = false; note = ''; draw(); };
  };
  draw();
};

// ---------- zaman xətti (sürüyüb düz) ----------
W.timeline = el => {
  const D = [['Perfokart', 1890, 'Perforasiya', '52 429 ədəd lazımdır'], ['Sərt disk (HDD)', 1956, 'Maqnit', 'ilk model təxminən 5 milyon simvol saxlayırdı: güclə 1 şəkil'], ['Disket', 1971, 'Maqnit', '3 ədəd lazımdır (1,44 MB-lıq)'], ['CD', 1982, 'Optik', '1 diskə 175 şəkil sığır (700 MB)'], ['DVD', 1996, 'Optik', '1 diskə 1000-dən çox şəkil sığır (4,7 GB)'], ['USB fləş', 2000, 'Elektron', '64 GB-lıq birinə 16 000 şəkil sığır']];
  let L = shuffle([0, 1, 2, 3, 4, 5]), ok = false, chk = false; if (L.every((x, i) => x === i)) L.reverse();
  const draw = () => {
    el.innerHTML = head('Zaman xətti', 'DÜZ') + `<p class="ltx">${ok ? 'Bir telefon şəkli təxminən 4 MB-dır. Onu saxlamaq üçün:' : 'Ən köhnədən ən yeniyə düz. Nömrədən tutub sürü və ya oxlara bas.'}</p><ol class="tml ${ok ? 'fin' : ''}">${L.map((k, i) => `<li data-i="${i}" class="${chk && !ok ? (k === i ? 'ok' : 'bad') : ''}"><span class="tmy">${ok ? D[k][1] : i + 1}</span><div><b>${D[k][0]}</b><small>${ok ? D[k][3] : D[k][2]}</small></div>${ok ? '' : `<button data-u="${i}" aria-label="${D[k][0]}: yuxarı" ${i ? '' : 'disabled'}>↑</button><button data-d="${i}" aria-label="${D[k][0]}: aşağı" ${i < 5 ? '' : 'disabled'}>↓</button>`}</li>`).join('')}</ol>
    ${ok ? '<div class="msg ok">Düzdür. 110 ilə 52 min kartdan bir barmaq boyda fləşə gəlmişik.</div>' : `<button class="btn" data-c style="width:100%">Yoxla</button>${chk ? `<div class="msg bad">${L.filter((k, i) => k === i).length} / 6 yerindədir. Yaşıllar düzdür, qalanlarını dəyiş.</div>` : ''}`}`;
    const mv = (a, b) => { const [x] = L.splice(a, 1); L.splice(b, 0, x); chk = false; draw(); };
    el.querySelectorAll('[data-u]').forEach(b => b.onclick = () => mv(+b.dataset.u, +b.dataset.u - 1)); el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => mv(+b.dataset.d, +b.dataset.d + 1));
    const c = el.querySelector('[data-c]'); if (c) c.onclick = () => { chk = true; ok = L.every((k, i) => k === i); draw(); };
    if (!ok) el.querySelectorAll('.tml li').forEach(li => li.onpointerdown = e => {
      if (e.target.closest('button') || (e.pointerType === 'touch' && !e.target.closest('.tmy'))) return; e.preventDefault(); const a = +li.dataset.i, y0 = e.clientY, h = li.offsetHeight + 8; let to = a; li.setPointerCapture(e.pointerId); li.classList.add('drg');
      li.onpointermove = m => { const dy = m.clientY - y0; li.style.transform = `translateY(${dy}px)`; to = Math.max(0, Math.min(5, a + Math.round(dy / h))); el.querySelectorAll('.tml li').forEach((q, i) => { if (q !== li) q.style.transform = i > a && i <= to ? `translateY(${-h}px)` : i < a && i >= to ? `translateY(${h}px)` : ''; }); };
      li.onpointerup = li.onpointercancel = () => { li.onpointermove = null; to === a ? draw() : mv(a, to); };
    });
  };
  draw();
};

// ---------- küylü kanal ----------
W.noise = el => {
  const AB = 'abcçdeəfgğhxıijkqlmnoöprsştuüvyz0123456789#%&'; let txt = 'Saat 5-də gəl', nz = 20, rep = false, out = null, busy = false;
  const spoil = t => [...t].map(c => c !== ' ' && Math.random() * 100 < nz * .7 ? AB[Math.random() * AB.length | 0] : c);
  const draw = () => {
    const src = [...(txt || 'Salam')], good = out ? out.filter((c, i) => c === src[i]).length : 0;
    el.innerHTML = head('Küylü kanal', 'TƏCRÜBƏ') + `<label class="ltx">Mesajın:<input class="sel" maxlength="24" value="${X(txt)}"></label>
    <div class="nzc"><span>Mənbə</span><div class="${busy ? 'run' : ''}">${Array.from({ length: 26 }, (_, i) => `<i style="height:${6 + (Math.sin(i * 1.3) + 1) * 5 + (nz / 100) * ((i * 37) % 23) * 1.4}px"></i>`).join('')}</div><span>Qəbuledici</span></div>
    <label class="ltx">Küy: <b>${nz}%</b><input type="range" min="0" max="100" step="5" value="${nz}" style="width:100%"></label>
    <label class="sw" style="margin:6px 0 12px"><input type="checkbox" ${rep ? 'checked' : ''}>Mesajı 5 dəfə göndər, ən çox təkrarlanan hərfi götür</label>
    <button class="btn" style="width:100%" ${busy ? 'disabled' : ''}>Göndər</button>
    ${out ? `<div class="nzo" aria-label="Qəbul edilən mesaj">${out.map((c, i) => `<span class="${c === src[i] ? '' : 'x'}">${c === ' ' ? '&nbsp;' : X(c)}</span>`).join('')}</div><div class="msg ${good === src.length ? 'ok' : good / src.length > .7 ? '' : 'bad'}">${good === src.length ? 'Mesaj olduğu kimi çatdı.' : `Pozulan simvol: ${src.length - good} / ${src.length}.`} ${good === src.length ? (nz ? 'Küyü artır və yenə göndər.' : 'Küy yoxdursa, informasiya itmir.') : rep ? 'Təkrar göndərmə kömək edir, amma çox küydə o da çatmır.' : '<b>Küy</b> — kanalda siqnalı pozan maneədir. İndi 5 dəfə göndərməyi sına.'}</div>` : ''}`;
    const [ti, ra, ck] = el.querySelectorAll('input'); ti.oninput = () => { txt = ti.value; out = null; }; ra.oninput = () => { nz = +ra.value; el.querySelector('.ltx b').textContent = nz + '%'; }; ra.onchange = () => { out = null; draw(); }; ck.onchange = () => { rep = ck.checked; out = null; draw(); };
    el.querySelector('.btn').onclick = async () => { busy = true; out = null; draw(); await sleep(900); if (!el.isConnected) return; const t = txt || 'Salam', R = Array.from({ length: rep ? 5 : 1 }, () => spoil(t)); out = [...t].map((_, i) => { const m = {}; R.forEach(r => m[r[i]] = (m[r[i]] || 0) + 1); return Object.entries(m).sort((a, b) => b[1] - a[1])[0][0]; }); busy = false; draw(); };
  };
  draw();
};
}
