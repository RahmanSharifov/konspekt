// Konspekt PRO — verilənlər qatı: Firebase (real) və ya Demo (localStorage)
import { FB_CONFIG } from './config.js';

export const DEMO = !FB_CONFIG.apiKey;
const DOMAIN = 'konspekt-pro.app';
const now = () => Date.now();

// İstifadəçi adı: yalnız kiçik latın hərfləri, rəqəm, nöqtə
export function slugUser(s) {
  const map = { ə:'e', ı:'i', ö:'o', ü:'u', ğ:'g', ş:'s', ç:'c', i̇:'i' };
  return String(s).toLocaleLowerCase('az').replace(/[əıöüğşç]/g, c => map[c])
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9.]+/g, '.')
    .replace(/^\.+|\.+$/g, '').replace(/\.{2,}/g, '.').slice(0, 24);
}
// 4 samit + 4 rəqəm (oxşar simvollar və saitlər yoxdur: qarışmır, söz alınmır)
export const randPw = () => { const L = 'bdfhjkmnprtvz', D = '23456789', x = crypto.getRandomValues(new Uint32Array(8)); return [...x].map((v, i) => i < 4 ? L[v % L.length] : D[v % D.length]).join(''); };
export const weakPw = p => /^\d{1,7}$/.test(String(p || ''));
const err = (m) => { const e = new Error(m); e.az = true; return e; };


// ---------- təmizləmə: şagirdin yazdığı hər şey ekrana çıxmazdan əvvəl yoxlanır ----------
const num = (v, d = 0) => typeof v === 'number' && Number.isFinite(v) ? v : d;
const IMG_OK = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
// şagirdin çıxışları (t: nə vaxt, d: saniyə, q: sual, k: x çıxış / p kamera, c: qayıdıb həmin cavabı dəyişib, f: şəkil gəlib, m: kamera uzun çəkib)
const cleanEx = L => Array.isArray(L) ? L.slice(0, 80).filter(x => x && typeof x === 'object').map(x => ({ t: num(x.t), ...(typeof x.d === 'number' ? { d: Math.max(0, num(x.d)) } : {}), q: Math.floor(num(x.q)), k: x.k === 'p' ? 'p' : 'x', c: x.c === 1 ? 1 : 0, f: x.f === 1 ? 1 : 0, m: x.m === 1 ? 1 : 0 })) : undefined;
// vaxt məlumatı heç vaxt cavabın yazılmasına mane olmasın: qəbul edilməsə, cavab onsuz göndərilir
const noQt = (qt, f) => qt ? f({ qt }).catch(e => { if (e?.code === 'permission-denied') return f({}); throw e; }) : f({});
// hər sualda sərf olunan vaxt: { sual: [saniyə, neçə dəfə baxıb] }
const cleanQt = o => o && typeof o === 'object' && !Array.isArray(o) ? Object.fromEntries(Object.entries(o).slice(0, 60).filter(([k, v]) => /^\d{1,3}$/.test(k) && Array.isArray(v)).map(([k, v]) => [k, [Math.max(0, Math.round(num(v[0]))), Math.max(0, Math.round(num(v[1])))]])) : undefined;
const cleanAtt = a => ({ ...a, name: String(a.name ?? '').slice(0, 80), dur: num(a.dur, 60), lv: Math.max(0, Math.floor(num(a.lv))), alw: Math.max(0, Math.floor(num(a.alw))), ex: cleanEx(a.ex), qt: cleanQt(a.qt), start: num(a.start), last: num(a.last), subAt: num(a.subAt) || undefined, okAt: num(a.okAt) || undefined, lateAt: num(a.lateAt) || undefined, sub: a.sub === true, a: a.a && typeof a.a === 'object' ? a.a : {}, late: a.late && typeof a.late === 'object' ? a.late : undefined });
const cleanImg = x => ({ ...x, d: typeof x.d === 'string' && IMG_OK.test(x.d) ? x.d : '' });
const cleanProg = x => ({ ...x, seen: num(x.seen), k: Object.fromEntries(Object.entries(x.k && typeof x.k === 'object' ? x.k : {}).map(([k, v]) => [k, { done: Array.isArray(v?.done) ? v.done : [], best: typeof v?.best === 'number' ? v.best : null, t: num(v?.t), ...(v?.v ? { v: num(v.v) } : {}) }])) });
// həllər suallardan ayrı saxlanır: şagird onları yalnız müəllim cavabları açanda oxuya bilir
const hasSol = q => q.some(x => x.sol || x.py);
const splitQ = q => ({ q: q.map(({ sol, py, ...r }) => r), sol: Object.fromEntries(q.filter(x => x.sol || x.py).map(x => [x.n, { ...(x.sol ? { sol: x.sol } : {}), ...(x.py ? { py: x.py } : {}) }])) });

// bal yoxlayıcısı üçün açar: server qaydası neçə cavabın düz olduğunu bununla sayır, şagirdə açar getmir
const cl = v => String(v ?? '').toLowerCase().replace(/\s+/g, '').replace(/,/g, '.'), so = v => [...String(v ?? '')].filter(c => /\w/.test(c)).sort().join('').toLowerCase();
function numForms(v) { const c = cl(v), S = new Set([c]), n = +c; if (c !== '' && !isNaN(n)) { const t = String(n); S.add(t); if (Number.isInteger(n)) { S.add(t + '.0'); S.add(t + '.00'); S.add(t + '.'); } else { S.add(t + '0'); S.add(t.replace(/^(-?)0\./, '$1.')); } } return [...S]; }
export function chkOf(key) {
  const m = {}, o = {}, t = {};
  for (const [n, v] of Object.entries(key.mc || {})) m[n] = String(v);
  for (const [n, k] of Object.entries(key.open || {})) { if (!k) continue; if (k.t === 'match') t[n] = Object.fromEntries(Object.entries(k.v).map(([a, b]) => [a, so(b)])); else o[n] = k.t === 'set' ? [so(k.v)] : [...new Set(String(k.v).split('|').flatMap(numForms))]; }
  return { m, o, t };
}
// qrup açılanda və ya bağlananda vaxtı da yazılır: bağlı sınaqları təkrar-təkrar yoxlamamaq üçün
const gts = p => p.groups ? { ...p, gt: now() } : p;
const splitK = K => { const { bank, ...r } = K; return { k: r, bank: Array.isArray(bank) && bank.length ? bank : null }; };
const OLD = 'Bu istifadəçi adı ilə silinmiş köhnə şagirdin sınaq cavabları qalıb. Başqa ad seçin və ya Sınaqlar → 🧹 Yaddaş və təmizlik bölməsində köhnələri silin.';

