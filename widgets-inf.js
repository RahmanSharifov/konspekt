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

// ===== İnformasiya təhlükəsizliyi: vidjetlər =====
{
const { mcGame, sortGame } = window.KP;
const X = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const CIA = ['Gizlilik', 'Tamlıq', 'Əlçatanlıq'];
W.ciaGame = el => mcGame(el, 'Hansı prinsip pozulub?', [
  ['Kimsə sənin e-poçt parolunu öyrənib məktublarını oxuyur.', 0, 'Məlumatı icazəsiz şəxs oxuyur — gizlilik pozulub.'],
  ['Elektron jurnalda şagirdin qiyməti icazəsiz dəyişdirilib.', 1, 'Məlumat icazəsiz dəyişdirilib — tamlıq pozulub.'],
  ['Bankın saytı çökdü, müştərilər hesabına daxil ola bilmir.', 2, 'İcazəli istifadəçi lazım olan anda məlumata çata bilmir — əlçatanlıq.'],
  ['Şirkətin müştəri bazası internetə sızdırılıb.', 0, 'Gizli məlumat üçüncü şəxslərə çatıb — gizlilik.'],
  ['Virus sənəddəki rəqəmləri dəyişdirib.', 1, 'Məlumat artıq dəqiq deyil — tamlıq.'],
  ['Kütləvi sorğular nəticəsində məktəbin saytı açılmır.', 2, 'Sayt əlçatmazdır — əlçatanlıq pozulub.'],
  ['Saxta sənəd orijinal kimi təqdim edilib.', 1, 'Sənədin orijinallığı pozulub — tamlıq.'],
  ['Kart məlumatları oğurlanıb.', 0, 'Gizli məlumat oğurlanıb — gizlilik.'],
  ['Serverin elektriki kəsildi, elektron jurnal bütün gün açılmadı.', 2, 'Sistem fasiləsiz işləmədi — əlçatanlıq.']
].map(([q, a, e]) => ({ q, o: CIA, a, e })));

W.protGame = el => sortGame(el, 'Kompleks mühafizənin hansı növüdür?', ['Təşkilati', 'Proqram-aparat', 'Mühəndis-texniki', 'Qanunverici'], [
  ['Server otağına kamera və dəmir qapı qoyuldu', 2, 'Fiziki mühit texniki vasitələrlə qorunur.'],
  ['Kibercinayətə görə cəza nəzərdə tutan qanun qəbul edildi', 3, 'Qanunlar və hüquqi mexanizmlər — qanunverici.'],
  ['Kompüterlərə antivirus və şəbəkə ekranı (firewall) quruldu', 1, 'Proqram və aparat vasitələri ilə qoruma.'],
  ['İşçilər üçün «parolu heç kimə demə» qaydası yazıldı', 0, 'Qaydalar və prosedurlar — təşkilati.'],
  ['Sənəd arxivi kilidli seyfdə saxlanılır', 2, 'Daşıyıcıların fiziki qorunması.'],
  ['Hansı işçinin hansı otağa girə biləcəyi təlimatla müəyyən edildi', 0, 'Təşkilati prosedur.'],
  ['Fayllar şifrləmə proqramı ilə qorunur', 1, 'Proqram vasitəsi ilə qoruma.'],
  ['Şəxsi məlumatların qorunması haqqında normativ sənəd', 3, 'Normativ-hüquqi sənəd — qanunverici.'],
  ['İşçilərin təhlükəsizlik qaydalarına əməl etməsinə nəzarət', 0, 'Qaydaların icrasına nəzarət — təşkilati.'],
  ['Binanın girişinə turniket quruldu', 2, 'Mühəndislik həlli — mühəndis-texniki.']
], 8);

// --- parol gücü
W.pwMeter = el => {
  el.innerHTML = head('Parolun nə qədər güclüdür?', 'İNTERAKTİV') + `<div class="msg bad" style="margin-top:0">⚠ Buraya <b>əsl parolunu yazma!</b> Nümunə parollarla yoxla.</div>
  <input class="sel" id="pw" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="məs. salam123" style="width:100%;font:600 18px 'JetBrains Mono',monospace;margin-top:10px">
  <div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap">${['123456', 'salam', 'Salam2026', 'A2b!9qZ#', 'mEn!Kitab#Sevir7'].map(p => `<button class="btn g" data-p="${X(p)}" style="padding:6px 10px;font-size:13px">${X(p)}</button>`).join('')}</div>
  <div class="pb" style="height:14px;margin-top:12px"><i id="pbar" style="width:0;transition:.3s"></i></div><div id="plv" style="font-weight:800;margin-top:6px"></div>
  <div id="pck" style="display:grid;gap:4px;margin-top:8px;font-size:14px"></div><div class="msg" id="pms"></div>`;
  const $ = s => el.querySelector(s), COMMON = ['123456', '12345678', '123456789', 'qwerty', 'password', 'parol', 'salam', '111111', '000000', 'abc123', 'admin', 'iloveyou', 'azerbaijan', 'baku', 'asdf', 'zxcv', 'qazwsx', 'password1'];
  const fmt = sec => { const U = [[31536e6, 'min il'], [31536e3, 'il'], [86400, 'gün'], [3600, 'saat'], [60, 'dəqiqə'], [1, 'saniyə']]; if (sec < 1) return 'bir anda'; for (const [v, n] of U) if (sec >= v) { const x = sec / v; return (x > 1e6 ? x.toExponential(1).replace('e+', '·10^') : Math.round(x).toLocaleString('az')) + ' ' + n; } };
  // faktiki uzunluq: təkrar bloklar (salamsalam), eyni simvol seriyası (0000), ardıcıllıq (abcd, 1234, 9876), klaviatura sırası (qwer, asdf)
  const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm', '1234567890'];
  function effLen(p) {
    let a = [...p.toLowerCase()], rep = false;
    for (let u = 1; u <= a.length / 2; u++) if (a.length % u === 0 && a.join('') === a.slice(0, u).join('').repeat(a.length / u)) { a = a.slice(0, u); rep = true; break; }
    let e = 0, i = 0, pat = rep;
    while (i < a.length) {
      let j = i + 1; while (j < a.length && a[j] === a[i]) j++;
      if (j - i >= 3) { e += 1; i = j; pat = true; continue; }
      const d = i + 1 < a.length ? a[i + 1].codePointAt(0) - a[i].codePointAt(0) : 0; j = i + 1;
      if (Math.abs(d) === 1) { while (j < a.length && a[j].codePointAt(0) - a[j - 1].codePointAt(0) === d) j++; if (j - i >= 3) { e += 1; i = j; pat = true; continue; } }
      let kb = 0; for (const r of ROWS) for (let L = Math.min(8, a.length - i); L >= 4; L--) { const sub = a.slice(i, i + L).join(''); if (r.includes(sub) || [...r].reverse().join('').includes(sub)) { kb = Math.max(kb, L); break; } }
      if (kb) { e += 1; i += kb; pat = true; continue; }
      e++; i++;
    }
    return { e, pat, rep };
  }
  function run() {
    const p = $('#pw').value, len = [...p].length;
    const c = [[/[a-zəöüğışç]/, 'kiçik hərf', 26], [/[A-ZƏÖÜĞIŞÇ]/, 'böyük hərf', 26], [/\d/, 'rəqəm', 10], [/[^\wəöüğışçƏÖÜĞİŞÇ]/, 'xüsusi simvol (! # @ …)', 32]];
    let pool = 0; const has = c.map(([r, , n]) => { const h = r.test(p); if (h) pool += n; return h; });
    const cls = has.filter(Boolean).length, uniq = new Set(p).size;
    const common = COMMON.some(w => p.toLowerCase().includes(w));
    const { e, pat: anyPat, rep } = effLen(p), eff = Math.min(e, uniq * 2 + 1), pat = rep || uniq <= 3 || (anyPat && eff < len * 0.75);
    const bits = eff && pool ? eff * Math.log2(pool) : 0, secs = Math.pow(2, bits) / 1e10 / 2;
    let sc = common ? 0 : Math.min(4, Math.floor(bits / 18));
    if (len < 8) sc = Math.min(sc, 1);
    sc = Math.min(sc, [0, 1, 2, 3, 4][cls]); if (cls === 4 && len < 12) sc = Math.min(sc, 3);
    if (uniq <= 3) sc = 0;
    if (cls === 4 && len >= 8 && !pat && !common) sc = Math.max(sc, 3);
    const LV = [['Çox zəif', '#c3262d'], ['Zəif', '#e0672b'], ['Orta', '#d9a400'], ['Güclü', '#178a3e'], ['Çox güclü', '#0b7a68']];
    $('#pbar').style.width = p ? (sc + 1) * 20 + '%' : '0'; $('#pbar').style.background = LV[sc][1];
    $('#plv').innerHTML = p ? `<span style="color:${LV[sc][1]}">${LV[sc][0]}</span>` : '';
    $('#pck').innerHTML = p ? [[len >= 8, `ən az 8 simvol (indi: ${len})`], ...c.map(([, n], i) => [has[i], n]), [!pat && uniq > 3, 'təkrar və ardıcıllıq yoxdur (0000, abcd, 1234, qwer, salamsalam)'], [!common, 'məşhur söz və ya ardıcıllıq deyil']].map(([ok, t]) => `<div style="color:${ok ? 'var(--ok)' : 'var(--bad)'}">${ok ? '✓' : '✗'} ${t}</div>`).join('') : '';
    $('#pms').innerHTML = !p ? 'Parol yaz və ya nümunəyə toxun.'
      : (pat && !common) || rep || /(.)\1\1\1/.test(p) ? `🔓 Uzun görünür, amma <b>${rep ? 'eyni hissə təkrarlanır' : uniq <= 3 ? 'cəmi ' + uniq + ' fərqli simvol var' : 'təkrar və ya ardıcıllıq var'}</b>. Hücumçu belə nümunələri <b>ilk növbədə</b> yoxlayır: ${len} simvol yox, faktiki ≈ <b>${eff}</b> simvol gücündədir. Tapılma vaxtı: <b>${fmt(secs)}</b>.`
      : common ? '🔓 Bu parol <b>məşhur parol və ya söz</b> ehtiva edir — hücumçu onu ilk saniyələrdə yoxlayır!'
      : `Mümkün variantlar: <b>${pool}<sup>${len}</sup></b>. Saniyədə 10 milyard variant yoxlayan kompüter onu təxminən <b>${fmt(secs)}</b> ərzində tapar.${cls < 3 ? ' Güclü olması üçün <b>ən az 3 növ</b> simvol (hərf, rəqəm, xüsusi simvol) qarışdır.' : ''}`;
  }
  $('#pw').oninput = run; el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { $('#pw').value = b.dataset.p; run(); }); run();
};

