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
export const randPw = () => String(100000 + Math.floor(Math.random() * 900000));
const err = (m) => { const e = new Error(m); e.az = true; return e; };


// ---------- təmizləmə: şagirdin yazdığı hər şey ekrana çıxmazdan əvvəl yoxlanır ----------
const num = (v, d = 0) => typeof v === 'number' && Number.isFinite(v) ? v : d;
const IMG_OK = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const cleanAtt = a => ({ ...a, name: String(a.name ?? '').slice(0, 80), dur: num(a.dur, 60), lv: Math.max(0, Math.floor(num(a.lv))), start: num(a.start), last: num(a.last), subAt: num(a.subAt) || undefined, okAt: num(a.okAt) || undefined, lateAt: num(a.lateAt) || undefined, sub: a.sub === true, a: a.a && typeof a.a === 'object' ? a.a : {}, late: a.late && typeof a.late === 'object' ? a.late : undefined });
const cleanImg = x => ({ ...x, d: typeof x.d === 'string' && IMG_OK.test(x.d) ? x.d : '' });
const cleanProg = x => ({ ...x, seen: num(x.seen), k: Object.fromEntries(Object.entries(x.k && typeof x.k === 'object' ? x.k : {}).map(([k, v]) => [k, { done: Array.isArray(v?.done) ? v.done : [], best: typeof v?.best === 'number' ? v.best : null, t: num(v?.t) }])) });
// həllər suallardan ayrı saxlanır: şagird onları yalnız müəllim cavabları açanda oxuya bilir
const hasSol = q => q.some(x => x.sol || x.py);
const splitQ = q => ({ q: q.map(({ sol, py, ...r }) => r), sol: Object.fromEntries(q.filter(x => x.sol || x.py).map(x => [x.n, { ...(x.sol ? { sol: x.sol } : {}), ...(x.py ? { py: x.py } : {}) }])) });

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
  if (devs[dv.id]) await putDev(dv.id, { ...devs[dv.id], label: dv.label, last: now() });
  else if (Object.keys(devs).length < DEV_LIMIT) await putDev(dv.id, { label: dv.label, first: now(), last: now() });
  else ok = false;
  const e = L.e || [], p = e[e.length - 1];
  if (!ok || !p || p.id !== dv.id || !p.ok || now() - p.t > 30 * 60e3) {
    e.push({ t: now(), id: dv.id, label: dv.label, ok });
    await putLog({ e: e.slice(-40), ...(ok ? {} : { alert: now() }) });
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
  let me = null;
  const ms = v => v?.toMillis ? v.toMillis() : v;
  const attOut = a => cleanAtt({ ...a, start: ms(a.start), last: ms(a.last), subAt: ms(a.subAt), okAt: ms(a.okAt), lateAt: ms(a.lateAt) });
  let SKEW = 0; // server saatı − telefon saatı
  return {
    onUser(cb) {
      A.onAuthStateChanged(auth, async u => {
        if (!u) { me = null; return cb(null); }
        try {
          if ((await F.getDoc(d('admins', u.uid))).exists()) { me = { role: 'admin', uid: u.uid, email: u.email, name: 'Rəhman Şərifov' }; return cb(me); }
          const m = await F.getDoc(d('uids', u.uid));
          if (!m.exists()) { await A.signOut(auth); return cb(null, 'Bu hesab aktiv deyil.'); }
          const username = m.data().username, s = await F.getDoc(d('students', username));
          if (!s.exists() || !s.data().active) { await A.signOut(auth); return cb(null, 'Hesabınız müəllim tərəfindən dayandırılıb.'); }
          const ok = await deviceGate(async () => (await F.getDoc(d('devices', username))).data(), (id, v) => F.setDoc(d('devices', username), { d: { [id]: v } }, { merge: true }),
            async () => (await F.getDoc(d('logs', username))).data(), v => F.setDoc(d('logs', username), v, { merge: true }));
          if (!ok) { await A.signOut(auth); return cb(null, DEV_MSG); }
          // server saatı: telefonun saatı səhv olsa da sınaq vaxtı düzgün hesablansın
          try { const t0 = now(); await within(F.setDoc(d('devices', username), { ts: F.serverTimestamp() }, { merge: true }), 8000); const t1 = now(), x = (await F.getDoc(d('devices', username))).data(); if (x?.ts) SKEW = ms(x.ts) - (t0 + t1) / 2; } catch (e) { }
          me = { role: 'student', uid: u.uid, username, ...s.data() }; delete me.pw; cb(me);
        } catch (e) { cb(null, azAuthError(e).message); }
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
    // --- qruplar
    listGroups: () => list('groups'),
    saveGroup: (g) => within(F.setDoc(d('groups', g.id), { name: g.name, order: g.order ?? now() }, { merge: true })),
    delGroup: (id) => F.deleteDoc(d('groups', id)),
    // --- şagirdlər
    listStudents: () => list('students'),
    async createStudent({ name, group, username, pw }) {
      username = slugUser(username);
      if (!username) throw err('İstifadəçi adı boşdur.');
      if ((await F.getDoc(d('logins', username))).exists()) throw err(`“${username}” adı artıq var.`);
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
      await u.done();
    },
    async deleteStudent(username) {
      const s = (await F.getDoc(d('students', username))).data();
      const b = F.writeBatch(db);
      b.delete(d('students', username)); b.delete(d('logins', username)); b.delete(d('progress', username)); b.delete(d('devices', username)); b.delete(d('logs', username));
      if (s?.uid) b.delete(d('uids', s.uid));
      await b.commit();
    },
    // --- konspektlər
    listKonspekts: () => list('konspekts'),
    myKonspekts: () => list('konspekts', F.where('published', '==', true)),
    async getKonspekt(id) {
      // internet yoxdursa, telefonda saxlanmış nüsxəni aç
      try {
        const x = await within(F.getDoc(d('konspektData', id)), 15000); if (!x.exists()) throw err('Konspekt tapılmadı.');
        try { localStorage.setItem('kpk_' + id, x.data().json); } catch (e) { }
        return JSON.parse(x.data().json);
      } catch (e) { let c = null; try { c = localStorage.getItem('kpk_' + id); } catch (_) { } if (c) return JSON.parse(c); throw azAuthError(e); }
    },
    async saveKonspekt(meta, data) {
      const b = F.writeBatch(db);
      b.set(d('konspekts', meta.id), meta, { merge: true });
      if (data) b.set(d('konspektData', meta.id), { json: JSON.stringify(data) });
      await within(b.commit(), 30000);
    },
    updateKonspekt: (id, patch) => within(F.updateDoc(d('konspekts', id), patch)),
    async delKonspekt(id) { const b = F.writeBatch(db); b.delete(d('konspekts', id)); b.delete(d('konspektData', id)); await b.commit(); },
    // --- irəliləyiş
    async getProgress() { const x = await F.getDoc(d('progress', me.username)); return x.exists() ? x.data() : {}; },
    saveProgress: (kid, p) => F.setDoc(d('progress', me.username), { k: { [kid]: { ...p, t: now() } }, seen: now(), name: me.name }, { merge: true }),
    listProgress: () => list('progress').then(a => a.map(cleanProg)),
    // --- sınaqlar
    listSinaq: () => list('sinaqlar'),
    async getSinaqQ(id) { const x = await within(F.getDoc(d('sinaqQ', id))); if (!x.exists()) throw err('Sınaq tapılmadı.'); return JSON.parse(x.data().json); },
    async getSinaqKey(id) { try { const x = await within(F.getDoc(d('sinaqKey', id))); return x.exists() ? JSON.parse(x.data().json) : null; } catch (e) { return null; } },
    skew: () => SKEW,
    async getSinaqSol(id) { const x = await within(F.getDoc(d('sinaqSol', id))); return x.exists() ? JSON.parse(x.data().json) : {}; },
    async saveSinaq(meta, q, key) { const b = F.writeBatch(db), S = splitQ(q); b.set(d('sinaqlar', meta.id), { ...meta, split: meta.updated }, { merge: true }); b.set(d('sinaqQ', meta.id), { json: JSON.stringify(S.q) }); if (hasSol(q)) b.set(d('sinaqSol', meta.id), { json: JSON.stringify(S.sol) }); b.set(d('sinaqKey', meta.id), { json: JSON.stringify(key) }); await within(b.commit(), 30000); },
    // köhnə sınaq: həlləri sual faylından çıxarıb qorunan yerə köçür
    async splitSinaq(m) { const x = await within(F.getDoc(d('sinaqQ', m.id))); if (!x.exists()) return; const q = JSON.parse(x.data().json), b = F.writeBatch(db); if (hasSol(q)) { const S = splitQ(q); b.set(d('sinaqSol', m.id), { json: JSON.stringify(S.sol) }); b.set(d('sinaqQ', m.id), { json: JSON.stringify(S.q) }); } b.update(d('sinaqlar', m.id), { split: m.updated ?? 0 }); await within(b.commit(), 30000); },
    updateSinaq: (id, p) => within(F.updateDoc(d('sinaqlar', id), p)),
    async delSinaq(id) { const b = F.writeBatch(db); ['sinaqlar', 'sinaqQ', 'sinaqKey', 'sinaqSol'].forEach(c => b.delete(d(c, id))); await b.commit(); },
    async getAtt(id, u) { const x = await within(F.getDoc(d('sinaqAtt', id + '__' + (u || me.username)))); return x.exists() ? attOut(x.data()) : null; },
    async startAtt(id, dur, o) { await within(F.setDoc(d('sinaqAtt', id + '__' + me.username), { s: id, u: me.username, name: me.name, group: me.group, dur, o, a: {}, sub: false, start: F.serverTimestamp(), last: F.serverTimestamp() })); return this.getAtt(id); },
    async pingAtt(id) { const t0 = now(); await within(F.updateDoc(d('sinaqAtt', id + '__' + me.username), { last: F.serverTimestamp() })); const t1 = now(), a = await this.getAtt(id); SKEW = a.last - (t0 + t1) / 2; return a; },
    saveAns: (id, patch) => F.updateDoc(d('sinaqAtt', id + '__' + me.username), Object.fromEntries(Object.entries(patch).map(([k, v]) => ['a.' + k, v]))),
    // cavablar və təhvil bir yazıda gedir: ya hamısı çatır, ya heç biri
    submitAtt: (id, patch = {}) => F.updateDoc(d('sinaqAtt', id + '__' + me.username), { ...Object.fromEntries(Object.entries(patch).map(([k, v]) => ['a.' + k, v])), sub: true, subAt: F.serverTimestamp() }),
    lateAtt: (id, late) => within(F.updateDoc(d('sinaqAtt', id + '__' + me.username), { late, lateAt: F.serverTimestamp() })),
    markLeave: (id, n) => F.updateDoc(d('sinaqAtt', id + '__' + me.username), { lv: n }),
    listAtt: (id) => list('sinaqAtt', F.where('s', '==', id)).then(a => a.map(attOut)),
    listAttU: (u) => list('sinaqAtt', F.where('u', '==', u)).then(a => a.map(attOut)),
    listLive: () => list('sinaqAtt', F.where('sub', '==', false)).then(a => a.map(attOut)),
    gradeAtt: (id, u, p) => within(F.updateDoc(d('sinaqAtt', id + '__' + u), p)),
    async delAtt(id, u) { const im = await list('sinaqImg', F.where('s', '==', id), F.where('u', '==', u)); const b = F.writeBatch(db); im.forEach(x => b.delete(d('sinaqImg', x.id))); b.delete(d('sinaqAtt', id + '__' + u)); await b.commit(); },
    async addImg(id, q, data) { const r = F.doc(c('sinaqImg')); await within(F.setDoc(r, { s: id, u: me.username, q, d: data, t: now() }), 40000); return r.id; },
    delImg: (iid) => within(F.deleteDoc(d('sinaqImg', iid))),
    async getRank(id) { try { const x = await within(F.getDoc(d('sinaqRank', id))); return x.exists() ? x.data() : null; } catch (e) { return null; } },
    setRank: (id, r) => within(F.setDoc(d('sinaqRank', id), r)),
    async purgeImgs(days) { const lim = now() - days * 864e5, A = await list('sinaqAtt', F.where('ok', '==', true)); let n = 0; for (const x of A.map(attOut).filter(x => x.okAt && x.okAt < lim && !x.purged)) { const im = await list('sinaqImg', F.where('s', '==', x.s), F.where('u', '==', x.u)); const b = F.writeBatch(db); im.forEach(i => b.delete(d('sinaqImg', i.id))); b.update(d('sinaqAtt', x.s + '__' + x.u), { purged: true }); await b.commit(); n += im.length; } return n; },
    listImg: (id, u) => list('sinaqImg', F.where('s', '==', id), F.where('u', '==', u || me.username)).then(a => a.map(cleanImg)),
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
    listGroups: async () => all('groups'),
    saveGroup: async (g) => put('groups', g.id, { ...T('groups')[g.id], name: g.name, order: g.order ?? now() }),
    delGroup: async (id) => del('groups', id),
    listStudents: async () => (await wait(), all('students')),
    async createStudent({ name, group, username, pw }) { await wait(60); username = slugUser(username); if (!username) throw err('İstifadəçi adı boşdur.'); if (T('students')[username]) throw err(`“${username}” adı artıq var.`); put('students', username, { name, group, pw, active: true, created: now() }); return username; },
    updateStudent: async (u, p) => put('students', u, { ...T('students')[u], ...p }),
    resetPassword: async (u, pw) => put('students', u, { ...T('students')[u], pw }),
    deleteStudent: async (u) => { del('students', u); del('progress', u); del('devices', u); del('logs', u); },
    listKonspekts: async () => all('konspekts'),
    myKonspekts: async () => (await wait(), all('konspekts').filter(k => k.published)),
    getKonspekt: async (id) => { await wait(); const k = T('konspektData')[id]; if (!k) throw err('Konspekt tapılmadı.'); return k; },
    saveKonspekt: async (meta, data) => { put('konspekts', meta.id, { ...T('konspekts')[meta.id], ...meta }); if (data) put('konspektData', meta.id, data); },
    updateKonspekt: async (id, p) => put('konspekts', id, { ...T('konspekts')[id], ...p }),
    delKonspekt: async (id) => { del('konspekts', id); del('konspektData', id); },
    getProgress: async () => T('progress')[me.username] || {},
    saveProgress: async (kid, p) => { const o = T('progress')[me.username] || { k: {} }; o.k = { ...o.k, [kid]: { ...p, t: now() } }; o.seen = now(); o.name = me.name; put('progress', me.username, o); },
    listProgress: async () => all('progress').map(cleanProg),
    // --- sınaqlar
    listSinaq: async () => all('sinaqlar'),
    getSinaqQ: async (id) => { await wait(); const x = T('sinaqQ')[id]; if (!x) throw err('Sınaq tapılmadı.'); return x; },
    getSinaqKey: async (id) => T('sinaqKey')[id] || null,
    skew: () => +(L('skew') || 0),
    getSinaqSol: async (id) => T('sinaqSol')[id] || {},
    saveSinaq: async (meta, q, key) => { const S = splitQ(q); put('sinaqlar', meta.id, { ...T('sinaqlar')[meta.id], ...meta, split: meta.updated }); put('sinaqQ', meta.id, S.q); if (hasSol(q)) put('sinaqSol', meta.id, S.sol); put('sinaqKey', meta.id, key); },
    splitSinaq: async (m) => { const q = T('sinaqQ')[m.id]; if (!q) return; if (hasSol(q)) { const S = splitQ(q); put('sinaqSol', m.id, S.sol); put('sinaqQ', m.id, S.q); } put('sinaqlar', m.id, { ...T('sinaqlar')[m.id], split: m.updated ?? 0 }); },
    updateSinaq: async (id, p) => put('sinaqlar', id, { ...T('sinaqlar')[id], ...p }),
    delSinaq: async (id) => { del('sinaqlar', id); del('sinaqQ', id); del('sinaqKey', id); del('sinaqSol', id); },
    getAtt: async (id, u) => { const a = T('sinaqAtt')[id + '__' + (u || me.username)]; return a ? cleanAtt(a) : null; },
    startAtt: async (id, dur, o) => { const a = { s: id, u: me.username, name: me.name, group: me.group, dur, o, a: {}, sub: false, start: now(), last: now() }; put('sinaqAtt', id + '__' + me.username, a); return a; },
    pingAtt: async (id) => { const k = id + '__' + me.username, a = T('sinaqAtt')[k]; if (a.sub || now() > a.start + (a.dur + 3) * 60e3) throw err('Vaxt bitib.'); a.last = now(); put('sinaqAtt', k, a); return cleanAtt(a); },
    saveAns: async (id, patch) => { const k = id + '__' + me.username, a = T('sinaqAtt')[k]; if (a.sub || now() > a.start + (a.dur + 3) * 60e3) throw err('Vaxt bitib.'); a.a = { ...a.a, ...patch }; put('sinaqAtt', k, a); },
    lateAtt: async (id, late) => { const k = id + '__' + me.username, a = T('sinaqAtt')[k]; if (a.sub || a.late || now() <= a.start + (a.dur + 3) * 60e3) throw err('Olmaz.'); put('sinaqAtt', k, { ...a, late, lateAt: now() }); },
    submitAtt: async (id, patch = {}) => { const k = id + '__' + me.username, a = T('sinaqAtt')[k]; if (a.sub || now() > a.start + (a.dur + 3) * 60e3) throw err('Vaxt bitib.'); a.a = { ...a.a, ...patch }; a.sub = true; a.subAt = now(); put('sinaqAtt', k, a); },
    markLeave: async (id, n) => { const k = id + '__' + me.username; put('sinaqAtt', k, { ...T('sinaqAtt')[k], lv: n }); },
    listAtt: async (id) => all('sinaqAtt').filter(a => a.s === id).map(cleanAtt),
    listAttU: async (u) => all('sinaqAtt').filter(a => a.u === u).map(cleanAtt),
    listLive: async () => all('sinaqAtt').filter(a => !a.sub).map(cleanAtt),
    gradeAtt: async (id, u, p) => put('sinaqAtt', id + '__' + u, { ...T('sinaqAtt')[id + '__' + u], ...p }),
    delAtt: async (id, u) => { all('sinaqImg').filter(x => x.s === id && x.u === u).forEach(x => del('sinaqImg', x.id)); del('sinaqAtt', id + '__' + u); },
    addImg: async (id, q, data) => { await wait(300); const iid = 'i' + now().toString(36) + Math.random().toString(36).slice(2, 6); put('sinaqImg', iid, { s: id, u: me.username, q, d: data, t: now() }); return iid; },
    delImg: async (iid) => del('sinaqImg', iid),
    getRank: async (id) => T('sinaqRank')[id] || null,
    setRank: async (id, r) => put('sinaqRank', id, r),
    purgeImgs: async (days) => { const lim = now() - days * 864e5; let n = 0; all('sinaqAtt').filter(x => x.ok && x.okAt && x.okAt < lim && !x.purged).forEach(x => { all('sinaqImg').filter(i => i.s === x.s && i.u === x.u).forEach(i => { del('sinaqImg', i.id); n++; }); put('sinaqAtt', x.s + '__' + x.u, { ...x, purged: true }); }); return n; },
    listImg: async (id, u) => all('sinaqImg').filter(x => x.s === id && x.u === (u || me.username)).map(cleanImg),
    listDevices: async () => all('devices'),
    listLogs: async () => all('logs'),
    resetDevices: async (u) => { del('devices', u); put('logs', u, { ...T('logs')[u], seen: now() }); },
    clearAlert: async (u) => put('logs', u, { ...T('logs')[u], seen: now() }),
  };
}

async function loadDemo() { if (window.DEMO_K) return; await new Promise(r => { const t = document.createElement('script'); t.src = 'demo.js'; t.onload = t.onerror = r; document.head.append(t); }); }
export const api = DEMO ? (await loadDemo(), demoImpl()) : await firebaseImpl();