// ---------- cihaz ----------
export const DEV_LIMIT = 1; // bir hesab neçə cihazda aça bilər (firestore.rules-da da eyni rəqəm)
export const DEV_MSG = 'Bu hesab başqa cihaza bağlıdır. Yeni cihazdan girmək üçün müəlliminizə müraciət edin.';
async function devInfo() {
  let id = 'x';
  try { id = localStorage.getItem('kp_dev'); if (!id) { id = Math.random().toString(36).slice(2, 10) + Date.now().toString(36); localStorage.setItem('kp_dev', id); } } catch (e) { }
  const ua = navigator.userAgent; let model = '', os = '';
  try { const h = await navigator.userAgentData?.getHighEntropyValues(['model', 'platform']); model = h?.model || ''; os = h?.platform || ''; } catch (e) { }
  if (!os) os = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : 'Cihaz';
  if (!model) { const m = ua.match(/Android [\d.]+; ([^;)]+)/); if (m && m[1] !== 'K') model = m[1].trim(); }
  const br = /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Firefox|FxiOS/.test(ua) ? 'Firefox' : /CriOS|Chrome/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : 'Brauzer';
  return { id, label: (model ? `${model} (${os})` : os) + ' · ' + br };
}
// cihazı yoxla: qeydli cihaz və ya boş yer varsa — icazə; yoxdursa — bağla və xəbərdarlıq yaz
async function deviceGate(getDev, putDev, getLog, putLog) {
  const dv = await devInfo(), devs = (await getDev())?.d || {}, L = (await getLog()) || {};
  let ok = true;
  // tanış cihazda yazılar arxada gedir, şagird gözləmir; yeni cihaz isə əvvəlcə qeydə alınmalıdır
  if (devs[dv.id]) putDev(dv.id, { ...devs[dv.id], label: dv.label, last: now() }).catch(() => { });
  else if (Object.keys(devs).length < DEV_LIMIT) await putDev(dv.id, { label: dv.label, first: now(), last: now() });
  else ok = false;
  const e = L.e || [], p = e[e.length - 1];
  if (!ok || !p || p.id !== dv.id || !p.ok || now() - p.t > 30 * 60e3) {
    e.push({ t: now(), id: dv.id, label: dv.label, ok });
    const w = putLog({ e: e.slice(-40), ...(ok ? {} : { alert: now() }) }); if (ok) w.catch(() => { }); else await w;
  }
  return ok;
}

function azAuthError(e) {
  const c = e?.code || '';
  if (/invalid-credential|wrong-password|user-not-found|invalid-email/.test(c)) return err('İstifadəçi adı və ya şifrə səhvdir.');
  if (/too-many-requests/.test(c)) return err('Çox cəhd edildi. Bir neçə dəqiqə sonra yenidən yoxlayın.');
  if (/network/.test(c)) return err('İnternet bağlantısı yoxdur.');
  if (/weak-password/.test(c)) return err('Şifrə ən azı 6 simvol olmalıdır.');
  if (/permission/.test(c)) return err('İcazə yoxdur (Firestore qaydalarını yoxlayın).');
  return e?.az ? e : err('Xəta: ' + (e?.message || c));
}