W.bioGame = el => sortGame(el, 'Biometrik üsuldurmu?', ['Biometrikdir', 'Biometrik deyil'], [
  ['👆 Barmaq izi (daktiloskopiya)', 0, 'Barmaq izi unikaldır və dəyişmir.'], ['👁 Gözün qüzehli qişası', 0, 'Bütün həyat boyu praktik olaraq dəyişmir.'], ['🗣 Nitqin (səsin) özəllikləri', 0, 'Hər fonemin fərdi tezlik xarakteristikası var.'],
  ['🙂 Üzə görə tanıma', 0, 'Üzün forması və koordinatları əlamət kimi götürülür.'], ['✋ Ovucun damar naxışı', 0, 'Ovuca görə tanıma — biometrik.'],
  ['🔑 Parol', 1, 'Parol bildiyimiz simvollardır, bədən xüsusiyyəti deyil.'], ['🪪 Fin-kod', 1, 'Fin-kod sənəd nömrəsidir, bədən xüsusiyyəti deyil.'], ['🔢 PIN-kod', 1, 'Yadda saxlanan rəqəmlərdir.'],
  ['🛡 Antivirus proqramı', 1, 'Antivirus proqramdır.'], ['💳 Giriş kartı', 1, 'Kart itirilə bilər — biometrik deyil.']
], 8);

