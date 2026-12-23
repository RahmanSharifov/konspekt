// ===== Canlı dərs: müəllim sual açır, şagirdlər telefonda cavab verir =====
export function initTeach({ api, E, toast, ask, me, groups }) {
  const L = 'ABCDE', plain = q => q.o && q.a != null && !q.mt && q.ans == null;
  const tbl = t => Array.isArray(t) ? `<table class="dt">${t.map((r, i) => `<tr>${r.map(c => i ? `<td>${c}</td>` : `<th>${c}</th>`).join('')}</tr>`).join('')}</table>` : t || '';

  // ---------- müəllim: proyektor ----------
  function open(meta, K, students, onEnd) {
    const Q = [...(K.quiz || []).filter(plain).map(q => ({ ...q, src: 'Özünü yoxla' })), ...(K.bank || []).filter(plain).map(q => ({ ...q, src: 'Test bankı' }))];
    if (!Q.length) return toast('Bu konspektdə variantlı sual yoxdur.');
    const G = groups().filter(g => (meta.groups || []).includes(g.id)), sid = Date.now().toString(36);
    let sel = new Set(G.length === 1 ? [G[0].id] : []), pick = [], n = -1, rev = false, A = [], un = null, R = [];
    const o = document.createElement('div'); o.className = 'lvp'; document.body.append(o); document.body.style.overflow = 'hidden';
    const total = () => students.filter(s => s.active !== false && sel.has(s.group)).length;
    const push = () => api.updateKonspekt(meta.id, { live: { on: true, s: sid, t: Date.now(), n, c: pick.length, q: Q[pick[n]].q, x: tbl(Q[pick[n]].t), o: Q[pick[n]].o, g: [...sel], r: rev ? Q[pick[n]].a : -1 } });
    const close = async () => { un?.(); o.remove(); document.body.style.overflow = ''; if (n >= 0) try { await api.updateKonspekt(meta.id, { live: null }); } catch (e) { toast('Canlı dərs bağlanmadı: ' + e.message); } onEnd?.(); };
    const cur = () => A.filter(a => a.n === n && a.a >= 0);

    function setup() {
      o.innerHTML = `<div class="lvh"><b>Canlı dərs</b><span>${E(meta.title)}</span><button class="btn g" data-x>Bağla</button></div><div class="lvset"><h2>Kim qoşulur?</h2><div class="lvg">${G.map(g => `<button data-g="${E(g.id)}" class="${sel.has(g.id) ? 'on' : ''}">${E(g.name)}</button>`).join('')}</div>
      <h2>Hansı suallar?</h2><p>Toxunduğun sıra ilə veriləcək.</p><div class="lvl">${Q.map((q, i) => `<button data-q="${i}" class="${pick.includes(i) ? 'on' : ''}"><i>${pick.includes(i) ? pick.indexOf(i) + 1 : ''}</i><span>${q.q}<small>${q.src}</small></span></button>`).join('')}</div></div>
      <div class="lvf"><button class="btn g" data-5>İlk 5 sualı seç</button><button class="btn" data-s ${sel.size && pick.length ? '' : 'disabled'}>${!sel.size ? 'Qrup seç' : !pick.length ? 'Sual seç' : `Başla: ${pick.length} sual`}</button></div>`;
      o.querySelector('[data-x]').onclick = close;
      const y = () => o.querySelector('.lvset').scrollTop, re = t => { setup(); o.querySelector('.lvset').scrollTop = t; };
      o.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { const g = b.dataset.g, t = y(); sel.has(g) ? sel.delete(g) : sel.add(g); re(t); });
      o.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const i = +b.dataset.q, t = y(); pick = pick.includes(i) ? pick.filter(x => x !== i) : [...pick, i]; re(t); });
      o.querySelector('[data-5]').onclick = () => { pick = Q.slice(0, 5).map((_, i) => i); re(y()); };
      o.querySelector('[data-s]').onclick = async e => { e.target.disabled = true; n = 0; try { await push(); } catch (er) { n = -1; toast(er.message); return setup(); } un = api.watchTeachAns(sid, a => { A = a; tick(); }); show(); };
    }
    function show() {
      const q = Q[pick[n]];
      o.innerHTML = `<div class="lvh"><b>Sual ${n + 1} / ${pick.length}</b><span class="lvc"></span><button class="btn g" data-x>Bitir</button></div>
      <div class="lvq"><h1>${q.q}</h1>${tbl(q.t)}<div class="lvo">${q.o.map((t, i) => `<div data-i="${i}"><i></i><b>${L[i]}</b><span>${t}</span><em></em></div>`).join('')}</div></div>
      <div class="lvf"><button class="btn" data-r ${rev ? 'hidden' : ''}>Nəticəni göstər</button><button class="btn" data-n ${rev ? '' : 'hidden'}>${n < pick.length - 1 ? 'Növbəti sual' : 'Yekun'}</button></div>`;
      const lock = async (b, f) => { b.disabled = true; try { await f(); } catch (e) { toast('Göndərilmədi: ' + e.message); b.disabled = false; } };
      o.querySelector('[data-x]').onclick = async () => { if (await ask('Canlı dərs bitsin?', 'Bitir', false)) end(); };
      o.querySelector('[data-r]').onclick = e => lock(e.currentTarget, async () => { rev = true; try { await push(); } catch (x) { rev = false; throw x; } show(); });
      o.querySelector('[data-n]').onclick = e => lock(e.currentTarget, async () => { keep(); if (n >= pick.length - 1) return end(); n++; rev = false; try { await push(); } catch (x) { n--; rev = true; throw x; } show(); });
      tick();
    }
    const keep = () => { const C = cur(); R[n] = { q: Q[pick[n]].q, all: C.length, ok: C.filter(a => a.a === Q[pick[n]].a).length }; };
    function tick() {
      const c = o.querySelector('.lvc'); if (!c || n < 0) return; const C = cur(), T = total(), q = Q[pick[n]];
      c.textContent = `Cavab verib: ${Math.round(C.length / Math.max(T, C.length, 1) * 100)}%`;
      if (rev) o.querySelectorAll('.lvo > div').forEach((d, i) => { const k = C.filter(a => a.a === i).length; d.className = i === q.a ? 'ok' : 'no'; d.querySelector('em').textContent = (C.length ? Math.round(k / C.length * 100) : 0) + '%'; requestAnimationFrame(() => d.querySelector('i').style.width = (C.length ? k / C.length * 100 : 0) + '%'); });
    }
    async function end() {
      if (rev) keep(); un?.(); un = null; try { await api.updateKonspekt(meta.id, { live: null }); } catch (e) { toast('Bağlanmadı: ' + e.message); }
      n = -1; const X = R.filter(Boolean);
      o.innerHTML = `<div class="lvh"><b>Yekun</b><span>${E(meta.title)}</span></div><div class="lvset">${X.length ? `<h2>Hansı sual çətin oldu?</h2><div class="lvr">${X.map((r, i) => { const p = r.all ? Math.round(r.ok / r.all * 100) : 0; return `<div><span>${i + 1}. ${r.q}</span><div><i style="width:${p}%;background:${p >= 70 ? 'var(--ok)' : p >= 40 ? '#d9a400' : 'var(--bad)'}"></i></div><b>${r.all ? `${p}% düz` : 'cavab yoxdur'}</b></div>`; }).join('')}</div>` : '<h2>Nəticəsi göstərilən sual olmadı.</h2>'}</div><div class="lvf"><button class="btn" data-x>Bağla</button></div>`;
      o.querySelector('[data-x]').onclick = close;
    }
    setup();
  }

  // ---------- şagird: telefon ----------
  let unS = null, box = null, last = null, mine = {}, hid = '';
  const kill = () => { box?.remove(); box = null; };
  function draw() {
    const l = last, u = me(); if (!l || u?.role !== 'student' || /^#s-/.test(location.hash)) return kill();
    const key = l.s + '-' + l.n, a = mine[key] ?? -1, done = l.r >= 0;
    if (!box) { box = document.createElement('div'); document.body.append(box); }
    if (hid === key + done) { box.className = 'lvpill'; box.innerHTML = '<button>Canlı suala qayıt</button>'; box.firstChild.onclick = () => { hid = ''; draw(); }; return; }
    box.className = 'lvs';
    box.innerHTML = `<div class="lvsb" role="dialog" aria-label="Canlı sual"><div class="lvsh"><b>Canlı dərs</b><span>Sual ${l.n + 1} / ${l.c}</span><button aria-label="Gizlət">✕</button></div><p class="q">${l.q}</p>${l.x ? `<div class="scroll">${l.x}</div>` : ''}<div class="lvso">${l.o.map((t, i) => `<button data-i="${i}" class="${done ? (i === l.r ? 'ok' : i === a ? 'bad' : '') : i === a ? 'on' : ''}" ${done ? 'disabled' : ''}><b>${L[i]}</b><span>${t}</span></button>`).join('')}</div>
    <div class="msg ${done && a >= 0 ? (a === l.r ? 'ok' : 'bad') : ''}">${done ? (a < 0 ? `Cavab vermədin. Düzgün cavab: ${L[l.r]}` : a === l.r ? 'Düz tapdın!' : `Düzgün cavab: ${L[l.r]}`) : a >= 0 ? 'Cavabın göndərildi. Nəticə açılana qədər dəyişə bilərsən.' : 'Bir cavab seç.'}</div></div>`;
    box.querySelector('.lvsh button').onclick = () => { hid = key + done; draw(); };
    box.querySelectorAll('[data-i]').forEach(b => b.onclick = async () => { const i = +b.dataset.i, old = mine[key]; if (old === i) return; mine[key] = i; draw(); try { await api.sendTeach({ s: l.s, n: l.n, a: i }); try { sessionStorage.setItem('kp_live', JSON.stringify(mine)); } catch (e) { } } catch (e) { if (old == null) delete mine[key]; else mine[key] = old; draw(); toast('Cavab getmədi. İnternetə bax və yenə seç.'); } });
  }
  function user(u) {
    unS?.(); unS = null; last = null; kill(); if (u?.role !== 'student' || !api.watchTeach) return;
    try { mine = JSON.parse(sessionStorage.getItem('kp_live') || '{}'); } catch (e) { mine = {}; }
    let sig = ''; unS = api.watchTeach(a => { const x = a.map(k => k.live).filter(l => l && (l.g || []).includes(me()?.group) && Date.now() - l.t < 3 * 36e5).sort((p, q) => q.t - p.t)[0] || null; const g = x ? x.s + x.n + x.r : ''; if (g === sig) return; sig = g; last = x; draw(); });
  }
  addEventListener('hashchange', draw);
  return { open, user };
}