// ================= FIREBASE =================
async function firebaseImpl() {
  const V = '11.10.0', B = `https://www.gstatic.com/firebasejs/${V}/`;
  const [{ initializeApp }, A, F] = await Promise.all([
    import(B + 'firebase-app.js'), import(B + 'firebase-auth.js'), import(B + 'firebase-firestore.js')]);
  const app = initializeApp(FB_CONFIG);
  const auth = A.getAuth(app);
  // yaddaş keşi brauzerdə deyil (köhnə məlumat göstərməsin, yazılar ilişib qalmasın); zəif şəbəkədə long-polling
  let db;
  try { db = F.initializeFirestore(app, { experimentalAutoDetectLongPolling: true }); }
  catch (e) { db = F.getFirestore(app); }
  const within = (p, ms = 20000) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(err('Serverə çatmaq olmadı. İnterneti yoxlayıb yenidən cəhd edin.')), ms))]);
  const d = (...p) => F.doc(db, ...p), c = (p) => F.collection(db, p);
  const list = async (p, ...q) => (await F.getDocs(q.length ? F.query(c(p), ...q) : c(p))).docs.map(x => ({ id: x.id, ...x.data() }));
  let sec = null; // ikinci tətbiq: müəllim çıxmadan şagird hesabı yaratmaq üçün
  async function newAuthUser(username, pw) {
    sec ??= initializeApp(FB_CONFIG, 'sec');
    const sa = A.getAuth(sec);
    const email = `${username}.${now().toString(36)}@${DOMAIN}`;
    const cr = await A.createUserWithEmailAndPassword(sa, email, pw);
    return { uid: cr.user.uid, email, user: cr.user, done: () => A.signOut(sa) };
  }
  // köhnə giriş hesabını Firebase Authentication-dan da sil (alınmasa zərəri yoxdur: uids qeydi silinib, giriş vermir)
  async function dropAuth(s) { if (!s?.email || !s.pw) return; try { sec ??= initializeApp(FB_CONFIG, 'sec'); const sa = A.getAuth(sec), cr = await A.signInWithEmailAndPassword(sa, s.email, s.pw); await cr.user.delete(); } catch (e) { } }
  // çoxlu sənədi hissə-hissə sil
  async function wipe(refs) { for (let i = 0; i < refs.length; i += 400) { const b = F.writeBatch(db); refs.slice(i, i + 400).forEach(r => b.delete(r)); await within(b.commit(), 40000); } }
  const refsOf = async (col, ...q) => (await F.getDocs(F.query(c(col), ...q))).docs.map(x => x.ref);
  let me = null;
  const ms = v => v?.toMillis ? v.toMillis() : v;
  const attOut = a => cleanAtt({ ...a, start: ms(a.start), last: ms(a.last), subAt: ms(a.subAt), okAt: ms(a.okAt), lateAt: ms(a.lateAt) });
  let SKP = null, SKEW = 0; // server saatı − telefon saatı
  return {
    onUser(cb) {
      A.onAuthStateChanged(auth, async u => {
        if (!u) { me = null; return cb(null); }
        // bu cihazda sonuncu şagirdin adı məlumdursa, sənədləri eyni anda istənir (serverə bir gediş az)
        const G = n => { const x = { n, s: F.getDoc(d('students', n)), d: F.getDoc(d('devices', n)), l: F.getDoc(d('logs', n)) }; [x.s, x.d, x.l].forEach(p => p.catch(() => { })); return x; };
        try {
          let hint = ''; try { hint = JSON.parse(localStorage.getItem('kp_home') || '{}').u || ''; } catch (e) { } const H = hint ? G(hint) : null;
          const [ad, m] = await Promise.all([F.getDoc(d('admins', u.uid)), F.getDoc(d('uids', u.uid)).catch(e => ({ e }))]);
          if (ad.exists()) { me = { role: 'admin', uid: u.uid, email: u.email, name: 'Rəhman Şərifov' }; return cb(me); }
          if (m.e) throw m.e;
          if (!m.exists()) { await A.signOut(auth); return cb(null, 'Bu hesab aktiv deyil.'); }
          const username = m.data().username, { s: ps, d: pd, l: pl } = H?.n === username ? H : G(username);
          const s = await ps;
          if (!s.exists() || !s.data().active) { await A.signOut(auth); return cb(null, 'Hesabınız müəllim tərəfindən dayandırılıb.'); }
          const ok = await deviceGate(async () => (await pd).data(), (id, v) => F.setDoc(d('devices', username), { d: { [id]: v } }, { merge: true }),
            async () => (await pl).data(), v => F.setDoc(d('logs', username), v, { merge: true }));
          if (!ok) { await A.signOut(auth); return cb(null, DEV_MSG); }
          // server saatı: telefonun saatı səhv olsa da sınaq vaxtı düzgün hesablansın
          SKP = (async () => { try { const t0 = now(); await within(F.setDoc(d('devices', username), { ts: F.serverTimestamp() }, { merge: true }), 8000); const t1 = now(), x = (await F.getDoc(d('devices', username))).data(); if (x?.ts) SKEW = ms(x.ts) - (t0 + t1) / 2; } catch (e) { } })();
          me = { role: 'student', uid: u.uid, username, ...s.data() }; delete me.pw; cb(me);
        } catch (e) { cb(null, azAuthError(e).message, /unavailable|network|deadline/.test(e?.code || '')); }
      });
    },
    async loginStudent(username, pw) {
      try {
        const l = await F.getDoc(d('logins', slugUser(username)));
        if (!l.exists()) throw err('Belə istifadəçi adı yoxdur.');
        await A.signInWithEmailAndPassword(auth, l.data().email, pw);
      } catch (e) { throw azAuthError(e); }
    },
    async loginAdmin(email, pw) { try { await A.signInWithEmailAndPassword(auth, email.trim(), pw); } catch (e) { throw azAuthError(e); } },
    logout: () => A.signOut(auth),
    ready: () => SKP, // server saatı ölçülüb (sınaqdan əvvəl gözlənilir)
    // --- qruplar
    // şagird yalnız öz qrupunu oxuyur (9 sənəd yox, 1)
    listGroups: async () => { if (me?.role !== 'student') return list('groups'); if (!me.group) return []; const x = await F.getDoc(d('groups', me.group)); return x.exists() ? [{ id: x.id, ...x.data() }] : []; },
    saveGroup: (g) => within(F.setDoc(d('groups', g.id), { name: g.name, order: g.order ?? now() }, { merge: true })),
    delGroup: (id) => F.deleteDoc(d('groups', id)),
    // --- şagirdlər
    listStudents: () => list('students'),
    async createStudent({ name, group, username, pw }) {
      username = slugUser(username);
      if (!username) throw err('İstifadəçi adı boşdur.');
      if ((await F.getDoc(d('logins', username))).exists()) throw err(`“${username}” adı artıq var.`);
      if ((await refsOf('sinaqAtt', F.where('u', '==', username), F.limit(1))).length) throw err(OLD);
      let u; try { u = await newAuthUser(username, pw); } catch (e) { throw azAuthError(e); }
      try {
        const b = F.writeBatch(db);
        b.set(d('students', username), { uid: u.uid, email: u.email, name, group, pw, active: true, created: now() });
        b.set(d('logins', username), { email: u.email });
        b.set(d('uids', u.uid), { username });
        await within(b.commit());
        // yoxlama: serverdə həqiqətən varmı
        if (!(await within(F.getDocFromServer(d('logins', username)))).exists()) throw err('Şagird serverə yazılmadı.');
      } catch (e) { await u.user.delete().catch(() => { }); await u.done(); throw azAuthError(e); }
      await u.done();
      return username;
    },
    updateStudent: (username, patch) => within(F.updateDoc(d('students', username), patch)),
    async resetPassword(username, pw) {
      const s = (await F.getDoc(d('students', username))).data();
      let u; try { u = await newAuthUser(username, pw); } catch (e) { throw azAuthError(e); }
      try {
        const b = F.writeBatch(db);
        b.update(d('students', username), { uid: u.uid, email: u.email, pw });
        b.set(d('logins', username), { email: u.email });
        b.set(d('uids', u.uid), { username });
        if (s?.uid) b.delete(d('uids', s.uid));
        await within(b.commit());
      } catch (e) { await u.user.delete().catch(() => { }); await u.done(); throw azAuthError(e); }
      await u.done(); await dropAuth(s);
    },
    async deleteStudent(username) {
      const s = (await F.getDoc(d('students', username))).data();
      await wipe([...await refsOf('sinaqImg', F.where('u', '==', username)), ...await refsOf('sinaqAtt', F.where('u', '==', username))]);
      for (const t of ['canliImg', 'canliSub', 'canliChk']) try { await wipe(await refsOf(t, F.where('u', '==', username))); } catch (e) { }
      const b = F.writeBatch(db);
      b.delete(d('students', username)); b.delete(d('logins', username)); b.delete(d('progress', username)); b.delete(d('devices', username)); b.delete(d('logs', username));
      if (s?.uid) b.delete(d('uids', s.uid));
      await b.commit(); await dropAuth(s);
    },
    // --- konspektlər
    listKonspekts: () => list('konspekts'),
    myKonspekts: () => list('konspekts', F.where('published', '==', true)),
    async getKonspekt(id) {
      // internet yoxdursa, telefonda saxlanmış nüsxəni aç
      try {
        const x = await within(F.getDoc(d('konspektData', id)), 15000); if (!x.exists()) throw err('Konspekt tapılmadı.');
        const K = JSON.parse(x.data().json);
        if (me.role === 'admin') { if (!K.bank) { const b = await F.getDoc(d('konspektBank', id)).catch(() => null); if (b?.exists()) K.bank = JSON.parse(b.data().json); } return K; }
        try { localStorage.setItem('kpk_' + id, JSON.stringify(splitK(K).k)); } catch (e) { }
        return K;
      } catch (e) { let c = null; try { c = localStorage.getItem('kpk_' + id); } catch (_) { } if (c) return JSON.parse(c); throw azAuthError(e); }
    },
    // test bankı konspektdən ayrı saxlanır: yalnız bankı açılan qrupun şagirdi oxuya bilir
    async getBank(id) { try { const x = await within(F.getDoc(d('konspektBank', id)), 15000); if (!x.exists()) return null; try { localStorage.setItem('kpb_' + id, x.data().json); } catch (e) { } return JSON.parse(x.data().json); } catch (e) { if (/permission/.test(e?.code || '')) { try { localStorage.removeItem('kpb_' + id); } catch (_) { } return null; } try { return JSON.parse(localStorage.getItem('kpb_' + id) || 'null'); } catch (_) { return null; } } },
    async splitBank(m) { const x = await within(F.getDoc(d('konspektData', m.id))); if (!x.exists()) return; const S = splitK(JSON.parse(x.data().json)), b = F.writeBatch(db); if (S.bank) { b.set(d('konspektBank', m.id), { json: JSON.stringify(S.bank) }); b.set(d('konspektData', m.id), { json: JSON.stringify(S.k) }); } b.update(d('konspekts', m.id), { bsp: m.updated ?? 0 }); await within(b.commit(), 30000); },
    async saveKonspekt(meta, data) {
      const b = F.writeBatch(db);
      b.set(d('konspekts', meta.id), data ? { ...meta, bsp: meta.updated ?? 0 } : meta, { merge: true });
      if (data) { const S = splitK(data); b.set(d('konspektData', meta.id), { json: JSON.stringify(S.k) }); S.bank ? b.set(d('konspektBank', meta.id), { json: JSON.stringify(S.bank) }) : b.delete(d('konspektBank', meta.id)); }
      await within(b.commit(), 30000);
    },
    updateKonspekt: (id, patch) => within(F.updateDoc(d('konspekts', id), patch)),
    async delKonspekt(id) { const b = F.writeBatch(db); b.delete(d('konspekts', id)); b.delete(d('konspektData', id)); b.delete(d('konspektBank', id)); await b.commit(); },
    // --- irəliləyiş
    async getProgress() { const x = await F.getDoc(d('progress', me.username)); return x.exists() ? x.data() : {}; },
    saveProgress: (kid, p) => F.setDoc(d('progress', me.username), { k: { [kid]: { ...p, t: now() } }, seen: now(), name: me.name }, { merge: true }),
    // test bankının cavabları: yalnız yeniləri əlavə olunur
    setNy: y => F.setDoc(d('progress', me.username), { ny: y, name: me.name }, { merge: true }),
    saveBank: (kid, m) => within(F.setDoc(d('progress', me.username), { bk: { [kid]: m }, seen: now(), name: me.name }, { merge: true })),
    listProgress: () => list('progress').then(a => a.map(cleanProg)),
    // --- sınaqlar
    // şagird yalnız öz qrupuna açılan sınaqları oxuyur, bütün siyahını yox
    listSinaq: async () => { if (me?.role !== 'student') return list('sinaqlar'); if (!me.group) return []; let A; try { A = await Promise.all(['groups', 'review', 'pg'].map(f => list('sinaqlar', F.where(f, 'array-contains', me.group)))); } catch (e) { return list('sinaqlar'); } return [...new Map(A.flat().map(x => [x.id, x])).values()]; },
    async sinaqMeta(id) { const x = await within(F.getDoc(d('sinaqlar', id))); return x.exists() ? { id: x.id, ...x.data() } : null; },
    async getSinaqQ(id) { const x = await within(F.getDoc(d('sinaqQ', id))); if (!x.exists()) throw err('Sınaq tapılmadı.'); return JSON.parse(x.data().json); },
    async getSinaqKey(id) { try { const x = await within(F.getDoc(d('sinaqKey', id))); return x.exists() ? JSON.parse(x.data().json) : null; } catch (e) { return null; } },
    skew: () => SKEW,
    async getSinaqSol(id) { const x = await within(F.getDoc(d('sinaqSol', id))); return x.exists() ? JSON.parse(x.data().json) : {}; },
    async saveSinaq(meta, q, key) { const b = F.writeBatch(db), S = splitQ(q); b.set(d('sinaqlar', meta.id), { ...meta, split: meta.updated, chk: meta.updated }, { merge: true }); b.set(d('sinaqChk', meta.id), chkOf(key)); b.set(d('sinaqQ', meta.id), { json: JSON.stringify(S.q) }); if (hasSol(q)) b.set(d('sinaqSol', meta.id), { json: JSON.stringify(S.sol) }); b.set(d('sinaqKey', meta.id), { json: JSON.stringify(key) }); await within(b.commit(), 30000); },
    // köhnə sınaq: həlləri sual faylından çıxarıb qorunan yerə köçür
    async splitSinaq(m) { const x = await within(F.getDoc(d('sinaqQ', m.id))); if (!x.exists()) return; const q = JSON.parse(x.data().json), b = F.writeBatch(db); if (hasSol(q)) { const S = splitQ(q); b.set(d('sinaqSol', m.id), { json: JSON.stringify(S.sol) }); b.set(d('sinaqQ', m.id), { json: JSON.stringify(S.q) }); } b.update(d('sinaqlar', m.id), { split: m.updated ?? 0 }); await within(b.commit(), 30000); },
    async chkSinaq(m) { const x = await within(F.getDoc(d('sinaqKey', m.id))); if (!x.exists()) return; const b = F.writeBatch(db); b.set(d('sinaqChk', m.id), chkOf(JSON.parse(x.data().json))); b.update(d('sinaqlar', m.id), { chk: m.updated ?? 0 }); await within(b.commit(), 30000); },
    // "düz cavabların sayı ən azı x-dirmi?" — cavabı server qaydası verir (açar telefona gəlmir)
    async chkGe(id, t, x) { try { await within(F.getDocFromServer(d('sinaqChk', id, t, String(x)))); return true; } catch (e) { if (/permission/.test(e?.code || '')) return false; throw e; } },
    updateSinaq: (id, p) => within(F.updateDoc(d('sinaqlar', id), gts(p))),
    async delSinaq(id) { await wipe([...await refsOf('sinaqImg', F.where('s', '==', id)), ...await refsOf('sinaqAtt', F.where('s', '==', id)), ...await refsOf('canliChk', F.where('q', '==', 'sx_' + id)).catch(() => [])]); const b = F.writeBatch(db); ['sinaqlar', 'sinaqQ', 'sinaqKey', 'sinaqSol', 'sinaqChk', 'sinaqRank'].forEach(c => b.delete(d(c, id))); await b.commit(); },
    async getAtt(id, u) { const x = await within(F.getDoc(d('sinaqAtt', id + '__' + (u || me.username)))); return x.exists() ? attOut(x.data()) : null; },
    async startAtt(id, dur, o) { await within(F.setDoc(d('sinaqAtt', id + '__' + me.username), { s: id, u: me.username, name: me.name, group: me.group, dur, o, a: {}, sub: false, start: F.serverTimestamp(), last: F.serverTimestamp() })); return this.getAtt(id); },
    async pingAtt(id) { const t0 = now(); await within(F.updateDoc(d('sinaqAtt', id + '__' + me.username), { last: F.serverTimestamp() })); const t1 = now(), a = await this.getAtt(id); SKEW = a.last - (t0 + t1) / 2; return a; },
    saveAns: (id, patch, qt) => noQt(qt, x => F.updateDoc(d('sinaqAtt', id + '__' + me.username), { ...Object.fromEntries(Object.entries(patch).map(([k, v]) => ['a.' + k, v])), ...x })),
    // cavablar və təhvil bir yazıda gedir: ya hamısı çatır, ya heç biri
    submitAtt: (id, patch = {}, qt) => noQt(qt, x => F.updateDoc(d('sinaqAtt', id + '__' + me.username), { ...Object.fromEntries(Object.entries(patch).map(([k, v]) => ['a.' + k, v])), sub: true, subAt: F.serverTimestamp(), ...x })),
    lateAtt: (id, late) => within(F.updateDoc(d('sinaqAtt', id + '__' + me.username), { late, lateAt: F.serverTimestamp() })),
    markLeave: (id, p) => F.updateDoc(d('sinaqAtt', id + '__' + me.username), p),
    endAtt: (id, u) => within(F.updateDoc(d('sinaqAtt', id + '__' + u), { sub: true, subAt: F.serverTimestamp() })), // müəllim bitirir
    listAtt: (id) => list('sinaqAtt', F.where('s', '==', id)).then(a => a.map(attOut)),
    listAttU: (u) => list('sinaqAtt', F.where('u', '==', u)).then(a => a.map(attOut)),
    // son yazılan sınaqlar: ən yeni n cəhd, hamısı oxunmur
    listAttNew: (n) => list('sinaqAtt', F.orderBy('start', 'desc'), F.limit(+n)).then(a => a.map(attOut)),
    // canlı izləmə: yalnız dəyişən cəhd oxunur (təkrar-təkrar bütün siyahı yox)
    // canlı dərs: sual konspektin öz sənədində, cavab şagirdin öz irəliləyiş sənədində
    watchTeach: cb => F.onSnapshot(F.query(c('konspekts'), F.where('published', '==', true), F.where('live.on', '==', true)), s => cb(s.docs.map(x => ({ id: x.id, live: x.data().live }))), e => console.warn('canlı', e.code)),
    sendTeach: a => F.setDoc(d('progress', me.username), { live: a, name: me.name }, { merge: true }),
    watchTeachAns: (sid, cb) => F.onSnapshot(F.query(c('progress'), F.where('live.s', '==', sid)), s => cb(s.docs.map(x => ({ id: x.id, ...x.data().live }))), e => console.warn('canlı', e.code)),
    watchLive(cb) {
      const T = {}, go = (k, q) => F.onSnapshot(F.query(c('sinaqAtt'), q), s => { T[k] = s.docs.map(x => attOut({ id: x.id, ...x.data() })); if (T.a && T.b) cb([...new Map([...T.b, ...T.a].map(x => [x.id, x])).values()]); }, () => { T[k] ??= []; });
      const u = [go('a', F.where('start', '>', F.Timestamp.fromMillis(now() - 5 * 36e5))), go('b', F.where('lateAt', '>', F.Timestamp.fromMillis(now() - 14 * 864e5)))];
      return () => u.forEach(f => f());
    },
    async attCount(id) { const q = c('sinaqAtt'), n = async (...w) => (await F.getCountFromServer(F.query(q, F.where('s', '==', id), ...w))).data().count; const [a, b] = await Promise.all([n(), n(F.where('sub', '==', true))]); return { n: a, s: b }; },
    listAllAtt: () => list('sinaqAtt').then(a => a.map(attOut)),
    async imgStat() { const n = (await F.getCountFromServer(c('sinaqImg'))).data().count; if (!n) return { n: 0, b: 0 }; const S = (await F.getDocs(F.query(c('sinaqImg'), F.limit(6)))).docs.map(x => String(x.data().d || '').length); return { n, b: Math.round(n * S.reduce((x, y) => x + y, 0) / S.length) }; },
    gradeAtt: (id, u, p) => within(F.updateDoc(d('sinaqAtt', id + '__' + u), p)),
    async delAtt(id, u) { const im = await list('sinaqImg', F.where('s', '==', id), F.where('u', '==', u)); const b = F.writeBatch(db); im.forEach(x => b.delete(d('sinaqImg', x.id))); b.delete(d('sinaqAtt', id + '__' + u)); await b.commit(); },
    async addImg(id, q, data) { const r = F.doc(c('sinaqImg')); await within(F.setDoc(r, { s: id, u: me.username, q, d: data, t: now() }), 40000); return r.id; },
    delImg: (iid) => within(F.deleteDoc(d('sinaqImg', iid))),
    async getRank(id) { try { const x = await within(F.getDoc(d('sinaqRank', id))); return x.exists() ? x.data() : null; } catch (e) { return null; } },
    setRank: (id, r) => within(F.setDoc(d('sinaqRank', id), r)),
    // kağız sınaq: kartdan oxunan nəticələr bir dəfəyə yazılır
    async paperAtt(id, L, at) { const t = F.Timestamp.fromMillis(at); for (let i = 0; i < L.length; i += 300) { const b = F.writeBatch(db); L.slice(i, i + 300).forEach(x => b.set(d('sinaqAtt', id + '__' + x.u), { s: id, u: x.u, name: x.name, group: x.group || '', dur: 60, o: null, a: x.a, g: x.g || {}, sub: true, ok: !!x.ok, paper: true, ...(x.tot != null ? { tot: x.tot } : {}), ...(x.b != null ? { b: x.b } : {}), start: t, last: t, subAt: t, okAt: now() })); await within(b.commit(), 30000); } },
    listRanks: () => list('sinaqRank'),
    async purgeImgs(days) { const lim = now() - days * 864e5, A = await list('sinaqAtt', F.where('okAt', '<', lim), F.where('okAt', '>', lim - 120 * 864e5)); let n = 0; for (const x of A.map(attOut).filter(x => x.ok && !x.purged)) { const im = await list('sinaqImg', F.where('s', '==', x.s), F.where('u', '==', x.u)); const b = F.writeBatch(db); im.forEach(i => b.delete(d('sinaqImg', i.id))); b.update(d('sinaqAtt', x.s + '__' + x.u), { purged: true }); await b.commit(); n += im.length; } return n; },
    listImg: (id, u) => list('sinaqImg', F.where('s', '==', id), F.where('u', '==', u || me.username)).then(a => a.map(cleanImg)),
    // ---------- canlı proqramlaşdırma ----------
    async cnNew(id, q) { const b = F.writeBatch(db); b.set(d('canli', id), q); q.groups.forEach(g => b.set(d('canliNow', g), { id, no: q.no, text: q.text, typ: q.typ, st: 'open', at: q.at })); b.set(d('canliCfg', 'now'), { id }); await within(b.commit()); },
    async cnEnd(id, q, sols) { const b = F.writeBatch(db); b.update(d('canli', id), { st: 'done', sols, doneAt: now() }); for (const g of q.groups) { const x = await F.getDoc(d('canliNow', g)); if (x.exists() && x.data().id === id) b.update(d('canliNow', g), { st: 'done' }); } await within(b.commit()); },
    async cnDel(id, q) { for (const t of ['canliImg', 'canliSub', 'canliChk']) await wipe(await refsOf(t, F.where('q', '==', id))); const b = F.writeBatch(db); b.delete(d('canli', id)); b.delete(d('canliKey', id)); for (const g of q.groups) { const x = await F.getDoc(d('canliNow', g)); if (x.exists() && x.data().id === id) b.delete(d('canliNow', g)); } await within(b.commit()); },
    cnList: async n => (await F.getDocs(F.query(c('canli'), F.orderBy('at', 'desc'), F.limit(n)))).docs.map(x => ({ id: x.id, ...x.data() })),
    async cnGet(col, id) { const x = await within(F.getDoc(d(col, id))); return x.exists() ? { id: x.id, ...x.data() } : null; },
    cnSet: (col, id, v) => within(F.setDoc(d(col, id), v)),
    cnWatch: (col, id, cb) => F.onSnapshot(d(col, id), x => cb(x.exists() ? { id: x.id, ...x.data() } : null), e => console.warn('canlı', e.code)),
    cnWatchQ: (col, id, cb) => F.onSnapshot(F.query(c(col), F.where('q', '==', id)), s => cb(s.docs.map(x => ({ id: x.id, ...x.data() }))), e => console.warn('canlı', e.code)),
    async cnSend(id, imgs) { const k = id + '__' + me.username, at = now(), b = F.writeBatch(db); b.set(d('canliSub', k), { q: id, u: me.username, name: me.name, group: me.group, at }); b.set(d('canliImg', k), { q: id, u: me.username, d: imgs, at }); await within(b.commit(), 60000); },
    cnGrade: (k, p) => within(F.updateDoc(d('canliSub', k), p)),
    async cnMine() { const [a, b] = await Promise.all([list('canliSub', F.where('u', '==', me.username)), list('canli', F.where('groups', 'array-contains', me.group))]); return { subs: a, qs: b }; },
    async cnUse(m, u) { await F.setDoc(d('canliUse', m), { n: F.increment(u.n || 0), usd: F.increment(u.usd || 0) }, { merge: true }); },
    async cnPurge(days) { const lim = now() - days * 864e5, A = await list('canliSub', F.where('okAt', '<', lim), F.where('okAt', '>', lim - 120 * 864e5)); for (const x of A.filter(x => x.ok && !x.gone)) { const b = F.writeBatch(db); b.delete(d('canliImg', x.id)); b.update(d('canliSub', x.id), { gone: true }); await b.commit(); } },
    cnToken: async () => auth.currentUser ? auth.currentUser.getIdToken() : null,
    // --- cihazlar və giriş jurnalı
    listDevices: () => list('devices'),
    listLogs: () => list('logs'),
    async resetDevices(u) { await F.deleteDoc(d('devices', u)); await F.setDoc(d('logs', u), { seen: now() }, { merge: true }); },
    clearAlert: (u) => F.setDoc(d('logs', u), { seen: now() }, { merge: true }),
  };
}