// --- virusun şəbəkədə yayılması
W.virusSpread = el => {
  const N = 8; let st, tm;
  el.innerHTML = head('Virus şəbəkədə necə yayılır?', 'ANİMASİYA') + `<p class="cap" style="margin-top:0">Kompüterə toxunaraq ona 🛡 antivirus qur, sonra yoluxmuş fləşi tax.</p><div class="vsg" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;position:relative;padding:8px;border-radius:12px;background:var(--pan)"></div>
  <div class="row" style="gap:8px;margin-top:10px"><button class="btn" id="vgo" style="flex:1">💾 Yoluxmuş fləşi tax</button><button class="btn g" id="vrs">↺</button></div><div class="msg" id="vms"></div>`;
  const $ = s => el.querySelector(s);
  function reset() { clearInterval(tm); st = Array.from({ length: N }, (_, i) => ({ inf: false, av: i === 2 || i === 5 })); draw(); $('#vms').innerHTML = 'Lokal şəbəkədə 8 kompüter var. İki kompüterdə antivirus qurulub.'; $('#vgo').disabled = false; }
  function draw() { $('.vsg').innerHTML = st.map((c, i) => `<button data-i="${i}" style="aspect-ratio:1;border-radius:12px;border:2px solid ${c.inf ? 'var(--bad)' : c.av ? 'var(--ok)' : 'var(--line)'};background:${c.inf ? 'var(--badt)' : 'var(--bg)'};font-size:28px;cursor:pointer;position:relative;transition:.3s;${c.inf ? 'animation:shk .4s' : ''}">🖥<span style="position:absolute;right:3px;top:1px;font-size:16px">${c.inf ? '🦠' : c.av ? '🛡' : ''}</span><small style="position:absolute;left:5px;bottom:2px;font:700 10px Inter,sans-serif;color:var(--mut)">PC${i + 1}</small></button>`).join('');
    el.querySelectorAll('.vsg button').forEach(b => b.onclick = () => { if (tm) return; const c = st[+b.dataset.i]; c.av = !c.av; draw(); }); }
  $('#vgo').onclick = () => {
    $('#vgo').disabled = true; let first = st.findIndex(c => !c.av); if (first < 0) { $('#vms').innerHTML = '✅ Bütün kompüterlərdə antivirus var — virus fləşdən daxil ola bilmədi!'; tm = 0; return; }
    st[first].inf = true; draw(); let blocked = 0; $('#vms').innerHTML = `💾 Fləş <b>PC${first + 1}</b>-ə taxıldı ➜ <b>yoluxdurma</b>, proqram açılan kimi virus <b>aktivləşir</b>…`;
    tm = setInterval(() => {
      const src = st.map((c, i) => c.inf ? i : -1).filter(i => i >= 0), cand = st.map((c, i) => !c.inf ? i : -1).filter(i => i >= 0);
      const tgt = cand[Math.floor(Math.random() * cand.length)];
      if (tgt == null || cand.every(i => st[i].av)) { clearInterval(tm); tm = 0; const n = st.filter(c => c.inf).length; $('#vms').innerHTML = `Nəticə: <b>${n}</b> kompüter yoluxdu, <b>${st.filter(c => c.av).length}</b> kompüteri antivirus qorudu. Virus <b>şəbəkə</b> vasitəsilə yayıldı. Qorunma: ehtiyat nüsxə + antivirus + naməlum fləşi yoxlamaq.`; return; }
      if (st[tgt].av) { blocked++; $('#vms').innerHTML = `🛡 PC${tgt + 1}: antivirus hücumun qarşısını aldı.`; const b = el.querySelector(`[data-i="${tgt}"]`); b.style.transform = 'scale(1.1)'; setTimeout(() => b.style.transform = '', 250); }
      else { st[tgt].inf = true; draw(); $('#vms').innerHTML = `📡 Virus şəbəkə ilə PC${src[0] + 1} ➜ <b>PC${tgt + 1}</b>-ə keçdi.`; }
    }, 750);
  };
  $('#vrs').onclick = reset; reset();
};

W.symptomGame = el => sortGame(el, 'Virus əlaməti ola bilərmi?', ['Virus əlaməti ola bilər', 'Virusla bağlı deyil'], [
  ['Ekranda gözlənilməz reklam pəncərələri çıxır', 0, 'Nəzərdə tutulmayan görüntülər — virus əlaməti.'], ['CD/DVD sürücüsü öz-özünə açılıb bağlanır', 0, 'Siyahıdakı klassik əlamətdir.'],
  ['Qovluqdakı fayllar yoxa çıxıb', 0, 'Faylların yoxa çıxması — virus əlaməti.'], ['Kompüter tez-tez «ilişir» (donur)', 0, 'Tez-tez donma — virus əlaməti ola bilər.'],
  ['Proqram heç kim açmadan özbaşına başlayır', 0, 'Özbaşına başlanma — virus əlaməti.'], ['Kompüter səbəbsiz səs siqnalları verir', 0, 'Nəzərdə tutulmayan səslər — virus əlaməti.'],
  ['Sərt diskə tez-tez müraciət olunur', 0, 'Siyahıdakı əlamətdir.'], ['Elektrik kəsildi və kompüter söndü', 1, 'Bu, elektrik problemidir.'],
  ['Monitorun kabeli çıxıb, ekran qaradır', 1, 'Aparat (kabel) problemidir.'], ['Klaviaturaya su töküldü, düymələr işləmir', 1, 'Fiziki zədədir.'],
  ['Kompüterin bloku yanıb fiziki sıradan çıxdı', 1, 'Virus kompüteri fiziki olaraq sıradan çıxarmır!']
], 10);

// --- troyan
W.trojanDemo = el => {
  el.innerHTML = head('Troya atı: görünən və gizli tərəf', 'ANİMASİYA') + `<div class="trj" style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
  <div style="background:var(--pan);border-radius:12px;padding:10px;min-height:170px"><b style="font-size:13px;color:var(--mut)">İSTİFADƏÇİ GÖRÜR</b><div id="tv" style="text-align:center;margin-top:10px"><div style="font-size:46px">🎁</div><b>PulsuzOyun.exe</b><br><small style="color:var(--mut)">«Ən yaxşı oyun, tamamilə pulsuz!»</small><br><button class="btn" id="tdl" style="margin-top:8px">⬇ Yüklə və aç</button></div></div>
  <div style="background:#15171d;color:#cfd3dc;border-radius:12px;padding:10px;min-height:170px;font:12.5px/1.5 'JetBrains Mono',monospace"><b style="font:700 13px Inter,sans-serif;color:#ff8a8a">GİZLİ TƏRƏF</b><div id="tl" style="margin-top:6px"></div></div></div><div class="msg" id="tms">Troyan faydalı proqram kimi görünür. Yüklə düyməsinə toxun.</div>`;
  const $ = s => el.querySelector(s);
  $('#tdl').onclick = async () => {
    $('#tv').innerHTML = `<div style="font-size:46px">🎮</div><b>Oyun açıldı!</b><br><small style="color:var(--mut)">Hər şey normal görünür…</small>`;
    $('#tms').innerHTML = 'İstifadəçi heç nə hiss etmir, amma arxa planda…';
    const L = [['🕵 casus', 'klaviatura basmaları yazılır…'], ['🕵 casus', 'saxlanmış parollar tapıldı: 3'], ['📤', 'məlumat cinayətkara göndərildi'], ['🕹 uzaqdan idarə', 'gizli qapı açıldı — kompüter uzaqdan idarə oluna bilər'], ['📢 adware', 'brauzerə reklamlar əlavə edildi']];
    for (const [t, m] of L) { await sleep(900); if (!el.isConnected) return; $('#tl').insertAdjacentHTML('beforeend', `<div style="animation:fi .4s"><span style="color:#ffce54">${t}</span> ${m}</div>`); }
    await sleep(500); $('#tms').className = 'msg bad'; $('#tms').innerHTML = '<b>Troyan</b> başqa faylları yoluxdurmadı və özü çoxalmadı — onu <b>istifadəçi özü yüklədi</b>. Növləri: <b>casuslar</b>, <b>uzaqdan idarəetmə utilitləri</b>, <b>reklam proqramları</b>. Proqramı yalnız rəsmi mənbədən yüklə!';
  };
};

