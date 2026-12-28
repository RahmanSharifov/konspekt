// ===== Canlı proqramlaşdırma: müəllim sual elan edir, şagird dəftərdəki həllinin şəklini göndərir, AI təklif edir, müəllim təsdiqləyir =====
export function initCanli({ api, E, toast, ask, busy, app, me, groups, gName, ico, setMode, back }) {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const TOP = [['if', 'Şərt (if, elif, else)'], ['while', 'while dövrü'], ['for', 'for dövrü və range'], ['str', 'Sətirlər'], ['list', 'Siyahılar'], ['def', 'Funksiya (def)'], ['math', 'math modulu']];
  const MODELS = [['claude-opus-5-6', 'Dəqiq (Opus)'], ['claude-sonnet-5-6', 'Qənaətli (Sonnet)']];
  const PT = sc => sc === 3 ? ['0', '1/3', '2/3', '1'] : ['0', '1/2', '1'], frac = p => ({ '1/2': '½', '1/3': '⅓', '2/3': '⅔' }[p] || p), typT = t => t === 'bs' ? 'Blok-sxem' : 'Python';
  const mon = () => new Date().toISOString().slice(0, 7), dt = t => { const D = new Date(t); return `${String(D.getDate()).padStart(2, '0')}.${String(D.getMonth() + 1).padStart(2, '0')}.${D.getFullYear()}`; };
  const hm = t => new Date(t).toTimeString().slice(0, 5), ptc = p => p === '1' ? 'ok' : p === '0' ? 'bad' : 'mid';
  let un = [], CFG = null;
  const leave = () => { un.forEach(f => { try { f(); } catch (e) { } }); un = []; document.body.classList.remove('cnscr'); };
  const cfg = async f => (CFG && !f) ? CFG : (CFG = { url: '', model: MODELS[0][0], topics: ['if'], ...(await api.cnGet('canliCfg', 'main').catch(() => null) || {}) });
  const saveCfg = async p => { const { id, ...c } = { ...await cfg(), ...p }; CFG = c; await api.cnSet('canliCfg', 'main', c); };
  const zoom = src => { const m = document.createElement('div'); m.className = 'mask sxz'; m.innerHTML = `<img src="${E(src)}" alt="Şagirdin həlli">`; m.onclick = () => m.remove(); document.body.append(m); };

  // ---------- şəkil: təxminən 200 KB ----------
  async function shrink(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => j(new Error('Bu fayl şəkil kimi açılmadı.')); i.src = url; }); let d = '';
      for (const M of [1600, 1400, 1200, 1000]) {
        const s = Math.min(1, M / Math.max(img.width, img.height)), cv = document.createElement('canvas'); cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s);
        const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.drawImage(img, 0, 0, cv.width, cv.height);
        for (const q of [.75, .6, .5]) { d = cv.toDataURL('image/jpeg', q); if (d.length <= 270000) return d; }
      }
      return d;
    } finally { URL.revokeObjectURL(url); }
  }

  // ---------- kodu işə salmaq və nəticəni tutuşdurmaq ----------
  const nums = s => (String(s).replace(/−/g, '-').match(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/gi) || []).map(Number);
  const clean = s => String(s).replace(/['"\[\](),;:=]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  function cmp(got, exp) { if (clean(got) === clean(exp)) return 'ok'; const a = nums(got), b = nums(exp); if (b.length) return a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) <= 1e-6 * Math.max(1, Math.abs(b[i]))) ? 'ok' : 'bad'; return String(got).trim() ? 'q' : 'bad'; }
  async function runOne(typ, code, inp) {
    if (typ === 'bs') { await window.kpLoad('fl.js'); const A = typeof code === 'string' ? JSON.parse(code) : code, r = window.FL.run(A, inp.map(v => v.trim() !== '' && !isNaN(v) ? +v : v)); return { out: r.out.map(String).join('\n'), err: r.err ? r.err.m : '' }; }
    await window.kpLoad('py.js'); const r = window.PY.run(SHIM.filter(([k]) => new RegExp(`(^|[^.\\w])${k}\\s*\\(`).test(code) && !new RegExp(`def\\s+${k}\\b`).test(code)).map(x => x[1]).join('') + code, inp.map(String));
    // yalnız print-in yazdığı: daxil edilən ədədlər və sorğu mətni nəticə sayılmır
    const out = r.rt.out.filter(x => !['p', 'i'].includes(x.t)).map(x => x.s).join('').trim();
    return { out, err: r.err ? `${r.err.type}: ${r.err.message}` : r.state === 'input' ? 'Proqram daha bir ədəd gözləyir, sınaqda isə ədəd qalmayıb' : '' };
  }
  const SHIM = [['pow', 'def pow(a, b):\n    return a ** b\n'], ['map', 'def map(f, x):\n    r = []\n    for i in x:\n        r.append(f(i))\n    return r\n'], ['set', 'def set(x):\n    r = []\n    for i in x:\n        if i not in r:\n            r.append(i)\n    return r\n']];
  const cantRun = (code, err) => /Dəstəklənmir/.test(err) || /\[[^\]]*\bfor\b[^\]]*\]|\blambda\b/.test(code);
  // şagirdin sxemi: "i:rect" = giriş, amma düzbucaqlıda çəkilib; "wh:hex" = altıbucaqlı dövr (i = 1, n)
  function flowOf(s) {
    const shp = {}, bad = () => { throw new Error('sxem oxunmadı'); }, tx = v => typeof v === 'string' ? v.slice(0, 200) : bad();
    const go = (B, pre, run) => { if (!Array.isArray(B) || B.length > 60) bad(); const R = []; B.forEach((n, i) => { if (!Array.isArray(n) || typeof n[0] !== 'string') bad(); const [k, f] = n[0].split(':'), p = pre + i, ob = v => v && typeof v === 'object' && v.n ? { n: 1 } : undefined; if (f) shp[p] = f;
      if (k === 's' || k === 'e') R.push([k]); else if ('ioa'.includes(k) && k.length === 1) R.push([k, tx(n[1])]);
      else if (k === 'if') R.push(['if', tx(n[1]), go(n[2] || [], p + '.y.', run), go(n[3] || [], p + '.n.', run)]);
      else if (k === 'wh') { const b = go(n[2] || [], p + '.b.', run), m = /^\s*(\S+?)\s*=\s*([^,;]+)[,;]\s*([^,;]+)(?:[,;]\s*([^,;]+))?$/.exec(tx(n[1])); if (run && m) { const st = (m[4] || '1').trim(); R.push(['a', `${m[1]} = ${m[2]}`], ['wh', `${m[1]} ${st[0] === '-' ? '>=' : '<='} ${m[3]}`, [...b, ['a', `${m[1]} = ${m[1]} + (${st})`]]]); } else R.push(['wh', n[1], b, ...(ob(n[3]) ? [ob(n[3])] : [])]); }
      else if (k === 'do') R.push(['do', go(n[1] || [], p + '.b.', run), tx(n[2]), ...(ob(n[3]) ? [ob(n[3])] : [])]); else bad(); }); return R; };
    const J = JSON.parse(s); if (!J.length) bad(); return { A: go(J, '', false), run: go(J, '', true), shp };
  }
  const flowH = s => { if (!s || !window.FL) return ''; try { const f = flowOf(s); return `<div class="cnflow">${window.FL.view(f.A, { shp: f.shp })}</div>`; } catch (e) { return ''; } };
  // nümunə həllin yoxlanması: qadağan olunmuş yazılış və keçilməmiş mövzu
  function banned(code, topics) {
    const T = new Set(topics), t = code.replace(/(["'])(?:(?!\1).)*\1/g, '""');
    if (/\[[^\]]*\bfor\b/.test(t) || /\blambda\b|\bmap\s*\(|print\s*\(\s*\*|\btry\b|;/.test(t) || /=.*\bif\b.*\belse\b/.test(t)) return 'bir sətirli və ya qeyri-adi yazılış var';
    for (const [k, r, n] of [['if', /\bif\b/, 'if'], ['while', /\bwhile\b/, 'while'], ['for', /\bfor\b/, 'for'], ['def', /\bdef\b/, 'def'], ['math', /\bimport\b/, 'import'], ['list', /=\s*\[|\.append|\blist\s*\(|\.sort|\.split/, 'siyahı']]) if (!T.has(k) && r.test(t)) return `keçilməmiş mövzu işlədilib: ${n}`;
    if (!T.has('str') && !T.has('list') && /\blen\s*\(|\w\[/.test(t)) return 'keçilməmiş mövzu işlədilib: sətir və ya siyahı';
    if (/^\s*s\s*=.*\n\s*i\s*=.*\n\s*k\s*=/m.test(t)) return 'dəyişənlərin sırasını dəyiş (k, s, i yaz)';
    return '';
  }
  async function verify(q, R) {
    const bad = [], S = [];
    for (const s of (R.sols || []).slice(0, 4)) {
      const b = q.typ === 'bs' ? '' : banned(s.code, q.topics || []); if (b) { bad.push(`${s.title}: ${b}`); continue; }
      const outs = []; let er = '';
      for (const t of (R.tests || []).slice(0, 6)) { let r; try { r = await runOne(q.typ, s.code, t.inp); } catch (e) { r = { err: 'blok-sxem oxunmadı' }; } if (r.err) { er = r.err; break; } outs.push(r.out); }
      if (er) bad.push(`${s.title}: ${er}`); else S.push({ s, outs });
    }
    // hər sınaqda çoxluğun cavabı əsas götürülür; AI-nin gözlədiyi cavab da bir səsdir
    const tests = []; (R.tests || []).slice(0, 6).forEach((t, i) => { const V = [...S.map(x => x.outs[i]), t.out], best = V.map(v => [v, V.filter(w => cmp(w, v) === 'ok').length]).sort((a, b) => b[1] - a[1])[0]; if (best && best[1] >= 2) tests.push({ inp: t.inp, out: best[0], i }); });
    const ok = tests.length ? S.filter(x => { const f = tests.find(t => cmp(x.outs[t.i], t.out) !== 'ok'); if (f) bad.push(`${x.s.title}: ${JSON.stringify(f.inp)} üçün ${x.outs[f.i]} alındı, ${f.out} olmalıdır`); return !f; }) : [];
    return { tests: tests.map(({ inp, out }) => ({ inp, out })), sols: ok.map(x => ({ title: x.s.title, note: x.s.note, code: x.s.code, inp: tests[0]?.inp || [] })), bad };
  }

  // ---------- AI serveri ----------
  async function ai(body) {
    const c = await cfg(); if (!c.url) throw new Error('AI serveri hələ qoşulmayıb. Balı əl ilə verə bilərsiniz.');
    let r, v; try { r = await fetch(c.url, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + await api.cnToken() }, body: JSON.stringify({ ...body, model: c.model }) }); v = await r.json(); } catch (e) { throw new Error('AI serverinə çatmaq olmadı. İnterneti və server ünvanını yoxlayın.'); }
    if (v.usd != null) api.cnUse(mon(), { n: body.t === 'check' ? 1 : 0, usd: v.usd }).catch(() => { });
    if (!r.ok || v.err) throw new Error(v.err || 'AI serveri cavab vermədi.');
    return v.res;
  }
  const qOf = q => ({ text: q.text, typ: q.typ, sc: q.sc, topics: ['ilkin anlayışlar', ...TOP.filter(t => (q.topics || []).includes(t[0])).map(t => t[1])].join(', ') });
  const KEYP = {}; // eyni sualın nümunə həlləri iki dəfə istənməsin
  const keyFor = q => KEYP[q.id] ??= (async () => {
    const old = await api.cnGet('canliKey', q.id); if (old?.sols?.length) return old;
    let V = null, note = '';
    for (let i = 0; i < 2; i++) { const R = await ai({ t: 'solve', q: qOf(q), bad: note || undefined }); const v = await verify(q, R); if (!V || v.sols.length > V.sols.length) V = v; if (V.sols.length >= 2) break; note = v.bad.join('; ') || 'həllər eyni nəticə vermədi'; }
    const K = { tests: V.tests, sols: V.sols, at: Date.now() }; await api.cnSet('canliKey', q.id, K); return K;
  })().catch(e => { delete KEYP[q.id]; throw e; });
  async function tryRuns(q, code, runs, tests) { const T = []; for (let i = 0; i < tests.length; i++) { let r; try { r = await runOne('py', code, runs?.[i] || tests[i].inp); } catch (e) { r = { out: '', err: String(e.message || e) }; } T.push({ inp: (runs?.[i] || tests[i].inp).join(', '), exp: tests[i].out, got: r.out.slice(0, 400), err: r.err.slice(0, 200), st: r.err ? (cantRun(code, r.err) ? 'q' : 'bad') : cmp(r.out, tests[i].out) }); } return T; }
  async function flowRuns(s, tests) {
    await window.kpLoad('fl.js'); let f; try { f = flowOf(s); } catch (e) { return []; }
    return tests.map(t => { let r; try { r = window.FL.run(f.run, t.inp.map(v => v.trim() !== '' && !isNaN(v) ? +v : v)); } catch (e) { r = { out: [], err: { m: String(e.message || e) } }; } const got = r.out.map(String).join('\n'), er = r.err?.m || ''; return { inp: t.inp.join(', '), exp: t.out, got, err: er.slice(0, 200), st: er ? (/Dövr bitmir|qiyməti yoxdur|ədəd qalmayıb|Sıfıra/.test(er) ? 'bad' : 'q') : (x => x === 'bad' && t.inp.length > 1 ? 'q' : x)(cmp(got, t.out)) }; });
  }
  async function check(q, sub, code) {
    let K = { tests: [] }, kerr = ''; try { K = await keyFor(q); } catch (e) { if (code == null && !(await cfg()).url) throw e; kerr = e.message; }
    let img; if (code == null) { img = (await api.cnGet('canliImg', sub.id))?.d; if (!img) throw new Error('Şəkil tapılmadı.'); }
    const R = await ai({ t: 'check', q: qOf(q), img, code, tests: K.tests }); if (code != null) R.code = code;
    const T = q.typ === 'py' && R.readable && K.tests.length ? await tryRuns(q, R.fix || R.code, R.runs, K.tests) : q.typ === 'bs' && R.flow && K.tests.length ? await flowRuns(R.flow, K.tests) : [];
    const v = { q: q.id, u: sub.u, sat: sub.at, at: Date.now(), readable: R.readable, code: R.code, fix: R.fix || '', flow: R.flow || '', runs: JSON.stringify(R.runs || []), slips: R.slips, errors: R.errors, steps: R.steps, score: R.score, reason: R.reason, T };
    await api.cnSet('canliChk', sub.id, v); return v;
  }

  // ---------- ortaq görünüşlər ----------
  const pre = c => `<pre class="cnpre">${window.PY ? window.PY.hl(c) : E(c)}</pre>`, pcode = (q, c) => q.typ === 'py' ? pre(c) : `<pre class="cnpre">${E(c)}</pre>`;
  const solsH = q => q.sols?.length ? q.sols.map((s, i) => { let b; try { b = q.typ === 'bs' ? window.FL.view(JSON.parse(s.code)) : pre(s.code); } catch (e) { b = `<pre class="cnpre">${E(s.code)}</pre>`; } return `<section class="cnsol"><h4>${i + 1}-ci üsul: ${E(s.title)}</h4><p>${E(s.note)}</p>${b}${q.typ === 'py' ? `<details class="sol" data-tr="${i}"><summary>Addım-addım izlə</summary><div class="w"></div></details>` : ''}</section>`; }).join('') : '<p class="mt">Bu suala nümunə həll əlavə olunmayıb.</p>';
  const solsJ = (el, q) => $$('[data-tr]', el).forEach(d => d.ontoggle = () => { const w = $('.w', d); if (!d.open || w.dataset.ok) return; w.dataset.ok = 1; const s = q.sols[+d.dataset.tr]; try { window.PY.mount(w, { code: s.code, inp: s.inp || [], title: 'İzlə' }); } catch (e) { w.textContent = 'İzləmə açılmadı.'; } });
  const libs = q => window.kpLoad(q.typ === 'bs' ? 'fl.js' : 'py.js').catch(() => { });
  const pill = (p, sc) => `<b class="cnpt ${ptc(p)}">${frac(p)}</b>`;

  // ================= MÜƏLLİM =================
  async function admin(el, tab) {
    leave(); const id = tab.split('~')[1]; if (id) return qView(el, id);
    const [c, L] = await Promise.all([cfg(true), api.cnList(60)]), op = L.find(q => q.st === 'open');
    if (+(localStorage.getItem('cn_purge') || 0) < Date.now() - 864e5) { localStorage.setItem('cn_purge', Date.now()); api.cnPurge(30).catch(() => { }); }
    let typ = 'py', sc = 2, G = new Set(JSON.parse(localStorage.getItem('cn_g') || '[]').filter(g => groups().some(x => x.id === g))), T = new Set(c.topics);
    const last = L.find(q => new Date(q.at).toDateString() === new Date().toDateString());
    el.innerHTML = `<div class="ah"><h2>Canlı proqramlaşdırma</h2><button class="btn g" id="cnset">${ico('gear')}AI ayarları</button></div><div id="cnsb"></div>
    ${op ? `<a class="cnopen" href="#admin-c~${E(op.id)}"><span><b>Sual ${E(op.no)} açıqdır</b><small>${E(op.text.slice(0, 110))}</small></span><em>Davam et</em></a>` : `<form class="card cnf" id="cnf">
      <div class="cnrow"><label class="fld cnno"><span>Sualın nömrəsi</span><input id="cnno" inputmode="numeric" maxlength="6" value="${last ? (+last.no || 0) + 1 : 1}" required></label><div class="fld"><span>Növü</span><div class="seg" id="cnty"><button type="button" data-v="py">Python</button><button type="button" data-v="bs">Blok-sxem</button></div></div><div class="fld"><span>Bal şkalası</span><div class="seg" id="cnsc"><button type="button" data-v="2">0, ½, 1</button><button type="button" data-v="3">0, ⅓, ⅔, 1</button></div></div></div>
      <label class="fld"><span>Sualın şərti</span><textarea id="cntx" rows="6" maxlength="4000" required placeholder="Sualın mətnini buraya yazın və ya yapışdırın"></textarea></label>
      <div class="fld"><span>Hansı qruplar?</span><div class="cnch" id="cngr">${groups().map(g => `<button type="button" data-v="${E(g.id)}">${E(g.name)}</button>`).join('') || '<small class="mt">Əvvəlcə qrup yaradın.</small>'}</div></div>
      <div class="fld" id="cntw"><span>Keçilmiş mövzular (nümunə həllər yalnız bunlarla yazılır)</span><div class="cnch" id="cnto">${TOP.map(([k, t]) => `<button type="button" data-v="${k}">${t}</button>`).join('')}</div></div>
      <button class="go" id="cngo">Elan et</button></form>`}
    ${L.filter(q => q !== op).length ? `<h3 class="cnh">Əvvəlki suallar</h3><div class="snl">${L.filter(q => q !== op).map(q => `<a class="snr cnq" href="#admin-c~${E(q.id)}"><time>${dt(q.at).slice(0, 5)}</time><span><b>Sual ${E(q.no)}</b><small>${E(q.text.slice(0, 120))}</small></span><small>${typT(q.typ)}</small></a>`).join('')}</div>` : ''}`;
    $('#cnset').onclick = () => { const b = $('#cnsb'); if (b.innerHTML) b.innerHTML = ''; else settings(b); };
    const f = $('#cnf'); if (!f) return;
    const paint = () => { $$('#cnty button').forEach(b => { b.classList.toggle('on', b.dataset.v === typ); }); $$('#cnsc button').forEach(b => b.classList.toggle('on', +b.dataset.v === sc)); $$('#cngr button').forEach(b => { const on = G.has(b.dataset.v); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); $$('#cnto button').forEach(b => { const on = T.has(b.dataset.v); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); $('#cntw').hidden = typ === 'bs'; };
    $$('#cnty button').forEach(b => b.onclick = () => { typ = b.dataset.v; if (typ === 'bs') sc = 2; paint(); }); $$('#cnsc button').forEach(b => b.onclick = () => { sc = +b.dataset.v; if (sc === 3 && typ === 'bs') { sc = 2; toast('Blok-sxem sualları 2 ballıqdır'); } paint(); });
    const tg = (S, v) => { S.has(v) ? S.delete(v) : S.add(v); paint(); }; $$('#cngr button').forEach(b => b.onclick = () => tg(G, b.dataset.v)); $$('#cnto button').forEach(b => b.onclick = () => tg(T, b.dataset.v)); paint();
    f.onsubmit = async e => {
      e.preventDefault(); const text = $('#cntx').value.trim(); if (!text) return; if (!G.size) return toast('Ən azı bir qrup seçin.');
      const id = 'c' + Date.now().toString(36), b = $('#cngo'); busy(b, true);
      try { await api.cnNew(id, { no: $('#cnno').value.trim(), text, typ, sc, topics: [...T], groups: [...G], st: 'open', at: Date.now() }); localStorage.setItem('cn_g', JSON.stringify([...G])); saveCfg({ topics: [...T] }).catch(() => { }); location.hash = 'admin-c~' + id; }
      catch (er) { busy(b, false); toast('Elan olunmadı: ' + er.message); }
    };
  }
  async function settings(b) {
    const c = await cfg(true), U = await api.cnGet('canliUse', mon()).catch(() => null);
    b.innerHTML = `<div class="card cnf"><p style="margin:0 0 12px"><b>Bu ay:</b> ${U?.n || 0} yoxlama, təxminən ${(U?.usd || 0).toFixed(2).replace('.', ',')} $ xərc</p><label class="fld"><span>AI serverinin ünvanı</span><input id="cnurl" type="url" value="${E(c.url)}" placeholder="https://....workers.dev" autocomplete="off"></label><div class="fld"><span>Model</span><div class="seg" id="cnmo">${MODELS.map(([k, t]) => `<button type="button" data-v="${k}" class="${k === c.model ? 'on' : ''}">${t}</button>`).join('')}</div></div><p class="mt">Claude açarını bura yazmayın, o yalnız serverdə saxlanır.</p><button class="btn" id="cnsv">Yadda saxla və yoxla</button></div>`;
    let mo = c.model; $$('#cnmo button', b).forEach(x => x.onclick = () => { mo = x.dataset.v; $$('#cnmo button', b).forEach(y => y.classList.toggle('on', y === x)); });
    $('#cnsv', b).onclick = async e => { const u = $('#cnurl', b).value.trim(), t = e.currentTarget; if (u && !/^https:\/\/[^\s/]+/.test(u)) return toast('Ünvan https:// ilə başlamalıdır.'); busy(t, true); try { await saveCfg({ url: u, model: mo }); if (u) { await ai({ t: 'ping' }); toast('Server işləyir ✓'); } else toast('Yadda saxlandı'); } catch (er) { toast(er.message); } busy(t, false); };
  }

  // bitirmə: nümunə həllər AI ilə və ya onsuz
  const endAsk = left => new Promise(r => {
    const m = document.createElement('div'); m.className = 'mask'; const end = v => { m.remove(); r(v); };
    m.innerHTML = `<div class="dlg" role="dialog" aria-label="Sualı bitir"><p><b>Sual bitsin?</b>${left ? '<br>Təsdiqlənməmiş həllər var, onları sonra da təsdiqləyə bilərsiniz.' : ''}</p><div class="cnend"><button class="btn" data-v="ai">Bitir, nümunə həlləri AI yazsın</button><button class="btn g" data-v="no">Bitir, nümunə həllsiz</button><button class="btn g" data-v="">İmtina</button></div></div>`;
    document.body.append(m); m.querySelectorAll('[data-v]').forEach(b => b.onclick = () => end(b.dataset.v));
  });
  async function qView(el, id) {
    const q0 = await api.cnGet('canli', id); if (!q0) { el.innerHTML = '<div class="err">Sual tapılmadı.</div>'; return; }
    await libs(q0); let q = q0, S = [], C = {}, sel = null, seen = null, run = new Set(), IMG = {}, drawn = '';
    const here = () => el.isConnected && location.hash === '#admin-c~' + id;
    el.innerHTML = `<div class="ah"><h2>Sual ${E(q.no)}</h2><div id="cnbt"></div></div><p class="cnqt">${E(q.text)}</p><p class="mt">${typT(q.typ)}, ${q.sc} ballıq · ${q.groups.map(g => E(gName(g))).join(', ')}</p><div class="cng"><div class="cnl" id="cnl"></div><div class="cnd" id="cnd"></div></div><div id="cnsols"></div>`;
    const stale = s => { const c = C[s.id]; return !c || c.sat !== s.at; }, todo = () => S.filter(s => !s.ok && stale(s) && !run.has(s.id));
    const btns = () => {
      const b = $('#cnbt', el); b.className = 'cnbt';
      b.innerHTML = `${q.st === 'open' ? `<button class="btn g" data-p>${ico('cast')}Proyektor</button>` : ''}${todo().length ? '<button class="btn" data-a>Hamısını yoxla</button>' : ''}${q.st === 'open' ? '<button class="btn" data-e>Sualı bitir</button>' : '<a class="btn" href="#admin-c">Növbəti sual</a>'}${q.st === 'open' ? '' : `<button class="ib r" data-x title="Sualı sil" aria-label="Sualı sil">${ico('bin')}</button>`}`;
      const p = $('[data-p]', b); if (p) p.onclick = () => window.open(location.pathname + location.search + '#ekran', 'kpekran');
      const a = $('[data-a]', b); if (a) a.onclick = () => all(); const e = $('[data-e]', b); if (e) e.onclick = () => finish(e);
      const x = $('[data-x]', b); if (x) x.onclick = async () => { if (!await ask('Bu sual, göndərilən həllər və ballar şagirdlərin hesabından da silinəcək. Geri qaytarmaq olmur. Silinsin?', 'Sil')) return; try { await api.cnDel(id, q); location.hash = 'admin-c'; } catch (er) { toast(er.message); } };
    };
    const state = s => run.has(s.id) ? ['<span class="spin cnsp"></span>', 'AI yoxlayır'] : s.ok ? [pill(s.pt), 'təsdiqlənib'] : stale(s) ? ['', C[s.id] ? 'yenidən göndərib' : 'həll gəldi'] : [pill(C[s.id].score), 'AI təklifi'];
    const listD = () => { $('#cnl', el).innerHTML = S.length ? S.map(s => { const [a, t] = state(s); return `<button data-s="${E(s.id)}" class="${s.id === sel ? 'on' : ''} ${s.ok ? 'fin' : ''}"><span><b>${E(s.name)}</b><small>${hm(s.at)}, ${t}</small></span>${a}</button>`; }).join('') : `<div class="empty">${q.st === 'open' ? 'Hələ həll gəlməyib. Şagird göndərən kimi adı burada görünəcək.' : 'Bu suala həll göndərilməyib.'}</div>`; $$('[data-s]', el).forEach(b => b.onclick = () => { sel = b.dataset.s; drawn = ''; listD(); detail(); }); btns(); };
    const one = async (s, code) => { if (run.has(s.id)) return; run.add(s.id); if (here()) { listD(); drawn = ''; if (sel === s.id) detail(); } try { C[s.id] = await check(q, s, code); } catch (e) { toast(`${s.name}: ${e.message}`); run.delete(s.id); if (here()) { listD(); drawn = ''; if (sel === s.id) detail(); } return false; } run.delete(s.id); if (here()) { listD(); drawn = ''; if (sel === s.id) detail(); } return true; };
    const all = async () => { const Q = todo(); if (!Q.length) return; if (!(await cfg()).url) return toast('AI serveri hələ qoşulmayıb. Balı əl ilə verə bilərsiniz.'); let stop = false; const w = async () => { while (Q.length && !stop) if (await one(Q.shift()) === false) stop = true; }; await Promise.all([w(), w(), w()]); };
    async function finish(b) {
      const w = await endAsk(S.some(s => !s.ok)); if (!w) return;
      busy(b, true); let K = null, er = '';
      if (w === 'ai') { try { K = await keyFor(q); } catch (e) { er = e.message; }
        if (!K?.sols?.length) { delete KEYP[q.id]; if (!await ask(`${er ? E(er) : 'AI-nin həlləri yoxlamadan keçmədi.'}<br><br>Sual nümunə həll olmadan bitsin?`, 'Həllsiz bitir', false)) return busy(b, false); } }
      try { await api.cnEnd(id, q, K?.sols || []); q = await api.cnGet('canli', id); if (here()) { listD(); sols(); toast('Sual bitdi ✓'); } } catch (e) { busy(b, false); toast('Bitmədi: ' + e.message); }
    }
    const sols = () => { const b = $('#cnsols', el); if (q.st === 'open') return b.innerHTML = ''; b.innerHTML = `<h3 class="cnh">Nümunə həllər</h3>${solsH(q)}`; solsJ(b, q); };
    async function detail() {
      const D = $('#cnd', el), s = S.find(x => x.id === sel); if (!s) { D.innerHTML = S.length ? '<div class="empty">Soldan şagirdi seçin.</div>' : ''; return; }
      const c = stale(s) ? null : C[s.id], sig = [s.id, s.at, c?.at, s.okAt, run.has(s.id)].join(); if (sig === drawn) return; drawn = sig;
      const old = s.ok && !(c && c.at > s.okAt), code0 = old ? s.code : c?.code || '', flow0 = (old ? s.flow ?? c?.flow : c?.flow) || '', fh = q.typ === 'bs' ? flowH(flow0) : ''; let pt = old ? s.pt : c && c.readable !== false ? c.score : null;
      const note0 = old ? s.izah || '' : (c?.errors || []).map(x => `${x.what}${/[.!?]$/.test(x.what.trim()) ? '' : '.'} ${x.why}`).join('\n');
      const TT = (T, w) => T?.length ? `<h4>${w}</h4><div class="tw"><table class="t cnt"><tr><th>Daxil edilən</th><th>Olmalıdır</th><th>Alındı</th><th></th></tr>${T.map(t => `<tr><td>${E(t.inp) || '—'}</td><td>${E(t.exp)}</td><td>${t.err ? `<span class="badc">${E(t.err)}</span>` : E(t.got) || '—'}</td><td>${t.st === 'ok' ? '<b class="okc">✓</b>' : t.st === 'bad' ? '<b class="badc">✗</b>' : '<b title="Özünüz baxın: mətn fərqlidir və ya bu yazılış burada işə düşmür">?</b>'}</td></tr>`).join('')}</table></div>` : '';
      const bads = (c?.T || []).filter(t => t.st === 'bad').length, warn = c && !s.ok ? (c.readable === false ? 'AI şəkli oxuya bilmədi və ya orada həll görmədi. Şəklə özünüz baxın.' : c.score === '1' && bads ? 'AI tam bal təklif edib, amma kod sınaqların bir hissəsində səhv nəticə verdi. Özünüz baxın.' : c.score !== '1' && c.T?.length && !bads && c.T.every(t => t.st === 'ok') && !(q.typ === 'bs' && c.errors?.length) ? (q.typ === 'bs' ? 'Sxem' : 'Kod') + ' bütün sınaqlarda düz nəticə verdi, amma AI tam bal təklif etmir. Özünüz baxın.' : '') : '';
      D.innerHTML = `<div class="cndh"><h3>${E(s.name)}</h3>${run.has(s.id) ? '<span class="mt">AI yoxlayır…</span>' : `<button class="btn ${c ? 'g' : ''}" data-c>${c ? 'Yenidən yoxla' : 'Yoxla'}</button>`}</div><div class="cn2"><div class="cnimg" id="cnimg"><div class="skl" style="height:220px"></div></div><div>
        ${warn ? `<div class="msg bad">${warn}</div>` : ''}
        ${fh ? `<h4>Şagirdin sxemi</h4>${fh}<details class="sol"><summary>Mətn kimi bax və ya düzəlt</summary>` : ''}<label class="fld"><span>${q.typ === 'bs' ? 'Köçürülmüş blok-sxem' : 'Köçürülmüş kod'}</span><textarea id="cnco" class="cncode" spellcheck="false" rows="${Math.min(22, Math.max(6, code0.split('\n').length + 1))}" placeholder="Yoxlamadan sonra kod burada görünəcək. Özünüz də yaza bilərsiniz.">${E(code0)}</textarea></label>
        <div class="row cnre">${q.typ === 'py' ? '<button class="btn g" data-r>İşə sal</button>' : ''}<button class="btn g" data-k hidden>Düzəlişlə yenidən yoxla</button></div>${fh ? '</details>' : ''}<div id="cntt">${TT(c?.T, 'Sınaqlar')}</div>
        ${q.typ === 'py' && c?.T?.length && c.slips?.length ? `<p class="mt">İşə salmaq üçün bala təsir etməyən yazı xırdalıqları düzəldilib: ${c.slips.map(E).join('; ')}</p>` : c?.slips?.length ? `<p class="mt">Bala təsir etmir: ${c.slips.map(E).join('; ')}</p>` : ''}
        ${c?.steps?.length ? `<h4>Addım-addım</h4><ol class="cnst">${c.steps.map(x => `<li>${E(x)}</li>`).join('')}</ol>` : ''}
        ${c?.reason ? `<p><b>AI-nin əsası:</b> ${E(c.reason)}</p>` : ''}
        <label class="fld"><span>Səhvlərin izahı (şagird bunu görəcək)</span><textarea id="cnno2" rows="${Math.min(9, Math.max(3, note0.split('\n').length + 2))}" placeholder="Səhv yoxdursa, boş saxlayın">${E(note0)}</textarea></label>
        <div class="cnpts">${PT(q.sc).map(p => `<button data-pt="${p}" class="${p === pt ? 'on ' + ptc(p) : ''}">${frac(p)}</button>`).join('')}</div>
        <button class="go" data-ok ${pt == null ? 'disabled' : ''}>${s.ok ? 'Dəyişikliyi saxla' : 'Balı təsdiqlə'}</button></div></div>`;
      const ta = $('#cnco', D); ta.oninput = () => { const k = $('[data-k]', D); k.hidden = ta.value === code0 || !ta.value.trim(); };
      ta.onkeydown = e => { if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); ta.setRangeText('    ', ta.selectionStart, ta.selectionEnd, 'end'); ta.oninput(); } };
      const cb = $('[data-c]', D); if (cb) cb.onclick = () => one(s); $('[data-k]', D).onclick = () => one(s, ta.value);
      const rb = $('[data-r]', D); if (rb) rb.onclick = async () => { if (!ta.value.trim()) return toast('Əvvəlcə kod olmalıdır.'); busy(rb, true); try { const K = await api.cnGet('canliKey', id), ed = ta.value !== code0 || !c; if (K?.tests?.length) $('#cntt', D).innerHTML = TT(await tryRuns(q, ed ? ta.value : c.fix || ta.value, c ? JSON.parse(c.runs || '[]') : null, K.tests), 'Sınaqlar'); else { const v = prompt('Daxil ediləcək qiymətləri vergüllə yazın:', ''); if (v != null) { const r = await runOne('py', ta.value, v.split(',').map(x => x.trim())); $('#cntt', D).innerHTML = `<h4>Nəticə</h4><pre class="cnpre">${E(r.err || r.out || '(heç nə çap olunmadı)')}</pre>`; } } } catch (e) { toast(e.message); } busy(rb, false); };
      $$('[data-pt]', D).forEach(b => b.onclick = () => { pt = b.dataset.pt; $$('[data-pt]', D).forEach(x => x.className = x === b ? 'on ' + ptc(pt) : ''); $('[data-ok]', D).disabled = false; });
      $('[data-ok]', D).onclick = async e => { const b = e.currentTarget; busy(b, true); try { await api.cnGrade(s.id, { ok: true, okAt: Date.now(), pt, sc: q.sc, code: ta.value, flow: ta.value === code0 ? flow0 : '', izah: $('#cnno2', D).value.trim(), no: q.no, text: q.text, typ: q.typ, qat: q.at }); toast(`${s.name}: ${frac(pt)} ✓`); const nx = S.find(x => !x.ok && x.id !== s.id); if (nx) sel = nx.id; drawn = ''; listD(); detail(); } catch (er) { busy(b, false); toast('Təsdiqlənmədi: ' + er.message); } };
      const im = $('#cnimg', D); let I = IMG[s.id]; if (!I || I.at !== s.at) { try { I = s.gone ? { d: [] } : await api.cnGet('canliImg', s.id) || { d: [] }; } catch (e) { I = { d: [], e: 1 }; } if (!I.e) IMG[s.id] = { d: I.d, at: s.at }; }
      if (!im.isConnected) return; im.innerHTML = I.d.length ? I.d.filter(d => /^data:image\/jpeg;base64,/.test(d)).map(d => `<img src="${E(d)}" alt="${E(s.name)}: dəftərdəki həll">`).join('') : `<div class="empty">${s.gone ? 'Şəkil 30 gündən sonra silinib. Kod və bal qalır.' : 'Şəkil açılmadı.'}</div>`; $$('img', im).forEach(i => i.onclick = () => zoom(i.src));
    }
    listD(); sols();
    un.push(api.cnWatchQ('canliChk', id, L => { C = Object.fromEntries(L.map(x => [x.id, x])); if (!here()) return; listD(); detail(); }));
    un.push(api.cnWatchQ('canliSub', id, L => { S = L.sort((a, b) => a.at - b.at); if (seen) S.filter(s => seen.get(s.id) !== s.at).forEach(s => toast(`${s.name}, həll gəldi`)); seen = new Map(S.map(s => [s.id, s.at])); if (!here()) return; if (!sel && S.length) sel = (S.find(s => !s.ok) || S[0]).id; listD(); detail(); }));
  }

  // ---------- proyektor: yalnız sual və gələn həllərin sayı ----------
  function screen() {
    leave(); setMode(false); document.body.classList.add('cnscr'); let q = null, n = 0, u1 = null, u2 = null; un.push(() => { u1?.(); u2?.(); });
    const draw = () => { app.innerHTML = q ? `<div class="cnpr"><header><b>Sual ${E(q.no)}</b>${q.st === 'open' ? `<span>Gələn həll: <em>${n}</em></span>` : '<span>Sual bitdi</span>'}</header><div class="cnprq">${E(q.text)}</div></div>` : '<div class="cnpr"><div class="cnprq cnwait">Sual gözlənilir</div></div>'; const t = $('.cnprq'); if (t && q) { let z = 60; t.style.fontSize = z + 'px'; while (z > 20 && t.scrollHeight > t.clientHeight) t.style.fontSize = (z -= 2) + 'px'; } };
    draw(); un.push(api.cnWatch('canliCfg', 'now', x => { u1?.(); u2?.(); q = null; n = 0; if (!x) return draw(); u1 = api.cnWatch('canli', x.id, v => { q = v; draw(); }); u2 = api.cnWatchQ('canliSub', x.id, L => { n = L.length; draw(); }); }));
  }

  // ================= ŞAGİRD =================
  let unS = null, NOW = null, pl = null, KO = {};
  const inEx = () => /^#s-/.test(location.hash), fresh = l => l && l.st === 'open' && Date.now() - l.at < 12 * 36e5;
  function pillD() { const on = fresh(NOW) && me()?.role === 'student' && !inEx() && location.hash !== '#canli-' + NOW.id; if (!on) { pl?.remove(); pl = null; return; } if (!pl) { pl = document.createElement('button'); pl.className = 'cnpill'; document.body.append(pl); } pl.innerHTML = `Canlı sual ${E(NOW.no)} açıqdır <b>Aç</b>`; pl.onclick = () => { location.hash = 'canli-' + NOW.id; }; }
  function user(u) {
    unS?.(); unS = null; NOW = null; pillD(); if (u?.role !== 'student' || !u.group || !api.cnWatch) return;
    unS = api.cnWatch('canliNow', u.group, x => { NOW = x; pillD(); if (!fresh(x) || inEx()) return; const k = 'cn_' + x.id; if (sessionStorage.getItem(k)) return; try { sessionStorage.setItem(k, 1); } catch (e) { } if (location.hash !== '#canli-' + x.id) location.hash = 'canli-' + x.id; });
  }
  addEventListener('hashchange', pillD);
  const bar = (t, h) => `<div class="ah"><h2>${t}</h2><a class="btn g" href="#${h}"><i class="bk"></i>Geri</a></div>`;
  async function mine() {
    leave(); setMode(false); app.innerHTML = '<div class="skl"></div><div class="skl"></div>'; const h = location.hash;
    let D; try { D = await api.cnMine(); } catch (e) { app.innerHTML = bar('Canlı proqramlaşdırma', 'men') + `<div class="err">${E(e.message)}</div>`; return; } if (location.hash !== h) return;
    const M = {}; D.qs.forEach(q => M[q.id] = { id: q.id, no: q.no, text: q.text, at: q.at, st: q.st }); D.subs.forEach(s => { M[s.q] = { id: s.q, no: s.no, text: s.text || '', at: s.qat || s.at, ...M[s.q], s }; });
    const L = Object.values(M).sort((a, b) => b.at - a.at); let day = '';
    app.innerHTML = bar('Canlı proqramlaşdırma', 'men') + (L.length ? L.map(x => { const d = dt(x.at), z = d !== day ? `${day ? '</div>' : ''}<h3 class="snd">${d}</h3><div class="snl">` : ''; day = d; return `${z}<a class="snr cnq" href="#canli-${E(x.id)}"><time>№${E(x.no ?? '')}</time><span><b>${E(x.text.slice(0, 90))}</b><small>${x.s?.ok ? 'yoxlanılıb' : x.s ? 'yoxlanılır' : x.st === 'open' ? 'açıqdır, həllini göndər' : 'həll göndərməmisən'}</small></span>${x.s?.ok ? pill(x.s.pt) : ''}</a>`; }).join('') + '</div>' : '<div class="empty">Hələ canlı sual olmayıb. Müəllim dərsdə elan edəndə burada görünəcək.</div>');
  }
  async function solve(id) {
    leave(); setMode(false); app.innerHTML = '<div class="skl"></div><div class="skl"></div>'; const h = location.hash, here = () => location.hash === h, key = id + '__' + me().username;
    let q, s = null, P = [], img = null, sent = false, edit = false; try { q = await api.cnGet('canli', id); } catch (e) { q = null; } if (!here()) return;
    if (!q) { app.innerHTML = bar('Canlı sual', 'canli') + '<div class="empty">Bu sual tapılmadı.</div>'; return; } await libs(q);
    const draw = async () => {
      if (!here()) return; const open = q.st === 'open' && !s?.ok, form = open && (!s || edit);
      app.innerHTML = `${bar('Sual ' + E(q.no), 'canli')}<p class="cnqt">${E(q.text)}</p>
      ${s?.ok ? `<div class="cnres"><span>Balın</span>${pill(s.pt)}</div>` : s && !edit ? '<div class="msg ok">Həllin göndərildi. Müəllim yoxlayıb təsdiqləyəndə bal burada görünəcək.</div>' : ''}
      ${form ? `<div class="card cnup"><p>${q.typ === 'bs' ? 'Blok-sxemi' : 'Kodu'} dəftərdə yaz, sonra işıqlı yerdə, düz yuxarıdan şəklini çək.</p><div class="cnths">${P.map((d, i) => `<div><img src="${E(d)}" alt="${i + 1}-ci şəkil"><button data-rm="${i}" aria-label="Şəkli sil">✕</button></div>`).join('')}</div>${P.length < 3 ? `<label class="btn ${P.length ? 'g' : ''} cncam">${P.length ? 'Daha bir səhifə əlavə et' : 'Şəkil çək'}<input type="file" accept="image/*" capture="environment" hidden data-f></label><label class="btn g cncam">Qalereyadan seç<input type="file" accept="image/*" hidden data-f></label>` : ''}${P.length ? '<button class="go" data-send>Həlli göndər</button>' : ''}${edit ? '<button class="btn g cncam" data-no>Ləğv et</button>' : ''}</div>` : ''}
      ${!s && q.st !== 'open' ? '<div class="msg">Sual bitib, bu suala həll göndərməmisən.</div>' : ''}
      ${s?.ok ? `${s.izah ? `<h3 class="cnh">Müəllimin qeydi</h3><p class="cnqt">${E(s.izah)}</p>` : s.pt === '1' ? '<div class="msg ok">Səhv yoxdur.</div>' : ''}${s.code ? `<h3 class="cnh">${q.typ === 'bs' ? 'Sənin sxemin' : 'Sənin kodun'}</h3>${q.typ === 'bs' && flowH(s.flow) || pcode(q, s.code)}` : ''}` : ''}
      ${s && !edit ? `<div class="cnimg" id="cnmy"></div>${open ? '<button class="btn g cncam" data-ed>Başqa şəkil göndər</button>' : ''}` : ''}
      ${q.st === 'open' ? '' : `<h3 class="cnh">Nümunə həllər</h3>${solsH(q)}`}`;
      solsJ(app, q);
      $$('[data-f]', app).forEach(f => f.onchange = async () => { const F = f.files[0]; if (!F) return; try { P.push(await shrink(F)); } catch (e) { toast(e.message || 'Şəkil açılmadı.'); } draw(); });
      $$('[data-rm]', app).forEach(b => b.onclick = () => { P.splice(+b.dataset.rm, 1); draw(); });
      const sb = $('[data-send]', app); if (sb) sb.onclick = async () => { busy(sb, true); try { await api.cnSend(id, P); img = { d: P }; P = []; edit = false; toast('Göndərildi ✓'); s = await api.cnGet('canliSub', key); draw(); } catch (e) { busy(sb, false); toast(/permission/i.test(e.code || e.message) ? 'Sual artıq bağlanıb və ya həllin yoxlanılıb.' : 'Göndərilmədi. İnterneti yoxlayıb yenidən bas.'); } };
      const ed = $('[data-ed]', app); if (ed) ed.onclick = () => { edit = true; draw(); }; const no = $('[data-no]', app); if (no) no.onclick = () => { edit = false; P = []; draw(); };
      const my = $('#cnmy', app); if (my && !s.gone) { try { img ??= await api.cnGet('canliImg', key); } catch (e) { } if (my.isConnected && img?.d) { my.innerHTML = img.d.filter(d => /^data:image\/jpeg;base64,/.test(d)).map(d => `<img src="${E(d)}" alt="Göndərdiyin şəkil">`).join(''); $$('img', my).forEach(i => i.onclick = () => zoom(i.src)); } }
    };
    try { s = await api.cnGet('canliSub', key); } catch (e) { } await draw(); if (!here()) return;
    un.push(api.cnWatch('canliSub', key, x => { if (JSON.stringify(x) === JSON.stringify(s)) return; if (x?.at !== s?.at) img = null; if (x?.ok) { edit = false; P = []; } s = x; if (!P.length) draw(); }));
    if (q.st === 'open') un.push(api.cnWatch('canliNow', me().group, async x => { if (q.st !== 'open' || (x && x.id === id && x.st === 'open')) return; const v = await api.cnGet('canli', id).catch(() => null); if (v && v.st !== 'open') { q = v; P = []; edit = false; draw(); } }));
  }
  // ================= SINAQLARDA YAZILI SUALLAR (yalnız müəllim həmin sınaqda icazə veribsə) =================
  // sualın HTML-i AI üçün sadə mətnə çevrilir: kəsr, qüvvət və kök itməsin
  function plain(h) {
    const D = new DOMParser().parseFromString(`<div>${h}</div>`, 'text/html').body.firstChild;
    const go = n => { if (n.nodeType === 3) return n.nodeValue; if (n.nodeType !== 1) return ''; const t = n.tagName.toLowerCase(), K = [...n.children], st = n.getAttribute('style') || '', all = () => [...n.childNodes].map(go).join('');
      if (t === 'svg' || t === 'img') return ' [sualda şəkil var] '; if (t === 'br') return '\n'; if (t === 'sup') return `^(${all().trim()})`; if (t === 'sub') return `_(${all().trim()})`;
      if (K.length === 2 && /border-bottom/.test(K[0].getAttribute('style') || '') && t === 'span') return `(${go(K[0]).trim()})/(${go(K[1]).trim()})`;
      if (/border-top/.test(st) && t === 'span') return `(${all().trim()})`; if (t === 'td' || t === 'th') return all().trim() + ' | '; if (['tr', 'p', 'div', 'li', 'pre', 'table'].includes(t)) return '\n' + all() + '\n'; return all(); };
    return go(D).replace(/[\u2060\u200b]/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{2,}/g, '\n').trim();
  }
  const exam = {
    ctx({ id, u, W, imgs, sols }) {
      const C = {}, run = new Set(); let QS = null, ready = false, redraw = () => { };
      const key = n => `sx__${id}__${u}__${n}`, im = n => imgs.filter(x => x.q === n), sig = n => im(n).map(x => x.id || x.d.length).join();
      const init = (async () => { try { await Promise.all([window.kpLoad('fl.js'), window.kpLoad('py.js'), ...W.map(async q => { const c = await api.cnGet('canliChk', key(q.n)); if (c && c.sg === sig(q.n)) C[q.n] = c; })]); } catch (e) { } ready = true; redraw(); })();
      const one = async n => {
        if (run.has(n)) return false; run.add(n); redraw(); let ok = false;
        try {
          QS ||= await sols(); const q = QS.find(x => x.n === n), typ = /blok[- ]?sxem/i.test(q.h) && !/python/i.test(q.h) ? 'bs' : 'py', code = q.py?.code, tests = [];
          if (code) for (const v of q.py.t || [q.py.inp || []]) { const inp = v.map(String), r = await runOne('py', code, inp); if (!r.err) tests.push({ inp, out: r.out }); }
          const Q = { text: plain(q.h) + (code ? `\n\nDüzgün həllərdən biri (yeganə yol deyil, başqa düzgün üsul da tam baldır; sualda tələb olunmayan əlavə yoxlamalar şagirddən tələb edilmir):\n${code}` : ''), typ, sc: 2, topics: 'imtahan sualıdır, Python-un bütün keçilən mövzularından istifadə etmək olar' };
          const R = await ai({ t: 'check', q: Q, img: im(n).slice(0, 3).map(x => x.d), tests });
          const T = !R.readable || !tests.length ? [] : typ === 'py' ? await tryRuns({ typ }, R.fix || R.code, R.runs, tests) : R.flow ? await flowRuns(R.flow, tests) : [];
          // blok-sxemdə iki giriş tərs sıra ilə də yazıla bilər: uyğun gəlməyəndə çevirib yoxlayırıq
          if (typ === 'bs' && T.some(x => x.st !== 'ok') && tests.every(x => x.inp.length === 2)) { const V = await flowRuns(R.flow, tests.map(x => ({ ...x, inp: [...x.inp].reverse() }))); if (V.every(x => x.st === 'ok')) T.splice(0, T.length, ...V); }
          // yuvarlaqlaşdırma və ya pi = 3.14 səhv sayılmasın
          T.forEach(x => { const a = +x.got, b = +x.exp; if (x.st === 'bad' && !x.err && x.got !== '' && isFinite(a) && isFinite(b) && Math.abs(a - b) <= .01 * Math.max(1, Math.abs(b))) x.st = 'q'; });
          const c = { q: 'sx_' + id, u, sg: sig(n), at: Date.now(), typ, readable: R.readable, code: R.code, flow: R.flow || '', slips: R.slips, errors: R.errors, steps: R.steps, score: R.score, reason: R.reason, T };
          await api.cnSet('canliChk', key(n), c); C[n] = c; ok = true;
        } catch (e) { toast(`Sual ${n}: ${e.message}`); }
        run.delete(n); redraw(); return ok;
      };
      const sh = v => String(v).replace(/-?\d+\.\d{5,}/g, x => String(+(+x).toFixed(4)));
      const panel = (q, g) => {
        const n = q.n, c = C[n]; if (!im(n).length) return ''; if (run.has(n)) return '<div class="cnai"><p class="mt">AI yoxlayır…</p></div>';
        if (!c) return `<div class="cnai"><button class="btn g" data-aic="${n}" ${ready ? '' : 'disabled'}>AI ilə yoxla</button></div>`;
        const bads = (c.T || []).filter(t => t.st === 'bad').length;
        return `<div class="cnai"><div class="cndh"><h3>AI təklifi: ${c.readable === false ? '—' : pill(c.score)}</h3><button class="btn g" data-aic="${n}">Yenidən yoxla</button></div>
          ${c.readable === false ? '<div class="msg bad">AI şəkli oxuya bilmədi və ya orada həll görmədi. Şəklə özünüz baxın.</div>' : c.score === '1' && bads ? '<div class="msg bad">AI tam bal təklif edib, amma sınaqda səhv nəticə alındı. Özünüz baxın.</div>' : ''}
          ${c.typ === 'bs' ? flowH(c.flow) || pcode({ typ: 'bs' }, c.code) : pre(c.code)}
          ${c.T?.length ? `<div class="tw"><table class="t cnt"><tr><th>Daxil edilən</th><th>Olmalıdır</th><th>Alındı</th><th></th></tr>${c.T.map(t => `<tr><td>${E(t.inp) || '—'}</td><td>${E(sh(t.exp))}</td><td>${t.err ? `<span class="badc">${E(t.err)}</span>` : E(sh(t.got)) || '—'}</td><td>${t.st === 'ok' ? '<b class="okc">✓</b>' : t.st === 'bad' ? '<b class="badc">✗</b>' : '<b title="Özünüz baxın">?</b>'}</td></tr>`).join('')}</table></div>` : ''}
          ${c.errors?.length ? `<ul class="cnst">${c.errors.map(x => `<li><b>${E(x.what)}</b> ${E(x.why)}</li>`).join('')}</ul>` : c.readable === false ? '' : '<p>Bala təsir edən səhv tapılmayıb.</p>'}
          ${c.slips?.length ? `<p class="mt">Bala təsir etmir: ${c.slips.map(E).join('; ')}</p>` : ''}${c.steps?.length ? `<details class="sol"><summary>Addım-addım</summary><ol class="cnst">${c.steps.map(x => `<li>${E(x)}</li>`).join('')}</ol></details>` : ''}
          ${c.reason ? `<p><b>Əsası:</b> ${E(c.reason)}</p>` : ''}${c.readable === false || g[n] === c.score ? '' : `<button class="btn" data-aiv="${n}">Təklif olunan ${frac(c.score)} balı seç</button>`}</div>`;
      };
      return { mount(el, g, pick) {
        redraw = () => { if (!el.isConnected) return; const all = el.querySelector('[data-aia]');
          W.forEach(q => { const b = el.querySelector(`[data-ai="${q.n}"]`); if (b) b.innerHTML = panel(q, g); });
          if (all) { const L = W.filter(q => im(q.n).length && !C[q.n] && !run.has(q.n)); all.innerHTML = ready && L.length > 1 ? `<button class="btn">Hamısını AI ilə yoxla</button>` : ''; const b = all.querySelector('button'); if (b) b.onclick = () => L.forEach(q => one(q.n)); }
          el.querySelectorAll('[data-aic]').forEach(b => b.onclick = () => one(+b.dataset.aic)); el.querySelectorAll('[data-aiv]').forEach(b => b.onclick = () => pick(+b.dataset.aiv, C[b.dataset.aiv].score)); };
        redraw(); } };
    }, plain };
  return { admin, screen, user, mine, solve, leave, exam, _t: { verify, cmp, banned, runOne, check, keyFor } };
}
