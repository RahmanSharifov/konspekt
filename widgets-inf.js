// ===== İnformasiya və informasiya prosesləri: vidjetlər =====
{
const { mcGame, sortGame } = window.KP;
const X = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Verilən → informasiya → bilik
W.dik = el => {
  const M = [['Yan', 120], ['Fev', 150], ['Mar', 170], ['Apr', 190], ['May', 220], ['İyun', 250]];
  let st = 0;
  el.innerHTML = head('Verilən ➜ İnformasiya ➜ Bilik', 'ANİMASİYA') + `<div class="dik"><div class="dk-st"></div><div class="dk-box"></div><div class="msg dk-m"></div><div class="row" style="margin-top:10px"><button class="btn g" data-r>↺</button><button class="btn" data-n style="flex:1">Emal et ➜</button></div></div>`;
  const $ = s => el.querySelector(s);
  function draw() {
    $('.dk-st').innerHTML = ['VERİLƏN', 'İNFORMASİYA', 'BİLİK'].map((t, i) => `<span class="${i === st ? 'on' : i < st ? 'dn' : ''}">${t}</span>`).join('<i>➜</i>');
    if (st === 0) {
      const raw = ['23', '8', '%', 'A', '#', '12', '@', '150', 'İyun', '120', 'Yan', '250', '7', 'Fev', '&', '190', 'Mar'];
      $('.dk-box').innerHTML = `<div class="dk-raw">${raw.map((r, i) => `<span style="left:${(i * 37) % 86 + 3}%;top:${(i * 53) % 78 + 6}%;transform:rotate(${(i * 29) % 40 - 20}deg)">${X(r)}</span>`).join('')}</div>`;
      $('.dk-m').innerHTML = '<b>Verilən</b> — xam faktlar və rəqəmlər: qarışıq, sistemsiz, mənasız.';
      $('[data-n]').textContent = 'Emal et ➜'; $('[data-n]').disabled = false;
    } else if (st === 1) {
      const mx = 260;
      $('.dk-box').innerHTML = `<div class="dk-ch">${M.map(([m, v], i) => `<div><b style="height:${v / mx * 100}%;animation-delay:${i * .12}s"><em>${v}</em></b><small>${m}</small></div>`).join('')}</div><p class="cap" style="text-align:center;margin:4px 0 0">Aylıq satış (ədəd)</p>`;
      $('.dk-m').innerHTML = '<b>İnformasiya</b> — emal edilmiş, təşkil olunmuş, mənalı məlumat: aylara görə satış cədvəli və diaqramı.';
      $('[data-n]').textContent = 'Nəticə çıxar ➜';
    } else {
      $('.dk-box').innerHTML = `<div class="dk-kn">💡 «Satışlar davamlı artır — yay aylarında məhsul çeşidini artırmaq faydalıdır.»</div>`;
      $('.dk-m').innerHTML = '<b>Bilik</b> — informasiyadan alınan anlayış və düzgün qərar vermə qabiliyyəti.';
      $('[data-n]').textContent = '✓ Bilik'; $('[data-n]').disabled = true;
    }
  }
  $('[data-n]').onclick = () => { if (st < 2) { st++; draw(); } };
  $('[data-r]').onclick = () => { st = 0; draw(); };
  draw();
};

W.dikGame = el => sortGame(el, 'Bu verilən, informasiya, yoxsa bilik?', ['Verilən', 'İnformasiya', 'Bilik'], [
  ['23, 8, %, A, #', 0, 'Xam, sistemsiz simvollar.'], ['37, 38, 39, 38', 0, 'Nə olduğu bilinmir — sadəcə rəqəmlər.'], ['Bakıda sabah hava +25 °C olacaq.', 1, 'Rəqəmə məna verilib.'],
  ['Sinfin riyaziyyat qiymətləri cədvəli', 1, 'Təşkil olunmuş, mənalı məlumat.'], ['Sabah isti olacaq, ona görə nazik paltar geyinəcəyəm.', 2, 'İnformasiyaya əsasən qərar verilib.'],
  ['Qiymətlərim düşüb — hər gün 1 saat əlavə məşq edəcəyəm.', 2, 'Qərar — bilikdir.'], ['@, 12, Q, 7', 0], ['Aylıq satış diaqramı', 1], ['Yayda satış artır — çeşidi artırmaq lazımdır.', 2]], 8);

W.senseGame = el => sortGame(el, 'Bu hansı növ informasiyadır?', ['Görmə', 'Səs', 'Qoxu', 'Dad', 'Taktil'], [
  ['Svetoforun qırmızı işığı', 0], ['Kitabdakı şəkil', 0], ['Quşun cəh-cəhi', 1], ['Zəngin səsi', 1], ['Qaz sızmasının qoxusu', 2], ['Gülün iyi', 2],
  ['Limonun turşluğu', 3], ['Şokoladın şirinliyi', 3], ['Çaydanın istiliyi', 4, 'Dəri ilə hiss olunur.'], ['Pişiyin yumşaq tükü', 4], ['Buzun soyuqluğu', 4], ['Avtomobilin siqnalı', 1], ['Ekrandakı yazı', 0]], 10);

W.propGame = el => mcGame(el, 'Hansı xassə pozulub?', [
  { q: 'Dərs cədvəlində 3-cü dərsin yalnız saatı yazılıb, adı yoxdur.', o: ['Tamlıq', 'Obyektivlik', 'Aktuallıq', 'Etibarlılıq'], a: 0, e: 'Zəruri hissə çatışmır — informasiya natamamdır.' },
  { q: 'Elanda keçən ilin imtahan tarixi göstərilib.', o: ['Anlaşıqlılıq', 'Aktuallıq', 'Tamlıq', 'Obyektivlik'], a: 1, e: 'Köhnəlmiş informasiya aktual deyil.' },
  { q: 'Futbol azarkeşi öz komandasının oyununu “ən gözəl oyun” kimi təsvir edir.', o: ['Etibarlılıq', 'Tamlıq', 'Obyektivlik', 'Aktuallıq'], a: 2, e: 'Şəxsi fikirdir, tərəfsiz deyil.' },
  { q: 'Sosial şəbəkədə mənbəsi bilinməyən xəbər yayılıb.', o: ['Etibarlılıq', 'Anlaşıqlılıq', 'Tamlıq', 'Aktuallıq'], a: 0, e: 'Mənbə yoxlanılmayıb — etibarlı deyil.' },
  { q: '1-ci sinif şagirdinə mürəkkəb elmi terminlərlə izah verilir.', o: ['Obyektivlik', 'Anlaşıqlılıq', 'Aktuallıq', 'Tamlıq'], a: 1, e: 'İstifadəçi üçün aydın deyil.' },
  { q: 'Hava proqnozu dünən üçün verilmiş proqnozdur.', o: ['Aktuallıq', 'Obyektivlik', 'Tamlıq', 'Anlaşıqlılıq'], a: 0 },
  { q: 'Reseptdə ərzaqların adı var, amma miqdarı yoxdur.', o: ['Etibarlılıq', 'Tamlıq', 'Aktuallıq', 'Obyektivlik'], a: 1 }]);

// Eyni informasiya — 5 forma
W.forms5 = el => {
  const T = ['Mətn', 'Ədədi', 'Qrafik', 'Səs', 'Video'];
  let k = 0, tm;
  el.innerHTML = head('Eyni informasiya — 5 fərqli forma', 'TƏCRÜBƏ') + `<p style="margin:0 0 8px;font-size:14px;color:var(--mut)">Nümunə: kompüterin prosessoru haqqında məlumat. Formaya toxunun.</p><div class="ctabs">${T.map((t, i) => `<button data-k="${i}" class="${i ? '' : 'on'}">${t}</button>`).join('')}</div><div class="f5"></div>`;
  const box = el.querySelector('.f5');
  function draw() {
    clearInterval(tm);
    if (k === 0) box.innerHTML = `<p class="f5t">«Prosessorun temperaturu 65 °C-dir, yüklənməsi 40%-dir. Kuler normal işləyir.»</p>`;
    if (k === 1) box.innerHTML = `<div class="f5n"><div><b>65</b><small>°C temperatur</small></div><div><b>40</b><small>% yüklənmə</small></div><div><b>2400</b><small>dövr/dəq kuler</small></div></div>`;
    if (k === 2) { const P = [52, 55, 60, 58, 63, 66, 65, 64, 65]; const pts = P.map((v, i) => `${20 + i * 35},${150 - (v - 40) * 4}`).join(' '); box.innerHTML = `<svg viewBox="0 0 330 175" class="f5g"><line x1="20" y1="150" x2="320" y2="150" stroke="currentColor" opacity=".3"/><line x1="20" y1="10" x2="20" y2="150" stroke="currentColor" opacity=".3"/><polyline points="${pts}" fill="none" stroke="var(--red)" stroke-width="3" stroke-linejoin="round" class="f5l"/>${P.map((v, i) => `<circle cx="${20 + i * 35}" cy="${150 - (v - 40) * 4}" r="3.5" fill="var(--red)"/>`).join('')}<text x="24" y="20" font-size="11" fill="currentColor" opacity=".6">°C</text><text x="290" y="168" font-size="11" fill="currentColor" opacity=".6">dəq</text></svg><p class="cap" style="text-align:center;margin:0">Temperaturun dəqiqələrə görə xətti qrafiki</p>`; }
    if (k === 3) box.innerHTML = `<div class="f5s"><button class="f5p" aria-label="Səs">🔊</button><div class="f5w">${Array.from({ length: 28 }, (_, i) => `<i style="animation-delay:${i * .05}s"></i>`).join('')}</div></div><p class="f5t" style="font-size:15px">Kompüterin səsli bildirişi: «Prosessorun temperaturu normaldır»</p>`;
    if (k === 4) { box.innerHTML = `<div class="f5v"><div class="f5vs"><div class="f5gauge"><div class="f5needle"></div></div><b class="f5temp">55 °C</b></div><div class="f5bar"><i></i></div><small>● REC</small></div><p class="cap" style="text-align:center;margin:6px 0 0">Temperatur göstəricisinin ekranda dəyişməsini göstərən video</p>`; let t = 55, d = 1; tm = setInterval(() => { t += d; if (t > 70 || t < 52) d = -d; const e = box.querySelector('.f5temp'), n = box.querySelector('.f5needle'); if (!e) return clearInterval(tm); e.textContent = t + ' °C'; n.style.transform = `rotate(${(t - 61) * 6}deg)`; }, 220); }
  }
  el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { k = +b.dataset.k; el.querySelectorAll('[data-k]').forEach(z => z.classList.toggle('on', z === b)); draw(); });
  draw();
};
W.formGame = el => sortGame(el, 'Hansı təqdimetmə formasıdır?', ['Mətn', 'Ədədi', 'Qrafik', 'Səs', 'Video'], [
  ['Kitabdakı hekayə', 0], ['E-poçt məktubu', 0], ['25 °C; 120 km; 3,14', 1], ['Mağaza qəbzindəki qiymətlər', 1], ['Dairəvi diaqram', 2], ['Şəhərin xəritəsi', 2], ['Fotoşəkil', 2],
  ['Səsli mesaj', 3], ['Radio verilişi', 3], ['Audio kitab', 3], ['Tədris videosu', 4], ['Videokonfrans', 4], ['Film', 4]], 10);