// --- antivirus darayır
W.avScan = el => {
  const F = [['📄', 'Referat.docx', 0], ['🎮', 'Oyun_crack.exe', 1], ['🖼', 'Şəkil.jpg', 0], ['📊', 'Qiymətlər.xlsx', 0], ['⚙', 'Setup.exe', 1], ['🎵', 'Musiqi.mp3', 0]];
  el.innerHTML = head('Antivirus işləyir', 'ANİMASİYA') + `<div class="row" id="ast" style="gap:6px;flex-wrap:wrap;margin-bottom:8px">${['🔍 Axtarır', '🦠 Aşkar edir', '🩺 Zərərsizləşdirir'].map((t, i) => `<span data-s="${i}" style="padding:5px 10px;border-radius:99px;background:var(--pan2);font-weight:700;font-size:13px;transition:.3s">${t}</span>`).join('')}</div>
  <div id="afl" style="display:grid;gap:5px"></div><div class="pb" style="margin-top:10px"><i id="apb" style="width:0;transition:width .3s"></i></div>
  <div class="row" style="margin-top:10px"><button class="btn" id="ago" style="flex:1">▶ Sistemi dara (scan)</button></div><div class="msg" id="ams">Fləşdən 6 fayl köçürülüb. Antivirusla yoxlayaq.</div>`;
  const $ = s => el.querySelector(s), stg = k => el.querySelectorAll('[data-s]').forEach(x => { const on = +x.dataset.s === k; x.style.background = on ? 'var(--blue)' : 'var(--pan2)'; x.style.color = on ? '#fff' : ''; });
  const row = (f, st = '') => `<div style="display:flex;align-items:center;gap:8px;padding:7px 10px;border-radius:10px;background:var(--pan)">${f[0]} <b style="flex:1;font-size:14px">${f[1]}</b><span style="font-size:13px;font-weight:700">${st}</span></div>`;
  const draw = S => $('#afl').innerHTML = F.map((f, i) => row(f, S[i] || '')).join('');
  draw([]);
  $('#ago').onclick = async () => {
    $('#ago').disabled = true; const S = []; stg(0); $('#ams').innerHTML = 'Antivirus faylları bir-bir <b>darayır</b> və virus bazası ilə müqayisə edir…';
    for (let i = 0; i < F.length; i++) { S[i] = '<span style="color:var(--blue)">⏳ yoxlanılır…</span>'; draw(S); await sleep(650); if (!el.isConnected) return;
      S[i] = F[i][2] ? '<span style="color:var(--bad)">🦠 VİRUS!</span>' : '<span style="color:var(--ok)">✓ təmiz</span>'; if (F[i][2]) stg(1); draw(S); $('#apb').style.width = (i + 1) / F.length * 100 + '%'; }
    await sleep(500); stg(2); $('#ams').innerHTML = '2 yoluxmuş fayl <b>aşkar edildi</b>. İndi zərərsizləşdirilir…';
    for (let i = 0; i < F.length; i++) if (F[i][2]) { await sleep(700); S[i] = '<span style="color:var(--teal)">🩺 müalicə edildi</span>'; draw(S); }
    $('#ams').className = 'msg ok'; $('#ams').innerHTML = 'Hazırdır! Faylları ilkin duruma qaytaran antivirus — <b>doktor (faq)</b>. Yalnız tapıb xəbər verən — <b>detektor</b>. <button class="btn g" id="arr" style="margin-left:6px;padding:4px 10px">↺</button>';
    $('#arr').onclick = () => { $('#ago').disabled = false; stg(-1); $('#apb').style.width = 0; draw([]); $('#ams').className = 'msg'; $('#ams').innerHTML = 'Yenidən dara.'; };
  };
};
const AV = ['Detektor', 'Doktor (faq)', 'Müfəttiş', 'Doktor-müfəttiş', 'Süzgəc (filtr)', 'Vaksin (immunizator)'];
W.avGame = el => mcGame(el, 'Hansı antivirus növüdür?', [
  ['Yalnız ona məlum virusları axtarıb tapır.', 0], ['Yoluxmuş faylları ilkin duruma qaytarmağa çalışır.', 1], ['Sistem sahələrinin ilkin vəziyyətini yadda saxlayır, sonra cari vəziyyətlə müqayisə edir.', 2],
  ['Doktor və müfəttiş proqramlarının imkanlarını birləşdirir.', 3], ['Virusun əməliyyat sisteminə müraciətlərini tutur.', 4], ['Proqramı elə dəyişir ki, yoluxmuş kimi görünsün — virus ona girmir.', 5],
  ['«Proqram-həkim» də adlanır.', 1], ['«İmmunizator» da adlanır.', 5], ['Təhlükəli əməliyyatlara nəzarət edir.', 4]
].map(([q, a]) => ({ q, o: AV, a, e: '' })));

// --- haker pilləkəni
W.hackLadder = el => {
  const H = [['Script kiddie', 'ssenari uşağı', 'Başqalarının hazır utilitlərindən istifadə edir, biliyi azdır.', 34], ['Kreker', '', 'Qeyri-qanuni daxil olub məlumatı məhv etmək, oğurlamaq istəyir; «zəif» yerləri tapır. Bilik səviyyəsi ortadır.', 64], ['Haker', '', 'Əməliyyat sistemlərini çox yaxşı bilən peşəkar; nüvəni yenidən proqramlaşdıra bilir. 1980-ci illərdən mənfi məna qazanıb.', 100]];
  el.innerHTML = head('Bilik səviyyəsinə görə', 'İNTERAKTİV') + `<div style="display:flex;align-items:flex-end;gap:8px;height:150px;padding:0 4px">${H.map((h, i) => `<button data-i="${i}" style="flex:1;height:${h[3]}%;border:0;border-radius:10px 10px 4px 4px;background:${['#6c7a96', '#c4570c', '#a4373a'][i]};color:#fff;font:800 13px Inter,sans-serif;cursor:pointer;display:flex;align-items:flex-start;justify-content:center;padding-top:8px">${h[0]}</button>`).join('')}</div><div style="display:flex;justify-content:space-between;font-size:12px;color:var(--mut);margin-top:4px"><span>az bilik</span><span>bilik ➜</span><span>çox bilik</span></div><div class="msg" id="hm">Sütuna toxun.</div>`;
  el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const h = H[+b.dataset.i]; el.querySelectorAll('[data-i]').forEach(x => x.style.opacity = x === b ? 1 : .45); el.querySelector('#hm').innerHTML = `<b>${h[0]}</b>${h[1] ? ` (${h[1]})` : ''} — ${h[2]}`; });
};

