// Açıq sualda yalnız ədəd yazılır. İstisna: ədədin yanında sualın öz vahidi varsa («320 səhifə»), cavab yenə düzdür.
// Səhv vahid («40 Mbayt», sual Kbayt soruşur) qəbul olunmur.
const FO = { ə: 'e', ı: 'i', ö: 'o', ü: 'u', ş: 's', ç: 'c', ğ: 'g' };
const low = s => String(s ?? '').toLowerCase().replace(/i\u0307/g, 'i'), fold = s => low(s).replace(/[əıöüşçğ]/g, c => FO[c]);
const U = {}, add = (id, ...L) => L.forEach(x => U[x] = id), S = ['san', 's', 'saniye', 'sn'];
for (const [a, b] of [['', ''], ['k', 'kilo'], ['m', 'meqa'], ['g', 'giqa'], ['t', 'tera']]) {
  add(a + 'bit', a + 'bit', b + 'bit'); add(a + 'bayt', a + 'bayt', b + 'bayt', a + 'byte'); if (a) add(a + 'bayt', a + 'b');
  S.forEach(x => { add(a + 'bit/s', `${a}bit/${x}`, `${b}bit/${x}`); add(a + 'bayt/s', `${a}bayt/${x}`, `${b}bayt/${x}`); });
}
add('san', ...S.filter(x => x !== 's'), 'sec'); add('deq', 'deqiqe', 'deq'); add('saat', 'saat'); add('gun', 'gun'); add('km', 'km', 'kilometr'); add('metr', 'metr'); add('%', '%', 'faiz');
// şəkilçilər: Kbaytdır, saniyəyə, bitlərlə, Mbayt-la
const canon = w => { w = w.replace(/^[-.]+|[-.;:]+$/g, ''); for (let i = 0; i < 4 && w; i++) { if (U[w]) return U[w]; const x = w.replace(/-?(?:dir|dur|lar|ler|dan|den|da|de|la|le|ile|lik|luq|liq|ye|ya|nin|in|un|ni|i|a|e)$/, ''); if (x === w) break; w = x; } return null; };
const GEN = ['eded', 'dene', 'defe'], STOP = /^(ola|olar|olac|olma|olmu|olun|muxt|reqem|umumi|maks|mini|en$|daha|bele|cem|cox|az$)/, W = '[a-z%]+(?:[/-][a-z]+)*', memo = new Map();
// sual nəyi soruşur: u — ölçü vahidi (Kbayt, saniyə…), w — sayılan şey (səhifə, simvol…)
function ask(h) {
  if (memo.has(h)) return memo.get(h);
  const t = fold(String(h ?? '').replace(/<(svg|style)\b[\s\S]*?<\/\1>/g, ' ').replace(/<su[bp]>[\s\S]*?<\/su[bp]>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;|[\u00a0\u2060]/g, ' ')).replace(/\s+/g, ' ');
  const u = new Set(), w = [], ad = x => STOP.test(x) || w.push(x);
  for (const m of t.matchAll(new RegExp(`nece ((?:${W} ?){1,3})`, 'g'))) { const L = m[1].trim().split(' '), c = L.map(canon).find(Boolean); c ? u.add(c) : L.forEach(ad); }
  for (const m of t.matchAll(new RegExp(`((?:${W} ){1,2})say(?:i|ini|inin)(?![a-z])`, 'g'))) m[1].trim().split(' ').forEach(x => canon(x) || ad(x));
  for (const m of t.matchAll(/([a-z]+(?:\/[a-z]+)?)(?:-?(?:la|le)|\s*-?\s*ile)(?=[\s).,?]|$)/g)) { const c = canon(m[1]); if (c) u.add(c); }
  const r = { u, w }; if (memo.size > 400) memo.clear(); memo.set(h, r); return r;
}
// «320 səhifə» → «320»; yanındakı söz sualın vahidi deyilsə və ya söz yoxdursa null
export function unitNum(a, h) {
  const m = String(a ?? '').replace(/\s+/g, '').replace(/[−–]/g, '-').match(/^([+-]?\d+(?:[.,]\d+)?)(\D+)$/); if (!m) return null;
  const r = fold(m[2]).replace(/^[-.]+|[.]+$/g, ''); if (!/^[a-z%][a-z%/.\-]*$/.test(r)) return null;
  const A = ask(h), c = canon(r);
  if (c) return A.u.has(c) ? m[1] : null;
  if (GEN.includes(r)) return A.u.size ? null : m[1];
  if (r.length < 3 || /^[a-f]+$/.test(r)) return null; // 25AB kimi onaltılıq ədədlər
  return A.w.some(x => x.startsWith(r.slice(0, 5))) ? m[1] : null;
}
// ədədin yanında tanış vahid yazılıb (düz və ya səhv): şagirdə «yalnız ədəd» xatırlatması üçün
export const hasUnit = (a, h) => { const m = String(a ?? '').replace(/\s+/g, '').match(/^[+-]?\d+(?:[.,]\d+)?([^\d].*)$/); return !!m && (!!canon(fold(m[1])) || !!unitNum(a, h)); };