// 4 proses dövrü
W.cycle = el => {
  const P = [['Qəbul', '👀', 'Ətraf aləmdən informasiyanın alınması'], ['Emal', '🧠', 'Təhlil, hesablama, müqayisə, qərar'], ['Saxlanma', '💾', 'Gələcək istifadə üçün qorunma'], ['Ötürülmə', '📡', 'Başqasına çatdırılma']];
  const S = [['Şagird müəllimin izahını dinləyir', 0], ['Məsələni həll edir', 1], ['Həllini dəftərə yazır', 2], ['Həlli dostuna telefonla izah edir', 3]];
  let i = -1, busy = false;
  el.innerHTML = head('İnformasiya prosesləri dövrü', 'ANİMASİYA') + `<div class="cyc">${P.map(([t, ic, d], j) => `<div class="cy" data-j="${j}"><b>${ic}</b><span>0${j + 1} ${t}</span><small>${d}</small></div>`).join('')}</div><div class="msg cym">“Başla” düyməsinə basın — bir dərs nümunəsində dörd prosesi izləyək.</div><button class="btn" id="cyb" style="width:100%;margin-top:10px">▶ Başla</button>`;
  const go = async () => {
    if (busy) return; busy = true;
    for (i = 0; i < 4; i++) {
      el.querySelectorAll('.cy').forEach(c => c.classList.toggle('on', +c.dataset.j === S[i][1]));
      el.querySelector('.cym').innerHTML = `<b>${P[S[i][1]][0]}:</b> ${S[i][0]}.`;
      await sleep(1600);
    }
    el.querySelector('.cym').innerHTML = 'Dörd proses bir-biri ilə əlaqəlidir və informasiya <b>dövri</b> şəkildə hərəkət edir: qəbul ➜ emal ➜ saxlanma ➜ ötürülmə.';
    el.querySelectorAll('.cy').forEach(c => c.classList.remove('on')); el.querySelector('#cyb').textContent = '↺ Yenidən'; busy = false;
  };
  el.querySelector('#cyb').onclick = go;
};
W.procGame = el => sortGame(el, 'Bu hansı informasiya prosesidir?', ['Qəbul', 'Emal', 'Saxlanma', 'Ötürülmə'], [
  ['Radioda xəbərlərə qulaq asmaq', 0], ['Kitab oxumaq', 0], ['Kamera ilə şəkil çəkmək', 0, 'Kamera görüntünü qəbul edir.'], ['Məsələ həll etmək', 1], ['Cədvəldə qiymətləri sıralamaq', 1], ['Ortalama balı hesablamaq', 1],
  ['Faylı flaş karta yazmaq', 2], ['Şəkli buluda yükləyib saxlamaq', 2], ['Telefon nömrəsini dəftərə yazmaq', 2], ['E-poçt göndərmək', 3], ['Dosta zəng edib xəbər vermək', 3], ['Televiziya yayımı', 3]], 10);