// ================= DEMO (bu kompüterdə, buludsuz) =================
function demoImpl() {
  const L = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('kpdemo_' + k) || 'null'); localStorage.setItem('kpdemo_' + k, JSON.stringify(v)); } catch (e) { } };
  const T = (n) => L(n) || {};
  const put = (n, id, v) => { const t = T(n); t[id] = v; L(n, t); };
  const del = (n, id) => { const t = T(n); delete t[id]; L(n, t); };
  const all = (n) => Object.entries(T(n)).map(([id, v]) => ({ id, ...v }));
  const wait = (ms = 120) => new Promise(r => setTimeout(r, ms));
  if (!L('seeded')) {
    L('groups', { g1: { name: 'Qrup A (şənbə 10:00)', order: 1 }, g2: { name: 'Qrup B (bazar 14:00)', order: 2 } });
    L('students', { demo: { name: 'Demo Şagird', group: 'g1', pw: '123456', active: true, created: now() } });
    if (window.DEMO_K) {
      const k = window.DEMO_K;
      L('konspekts', { [k.id]: { title: k.title, sub: k.sub, secCount: k.secs.length, published: true, groups: ['g1'], order: 1, updated: now() } });
      L('konspektData', { [k.id]: k });
    }
    L('seeded', 1);
  }
  let cb = () => {}, me = null;
  const emit = () => { const s = L('session'); if (!s) { me = null; return cb(null); }
    if (s.role === 'admin') { me = { role: 'admin', name: 'Rəhman Şərifov', email: 'muellim@demo' }; return cb(me); }
    const st = T('students')[s.username]; if (!st || !st.active) { L('session', null); return cb(null, 'Hesabınız müəllim tərəfindən dayandırılıb.'); }
    me = { role: 'student', username: s.username, ...st }; delete me.pw; cb(me); };
  const gate = async (u) => deviceGate(async () => T('devices')[u], async (id, v) => { const o = T('devices')[u] || { d: {} }; o.d[id] = v; put('devices', u, o); },
    async () => T('logs')[u], async (v) => put('logs', u, { ...T('logs')[u], ...v }));
  return {
    onUser(f) { cb = f; setTimeout(emit, 50); },
    async loginStudent(u, pw) { await wait(); u = slugUser(u); const s = T('students')[u]; if (!s) throw err('Belə istifadəçi adı yoxdur.'); if (s.pw !== pw) throw err('İstifadəçi adı və ya şifrə səhvdir.'); if (!await gate(u)) throw err(DEV_MSG); L('session', { role: 'student', username: u }); emit(); },
    async loginAdmin(e, pw) { await wait(); if (e.trim() !== 'muellim@demo' || pw !== '123456') throw err('E-poçt və ya şifrə səhvdir.'); L('session', { role: 'admin' }); emit(); },
    async logout() { L('session', null); emit(); },
    listGroups: async () => all('groups').filter(g => me?.role !== 'student' || g.id === me.group),
    saveGroup: async (g) => put('groups', g.id, { ...T('groups')[g.id], name: g.name, order: g.order ?? now() }),
    delGroup: async (id) => del('groups', id),
    listStudents: async () => (await wait(), all('students')),
    async createStudent({ name, group, username, pw }) { await wait(60); username = slugUser(username); if (!username) throw err('İstifadəçi adı boşdur.'); if (T('students')[username]) throw err(`“${username}” adı artıq var.`); if (all('sinaqAtt').some(a => a.u === username)) throw err(OLD); put('students', username, { name, group, pw, active: true, created: now() }); return username; },
    updateStudent: async (u, p) => put('students', u, { ...T('students')[u], ...p }),
    resetPassword: async (u, pw) => put('students', u, { ...T('students')[u], pw }),
    deleteStudent: async (u) => { ['sinaqImg', 'sinaqAtt', 'canliImg', 'canliSub', 'canliChk'].forEach(t => all(t).filter(x => x.u === u).forEach(x => del(t, x.id))); del('students', u); del('progress', u); del('devices', u); del('logs', u); },
    listKonspekts: async () => all('konspekts'),
    myKonspekts: async () => (await wait(), all('konspekts').filter(k => k.published)),
    getKonspekt: async (id) => { await wait(); const k = T('konspektData')[id]; if (!k) throw err('Konspekt tapılmadı.'); return me?.role === 'admin' && !k.bank && T('konspektBank')[id] ? { ...k, bank: T('konspektBank')[id] } : k; },
    getBank: async (id) => { const m = T('konspekts')[id]; return m && (m.groups || []).includes(me.group) && (m.bankGroups || []).includes(me.group) ? T('konspektBank')[id] || null : null; },
    splitBank: async (m) => { const S = splitK(T('konspektData')[m.id] || {}); if (S.bank) { put('konspektBank', m.id, S.bank); put('konspektData', m.id, S.k); } put('konspekts', m.id, { ...T('konspekts')[m.id], bsp: m.updated ?? 0 }); },
    saveKonspekt: async (meta, data) => { put('konspekts', meta.id, { ...T('konspekts')[meta.id], ...meta, ...(data ? { bsp: meta.updated ?? 0 } : {}) }); if (data) { const S = splitK(data); put('konspektData', meta.id, S.k); S.bank ? put('konspektBank', meta.id, S.bank) : del('konspektBank', meta.id); } },
    updateKonspekt: async (id, p) => put('konspekts', id, { ...T('konspekts')[id], ...p }),
    delKonspekt: async (id) => { del('konspekts', id); del('konspektData', id); del('konspektBank', id); },
    getProgress: async () => T('progress')[me.username] || {},
    saveProgress: async (kid, p) => { const o = T('progress')[me.username] || { k: {} }; o.k = { ...o.k, [kid]: { ...p, t: now() } }; o.seen = now(); o.name = me.name; put('progress', me.username, o); },
    setNy: async y => { const o = T('progress')[me.username] || { k: {} }; put('progress', me.username, { ...o, ny: y, name: me.name }); },
    saveBank: async (kid, m) => { const o = T('progress')[me.username] || { k: {} }; o.bk = { ...o.bk, [kid]: { ...o.bk?.[kid], ...m } }; o.seen = now(); o.name = me.name; put('progress', me.username, o); },
    listProgress: async () => all('progress').map(cleanProg),
    // --- sınaqlar
    listSinaq: async () => all('sinaqlar').filter(m => me?.role !== 'student' || (m.groups || []).includes(me.group) || (m.review || []).includes(me.group) || (m.pg || []).includes(me.group)),
    sinaqMeta: async (id) => { const m = T('sinaqlar')[id]; return m ? { id, ...m } : null; },
    listRanks: async () => all('sinaqRank'),
    getSinaqQ: async (id) => { await wait(); const x = T('sinaqQ')[id]; if (!x) throw err('Sınaq tapılmadı.'); return x; },
    getSinaqKey: async (id) => T('sinaqKey')[id] || null,
    skew: () => +(L('skew') || 0),
    getSinaqSol: async (id) => T('sinaqSol')[id] || {},
    saveSinaq: async (meta, q, key) => { const S = splitQ(q); put('sinaqlar', meta.id, { ...T('sinaqlar')[meta.id], ...meta, split: meta.updated, chk: meta.updated }); put('sinaqChk', meta.id, chkOf(key)); put('sinaqQ', meta.id, S.q); if (hasSol(q)) put('sinaqSol', meta.id, S.sol); put('sinaqKey', meta.id, key); },
    splitSinaq: async (m) => { const q = T('sinaqQ')[m.id]; if (!q) return; if (hasSol(q)) { const S = splitQ(q); put('sinaqSol', m.id, S.sol); put('sinaqQ', m.id, S.q); } put('sinaqlar', m.id, { ...T('sinaqlar')[m.id], split: m.updated ?? 0 }); },
    chkSinaq: async (m) => { const k = T('sinaqKey')[m.id]; if (!k) return; put('sinaqChk', m.id, chkOf(k)); put('sinaqlar', m.id, { ...T('sinaqlar')[m.id], chk: m.updated ?? 0 }); },
    // demo: firestore.rules-dakı sayğacın eynisi
    chkGe: async (id, t, x) => { const a = T('sinaqAtt')[id + '__' + me.username], C = T('sinaqChk')[id]; if (!a || !C || !(a.sub || now() > a.start + (a.dur + 3) * 60e3)) return false; let n = 0; if (t === 'd') { for (let i = 1; i <= 22; i++) if (a.a[i] !== undefined && a.a[i] === C.m[i]) n++; } else for (let i = 23; i <= 30; i++) { const v = a.a[i]; if (C.t[i] ? v && typeof v === 'object' && [1, 2, 3, 4, 5, 6].every(r => (v[r] || '') === (C.t[i][r] || '')) : typeof v === 'string' && (C.o[i] || []).includes(v.toLowerCase().replace(/,/g, '.').replace(/\s+/g, ''))) n++; } return n >= x; },
    updateSinaq: async (id, p) => put('sinaqlar', id, { ...T('sinaqlar')[id], ...gts(p) }),
    delSinaq: async (id) => { ['sinaqImg', 'sinaqAtt'].forEach(t => all(t).filter(x => x.s === id).forEach(x => del(t, x.id))); all('canliChk').filter(x => x.q === 'sx_' + id).forEach(x => del('canliChk', x.id)); del('sinaqChk', id); del('sinaqRank', id); del('sinaqlar', id); del('sinaqQ', id); del('sinaqKey', id); del('sinaqSol', id); },
    getAtt: async (id, u) => { const a = T('sinaqAtt')[id + '__' + (u || me.username)]; return a ? cleanAtt(a) : null; },
    startAtt: async (id, dur, o) => { const a = { s: id, u: me.username, name: me.name, group: me.group, dur, o, a: {}, sub: false, start: now(), last: now() }; put('sinaqAtt', id + '__' + me.username, a); return a; },
    pingAtt: async (id) => { const k = id + '__' + me.username, a = T('sinaqAtt')[k]; if (a.sub || now() > a.start + (a.dur + 3) * 60e3) throw err('Vaxt bitib.'); a.last = now(); put('sinaqAtt', k, a); return cleanAtt(a); },
    saveAns: async (id, patch, qt) => { const k = id + '__' + me.username, a = T('sinaqAtt')[k]; if (a.sub || now() > a.start + (a.dur + 3) * 60e3) throw err('Vaxt bitib.'); a.a = { ...a.a, ...patch }; if (qt) a.qt = qt; put('sinaqAtt', k, a); },
    lateAtt: async (id, late) => { const k = id + '__' + me.username, a = T('sinaqAtt')[k]; if (a.sub || a.late || now() <= a.start + (a.dur + 3) * 60e3) throw err('Olmaz.'); put('sinaqAtt', k, { ...a, late, lateAt: now() }); },
    submitAtt: async (id, patch = {}, qt) => { const k = id + '__' + me.username, a = T('sinaqAtt')[k]; if (a.sub || now() > a.start + (a.dur + 3) * 60e3) throw err('Vaxt bitib.'); a.a = { ...a.a, ...patch }; if (qt) a.qt = qt; a.sub = true; a.subAt = now(); put('sinaqAtt', k, a); },
    markLeave: async (id, p) => { const k = id + '__' + me.username; put('sinaqAtt', k, { ...T('sinaqAtt')[k], ...p }); },
    endAtt: async (id, u) => put('sinaqAtt', id + '__' + u, { ...T('sinaqAtt')[id + '__' + u], sub: true, subAt: now() }),
    listAtt: async (id) => all('sinaqAtt').filter(a => a.s === id).map(cleanAtt),
    listAttU: async (u) => all('sinaqAtt').filter(a => a.u === u).map(cleanAtt),
    listAttNew: async (n) => all('sinaqAtt').map(cleanAtt).sort((x, y) => y.start - x.start).slice(0, n),
    watchTeach(cb) { const f = () => cb(all('konspekts').filter(k => k.published && k.live?.on).map(k => ({ id: k.id, live: k.live }))); f(); const t = setInterval(f, 700); return () => clearInterval(t); },
    sendTeach: async a => { const o = T('progress')[me.username] || { k: {} }; put('progress', me.username, { ...o, live: a, name: me.name }); },
    watchTeachAns(sid, cb) { const f = () => cb(all('progress').filter(p => p.live?.s === sid).map(p => ({ id: p.id, ...p.live }))); f(); const t = setInterval(f, 700); return () => clearInterval(t); },
    watchLive(cb) { const f = () => cb(all('sinaqAtt').map(cleanAtt).filter(a => a.start > now() - 5 * 36e5 || a.lateAt > now() - 14 * 864e5)); f(); const t = setInterval(f, 2000); return () => clearInterval(t); },
    attCount: async (id) => { const A = all('sinaqAtt').filter(a => a.s === id); return { n: A.length, s: A.filter(a => a.sub).length }; },
    listAllAtt: async () => all('sinaqAtt').map(cleanAtt),
    imgStat: async () => { const A = all('sinaqImg'); return { n: A.length, b: A.reduce((x, y) => x + String(y.d || '').length, 0) }; },
    gradeAtt: async (id, u, p) => put('sinaqAtt', id + '__' + u, { ...T('sinaqAtt')[id + '__' + u], ...p }),
    delAtt: async (id, u) => { all('sinaqImg').filter(x => x.s === id && x.u === u).forEach(x => del('sinaqImg', x.id)); del('sinaqAtt', id + '__' + u); },
    addImg: async (id, q, data) => { await wait(300); const iid = 'i' + now().toString(36) + Math.random().toString(36).slice(2, 6); put('sinaqImg', iid, { s: id, u: me.username, q, d: data, t: now() }); return iid; },
    delImg: async (iid) => del('sinaqImg', iid),
    getRank: async (id) => T('sinaqRank')[id] || null,
    setRank: async (id, r) => put('sinaqRank', id, r),
    paperAtt: async (id, L, at) => { L.forEach(x => put('sinaqAtt', id + '__' + x.u, { s: id, u: x.u, name: x.name, group: x.group || '', dur: 60, o: null, a: x.a, g: x.g || {}, sub: true, ok: !!x.ok, paper: true, ...(x.tot != null ? { tot: x.tot } : {}), ...(x.b != null ? { b: x.b } : {}), start: at, last: at, subAt: at, okAt: now() })); },
    purgeImgs: async (days) => { const lim = now() - days * 864e5; let n = 0; all('sinaqAtt').filter(x => x.ok && x.okAt && x.okAt < lim && !x.purged).forEach(x => { all('sinaqImg').filter(i => i.s === x.s && i.u === x.u).forEach(i => { del('sinaqImg', i.id); n++; }); put('sinaqAtt', x.s + '__' + x.u, { ...x, purged: true }); }); return n; },
    listImg: async (id, u) => all('sinaqImg').filter(x => x.s === id && x.u === (u || me.username)).map(cleanImg),
    listDevices: async () => all('devices'),
    cnNew: async (id, q) => { put('canli', id, q); q.groups.forEach(g => put('canliNow', g, { id, no: q.no, text: q.text, typ: q.typ, st: 'open', at: q.at })); put('canliCfg', 'now', { id }); },
    cnEnd: async (id, q, sols) => { put('canli', id, { ...T('canli')[id], st: 'done', sols, doneAt: now() }); q.groups.forEach(g => { const x = T('canliNow')[g]; if (x?.id === id) put('canliNow', g, { ...x, st: 'done' }); }); },
    cnDel: async (id, q) => { ['canliImg', 'canliSub', 'canliChk'].forEach(t => all(t).filter(x => x.q === id).forEach(x => del(t, x.id))); del('canli', id); del('canliKey', id); q.groups.forEach(g => { if (T('canliNow')[g]?.id === id) del('canliNow', g); }); },
    cnList: async n => all('canli').sort((a, b) => b.at - a.at).slice(0, n),
    cnGet: async (col, id) => { const x = T(col)[id]; return x ? { id, ...x } : null; },
    cnSet: async (col, id, v) => put(col, id, v),
    cnWatch: (col, id, cb) => { let s; const f = () => { const x = T(col)[id], z = JSON.stringify(x); if (z === s && s !== undefined) return; if (s === undefined || z !== s) { s = z ?? ''; cb(x ? { id, ...x } : null); } }; f(); const t = setInterval(f, 700); return () => clearInterval(t); },
    cnWatchQ: (col, id, cb) => { let s; const f = () => { const x = all(col).filter(y => y.q === id), z = JSON.stringify(x); if (z !== s) { s = z; cb(x); } }; f(); const t = setInterval(f, 700); return () => clearInterval(t); },
    cnSend: async (id, imgs) => { await wait(300); const k = id + '__' + me.username, at = now(); put('canliImg', k, { q: id, u: me.username, d: imgs, at }); put('canliSub', k, { q: id, u: me.username, name: me.name, group: me.group, at }); },
    cnGrade: async (k, p) => put('canliSub', k, { ...T('canliSub')[k], ...p }),
    cnMine: async () => ({ subs: all('canliSub').filter(x => x.u === me.username), qs: all('canli').filter(x => x.groups.includes(me.group)) }),
    cnUse: async (m, u) => { const x = T('canliUse')[m] || { n: 0, usd: 0 }; put('canliUse', m, { n: x.n + (u.n || 0), usd: x.usd + (u.usd || 0) }); },
    cnPurge: async days => { const lim = now() - days * 864e5; all('canliSub').filter(x => x.ok && x.okAt < lim && !x.gone).forEach(({ id, ...x }) => { del('canliImg', id); put('canliSub', id, { ...x, gone: true }); }); },
    cnToken: async () => 'demo',
    listLogs: async () => all('logs'),
    resetDevices: async (u) => { del('devices', u); put('logs', u, { ...T('logs')[u], seen: now() }); },
    clearAlert: async (u) => put('logs', u, { ...T('logs')[u], seen: now() }),
  };
}