// --- DDoS
W.ddosAnim = el => {
  el.innerHTML = head('DDoS hücumu: server niyə «yıxılır»?', 'ANİMASİYA') + `<canvas style="width:100%;max-width:520px;display:block;margin:0 auto;border-radius:12px;background:var(--pan)"></canvas><div class="row" style="gap:8px;margin-top:8px"><button class="btn g" id="dn" style="flex:1">👥 Adi gün</button><button class="btn" id="dd" style="flex:1">🤖 DDoS hücumu</button></div><div class="msg" id="dm"></div>`;
  const cv = el.querySelector('canvas'), x = cv.getContext('2d'), W0 = 340, H0 = 200, dpr = Math.min(3, devicePixelRatio || 1); cv.width = W0 * dpr; cv.height = H0 * dpr; x.scale(dpr, dpr);
  let mode = 0, P = [], load = 0, raf, last = 0, acc = 0;
  const SX = 270, SY = 100;
  const src = () => mode ? { x: 10 + Math.random() * 30, y: 10 + Math.random() * 180, c: '#e0453f' } : { x: 25, y: 60 + Math.random() * 80, c: '#2d55c8' };
  function frame(t) {
    if (!el.isConnected) return; const dt = Math.min(50, t - (last || t)); last = t;
    acc += dt * (mode ? .09 : .006); while (acc > 1) { acc--; const s = src(); P.push({ ...s, sx: s.x, sy: s.y, p: 0 }); }
    x.clearRect(0, 0, W0, H0); const dark = matchMedia('(prefers-color-scheme: dark)').matches && !document.documentElement.classList.contains('light');
    // botlar
    x.font = '18px sans-serif'; x.textAlign = 'center'; if (mode) { for (let i = 0; i < 6; i++) x.fillText('🤖', 22, 25 + i * 31); } else { x.fillText('👤', 25, 85); x.fillText('👤', 25, 125); }
    P.forEach(q => { q.p += dt * .0012; q.x = q.sx + (SX - 30 - q.sx) * q.p; q.y = q.sy + (SY - q.sy) * q.p; x.fillStyle = q.c; x.beginPath(); x.arc(q.x, q.y, 3, 0, 7); x.fill(); });
    const arrived = P.filter(q => q.p >= 1).length; P = P.filter(q => q.p < 1);
    load = Math.max(0, Math.min(100, load + arrived * 1.6 - dt * .02));
    const down = load > 92;
    // server
    x.fillStyle = down ? '#c3262d' : '#2b2f3a'; x.beginPath(); x.roundRect ? x.roundRect(SX - 28, SY - 45, 56, 90, 8) : x.rect(SX - 28, SY - 45, 56, 90); x.fill();
    for (let i = 0; i < 3; i++) { x.fillStyle = '#ffffff22'; x.fillRect(SX - 20, SY - 36 + i * 26, 40, 18); x.fillStyle = down ? '#ffd0d0' : (t / 300 + i) % 2 < 1 ? '#4be37a' : '#1b5e33'; x.beginPath(); x.arc(SX + 12, SY - 27 + i * 26, 3, 0, 7); x.fill(); }
    x.fillStyle = dark ? '#ecebe8' : '#1b1d24'; x.font = '700 11px Inter,sans-serif'; x.fillText('SERVER', SX, SY + 60);
    x.fillStyle = '#dfe3ea'; x.fillRect(SX - 40, SY + 68, 80, 8); x.fillStyle = load > 75 ? '#c3262d' : load > 45 ? '#d9a400' : '#178a3e'; x.fillRect(SX - 40, SY + 68, .8 * load, 8);
    if (down) { x.fillStyle = '#c3262d'; x.font = '800 13px Inter,sans-serif'; x.fillText('503 — əlçatmaz!', SX - 40, 24); }
    el.querySelector('#dm').innerHTML = mode ? (down ? '💥 Minlərlə «zombi» kompüterdən (botnet) eyni anda sorğu gəlir — server tab gətirmir, <b>sayt əlçatmaz olur</b>. Pozulan prinsip: <b>əlçatanlıq</b>.' : 'Çoxsaylı kompüter eyni anda <b>kütləvi sorğu</b> göndərir… yük artır.') : 'Adi gündə az sayda istifadəçi sorğu göndərir — server rahat işləyir.';
    raf = requestAnimationFrame(frame);
  }
  el.querySelector('#dn').onclick = () => { mode = 0; }; el.querySelector('#dd').onclick = () => { mode = 1; };
  raf = requestAnimationFrame(frame);
};

W.phishGame = el => mcGame(el, 'Həqiqi, yoxsa fişinq?', [
  ['📩 «Hörmətli müştəri, kartınız bloklandı! 24 saat ərzində təsdiqləyin:<br><code>mybank-az.secure-verify.top</code>»', 1, 'Qorxutma + təcilik + saxta ünvan — klassik fişinq.'],
  ['📩 «Təbriklər! Siz iPhone qazandınız. Çatdırılma üçün kart məlumatlarınızı daxil edin.»', 1, '«Pulsuz hədiyyə» müqabilində kart məlumatı istəyir — fişinq.'],
  ['🔗 <code>g00gle.com/login</code> — «Parolunuzu yeniləyin»', 1, 'Hərflərin yerinə rəqəm (0) — saxta, oxşar ünvan.'],
  ['💬 «Texniki dəstək: telefonunuza gələn SMS kodu bizə göndərin, hesabınızı qoruyaq.»', 1, 'Heç bir rəsmi xidmət SMS kodunu soruşmur — sosial mühəndislik və fişinq.'],
  ['🔗 Brauzerdə <code>https://www.google.com</code> — özün yazıb açdın', 0, 'Ünvanı özün yazmısan, domen düzgündür.'],
  ['📩 Müəllimdən: «Sabahkı dərsin konspekti elektron jurnalda yerləşdirildi.» (link yoxdur)', 0, 'Heç nə daxil etmək tələb olunmur, link yoxdur — adi məlumatdır.'],
  ['📩 «Hesabınızda şübhəli giriş! Parolu dərhal bu linkdə dəyişin: <code>bit.ly/acc-fix</code>»', 1, 'Qısaldılmış naməlum link + təcilik — ehtiyatlı ol, saytı özün aç.']
].map(([q, a, e]) => ({ q, o: ['✅ Təhlükəsiz görünür', '🎣 Fişinqdir'], a, e })));

W.attackGame = el => mcGame(el, 'Bu hansı hücumdur?', [
  ['Bütün fayllar açılmır, ekranda «açmaq üçün 500 $ ödəyin» yazısı var.', 1], ['Minlərlə kompüter eyni anda sayta sorğu göndərir, sayt açılmır.', 2],
  ['Bankın adından gələn məktubdakı linkə keçib parolumu yazdım.', 0], ['Biri zəng edib özünü texniki dəstək kimi təqdim etdi və parolumu soruşdu.', 3],
  ['İmtahan nəticələri saytı kütləvi sorğulardan iflic oldu.', 2], ['Fayllar şifrləndi; pul ödənsə belə açılacağına zəmanət yoxdur.', 1],
  ['Saxta saytda «kart məlumatlarınızı yeniləyin» forması var.', 0], ['Hücumçu «müdir təcili istəyir, faylı indi göndər!» deyərək tələsdirir.', 3]
].map(([q, a]) => ({ q, o: ['Fişinq', 'Ransomware', 'DDoS', 'Sosial mühəndislik'], a, e: '' })));