// Emal nümunəsi
W.emal = el => {
  el.innerHTML = head('Emal: daxil olan məlumatdan nəticəyə', 'TƏCRÜBƏ') + `<label>Prosessorun temperaturu: <b id="et">95</b> °C<input type="range" min="30" max="105" value="95" id="er" style="width:100%"></label><label>Kulerin sürəti: <b id="ec">0</b> dövr/dəq<input type="range" min="0" max="3000" step="100" value="0" id="ecr" style="width:100%"></label><div class="emf"><div><small>1. DAXİL OLAN</small><span id="ein"></span></div><i>➜</i><div><small>2. EMAL</small><span>müqayisə, təhlil</span></div><i>➜</i><div id="eout"><small>3. NƏTİCƏ</small><span></span></div></div>`;
  const upd = () => {
    const t = +el.querySelector('#er').value, c = +el.querySelector('#ecr').value;
    el.querySelector('#et').textContent = t; el.querySelector('#ec').textContent = c;
    el.querySelector('#ein').textContent = `${t} °C, ${c} dövr/dəq`;
    let r, cls;
    if (c === 0 && t >= 80) { r = 'Kuler işləmir, prosessor qızıb. Kompüteri söndürüb kuleri yoxlamaq lazımdır.'; cls = 'bad'; }
    else if (c === 0) { r = 'Kuler dayanıb. Hələ qızmayıb, amma kuleri yoxlamaq lazımdır.'; cls = 'warn'; }
    else if (t >= 85) { r = 'Kuler işləyir, amma prosessor çox qızıb. Yükü azaltmaq, tozu təmizləmək lazımdır.'; cls = 'warn'; }
    else { r = 'Hər şey normaldır.'; cls = 'ok'; }
    const o = el.querySelector('#eout'); o.className = 'r-' + cls; o.querySelector('span').textContent = r;
  };
  el.querySelectorAll('input').forEach(i => i.oninput = upd); upd();
};