async function loadDemo() { if (window.DEMO_K) return; await new Promise(r => { const t = document.createElement('script'); t.src = 'demo.js'; t.onload = t.onerror = r; document.head.append(t); }); }
// ---------- oxunuş qənaəti: eyni siyahı qısa müddət təkrar serverdən istənmir; yazı olanda yalnız aid siyahı silinir ----------
function cached(a) {
  const M = new Map(), MIN = 60e3;
  // [siyahı, neçə dəqiqə yadda qalır] — yalnız müəllimin dəyişdiyi siyahılar bir az uzun
  const TTL = { listStudents: 3, listGroups: 5, listKonspekts: 2, myKonspekts: 2, listSinaq: 2, listRanks: 2, listDevices: 1, listLogs: 1, listProgress: 1, listAtt: 1, listAttU: 1, listAttNew: 1 };
  const clr = (...ks) => { if (!ks.length) return M.clear(); for (const k of [...M.keys()]) if (ks.includes(k.split('|')[0])) M.delete(k); };
  for (const k of Object.keys(TTL)) {
    const f = a[k].bind(a), ttl = TTL[k] * MIN;
    a[k] = async (id, fresh) => { const key = k + '|' + (id ?? ''), h = M.get(key); if (h && !fresh && now() - h.t < ttl) return structuredClone(await h.p); const p = f(id); M.set(key, { t: now(), p }); try { return structuredClone(await p); } catch (e) { M.delete(key); throw e; } };
  }
  // tək sınağın məlumatı: siyahı yaddadırsa ordan, yoxdursa yalnız bir sənəd
  { const f = a.sinaqMeta.bind(a); a.sinaqMeta = async id => { const h = M.get('listSinaq|'); if (h && now() - h.t < TTL.listSinaq * MIN) { const m = (await h.p.catch(() => [])).find(x => x.id === id); if (m) return structuredClone(m); } return f(id); }; }
  const ATT = ['listAtt', 'listAttU', 'listAttNew'], ST = ['listStudents'], KN = ['listKonspekts', 'myKonspekts'], SN = ['listSinaq'], DV = ['listDevices', 'listLogs'];
  const W = { loginStudent: [], loginAdmin: [], logout: [], saveGroup: ['listGroups'], delGroup: ['listGroups'], createStudent: ST, updateStudent: ST, resetPassword: ST, deleteStudent: [], saveKonspekt: KN, splitBank: KN, updateKonspekt: ['myKonspekts'], delKonspekt: KN, saveSinaq: [null], splitSinaq: SN, chkSinaq: SN, updateSinaq: [null], delSinaq: [], startAtt: ATT, submitAtt: ATT, lateAtt: ATT, gradeAtt: ATT, endAtt: ATT, paperAtt: ATT, delAtt: ATT, purgeImgs: ATT, resetDevices: DV, clearAlert: DV, setRank: ['listRanks'] };
  for (const [k, c] of Object.entries(W)) {
    const f = a[k]; a[k] = async function (...x) { clr(...c); try { return await f.apply(a, x); } finally { clr(...c); } };
  }
  // ayar dəyişəndə bütün siyahını yenidən oxumaq əvəzinə yaddakı nüsxə düzəldilir
  const fix = (k, L, id, p) => { const f = a[k]; a[k] = async function (...x) { let ok = false; try { const r = await f.apply(a, x); ok = true; return r; } finally { const h = M.get(L + '|'); if (h) { if (!ok) M.delete(L + '|'); else { const i = id(x), v = p(x); h.p = h.p.then(l => l.some(m => m.id === i) ? l.map(m => m.id === i ? { ...m, ...v } : m) : [...l, { id: i, ...v }]); h.p.catch(() => M.delete(L + '|')); } } } }; };
  fix('updateSinaq', 'listSinaq', x => x[0], x => gts(x[1]));
  fix('updateKonspekt', 'listKonspekts', x => x[0], x => x[1]);
  fix('saveSinaq', 'listSinaq', x => x[0].id, x => ({ ...x[0], split: x[0].updated, chk: x[0].updated }));
  return a;
}
// ana səhifə Firebase-i gözləmədən açılsın deyə: hazır olana qədər çağırışlar növbədə durur, sonra birbaşa gedir
let IMPL = null; const implP = (DEMO ? loadDemo().then(demoImpl) : firebaseImpl()).then(a => IMPL = cached(a)); implP.catch(() => { });
export const apiReady = implP;
export const api = new Proxy({}, { get: (_, k) => IMPL ? IMPL[k] : k === 'then' ? undefined : (...x) => implP.then(a => a[k]?.(...x)) });