// --- © işarəsi
W.crSign = el => {
  el.innerHTML = head('© işarəsinin elementləri', 'İNTERAKTİV') + `<div style="text-align:center;font:700 clamp(15px,4.4vw,22px) Inter,sans-serif;padding:14px 6px;background:var(--pan);border-radius:12px"><span data-e="0" class="cre">©</span> <span data-e="2" class="cre">2005–2021</span> <span data-e="1" class="cre">TeamViewer Germany GmbH</span></div><div class="msg" id="cm">Hissələrə toxun.</div>
  <h4 style="margin:14px 0 6px">Öz işarəni yarat</h4><div class="row" style="gap:6px"><input class="sel" id="cn" placeholder="Ad Soyad" style="flex:2;min-width:0"><input class="sel" id="cy" type="number" value="${new Date().getFullYear()}" style="flex:1;min-width:0"></div><div id="co" style="margin-top:8px;text-align:center;font:700 18px Inter,sans-serif"></div>`;
  const T = ['<b>1. © işarəsi</b> — çevrə (və ya mötərizə) içində C hərfi.', '<b>2. Hüquq sahibinin adı</b> — proqramın müəllifi və ya şirkət.', '<b>3. İlk buraxılış ili</b> — proqramın ilk dəfə buraxıldığı il.'];
  el.querySelectorAll('.cre').forEach(s => { s.style.cssText = 'padding:2px 6px;border-radius:8px;cursor:pointer;border-bottom:3px solid var(--red)'; s.onclick = () => { el.querySelectorAll('.cre').forEach(x => x.style.background = ''); s.style.background = 'var(--ambt)'; el.querySelector('#cm').innerHTML = T[+s.dataset.e]; }; });
  const up = () => el.querySelector('#co').textContent = `© ${el.querySelector('#cy').value} ${el.querySelector('#cn').value || 'Ad Soyad'}`;
  el.querySelector('#cn').oninput = up; el.querySelector('#cy').oninput = up; up();
};

W.licGame = el => sortGame(el, 'Proqram təminatının hansı növüdür?', ['İctimaiyyətə məxsus', 'Şərti ödənişsiz (shareware)', 'Ödənişsiz (freeware)', 'Özəl (proprietary)', 'Ticari (commercial)'], [
  ['Müəllif hüququ bitmiş köhnə proqram', 0, 'Müəllif hüququ ilə qorunmur.'], ['WinRAR (sınaq müddəti ilə)', 1, 'Pulsuz yayılır, amma sınaq müddəti var.'], ['Total Commander (trial)', 1, 'Sınaq versiyası — shareware.'],
  ['Google Chrome', 2, 'Ödənişsiz yayılır.'], ['VLC media pleyer', 2, 'Ödənişsiz.'], ['Adobe Reader', 2, 'Ödənişsiz.'],
  ['Windows', 3, 'Konspektə görə — özəl.'], ['macOS', 3, 'Konspektə görə — özəl.'], ['Microsoft Office', 4, 'Gəlir əldə etmək üçün — ticari.'], ['Adobe Premiere Pro', 4, 'Ticari.']
], 8);