W.carrierGame = el => sortGame(el, 'Bu daşıyıcı hansı qrupa aiddir?', ['Perforasiya', 'Maqnit', 'Optik', 'Elektron'], [
  ['Perfokart', 0], ['Perfolent', 0], ['Sərt disk (HDD)', 1], ['Disket (FDD)', 1], ['Maqnit lenti (kaset)', 1], ['CD', 2], ['DVD', 2], ['Blu-ray disk', 2],
  ['Flaş kart', 3], ['Yaddaş kartı', 3], ['SSD', 3, 'SSD elektron daşıyıcıdır — HDD isə maqnit.']], 10);

// Bulud
W.cloud = el => {
  el.innerHTML = head('Bulud yaddaş necə işləyir?', 'ANİMASİYA') + `<div class="cl"><div class="cl-c">☁️<small>server</small><div class="cl-f"></div></div><div class="cl-d">${[['📱', 'Telefon'], ['💻', 'Noutbuk'], ['📟', 'Planşet']].map(([i, n], j) => `<div class="cl-dev" data-j="${j}"><b>${i}</b><small>${n}</small><div class="cl-f"></div></div>`).join('')}</div></div><div class="msg clm">Telefonda bir şəkil var. Onu buluda yükləyək.</div><div class="row" style="margin-top:10px;gap:8px"><button class="btn" id="cl1" style="flex:1">⬆ Yüklə</button><button class="btn g" id="cl2" disabled style="flex:1">📵 Telefon itdi</button><button class="btn g" id="cl0">↺</button></div>`;
  const $ = s => el.querySelector(s), devs = () => el.querySelectorAll('.cl-dev');
  const reset = () => { devs().forEach((d, j) => { d.classList.remove('lost'); d.querySelector('.cl-f').innerHTML = j === 0 ? '🖼️' : ''; }); $('.cl-c .cl-f').innerHTML = ''; $('.clm').textContent = 'Telefonda bir şəkil var. Onu buluda yükləyək.'; $('#cl1').disabled = false; $('#cl2').disabled = true; };
  $('#cl1').onclick = async () => {
    $('#cl1').disabled = true; $('.clm').innerHTML = '1. Fayl internet vasitəsilə buluda yüklənir…'; await sleep(900);
    $('.cl-c .cl-f').innerHTML = '<span class="pop">🖼️</span>'; $('.clm').innerHTML = '2. Fayl uzaq serverlərdə təhlükəsiz saxlanılır.'; await sleep(1100);
    devs().forEach((d, j) => { if (j) d.querySelector('.cl-f').innerHTML = '<span class="pop">🖼️</span>'; });
    $('.clm').innerHTML = '3–4. İstənilən cihazdan çıxış var, dəyişikliklər bütün cihazlarda avtomatik <b>sinxronlaşır</b>.'; $('#cl2').disabled = false;
  };
  $('#cl2').onclick = () => { const p = devs()[0]; p.classList.add('lost'); p.querySelector('.cl-f').innerHTML = ''; $('.clm').innerHTML = 'Telefon itdi, amma şəkil <b>buludda</b> və digər cihazlarda qalır — məlumatlar qorunur.'; $('#cl2').disabled = true; };
  $('#cl0').onclick = reset; reset();
};

W.channelGame = el => mcGame(el, 'Rabitə kanalı hansıdır?', [
  { q: 'Mobil telefonla zəng', o: ['Hava mühiti', 'Radio dalğaları', 'Optik lif', 'Perfolent'], a: 1, e: 'Mobil şəbəkə radio dalğaları ilə işləyir.' },
  { q: 'İki insanın danışığı', o: ['Hava mühiti', 'Kabel', 'Peyk', 'Radio dalğaları'], a: 0, e: 'Səs hava ilə ötürülür.' },
  { q: 'Peyk televiziyası', o: ['Kabel', 'Hava mühiti', 'Peyk rabitəsi', 'Optik disk'], a: 2 },
  { q: 'Evə çəkilmiş fiber internet', o: ['Optik lif', 'Radio dalğaları', 'Hava mühiti', 'Maqnit lenti'], a: 0, e: 'Fiber — şüşə optik lif deməkdir.' },
  { q: 'Kompüterin şəbəkə kabeli ilə qoşulması', o: ['Peyk', 'Kabel (naqilli)', 'Radio dalğaları', 'Optik disk'], a: 1 }]);
}