// --- Sezar şifri
const ALF = { en: 'abcdefghijklmnopqrstuvwxyz', az: 'abcçdeəfgğhxıijkqlmnoöprsştuüvyz' };
const isAZ = A => A === ALF.az, lo = (c, A = ALF.az) => isAZ(A) ? c.toLocaleLowerCase('az') : c.toLowerCase(), upc = (c, A = ALF.az) => isAZ(A) ? c.toLocaleUpperCase('az') : c.toUpperCase();
const shift = (s, k, A) => [...s].map(ch => { const l = lo(ch, A), i = A.indexOf(l); if (i < 0) return ch; const r = A[((i + k) % A.length + A.length) % A.length]; return ch !== l ? upc(r, A) : r; }).join('');
W.caesar = el => {
  let A = 'en', dir = 1;
  el.innerHTML = head('Sezar şifrləyicisi', 'İNTERAKTİV') + seg(['🇬🇧 İngilis (26)', '🇦🇿 Azərbaycan (32)'], 0) + `<div class="row" style="gap:6px;margin-top:8px"><button class="btn" data-d="1" style="flex:1">🔒 Şifrlə (sağa)</button><button class="btn g" data-d="-1" style="flex:1">🔓 Deşifrə (sola)</button></div>
  <label style="display:flex;align-items:center;gap:8px;margin-top:10px;font-weight:700">k =<input class="sel" id="ck" type="number" value="3" style="width:80px"><input id="cr" type="range" min="0" max="25" value="3" style="flex:1"></label><div id="ckm" class="cap" style="margin:2px 0 0"></div>
  <div class="czs" id="cz" style="overflow-x:auto;margin-top:8px;font:700 14px 'JetBrains Mono',monospace;white-space:nowrap"></div>
  <input class="sel" id="ct" value="MONITOR" autocapitalize="off" spellcheck="false" style="width:100%;margin-top:10px;font:600 17px 'JetBrains Mono',monospace">
  <div id="co" style="margin-top:8px;padding:10px;border-radius:10px;background:var(--pan);font:700 20px 'JetBrains Mono',monospace;word-break:break-all;min-height:44px"></div><div id="cs" style="margin-top:8px;display:flex;flex-wrap:wrap;gap:5px;font:600 13px 'JetBrains Mono',monospace"></div>`;
  const $ = s => el.querySelector(s);
  function run() {
    const AL = ALF[A], n = AL.length; let k = parseInt($('#ck').value) || 0; const km = ((k % n) + n) % n;
    $('#cr').max = n - 1; if (+$('#cr').value !== km) $('#cr').value = km;
    $('#ckm').innerHTML = k !== km ? `k = ${k} ➜ ${k} mod ${n} = <b>${km}</b> (eyni nəticə)` : `${dir > 0 ? 'Hər hərf' : 'Hər hərf'} əlifbada <b>${km}</b> mövqe ${dir > 0 ? 'sağa' : 'sola'} sürüşür.`;
    const t = $('#ct').value, out = shift(t, dir * km, AL), used = new Set([...lo(t, AL)]);
    $('#cz').innerHTML = `<div>${[...AL].map(c => `<span style="display:inline-block;width:22px;text-align:center;${used.has(c) ? 'background:var(--ambt);border-radius:5px' : ''}">${upc(c, AL)}</span>`).join('')}</div><div style="color:var(--mut)">${[...AL].map(() => '<span style="display:inline-block;width:22px;text-align:center">↓</span>').join('')}</div><div style="color:var(--red)">${[...AL].map((c, i) => `<span style="display:inline-block;width:22px;text-align:center;${used.has(c) ? 'background:var(--redt);border-radius:5px' : ''}">${upc(AL[((i + dir * km) % n + n) % n], AL)}</span>`).join('')}</div>`;
    $('#co').textContent = out;
    $('#cs').innerHTML = [...t].slice(0, 24).filter(c => AL.includes(lo(c, AL))).map((c, i) => `<span style="padding:3px 7px;border-radius:7px;background:var(--pan2)">${X(c)}➜<b style="color:var(--red)">${X(shift(c, dir * km, AL))}</b></span>`).join('');
  }
  $('#ck').oninput = run; $('#cr').oninput = () => { $('#ck').value = $('#cr').value; run(); }; $('#ct').oninput = run;
  el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { dir = +b.dataset.d; el.querySelectorAll('[data-d]').forEach(x => x.classList.toggle('g', x !== b)); run(); });
  bindSeg(el, i => { A = i ? 'az' : 'en'; $('#ct').value = i ? 'direktor' : 'MONITOR'; run(); }); run();
};
W.bruteForce = el => {
  const C = [['PRQLWRU', 'MONITOR'], ['pjdgtfwi', 'keyboard'], ['fsbec', 'virus'], ['tcxlsr', 'python']]; let c = 0;
  el.innerHTML = head('Bruteforce: bütün açarları yoxla', 'OYUN') + `<p class="q" style="margin-top:0">Şifrli mətn: <code id="bt" style="font-size:18px"></code><br><small style="color:var(--mut)">k-nı bilmirik. Bütün 25 variantı yoxlayaq — mənalı sözü tap və ona toxun!</small></p><div id="bl" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:5px;max-height:260px;overflow:auto"></div><div class="msg" id="bm"></div>`;
  const $ = s => el.querySelector(s);
  function draw() {
    const [t, w] = C[c]; $('#bt').textContent = t; $('#bm').className = 'msg'; $('#bm').innerHTML = 'İngilis əlifbası, 25 mümkün açar.';
    $('#bl').innerHTML = Array.from({ length: 25 }, (_, i) => `<button data-k="${i + 1}" class="btn g" style="justify-content:flex-start;font:600 13px 'JetBrains Mono',monospace;padding:6px 8px">k=${i + 1}: ${X(shift(t, -(i + 1), ALF.en))}</button>`).join('');
    el.querySelectorAll('#bl button').forEach(b => b.onclick = () => { const k = +b.dataset.k, ok = lo(shift(t, -k, ALF.en), ALF.en) === lo(w, ALF.en); b.style.background = ok ? 'var(--okt)' : 'var(--badt)';
      if (ok) { $('#bm').className = 'msg ok'; $('#bm').innerHTML = `Tapdın! k = <b>${k}</b>, söz: <b>${w}</b>. Kompüter 25 variantı göz qırpımında yoxlayır — ona görə Sezar şifri <b>təhlükəsiz deyil</b>. <button class="btn" id="bn" style="margin-left:6px;padding:4px 10px">Növbəti ➜</button>`; $('#bn').onclick = () => { c = (c + 1) % C.length; draw(); }; } });
  }
  draw();
};
W.caesarGame = el => {
  const WD = ['MONITOR', 'PYTHON', 'VIRUS', 'MOUSE', 'PRINTER', 'SERVER', 'KEYBOARD', 'DATA', 'CODE', 'SCANNER', 'ROUTER', 'ACCESS'];
  const rnd = n => Math.floor(Math.random() * n), Q = [];
  for (let i = 0; i < 8; i++) {
    const w = WD.splice(rnd(WD.length), 1)[0], k = 1 + rnd(7), enc = i % 2 === 0, c = shift(w, k, ALF.en);
    const right = enc ? c : w, base = enc ? w : c, sg = enc ? 1 : -1;
    const opts = [...new Set([right, shift(base, sg * (k + 1), ALF.en), shift(base, sg * (k - 1), ALF.en), shift(base, -sg * k, ALF.en), shift(base, sg * (k + 2), ALF.en)])].slice(0, 4);
    const o = opts.sort(() => Math.random() - .5);
    Q.push({ q: enc ? `<code>${w}</code> sözünü k = ${k} ilə <b>şifrlə</b>:` : `<code>${c}</code> şifri k = ${k} ilə alınıb. Orijinal sözü tap (<b>deşifrə</b>):`, o: o.map(x => `<code>${x}</code>`), a: o.indexOf(right), e: enc ? `Hər hərf ${k} mövqe sağa.` : `Hər hərf ${k} mövqe sola.` });
  }
  mcGame(el, 'Sezar şifri: məşq', Q);
};

// --- simmetrik / asimmetrik
W.keyAnim = el => {
  const SC = [
    [['🔑', '🔑'], 'Leyla və Murad <b>eyni gizli açarı</b> razılaşdırır. Problem: açarı bir-birinə <b>təhlükəsiz necə ötürsünlər?</b>', 0, 'Salam'],
    [['🔑', '🔑'], 'Leyla mesajı <b>açarla şifrləyir</b>.', 0, 'X7#qP'],
    [['🔑', '🔑'], 'Şifrli mesaj şəbəkə ilə gedir. 🕵 Hücumçu onu görür, amma <b>açarsız oxuya bilmir</b>.', 1, 'X7#qP'],
    [['🔑', '🔑'], 'Murad <b>eyni açarla</b> deşifrə edir. Sürətlidir, böyük həcm üçün uyğundur (AES, DES).', 2, 'Salam']];
  const AS = [
    [['', '🔓🔐'], 'Murad <b>açar cütü</b> yaradır: 🔓 <b>açıq açar</b> (hamıya verir) və 🔐 <b>gizli açar</b> (yalnız özündə).', 2, ''],
    [['🔓', '🔐'], 'Leyla Muradın <b>açıq açarını</b> alır və mesajı onunla şifrləyir.', 0, 'K9!zR'],
    [['🔓', '🔐'], 'Hücumçunun da açıq açarı ola bilər — amma <b>açıq açarla açmaq olmur!</b>', 1, 'K9!zR'],
    [['🔓', '🔐'], 'Murad öz <b>gizli açarı</b> ilə deşifrə edir. Açar ötürmə problemi yoxdur, amma daha yavaşdır (RSA, ECC).', 2, 'Salam']];
  let m = 0, s = 0;
  el.innerHTML = head('Açarlar necə işləyir?', 'ANİMASİYA') + seg(['Simmetrik', 'Asimmetrik'], 0) + `<div style="position:relative;height:130px;margin-top:10px;background:var(--pan);border-radius:12px">
  <div style="position:absolute;left:8px;top:14px;text-align:center;width:70px"><div style="font-size:34px">👩</div><b style="font-size:13px">Leyla</b><div id="ka" style="font-size:20px;min-height:24px"></div></div>
  <div style="position:absolute;right:8px;top:14px;text-align:center;width:70px"><div style="font-size:34px">👨</div><b style="font-size:13px">Murad</b><div id="kb" style="font-size:20px;min-height:24px"></div></div>
  <div id="spy" style="position:absolute;left:50%;top:76px;transform:translateX(-50%);font-size:26px;opacity:0;transition:.4s">🕵</div>
  <div id="kmg" style="position:absolute;top:26px;left:86px;padding:6px 10px;border-radius:9px;background:var(--bg);border:2px solid var(--line);font:700 15px 'JetBrains Mono',monospace;transition:left .7s,opacity .3s"></div></div>
  <div class="msg" id="kt"></div><div class="row" style="margin-top:8px;gap:8px"><button class="btn g" id="kp">◀</button><span id="kn" style="align-self:center;font-weight:700"></span><button class="btn" id="kx" style="flex:1">Növbəti addım ➜</button></div>`;
  const $ = q => el.querySelector(q);
  function draw() {
    const L = m ? AS : SC, [keys, t, pos, msg] = L[s];
    $('#ka').textContent = keys[0]; $('#kb').textContent = keys[1]; $('#kt').innerHTML = t; $('#kn').textContent = `${s + 1}/${L.length}`;
    const g = $('#kmg'); g.textContent = msg ? '✉ ' + msg : ''; g.style.opacity = msg ? 1 : 0; const W = el.querySelector('[style*="height:130px"]').clientWidth; g.style.left = [86, W / 2 - 45, W - 170][pos] + 'px';
    g.style.borderColor = /Salam/.test(msg) ? 'var(--ok)' : 'var(--red)'; $('#spy').style.opacity = pos === 1 ? 1 : 0;
    $('#kp').disabled = !s; $('#kx').disabled = s === L.length - 1;
  }
  $('#kx').onclick = () => { s++; draw(); }; $('#kp').onclick = () => { s--; draw(); };
  bindSeg(el, i => { m = i; s = 0; draw(); }); draw();
};
W.algoGame = el => sortGame(el, 'Simmetrik, yoxsa asimmetrik?', ['Simmetrik', 'Asimmetrik'], [
  ['AES', 0], ['DES', 0], ['3DES', 0], ['ChaCha20', 0], ['RSA', 1], ['ElGamal', 1], ['DSA', 1], ['ECC (eliptik əyrilər)', 1],
  ['Eyni açar şifrləyir və açır', 0], ['Açıq və gizli açar cütü', 1], ['Rəqəmsal imza üçün istifadə olunur', 1], ['Daha sürətlidir, böyük həcm üçün', 0], ['Açarın ötürülməsi problemi var', 0]
].map(([a, b]) => [a, b, '']), 10);

// --- rəqəmli imza
W.signDemo = el => {
  const H = s => { let h = 2166136261; for (const ch of s) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(16).padStart(8, '0').toUpperCase(); };
  let sig = null;
  el.innerHTML = head('Rəqəmli imza: sənəd dəyişdirilibmi?', 'İNTERAKTİV') + `<textarea class="sel" id="sd" rows="3" style="width:100%;font:600 15px Inter,sans-serif">Qəbz: Leyla Murada 100 AZN ödədi.</textarea>
  <div class="row" style="gap:8px;margin-top:8px"><button class="btn" id="ss" style="flex:1">✍ İmzala</button><button class="btn g" id="sv" style="flex:1" disabled>🔍 İmzanı yoxla</button></div>
  <div id="sh" style="margin-top:10px;display:grid;gap:6px;font-size:14px"></div><div class="msg" id="sm">Sənədi imzala, sonra mətndə bir şeyi dəyiş (məs. 100 ➜ 900) və yoxla.</div>`;
  const $ = q => el.querySelector(q), box = (t, v, c) => `<div style="padding:8px 10px;border-radius:10px;background:var(--pan)">${t}: <code style="font-size:15px;color:${c || 'var(--ink)'}">${v}</code></div>`;
  $('#ss').onclick = () => { const h = H($('#sd').value); sig = h; $('#sv').disabled = false;
    $('#sh').innerHTML = box('1. Sənədin xülasəsi (hash)', h) + box('2. Xülasə 🔐 gizli açarla şifrləndi ➜ imza', '✍ ' + h.split('').reverse().join(''), 'var(--blue)');
    $('#sm').className = 'msg'; $('#sm').innerHTML = 'Sənəd imzalandı. İndi mətni dəyişib və ya dəyişmədən <b>yoxla</b>.'; };
  $('#sv').onclick = () => { const n = H($('#sd').value), ok = n === sig;
    $('#sh').innerHTML = box('Sənəddən yeni xülasə', n, ok ? 'var(--ok)' : 'var(--bad)') + box('İmzadan 🔓 açıq açarla bərpa edilən xülasə', sig, 'var(--ok)');
    $('#sm').className = 'msg ' + (ok ? 'ok' : 'bad'); $('#sm').innerHTML = ok ? '✅ Xülasələr <b>uyğundur</b> — sənəd etibarlıdır (dəyişdirilməyib).' : '❌ Xülasələr <b>uyğun deyil</b> — sənəd dəyişdirilib, etibarlı deyil!'; };
};
W.habitGame = el => sortGame(el, 'Təhlükəsiz vərdişdir?', ['✅ Təhlükəsiz', '⚠ Təhlükəli'], [
  ['Hər hesab üçün fərqli parol', 0, 'Bir parol oğurlansa, digər hesablar qorunur.'], ['Parol: 123456', 1, 'Ən məşhur parollardandır — dərhal tapılır.'], ['İkimərhələli doğrulama (2FA) aktivdir', 0, 'Parol oğurlansa belə, kod lazımdır.'],
  ['Yeniləmələri aylarla təxirə salmaq', 1, 'Yeniləmələr təhlükəsizlik boşluqlarını bağlayır.'], ['«Pulsuz hədiyyə» linkinə klikləmək', 1, 'Fişinq ola bilər.'], ['Vacib faylların buludda surəti', 0, 'Ehtiyat nüsxə — ən effektiv qorunmalardan.'],
  ['Parolu ən yaxın dosta demək', 1, 'Parolu yalnız sən bilməlisən.'], ['İctimai Wi-Fi-də bank əməliyyatı etmək', 1, 'İctimai şəbəkədə diqqətli ol.'], ['Naməlum saytdan «crack» proqram yükləmək', 1, 'Pirat proqramlarda tez-tez troyan olur.'],
  ['Antivirusu mütəmadi yeniləmək', 0, 'Yeni viruslar bazaya əlavə olunur.'], ['SMS kodunu heç kimə deməmək', 0, 'Kodu soruşan — hücumçudur.']
], 10);
}
