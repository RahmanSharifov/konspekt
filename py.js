// Konspekt PRO — mini Python: dərslər üçün interpretator və addım-addım izləyici
(function (root) {
'use strict';
const KW = new Set(['False','None','True','and','as','assert','async','await','break','class','continue','def','del','elif','else','except','finally','for','from','global','if','import','in','is','lambda','nonlocal','not','or','pass','raise','return','try','while','with','yield']);
class PyErr extends Error { constructor(type, msg) { super(msg); this.type = type; } }
class NeedInput { constructor(prompt) { this.prompt = prompt; } }
const isI = v => typeof v === 'bigint', isF = v => typeof v === 'number', isS = v => typeof v === 'string', isB = v => typeof v === 'boolean', isL = Array.isArray;
const isN = v => isI(v) || isF(v) || isB(v);
const tname = v => v === null ? 'NoneType' : isB(v) ? 'bool' : isI(v) ? 'int' : isF(v) ? 'float' : isS(v) ? 'str' : isL(v) ? 'list' : v.range ? 'range' : v.cls ? 'type' : v.fn ? 'builtin_function_or_method' : v.mod ? 'module' : 'object';
const TE = m => new PyErr('TypeError', m), VE = m => new PyErr('ValueError', m);

function fRepr(x) {
  if (Number.isNaN(x)) return 'nan'; if (!isFinite(x)) return x > 0 ? 'inf' : '-inf';
  if (x === 0) return Object.is(x, -0) ? '-0.0' : '0.0';
  const [m, e] = x.toExponential().split('e'), ex = +e, d = m.replace('-', '').replace('.', ''), ng = x < 0 ? '-' : '';
  if (ex < -4 || ex >= 16) return ng + (d.length > 1 ? d[0] + '.' + d.slice(1) : d) + 'e' + (ex < 0 ? '-' : '+') + String(Math.abs(ex)).padStart(2, '0');
  if (ex >= 0) return d.length <= ex + 1 ? ng + d.padEnd(ex + 1, '0') + '.0' : ng + d.slice(0, ex + 1) + '.' + d.slice(ex + 1);
  return ng + '0.' + '0'.repeat(-ex - 1) + d;
}
function sRepr(s) {
  const q = s.includes("'") && !s.includes('"') ? '"' : "'";
  return q + s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/\t/g, '\\t').replace(q === "'" ? /'/g : /"/g, '\\' + q) + q;
}
function repr(v) { return isS(v) ? sRepr(v) : toStr(v); }
function toStr(v) {
  if (v === null) return 'None'; if (isB(v)) return v ? 'True' : 'False';
  if (isI(v)) return v.toString(); if (isF(v)) return fRepr(v); if (isS(v)) return v;
  if (isL(v)) return '[' + v.map(repr).join(', ') + ']';
  if (v.range) return `range(${v.range[0]}, ${v.range[1]}${v.range[2] !== 1n ? ', ' + v.range[2] : ''})`;
  if (v.cls) return `<class '${v.cls}'>`; if (v.fn) return `<built-in function ${v.name}>`; if (v.mod) return `<module '${v.mod}' (built-in)>`;
  return '?';
}
const truthy = v => v === null ? false : isB(v) ? v : isI(v) ? v !== 0n : isF(v) ? v !== 0 : isS(v) || isL(v) ? v.length > 0 : true;

// ---------- tokenlər ----------
const ID = /[\p{L}_][\p{L}\p{N}_]*/uy, NUM = /(\d[\d_]*)?(\.\d[\d_]*|\.)?([eE][+-]?\d+)?/y;
const OPS = ['**=', '//=', '**', '//', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=', '+', '-', '*', '/', '%', '(', ')', '[', ']', ',', '=', '.', '<', '>', ':', ';'];
function tokenize(s) {
  const T = []; let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === ' ' || c === '\t') { i++; continue; }
    if (c === '#') break;
    if (/\d/.test(c) || (c === '.' && /\d/.test(s[i + 1] || ''))) {
      NUM.lastIndex = i; const m = NUM.exec(s); let t = m[0];
      if (!t) t = c;
      const nx = s[i + t.length] || '';
      if (/[\p{L}_]/u.test(nx)) throw new PyErr('SyntaxError', 'invalid decimal literal');
      const fl = /[.eE]/.test(t); T.push({ k: 'num', v: fl ? parseFloat(t.replace(/_/g, '')) : BigInt(t.replace(/_/g, '')), p: i }); i += t.length; continue;
    }
    if (c === '"' || c === "'") {
      let j = i + 1, v = '';
      for (; j < s.length && s[j] !== c; j++) {
        if (s[j] === '\\' && j + 1 < s.length) { const e = s[++j]; v += e === 'n' ? '\n' : e === 't' ? '\t' : e === '\\' ? '\\' : e === "'" ? "'" : e === '"' ? '"' : '\\' + e; }
        else v += s[j];
      }
      if (j >= s.length) throw new PyErr('SyntaxError', 'unterminated string literal');
      T.push({ k: 'str', v, p: i }); i = j + 1; continue;
    }
    ID.lastIndex = i; const m = ID.exec(s);
    if (m) { const w = m[0]; T.push({ k: KW.has(w) ? 'kw' : 'id', v: w, p: i }); i += w.length; continue; }
    const op = OPS.find(o => s.startsWith(o, i));
    if (op) { T.push({ k: 'op', v: op, p: i }); i += op.length; continue; }
    throw new PyErr('SyntaxError', 'invalid syntax');
  }
  return T;
}

// ---------- ifadə analizi ----------
function Parser(T) { this.T = T; this.i = 0; }
const P = Parser.prototype;
P.pk = function (o = 0) { return this.T[this.i + o]; };
P.is = function (v, o = 0) { const t = this.pk(o); return t && (t.k === 'op' || t.k === 'kw') && t.v === v; };
P.eat = function (v) { if (!this.is(v)) throw new PyErr('SyntaxError', this.pk() ? 'invalid syntax' : (v === ')' ? "'(' was never closed" : 'invalid syntax')); this.i++; };
P.expr = function () { let a = this.and(); while (this.is('or')) { this.i++; a = { k: 'or', a, b: this.and() }; } return a; };
P.and = function () { let a = this.not(); while (this.is('and')) { this.i++; a = { k: 'and', a, b: this.not() }; } return a; };
P.not = function () { if (this.is('not')) { this.i++; return { k: 'not', a: this.not() }; } return this.cmp(); };
P.cmp = function () {
  const a = this.arith(), ops = [], xs = [a];
  for (;;) {
    if (['==', '!=', '<', '>', '<=', '>='].some(o => this.is(o))) { ops.push(this.pk().v); this.i++; }
    else if (this.is('in')) { ops.push('in'); this.i++; }
    else if (this.is('not') && this.is('in', 1)) { ops.push('not in'); this.i += 2; }
    else break;
    xs.push(this.arith());
  }
  return ops.length ? { k: 'cmp', ops, xs } : a;
};
P.arith = function () { let a = this.term(); while (this.is('+') || this.is('-')) { const op = this.pk().v; this.i++; a = { k: 'bin', op, a, b: this.term() }; } return a; };
P.term = function () { let a = this.unary(); while (['*', '/', '//', '%'].some(o => this.is(o))) { const op = this.pk().v; this.i++; a = { k: 'bin', op, a, b: this.unary() }; } return a; };
P.unary = function () { if (this.is('-') || this.is('+')) { const op = this.pk().v; this.i++; return { k: 'un', op, a: this.unary() }; } return this.power(); };
P.power = function () { const a = this.post(); if (this.is('**')) { this.i++; return { k: 'bin', op: '**', a, b: this.unary() }; } return a; };
P.post = function () {
  let a = this.atom();
  for (;;) {
    if (this.is('(')) {
      this.i++; const args = [], kw = {};
      while (!this.is(')')) {
        if (!this.pk()) throw new PyErr('SyntaxError', "'(' was never closed");
        if (this.pk().k === 'id' && this.is('=', 1)) { const n = this.pk().v; this.i += 2; kw[n] = this.expr(); }
        else { if (Object.keys(kw).length) throw new PyErr('SyntaxError', 'positional argument follows keyword argument'); args.push(this.expr()); }
        if (!this.is(')')) this.eat(',');
      }
      this.i++; a = { k: 'call', f: a, args, kw };
    } else if (this.is('.')) { this.i++; const t = this.pk(); if (!t || t.k !== 'id') throw new PyErr('SyntaxError', 'invalid syntax'); this.i++; a = { k: 'attr', o: a, n: t.v }; }
    else if (this.is('[')) {
      this.i++; const part = [null, null, null]; let j = 0, sl = false;
      while (!this.is(']')) { if (!this.pk()) throw new PyErr('SyntaxError', "'[' was never closed"); if (this.is(':')) { sl = true; j++; this.i++; if (j > 2) throw new PyErr('SyntaxError', 'invalid syntax'); continue; } if (part[j]) throw new PyErr('SyntaxError', 'invalid syntax'); part[j] = this.expr(); }
      this.i++;
      if (sl) a = { k: 'slice', o: a, p: part }; else { if (!part[0]) throw new PyErr('SyntaxError', 'invalid syntax'); a = { k: 'idx', o: a, x: part[0] }; }
    }
    else return a;
  }
};
P.atom = function () {
  const t = this.pk(); if (!t) throw new PyErr('SyntaxError', 'invalid syntax');
  if (t.k === 'num') { this.i++; return { k: 'lit', v: t.v }; }
  if (t.k === 'str') { this.i++; let v = t.v; while (this.pk() && this.pk().k === 'str') { v += this.pk().v; this.i++; } return { k: 'lit', v }; }
  if (t.k === 'id') { this.i++; return { k: 'name', id: t.v }; }
  if (t.k === 'kw') {
    if (t.v === 'True' || t.v === 'False') { this.i++; return { k: 'lit', v: t.v === 'True' }; }
    if (t.v === 'None') { this.i++; return { k: 'lit', v: null }; }
    throw new PyErr('SyntaxError', 'invalid syntax');
  }
  if (t.v === '(') { this.i++; const e = this.expr(); this.eat(')'); return e; }
  if (t.v === '[') { this.i++; const items = []; while (!this.is(']')) { if (!this.pk()) throw new PyErr('SyntaxError', "'[' was never closed"); items.push(this.expr()); if (!this.is(']')) this.eat(','); } this.i++; return { k: 'list', items }; }
  throw new PyErr('SyntaxError', 'invalid syntax');
};

// ---------- sətir (əmr) analizi ----------
const AUG = ['+=', '-=', '*=', '/=', '//=', '%=', '**='];
function parseLine(src) {
  if (/^\s+\S/.test(src)) throw new PyErr('IndentationError', 'unexpected indent');
  const T = tokenize(src); if (!T.length) return null;
  const p = new Parser(T);
  if (T[0].k === 'kw' && T[0].v === 'import') {
    const n = T[1]; if (!n || n.k !== 'id' || T.length > 2) throw new PyErr('SyntaxError', 'invalid syntax');
    return { k: 'import', mod: n.v };
  }
  if (T[0].k === 'kw' && T[0].v === 'from') {
    if (!T[1] || T[1].k !== 'id' || !(T[2] && T[2].v === 'import')) throw new PyErr('SyntaxError', 'invalid syntax');
    const names = []; for (let j = 3; j < T.length; j++) { if (T[j].v === ',') continue; if (T[j].k !== 'id' && T[j].v !== '*') throw new PyErr('SyntaxError', 'invalid syntax'); names.push(T[j].v); }
    return { k: 'from', mod: T[1].v, names };
  }
  if (T[0].k === 'kw' && T[0].v === 'return') { if (!inDef) throw new PyErr('SyntaxError', "'return' outside function"); const q = new Parser(T.slice(1)); const e = q.pk() ? q.expr() : null; if (q.pk()) throw new PyErr('SyntaxError', 'invalid syntax'); return { k: 'return', e }; }
  if (T[0].k === 'kw' && T[1] && T[1].k === 'op' && T[1].v === '=') throw new PyErr('SyntaxError', 'invalid syntax');
  if (T[0].k === 'kw' && ['if', 'elif', 'else', 'for', 'while', 'def', 'class', 'try'].includes(T[0].v)) throw new PyErr('Dəstəklənmir', `“${T[0].v}” bu mini Python-da hələ yoxdur (növbəti dərslərdə əlavə olunacaq)`);
  // təyinat: yuxarı səviyyədə "=" və ya "+=" axtar
  let depth = 0; const eqs = []; let aug = -1;
  T.forEach((t, j) => { if (t.k === 'op') { if ('([' .includes(t.v)) depth++; else if (')]'.includes(t.v)) depth--; else if (!depth && t.v === '=') eqs.push(j); else if (!depth && AUG.includes(t.v) && aug < 0) aug = j; } });
  const target = (a, b) => {
    const S = T.slice(a, b);
    if (S.length === 1 && S[0].k === 'id') return S[0].v;
    if (S.length >= 4 && S[0].k === 'id' && S[1].v === '[' && S[S.length - 1].v === ']' && !S.slice(2, -1).some(t => t.v === ':')) { const q = new Parser(S.slice(2, -1)); const x = q.expr(); if (!q.pk()) return { name: S[0].v, x }; }
    if (S.length === 1 && S[0].k === 'kw') throw new PyErr('SyntaxError', S[0].v === 'True' || S[0].v === 'False' || S[0].v === 'None' ? `cannot assign to ${S[0].v}` : 'invalid syntax');
    if (S.some(t => t.v === ',')) throw new PyErr('Dəstəklənmir', 'bir neçə dəyişənə birdən qiymət vermək (a, b = …) hələ keçilməyib');
    if (S.length > 1 && S.every(t => t.k === 'id' || t.k === 'num' || t.k === 'kw')) throw new PyErr('SyntaxError', 'invalid syntax');
    if (S.some(t => t.k === 'op' && t.v === '(')) throw new PyErr('SyntaxError', 'cannot assign to function call here. Maybe you meant \'==\' instead of \'=\'?');
    throw new PyErr('SyntaxError', "cannot assign to expression here. Maybe you meant '==' instead of '='?");
  };
  if (aug > 0 && !eqs.length) {
    const name = target(0, aug); const q = new Parser(T.slice(aug + 1)); const e = q.expr(); if (q.pk()) throw new PyErr('SyntaxError', 'invalid syntax');
    return { k: 'aug', name, op: T[aug].v.slice(0, -1), e };
  }
  if (eqs.length) {
    const names = []; let a = 0; for (const j of eqs) { if (j === a) throw new PyErr('SyntaxError', 'invalid syntax'); names.push(target(a, j)); a = j + 1; }
    const q = new Parser(T.slice(a)); if (!q.pk()) throw new PyErr('SyntaxError', 'invalid syntax'); const e = q.expr(); if (q.pk()) throw new PyErr('SyntaxError', 'invalid syntax');
    return { k: 'assign', names, e };
  }
  const e = p.expr(); if (p.pk()) throw new PyErr('SyntaxError', 'invalid syntax');
  return { k: 'expr', e };
}

// ---------- hesablama ----------
// dəqiq qüvvət (C pow kimi düzgün yuvarlaqlaşdırma)
const F2 = new DataView(new ArrayBuffer(8));
function f2b(x) { F2.setFloat64(0, x); const hi = F2.getUint32(0), lo = F2.getUint32(4), ex = (hi >>> 20) & 2047; let m = (BigInt(hi & 0xfffff) << 32n) | BigInt(lo), e; if (ex) { m |= 1n << 52n; e = ex - 1075; } else e = -1074; return [x < 0 ? -m : m, e]; }
const bl = b => b.toString(2).length;
function b2f(M, E) { // M*2^E → ən yaxın double (M>0)
  const n = bl(M); if (n > 64) { const sh = BigInt(n - 64); const lost = M & ((1n << sh) - 1n); M = (M >> sh) | (lost ? 1n : 0n); E += n - 64; }
  let r = Number(M); while (E > 0) { const k = Math.min(E, 1000); r *= Math.pow(2, k); E -= k; } while (E < 0) { const k = Math.min(-E, 1000); r /= Math.pow(2, k); E += k; } return r;
}
function ipow(x, n) { // x double, n tam (BigInt)
  const [M, E] = f2b(Math.abs(x)); const neg = x < 0 && (n & 1n);
  const a = n < 0n ? -n : n; const MM = M ** a, EE = E * Number(a); let r;
  if (n >= 0n) r = b2f(MM, EE); else { const k = BigInt(bl(MM) + 66); const q = (1n << k) / MM, rem = (1n << k) % MM; r = b2f((q << 1n) | (rem ? 1n : 0n), -Number(k) - 1 - EE); }
  return neg ? -r : r;
}
const PR = 320n, ONE = 1n << PR;
function atanhF(t) { let s = 0n, p = t; const t2 = t * t / ONE; for (let k = 1n; p !== 0n; k += 2n) { s += p / k; p = p * t2 / ONE; } return s; }
let LN2 = null; const ln2 = () => LN2 ??= 2n * atanhF(ONE / 3n);
function lnF(x) { const [M, E] = f2b(x); const n = bl(M); const m = M << (PR - BigInt(n)); const t = ((m - ONE) << PR) / (m + ONE); return BigInt(E + n) * ln2() + 2n * atanhF(t); }
function expF(z) { const L = ln2(); let k = z / L; let r = z - k * L; if (r * 2n > L) { k++; r -= L; } else if (r * 2n < -L) { k--; r += L; } let s = ONE, t = ONE; for (let i = 1n; t !== 0n && i < 400n; i++) { t = t * r / (i * ONE); s += t; } return [s, Number(k) - Number(PR)]; }
function fpow(x, y) {
  if (Number.isInteger(y) && Math.abs(y) <= 4096 && x !== 0 && isFinite(x)) return ipow(x, BigInt(y));
  if (y === 0.5 && x >= 0) return Math.sqrt(x);
  if (!(x > 0) || !isFinite(x) || !isFinite(y) || x === 1) return Math.pow(x, y);
  const [My, Ey] = f2b(y); let z = lnF(x) * My; z = Ey >= 0 ? z << BigInt(Ey) : z >> BigInt(-Ey);
  if (z > 750n * ONE) return Infinity; if (z < -760n * ONE) return 0;
  const [M, E] = expF(z); return b2f(M, E);
}
// CPython float_divmod
function fdm(vx, wx) {
  let mod = vx % wx, div = (vx - mod) / wx, fd;
  if (mod) { if ((wx < 0) !== (mod < 0)) { mod += wx; div -= 1; } } else mod = wx < 0 ? -0 : 0;
  if (div) { fd = Math.floor(div); if (div - fd > 0.5) fd += 1; } else fd = (vx / wx < 0 || Object.is(vx / wx, -0)) ? -0 : 0;
  return [fd, mod];
}
const num = v => isB(v) ? (v ? 1n : 0n) : v;
function binop(op, a, b) {
  if (op === '+') {
    if (isS(a) && isS(b)) return a + b;
    if (isL(a) && isL(b)) return a.concat(b);
    if (isS(a)) throw TE(`can only concatenate str (not "${tname(b)}") to str`);
    if (isL(a)) throw TE(`can only concatenate list (not "${tname(b)}") to list`);
  }
  if (op === '*') {
    const seq = isS(a) || isL(a) ? a : isS(b) || isL(b) ? b : null;
    if (seq !== null) {
      const n = seq === a ? b : a;
      if (!(isI(n) || isB(n))) throw TE(`can't multiply sequence by non-int of type '${tname(n)}'`);
      if (num(n) > 9223372036854775807n) throw new PyErr('OverflowError', "cannot fit 'int' into an index-sized integer");
      let c = Number(num(n)); if (c * seq.length > 1e6) throw new PyErr('MemoryError', 'nəticə çox böyükdür');
      if (isS(seq)) return c > 0 ? seq.repeat(c) : '';
      let r = []; for (let i = 0; i < c; i++) r = r.concat(seq); return r;
    }
  }
  if (op === '%' && isS(a)) throw TE('not all arguments converted during string formatting');
  if (!isN(a) || !isN(b)) throw TE(`unsupported operand type(s) for ${op}: '${tname(a)}' and '${tname(b)}'`);
  a = num(a); b = num(b);
  if (isI(a) && isI(b)) {
    switch (op) {
      case '+': return a + b; case '-': return a - b; case '*': return a * b;
      case '/': if (b === 0n) throw new PyErr('ZeroDivisionError', 'division by zero'); return Number(a) / Number(b);
      case '//': { if (b === 0n) throw new PyErr('ZeroDivisionError', 'integer division or modulo by zero'); let q = a / b; if (a % b !== 0n && ((a < 0n) !== (b < 0n))) q -= 1n; return q; }
      case '%': { if (b === 0n) throw new PyErr('ZeroDivisionError', 'integer division or modulo by zero'); let r = a % b; if (r !== 0n && ((r < 0n) !== (b < 0n))) r += b; return r; }
      case '**': if (b < 0n) { if (a === 0n) throw new PyErr('ZeroDivisionError', '0.0 cannot be raised to a negative power'); return fpow(Number(a), Number(b)); }
        if (b > 4000n && a !== 0n && a !== 1n && a !== -1n) throw new PyErr('MemoryError', 'nəticə çox böyükdür'); return a ** b;
    }
  }
  const x = Number(a), y = Number(b);
  switch (op) {
    case '+': return x + y; case '-': return x - y; case '*': return x * y;
    case '/': if (y === 0) throw new PyErr('ZeroDivisionError', 'float division by zero'); return x / y;
    case '//': if (y === 0) throw new PyErr('ZeroDivisionError', 'float floor division by zero'); return fdm(x, y)[0];
    case '%': if (y === 0) throw new PyErr('ZeroDivisionError', 'float modulo by zero'); return fdm(x, y)[1];
    case '**': if (x === 0 && y < 0) throw new PyErr('ZeroDivisionError', 'zero to a negative power'); if (x < 0 && !Number.isInteger(y)) throw new PyErr('Dəstəklənmir', 'mənfi ədədin kəsr qüvvəti kompleks ədəd verir'); return fpow(x, y);
  }
}
function cmp1(op, a, b) {
  if (op === 'in' || op === 'not in') {
    let r; if (isS(b)) { if (!isS(a)) throw TE(`'in <string>' requires string as left operand, not ${tname(a)}`); r = b.includes(a); }
    else if (isL(b)) r = b.some(x => cmp1('==', x, a)); else if (b && b.range) r = isN(a) && [...iter(b)].some(x => cmp1('==', x, a));
    else throw TE(`argument of type '${tname(b)}' is not iterable`);
    return op === 'in' ? r : !r;
  }
  if (op === '==' || op === '!=') {
    let eq; if (isN(a) && isN(b)) eq = Number(num(a)) === Number(num(b)) && (isF(a) || isF(b) || num(a) === num(b)); else if (isL(a) && isL(b)) eq = a.length === b.length && a.every((x, i) => cmp1('==', x, b[i])); else eq = a === b;
    return op === '==' ? eq : !eq;
  }
  let x, y;
  if (isN(a) && isN(b)) { x = num(a); y = num(b); if (!(isI(x) && isI(y))) { x = Number(x); y = Number(y); } }
  else if (isS(a) && isS(b)) { x = a; y = b; }
  else throw TE(`'${op}' not supported between instances of '${tname(a)}' and '${tname(b)}'`);
  return op === '<' ? x < y : op === '>' ? x > y : op === '<=' ? x <= y : x >= y;
}
const toInt = v => { if (isB(v)) return v ? 1n : 0n; if (isI(v)) return v; throw TE(`'${tname(v)}' object cannot be interpreted as an integer`); };
const toNum = (v, f) => { if (!isN(v)) throw TE(`must be real number, not ${tname(v)}`); return Number(num(v)); };
// ---------- sətir və siyahı metodları ----------
const needS = (v, m) => { if (!isS(v)) throw TE(`must be str, not ${tname(v)}`); return v; };
const A0 = (a, n, m) => { if (a.length > n) throw TE(`${m}() takes at most ${n} argument${n === 1 ? '' : 's'} (${a.length} given)`); };
// find, index, count: başlanğıc və son indeks (mənfi də ola bilər)
const SE = (o, a) => { const n = o.length, f = (v, d) => { if (v == null) return d; let i = Number(toInt(v)); return i < 0 ? Math.max(0, i + n) : i; }; return [f(a[1], 0), Math.min(n, f(a[2], n))]; };
const FI = (o, a, last) => { const t = needS(a[0]), [b, e] = SE(o, a); if (b > o.length || b > e) return -1; const i = o.slice(b, e)[last ? 'lastIndexOf' : 'indexOf'](t); return i < 0 ? -1 : i + b; };
const SM = {
  upper: (o, a) => (A0(a, 0, 'upper'), o.toUpperCase()), lower: (o, a) => (A0(a, 0, 'lower'), o.toLowerCase()),
  capitalize: o => o ? o[0].toUpperCase() + o.slice(1).toLowerCase() : o,
  title: o => o.toLowerCase().replace(/(^|[^\p{L}])(\p{L})/gu, (m, p, c) => p + c.toUpperCase()),
  strip: (o, a) => a[0] != null ? o.replace(new RegExp('^[' + needS(a[0]).replace(/[\]\\^-]/g, '\\$&') + ']+|[' + a[0].replace(/[\]\\^-]/g, '\\$&') + ']+$', 'g'), '') : o.trim(),
  lstrip: o => o.replace(/^\s+/, ''), rstrip: o => o.replace(/\s+$/, ''),
  split: (o, a) => { if (a[0] == null) return o.split(/\s+/).filter(x => x); const d = needS(a[0]); if (!d) throw VE('empty separator'); return o.split(d); },
  join: (o, a) => { const L = [...iter(a[0])]; L.forEach((x, i) => { if (!isS(x)) throw TE(`sequence item ${i}: expected str instance, ${tname(x)} found`); }); return L.join(o); },
  count: (o, a) => { const t = needS(a[0]), [b, e] = SE(o, a); if (b > o.length || b > e) return 0n; const p = o.slice(b, e); return t ? BigInt(p.split(t).length - 1) : BigInt(p.length + 1); },
  find: (o, a) => BigInt(FI(o, a)), rfind: (o, a) => BigInt(FI(o, a, 1)), rindex: (o, a) => { const i = FI(o, a, 1); if (i < 0) throw VE('substring not found'); return BigInt(i); },
  index: (o, a) => { const i = FI(o, a); if (i < 0) throw VE('substring not found'); return BigInt(i); },
  replace: (o, a) => { const x = needS(a[0]), y = needS(a[1]); let n = a[2] == null ? -1 : Number(toInt(a[2])); if (n < 0) return x ? o.split(x).join(y) : y + [...o].map(c => c + y).join(''); let r = '', p = 0; while (n-- > 0 && x) { const i = o.indexOf(x, p); if (i < 0) break; r += o.slice(p, i) + y; p = i + x.length; } return r + o.slice(p); },
  startswith: (o, a) => o.startsWith(needS(a[0])), endswith: (o, a) => o.endsWith(needS(a[0])),
  isdigit: o => /^[0-9]+$/.test(o), isalpha: o => /^\p{L}+$/u.test(o), isalnum: o => /^[\p{L}0-9]+$/u.test(o),
  isupper: o => /\p{L}/u.test(o) && o === o.toUpperCase(), islower: o => /\p{L}/u.test(o) && o === o.toLowerCase(), isspace: o => /^\s+$/.test(o),
  swapcase: o => [...o].map(c => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()).join(''),
};
const LM = {
  append: (o, a) => { if (a.length !== 1) throw TE(`list.append() takes exactly one argument (${a.length} given)`); o.push(a[0]); return null; },
  extend: (o, a) => { o.push(...iter(a[0])); return null; },
  insert: (o, a) => { let i = Number(toInt(a[0])); if (i < 0) i = Math.max(0, i + o.length); o.splice(Math.min(i, o.length), 0, a[1]); return null; },
  pop: (o, a) => { if (!o.length) throw new PyErr('IndexError', 'pop from empty list'); let i = a.length ? Number(toInt(a[0])) : o.length - 1; if (i < 0) i += o.length; if (i < 0 || i >= o.length) throw new PyErr('IndexError', 'pop index out of range'); return o.splice(i, 1)[0]; },
  remove: (o, a) => { const i = o.findIndex(x => cmp1('==', x, a[0])); if (i < 0) throw VE('list.remove(x): x not in list'); o.splice(i, 1); return null; },
  count: (o, a) => BigInt(o.filter(x => cmp1('==', x, a[0])).length),
  index: (o, a) => { const i = o.findIndex(x => cmp1('==', x, a[0])); if (i < 0) throw VE(`${repr(a[0])} is not in list`); return BigInt(i); },
  reverse: o => { o.reverse(); return null; },
  sort: (o, a, rt) => { o.sort((x, y) => cmp1('<', x, y) ? -1 : cmp1('<', y, x) ? 1 : 0); return null; },
  clear: o => { o.length = 0; return null; }, copy: o => o.slice(),
};
function mkBuiltins(rt) {
  const fn = (name, f) => ({ fn: f, name });
  const B = {
    print: fn('print', (args, kw) => {
      for (const k in kw) if (k !== 'sep' && k !== 'end') throw TE(`'${k}' is an invalid keyword argument for print()`);
      const sep = 'sep' in kw ? kw.sep : ' ', end = 'end' in kw ? kw.end : '\n';
      if (sep !== null && !isS(sep)) throw TE(`sep must be None or a string, not ${tname(sep)}`);
      if (end !== null && !isS(end)) throw TE(`end must be None or a string, not ${tname(end)}`);
      rt.write(args.map(toStr).join(sep === null ? ' ' : sep) + (end === null ? '\n' : end)); return null;
    }),
    input: fn('input', args => {
      const pr = args.length ? toStr(args[0]) : '';
      if (rt.inq.length) { const v = String(rt.inq.shift()); rt.taken.push(v); rt.write(pr, 'p'); rt.write(v + '\n', 'i'); return v; }
      throw new NeedInput(pr);
    }),
    int: fn('int', args => {
      if (!args.length) return 0n; const v = args[0];
      if (isI(v)) return v; if (isB(v)) return v ? 1n : 0n;
      if (isF(v)) { if (!isFinite(v)) throw new PyErr(Number.isNaN(v) ? 'ValueError' : 'OverflowError', Number.isNaN(v) ? 'cannot convert float NaN to integer' : 'cannot convert float infinity to integer'); return BigInt(Math.trunc(v)); }
      if (isS(v)) { const t = v.trim(); if (/^[+-]?\d+(_\d+)*$/.test(t)) return BigInt(t.replace(/_/g, '')); throw VE(`invalid literal for int() with base 10: ${sRepr(v)}`); }
      throw TE(`int() argument must be a string, a bytes-like object or a real number, not '${tname(v)}'`);
    }),
    float: fn('float', args => {
      if (!args.length) return 0; const v = args[0];
      if (isN(v)) return Number(num(v));
      if (isS(v)) { const t = v.trim().toLowerCase().replace(/_/g, ''); if (/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/.test(t)) return parseFloat(t); if (/^[+-]?(inf|infinity)$/.test(t)) return t[0] === '-' ? -Infinity : Infinity; if (/^[+-]?nan$/.test(t)) return NaN; throw VE(`could not convert string to float: ${sRepr(v)}`); }
      throw TE(`float() argument must be a string or a real number, not '${tname(v)}'`);
    }),
    str: fn('str', args => args.length ? toStr(args[0]) : ''),
    bool: fn('bool', args => args.length ? truthy(args[0]) : false),
    type: fn('type', args => { if (args.length !== 1) throw TE('type() takes 1 argument'); return { cls: tname(args[0]) }; }),
    abs: fn('abs', args => { const v = args[0]; if (!isN(v)) throw TE(`bad operand type for abs(): '${tname(v)}'`); const x = num(v); return isI(x) ? (x < 0n ? -x : x) : Math.abs(x); }),
    round: fn('round', args => {
      const v = args[0]; if (!isN(v)) throw TE(`type ${tname(v)} doesn't define __round__ method`);
      const x = Number(num(v)), nd = args.length > 1 && args[1] !== null ? Number(toInt(args[1])) : null;
      const rh = y => { const f = Math.floor(y), d = y - f; return d > .5 ? f + 1 : d < .5 ? f : (f % 2 === 0 ? f : f + 1); };
      if (nd === null) return isI(num(v)) ? num(v) : BigInt(rh(x));
      if (isI(num(v)) && nd >= 0) return num(v);
      const p = Math.pow(10, nd); return parseFloat((rh(+(x * p).toPrecision(15)) / p).toFixed(Math.max(0, nd)));
    }),
    range: fn('range', args => {
      if (!args.length || args.length > 3) throw TE(`range expected at least 1 argument, got ${args.length}`);
      const A = args.map(x => { if (isF(x)) throw TE("'float' object cannot be interpreted as an integer"); return toInt(x); });
      const [a, b, c] = A.length === 1 ? [0n, A[0], 1n] : [A[0], A[1], A[2] ?? 1n];
      if (c === 0n) throw VE('range() arg 3 must not be zero');
      return { range: [a, b, c] };
    }),
    list: fn('list', args => args.length ? [...iter(args[0])] : []),
    ord: fn('ord', args => { const v = args[0]; if (!isS(v)) throw TE(`ord() expected string of length 1, but ${tname(v)} found`); const c = [...v]; if (c.length !== 1) throw TE(`ord() expected a character, but string of length ${c.length} found`); return BigInt(c[0].codePointAt(0)); }),
    chr: fn('chr', args => { const n = Number(toInt(args[0])); if (n < 0 || n > 0x10ffff) throw VE('chr() arg not in range(0x110000)'); return String.fromCodePoint(n); }),
    len: fn('len', args => { const v = args[0]; if (v && v.range) { const [a, b, c] = v.range; const n = c > 0n ? (b - a + c - 1n) / c : (a - b - c - 1n) / -c; return n > 0n ? n : 0n; } if (!(isS(v) || isL(v))) throw TE(`object of type '${tname(v)}' has no len()`); return BigInt(v.length); }),
    sum: fn('sum', args => { let r = args.length > 1 ? args[1] : 0n; for (const x of iter(args[0])) r = binop('+', r, x); return r; }),
    sorted: fn('sorted', (args, kw) => { const L = [...iter(args[0])]; L.sort((x, y) => cmp1('<', x, y) ? -1 : cmp1('<', y, x) ? 1 : 0); if (kw && kw.reverse !== undefined && truthy(kw.reverse)) L.reverse(); return L; }),
    max: fn('max', args => { const a = args.length === 1 && isL(args[0]) ? args[0] : args; if (!a.length) throw VE('max() arg is an empty sequence'); return a.reduce((m, x) => cmp1('>', x, m) ? x : m); }),
    min: fn('min', args => { const a = args.length === 1 && isL(args[0]) ? args[0] : args; if (!a.length) throw VE('min() arg is an empty sequence'); return a.reduce((m, x) => cmp1('<', x, m) ? x : m); }),
  };
  return B;
}
const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
let SEED = 0;
const MODS = {
  random: () => ({
    mod: 'random',
    randint: { fn: a => { const lo = toInt(a[0]), hi = toInt(a[1]); if (hi < lo) throw VE(`empty range in randrange(${lo}, ${hi + 1n})`); return lo + BigInt(Math.floor(Math.random() * Number(hi - lo + 1n))); }, name: 'randint' },
    random: { fn: () => Math.random(), name: 'random' },
    choice: { fn: a => { const L = [...iter(a[0])]; if (!L.length) throw new PyErr('IndexError', 'Cannot choose from an empty sequence'); return L[Math.floor(Math.random() * L.length)]; }, name: 'choice' },
  }),
  math: () => ({
    mod: 'math',
    pi: Math.PI, e: Math.E,
    sqrt: { fn: a => { const x = toNum(a[0]); if (x < 0) throw VE('math domain error'); return Math.sqrt(x); }, name: 'sqrt' },
    factorial: { fn: a => { if (isF(a[0])) throw TE("'float' object cannot be interpreted as an integer"); const n = toInt(a[0]); if (n < 0n) throw VE('factorial() not defined for negative values'); if (n > 1000n) throw new PyErr('MemoryError', 'nəticə çox böyükdür'); let r = 1n; for (let i = 2n; i <= n; i++) r *= i; return r; }, name: 'factorial' },
    gcd: { fn: a => a.map(toInt).reduce((x, y) => gcd(x, y), 0n), name: 'gcd' },
    lcm: { fn: a => a.map(toInt).reduce((x, y) => x === 0n || y === 0n ? 0n : (() => { const r = x * y / gcd(x, y); return r < 0n ? -r : r; })(), 1n), name: 'lcm' },
    floor: { fn: a => isI(num(a[0])) ? num(a[0]) : BigInt(Math.floor(toNum(a[0]))), name: 'floor' },
    ceil: { fn: a => isI(num(a[0])) ? num(a[0]) : BigInt(Math.ceil(toNum(a[0]))), name: 'ceil' },
    pow: { fn: a => fpow(toNum(a[0]), toNum(a[1])), name: 'pow' },
    fabs: { fn: a => Math.abs(toNum(a[0])), name: 'fabs' },
  }),
};

// ---------- proqram: bloklar (if / elif / else) ----------
let inDef = 0;
function parseProgram(lines) {
  const L = [];
  lines.forEach((raw, i) => {
    if (!raw.trim() || /^\s*#/.test(raw)) return;
    const m = /^[ \t]*/.exec(raw)[0]; const ind = [...m].reduce((n, c) => n + (c === '\t' ? 4 : 1), 0);
    L.push({ i, ind, text: raw.slice(m.length) });
  });
  const pe = (type, msg, i) => { const e = new PyErr(type, msg); e.line = i; return e; };
  let loop = 0;
  function simple(text, i) { // ';' ilə ayrılmış əmrlər, break / continue / pass
    let T; try { T = tokenize(text); } catch (e) { e.line = i; throw e; }
    const parts = []; let a = 0;
    T.forEach((t, j) => { if (t.k === 'op' && t.v === ';') { parts.push(text.slice(a, t.p)); a = t.p + 1; } });
    parts.push(text.slice(a));
    const res = [];
    for (const part of parts) {
      const x = part.trim(); if (!x) { if (parts.length > 1 && part !== parts[parts.length - 1]) throw pe('SyntaxError', 'invalid syntax', i); continue; }
      const kwm = /^(break|continue|pass)\s*(#.*)?$/.exec(x);
      if (kwm && kwm[1] === 'pass') { res.push({ line: i, s: { k: 'pass' } }); continue; }
      if (kwm) {
        const x = kwm[1];
        if (!loop) throw pe('SyntaxError', x === 'break' ? "'break' outside loop" : "'continue' not properly in loop", i);
        res.push({ line: i, s: { k: x } }); continue;
      }
      if (/^#/.test(x)) continue;
      if (/^del\b/.test(x)) {
        let ts = []; try {
          const T = tokenize(x).slice(1); if (!T.length) throw new PyErr('SyntaxError', 'invalid syntax');
          const q = new Parser(T); for (;;) { ts.push(q.expr()); if (!q.pk()) break; if (q.pk().v !== ',') throw new PyErr('SyntaxError', 'invalid syntax'); q.i++; }
          if (ts.some(t => !['name', 'idx', 'slice'].includes(t.k))) throw new PyErr('SyntaxError', 'cannot delete expression');
        } catch (e) { e.line = i; throw e; }
        res.push({ line: i, s: { k: 'del', ts } }); continue;
      }
      let st; try { st = parseLine(x); } catch (e) { e.line = i; throw e; }
      if (st) res.push({ line: i, s: st });
    }
    return res;
  }
  function fheader(l) {
    let T; try { T = tokenize(l.text); } catch (e) { e.line = l.i; throw e; }
    if (!T[1] || T[1].k !== 'id' || !T[2] || T[2].v !== 'in' || T[2].k !== 'kw') throw pe('SyntaxError', 'invalid syntax', l.i);
    let depth = 0, ci = -1;
    for (let j = 3; j < T.length; j++) { const t = T[j]; if (t.k !== 'op') continue; if ('(['.includes(t.v)) depth++; else if (')]'.includes(t.v)) depth--; else if (!depth && t.v === ':') { ci = j; break; } }
    const A = ci < 0 ? T.slice(3) : T.slice(3, ci);
    if (!A.length) throw pe('SyntaxError', 'invalid syntax', l.i);
    const q = new Parser(A); let it; try { it = q.expr(); if (q.pk()) throw new PyErr('SyntaxError', 'invalid syntax'); } catch (e) { e.line = l.i; throw e; }
    if (ci < 0) throw pe('SyntaxError', "expected ':'", l.i);
    return { name: T[1].v, it, rest: l.text.slice(T[ci].p + 1) };
  }
  function header(l, kw) {
    let T; try { T = tokenize(l.text); } catch (e) { e.line = l.i; throw e; }
    let depth = 0, ci = -1;
    for (let j = 1; j < T.length; j++) { const t = T[j]; if (t.k !== 'op') continue; if ('(['.includes(t.v)) depth++; else if (')]'.includes(t.v)) depth--; else if (!depth && t.v === ':') { ci = j; break; } }
    if (kw === 'else') {
      if (ci !== 1) throw pe('SyntaxError', ci < 0 ? "expected ':'" : 'invalid syntax', l.i);
      return { rest: l.text.slice(T[ci].p + 1) };
    }
    const EQ = A => A.some((t, j) => t.k === 'op' && t.v === '=' && !(A[j + 1] && A[j + 1].k === 'op' && A[j + 1].p === t.p + 1));
    const EQM = "invalid syntax. Maybe you meant '==' or ':=' instead of '='?";
    if (ci < 0) {
      const A = T.slice(1); if (EQ(A)) throw pe('SyntaxError', EQM, l.i);
      let full = false; try { const q = new Parser(A); q.expr(); full = !q.pk(); } catch (e) { }
      throw pe('SyntaxError', full ? "expected ':'" : 'invalid syntax', l.i);
    }
    const CT = T.slice(1, ci);
    if (!CT.length) throw pe('SyntaxError', 'invalid syntax', l.i);
    if (EQ(CT)) throw pe('SyntaxError', EQM, l.i);
    const q = new Parser(CT); let cond;
    try { cond = q.expr(); if (q.pk()) throw new PyErr('SyntaxError', 'invalid syntax'); } catch (e) { e.line = l.i; throw e; }
    return { cond, rest: l.text.slice(T[ci].p + 1) };
  }
  function body(pos, l, h, kw) { // qaytarır [stmts, newPos]
    if (h.rest.trim() && !/^\s*#/.test(h.rest)) return [simple(h.rest.trim(), l.i), pos + 1];
    const nx = L[pos + 1];
    if (!nx || nx.ind <= l.ind) throw pe('IndentationError', `expected an indented block after '${kw}' statement on line ${l.i + 1}`, nx ? nx.i : l.i);
    return block(pos + 1, nx.ind);
  }
  function block(pos, ind) {
    const out = [];
    while (pos < L.length) {
      const l = L[pos];
      if (l.ind < ind) break;
      if (l.ind > ind) throw pe('IndentationError', 'unexpected indent', l.i);
      const kw = (/^(if|elif|else|while|for|def|class|try)\b/.exec(l.text) || [])[1];
      if (kw === 'elif' || kw === 'else') throw pe('SyntaxError', 'invalid syntax', l.i);
      if (kw === 'def') {
        let T; try { T = tokenize(l.text); } catch (e) { e.line = l.i; throw e; }
        if (!T[1] || T[1].k !== 'id' || !T[2] || T[2].v !== '(') throw pe('SyntaxError', 'invalid syntax', l.i);
        const params = []; let j = 3;
        while (T[j] && T[j].v !== ')') { if (T[j].k !== 'id') throw pe('SyntaxError', 'invalid syntax', l.i); params.push(T[j].v); j++; if (T[j] && T[j].v === ',') j++; }
        if (!T[j]) throw pe('SyntaxError', "'(' was never closed", l.i);
        if (!T[j + 1] || T[j + 1].v !== ':') throw pe('SyntaxError', "expected ':'", l.i);
        const h = { rest: l.text.slice(T[j + 1].p + 1) };
        const sl = loop; loop = 0; inDef++; let r; try { r = body(pos, l, h, 'def'); } finally { inDef--; loop = sl; }
        out.push({ line: l.i, s: { k: 'def', name: T[1].v, params, body: r[0] } }); pos = r[1]; continue;
      }
      if (kw === 'while') {
        const h = header(l, 'while'); loop++; const r = body(pos, l, h, 'while'); loop--;
        out.push({ line: l.i, s: { k: 'while', cond: h.cond, body: r[0] } }); pos = r[1]; continue;
      }
      if (kw === 'for') {
        const h = fheader(l); loop++; const r = body(pos, l, h, 'for'); loop--;
        out.push({ line: l.i, s: { k: 'for', name: h.name, it: h.it, body: r[0] } }); pos = r[1]; continue;
      }
      if (kw === 'if') {
        const br = []; let els = null;
        let h = header(l, 'if'), r = body(pos, l, h, 'if'); br.push({ line: l.i, cond: h.cond, body: r[0] }); pos = r[1];
        while (pos < L.length && L[pos].ind === ind) {
          const m = /^(elif|else)\b/.exec(L[pos].text); if (!m) break;
          const ll = L[pos];
          if (m[1] === 'elif') { h = header(ll, 'elif'); r = body(pos, ll, h, 'elif'); br.push({ line: ll.i, cond: h.cond, body: r[0] }); pos = r[1]; }
          else { h = header(ll, 'else'); r = body(pos, ll, h, 'else'); els = { line: ll.i, body: r[0] }; pos = r[1]; break; }
        }
        out.push({ line: l.i, s: { k: 'if', br, els } });
        continue;
      }
      out.push(...simple(l.text, l.i));
      pos++;
    }
    return [out, pos];
  }
  if (L.length && L[0].ind > 0) throw pe('IndentationError', 'unexpected indent', L[0].i);
  return block(0, 0)[0];
}

function Runtime(code, inputs) {
  this.lines = String(code).replace(/\r/g, '').split('\n');
  this.inq = (inputs || []).slice(); this.G = new Map(); this.out = []; this.B = mkBuiltins(this);
  this.err = null; this.done = false; this.last = -1; this.cur = -1; this.changed = new Set(); this.wait = null; this.steps = 0; this.taken = [];
  try { this.prog = parseProgram(this.lines); }
  catch (e) { if (e instanceof PyErr) { this.err = e; this.done = true; return; } throw e; }
  this.gen = this.run(this.prog);
  const f = this.gen.next(); if (f.done) this.done = true; else this.cur = f.value.line;
}
const R = Runtime.prototype;
R.write = function (s, t = 'o') { if (!s) return; const l = this.out[this.out.length - 1]; if (l && l.t === t) l.s += s; else this.out.push({ t, s }); };
R.text = function () { return this.out.map(x => x.s).join(''); };
R.get = function (id) {
  if (this.Lc && this.Lc.has(id)) return this.Lc.get(id);
  if (this.G.has(id)) return this.G.get(id);
  if (id in this.B) return this.B[id];
  throw new PyErr('NameError', `name '${id}' is not defined`);
};
R.ev = function (n) {
  switch (n.k) {
    case 'lit': return n.v;
    case 'lit_': return n.v;
    case 'name': return this.get(n.id);
    case 'slice': {
      const o = this.ev(n.o); if (!(isS(o) || isL(o))) throw TE(`'${tname(o)}' object is not subscriptable`);
      const g = x => { if (!x) return null; const v = this.ev(x); if (v === null) return null; if (!(isI(v) || isB(v))) throw TE('slice indices must be integers or None'); return Number(num(v)); };
      const L = o.length; let st = g(n.p[2]); if (st === 0) throw VE('slice step cannot be zero'); st = st ?? 1;
      let a = g(n.p[0]), b = g(n.p[1]);
      const nz = (x, d) => x === null ? d : x < 0 ? Math.max(x + L, st > 0 ? 0 : -1) : Math.min(x, st > 0 ? L : L - 1);
      a = nz(a, st > 0 ? 0 : L - 1); b = nz(b, st > 0 ? L : -1);
      const r = []; if (st > 0) for (let i = a; i < b; i += st) r.push(o[i]); else for (let i = a; i > b; i += st) r.push(o[i]);
      return isS(o) ? r.join('') : r;
    }
    case 'list': return n.items.map(x => this.ev(x));
    case 'un': { const v = this.ev(n.a); if (!isN(v)) throw TE(`bad operand type for unary ${n.op}: '${tname(v)}'`); const x = num(v); return n.op === '-' ? (isI(x) ? -x : -x) : x; }
    case 'bin': return binop(n.op, this.ev(n.a), this.ev(n.b));
    case 'cmp': { let a = this.ev(n.xs[0]); for (let i = 0; i < n.ops.length; i++) { const b = this.ev(n.xs[i + 1]); if (!cmp1(n.ops[i], a, b)) return false; a = b; } return true; }
    case 'and': { const a = this.ev(n.a); return truthy(a) ? this.ev(n.b) : a; }
    case 'or': { const a = this.ev(n.a); return truthy(a) ? a : this.ev(n.b); }
    case 'not': return !truthy(this.ev(n.a));
    case 'attr': { const o = this.ev(n.o); if (isS(o) || isL(o)) { const M = (isS(o) ? SM : LM)[n.n]; if (!M) throw new PyErr('AttributeError', `'${tname(o)}' object has no attribute '${n.n}'`); return { fn: (a, kw) => { const r = M(o, a, this); if (n.n === 'sort' && kw && kw.reverse !== undefined && truthy(kw.reverse)) o.reverse(); return r; }, name: n.n, meth: true, mut: isL(o) }; } if (o && o.mod) { if (!(n.n in o)) throw new PyErr('AttributeError', `module '${o.mod}' has no attribute '${n.n}'`); return o[n.n]; } throw new PyErr('AttributeError', `'${tname(o)}' object has no attribute '${n.n}'`); }
    case 'idx': { const o = this.ev(n.o), x = this.ev(n.x); if (!(isS(o) || isL(o))) throw TE(`'${tname(o)}' object is not subscriptable`); if (!(isI(x) || isB(x))) throw TE(`${tname(o)} indices must be integers, not ${tname(x)}`); let i = Number(num(x)); if (i < 0) i += o.length; if (i < 0 || i >= o.length) throw new PyErr('IndexError', `${tname(o)} index out of range`); return o[i]; }
    case 'call': {
      const f = this.ev(n.f);
      if (f && f.cls) { const B = this.B[f.cls]; if (!B) throw TE(`cannot create '${f.cls}' instances`); return B.fn(n.args.map(a => this.ev(a)), {}); }
      if (!f || !f.fn) throw TE(`'${tname(f)}' object is not callable`);
      const args = n.args.map(a => this.ev(a)), kw = {}; for (const k in n.kw) kw[k] = this.ev(n.kw[k]);
      if (f.user) return this.callUser(f, args);
      if (f.name !== 'print' && f.name !== 'sorted' && !(f.meth && f.name === 'sort') && Object.keys(kw).length) throw TE(`${f.name}() takes no keyword arguments`);
      const r = f.fn(args, kw);
      if (f.mut && n.f.k === 'attr' && n.f.o.k === 'name') this.changed.add(n.f.o.id);
      return r;
    }
  }
};
R.setv = function (nm, v) {
  if (typeof nm === 'object') { const o = this.get(nm.name); const i = this.lidx(o, nm.x); o[i] = v; this.changed.add(nm.name); return; }
  if (this.Lc) this.Lc.set(nm, v); else { this.G.set(nm, v); this.changed.add(nm); }
};
R.lidx = function (o, xn) {
  if (isS(o)) throw TE("'str' object does not support item assignment"); if (!isL(o)) throw TE(`'${tname(o)}' object does not support item assignment`);
  const x = this.ev(xn); if (!(isI(x) || isB(x))) throw TE(`list indices must be integers, not ${tname(x)}`);
  let i = Number(num(x)); if (i < 0) i += o.length; if (i < 0 || i >= o.length) throw new PyErr('IndexError', 'list assignment index out of range'); return i;
};
R.callUser = function (f, args) {
  if (args.length !== f.params.length) throw TE(`${f.name}() takes ${f.params.length} positional argument${f.params.length === 1 ? '' : 's'} but ${args.length} ${args.length === 1 ? 'was' : 'were'} given`);
  if ((this.depth = (this.depth || 0) + 1) > 200) { this.depth = 0; throw new PyErr('RecursionError', 'maximum recursion depth exceeded'); }
  const saveL = this.Lc, saveR = this.retv; this.Lc = new Map(f.params.map((p, i) => [p, args[i]])); this.retv = null;
  try {
    const g = this.run(f.body); let k = 0;
    for (;;) { const r = g.next(); if (r.done) break; if (r.value.wait != null) throw new NeedInput(r.value.wait); if (++k > 20000) throw new PyErr('Sonsuz dövr', 'funksiya 20 000 addımdan çox işlədi'); }
    return this.retv;
  } finally { this.Lc = saveL; this.retv = saveR; this.depth--; }
};
R.exec = function (s) {
  switch (s.k) {
    case 'import': { if (!MODS[s.mod]) throw new PyErr('ModuleNotFoundError', `No module named '${s.mod}'`); this.G.set(s.mod, MODS[s.mod]()); this.changed.add(s.mod); break; }
    case 'from': { if (!MODS[s.mod]) throw new PyErr('ModuleNotFoundError', `No module named '${s.mod}'`); const m = MODS[s.mod](); for (const nm of s.names) { if (nm === '*') { for (const k in m) if (k !== 'mod') { this.G.set(k, m[k]); this.changed.add(k); } continue; } if (!(nm in m) || nm === 'mod') throw new PyErr('ImportError', `cannot import name '${nm}' from '${s.mod}'`); this.G.set(nm, m[nm]); this.changed.add(nm); } break; }
    case 'assign': { const v = this.ev(s.e); for (const nm of s.names) this.setv(nm, v); break; }
    case 'aug': { if (typeof s.name === 'object') { const t = s.name, o = this.get(t.name), i = this.lidx(o, t.x); o[i] = binop(s.op, o[i], this.ev(s.e)); this.changed.add(t.name); break; } this.setv(s.name, binop(s.op, this.get(s.name), this.ev(s.e))); break; }
    case 'return': { this.retv = s.e ? this.ev(s.e) : null; break; }
    case 'def': { const f = { user: true, fn: true, name: s.name, params: s.params, body: s.body }; this.setv(s.name, f); break; }
    case 'expr': this.ev(s.e); break;
    case 'pass': break;
    case 'del': for (const t of s.ts) this.del(t); break;
  }
};
R.del = function (t) {
  if (t.k === 'name') { this.get(t.id); if (this.Lc && this.Lc.has(t.id)) this.Lc.delete(t.id); else { this.G.delete(t.id); this.changed.add(t.id); } return; }
  const o = this.ev(t.o), root = n => n.k === 'name' ? n.id : n.o ? root(n.o) : null, r = root(t.o);
  if (!isL(o)) throw TE(`'${tname(o)}' object doesn't support item deletion`);
  if (t.k === 'idx') {
    const x = this.ev(t.x); if (!(isI(x) || isB(x))) throw TE(`list indices must be integers, not ${tname(x)}`);
    let i = Number(num(x)); if (i < 0) i += o.length; if (i < 0 || i >= o.length) throw new PyErr('IndexError', 'list assignment index out of range'); o.splice(i, 1);
  } else { const keep = o.slice(), ix = this.ev({ k: 'slice', o: { k: 'lit_', v: keep.map((_, j) => j) }, p: t.p }).map(Number), S = new Set(ix); o.splice(0, o.length, ...keep.filter((_, j) => !S.has(j))); }
  if (r) this.changed.add(r);
};
// input gözləyəndə əmri təmiz təkrarlamaq üçün
R.retry = function* (f, line) {
  for (;;) {
    const snap = this.out.map(x => ({ ...x })); this.taken = [];
    try { return f(); }
    catch (e) { if (e instanceof NeedInput) { this.inq.unshift(...this.taken); this.out = snap; yield { wait: e.prompt, line }; continue; } throw e; }
  }
};
R.run = function* (stmts) {
  for (const { line, s } of stmts) {
    yield { line };
    if (s.k === 'break' || s.k === 'continue') return s.k;
    if (s.k === 'return') { yield* this.retry(() => this.exec(s), line); return 'return'; }
    if (s.k === 'if') {
      let done = false;
      for (const b of s.br) {
        if (b !== s.br[0]) yield { line: b.line };
        const c = yield* this.retry(() => this.ev(b.cond), b.line);
        if (truthy(c)) { const r = yield* this.run(b.body); if (r) return r; done = true; break; }
      }
      if (!done && s.els) { const r = yield* this.run(s.els.body); if (r) return r; }
    } else if (s.k === 'while') {
      let first = true;
      for (;;) {
        if (!first) yield { line }; first = false;
        const c = yield* this.retry(() => this.ev(s.cond), line);
        if (!truthy(c)) break;
        const r = yield* this.run(s.body); if (r === 'break') break; if (r === 'return') return r;
      }
    } else if (s.k === 'for') {
      const seq = yield* this.retry(() => this.ev(s.it), line);
      let first = true;
      for (const v of iter(seq)) {
        if (!first) yield { line }; first = false;
        this.setv(s.name, v);
        const r = yield* this.run(s.body); if (r === 'break') break; if (r === 'return') return r;
      }
    } else yield* this.retry(() => this.exec(s), line);
  }
};
function* iter(v) {
  if (v && v.range) { const [a, b, c] = v.range; if (c > 0n) for (let i = a; i < b; i += c) yield i; else for (let i = a; i > b; i += c) yield i; return; }
  if (isS(v)) { for (const ch of v) yield ch; return; }
  if (isL(v)) { for (const x of v.slice()) yield x; return; }
  throw TE(`'${tname(v)}' object is not iterable`);
}
// generator iki cür yield edir; step növbəti icra ediləcək sətrə qədər irəliləyir
R.step = function () {
  if (this.done) return this.err ? 'error' : 'done';
  this.changed = new Set(); this.wait = null; const line = this.cur;
  try {
    for (;;) {
      const r = this.gen.next();
      if (r.done) { this.last = line; this.cur = -1; this.done = true; this.steps++; return 'done'; }
      const v = r.value;
      if (v.wait != null) { this.wait = v.wait; return 'input'; }
      this.last = line; this.cur = v.line; this.steps++;
      if (this.steps > 20000) throw new PyErr('Sonsuz dövr', 'proqram 20 000 addımdan çox işlədi və dayandırıldı — çox güman ki, dövr heç vaxt bitmir');
      return 'ok';
    }
  } catch (e) {
    if (e instanceof PyErr) { this.err = e; e.line = line; this.last = line; this.done = true; return 'error'; }
    if (e instanceof RangeError) { this.err = new PyErr('MemoryError', 'nəticə çox böyükdür'); this.err.line = line; this.done = true; return 'error'; }
    throw e;
  }
};
R.nextLine = function () { return this.done ? -1 : this.cur; };
R.feed = function (v) { this.inq.push(v); };
R.runAll = function (max = 30000) { let r; for (let i = 0; i < max; i++) { r = this.step(); if (r !== 'ok') return r; } return r; };

// tək ifadəni hesabla (vidjetlər üçün)
function evalExpr(src, pre = 'import math') {
  const rt = new Runtime(pre + '\n__r = ' + src, []);
  if (rt.err) return { err: rt.err };
  const r = rt.runAll(); if (r === 'error') return { err: rt.err };
  return { v: rt.G.get('__r') };
}
function run(code, inputs) { const rt = new Runtime(code, inputs); const r = rt.runAll(); return { out: rt.text(), err: rt.err, state: r, rt }; }


// ---------- ekran: rəngli kod və izləyici ----------
const ESC = x => String(x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const BI = new Set(['range', 'ord', 'chr', 'print', 'input', 'int', 'float', 'str', 'type', 'abs', 'round', 'len', 'max', 'min', 'bool', 'list']);
function hlLine(l) {
  let o = '', i = 0;
  while (i < l.length) {
    const c = l[i];
    if (c === '#') { o += `<span class="hc">${ESC(l.slice(i))}</span>`; break; }
    if (c === '"' || c === "'") { let j = i + 1; while (j < l.length && l[j] !== c) { if (l[j] === '\\') j++; j++; } o += `<span class="hs">${ESC(l.slice(i, j + 1))}</span>`; i = j + 1; continue; }
    const m = /^[\p{L}_][\p{L}\p{N}_]*/u.exec(l.slice(i));
    if (m) { const w = m[0]; o += KW.has(w) ? `<span class="hk">${w}</span>` : BI.has(w) || w === 'math' || w === 'random' ? `<span class="hb">${w}</span>` : ESC(w); i += w.length; continue; }
    const n = /^\d[\d_]*(\.\d*)?([eE][+-]?\d+)?/.exec(l.slice(i));
    if (n && !/[\p{L}_]/u.test(l[i - 1] || '')) { o += `<span class="hn">${n[0]}</span>`; i += n[0].length; continue; }
    o += ESC(c); i++;
  }
  return o;
}
const hl = code => String(code).split('\n').map(hlLine).join('\n');
const TB = { int: 'int', float: 'float', str: 'str', list: 'list', bool: 'bool', NoneType: 'None', module: 'modul', builtin_function_or_method: 'funksiya', type: 'tip' };

function mount(el, cfg) {
  cfg = typeof cfg === 'string' ? { code: cfg } : cfg;
  const orig = cfg.code || ''; let code = orig, rt = null, mode = '', inK = 0, editing = !!cfg.free;
  el.classList.add('pyw');
  const lines = () => code.split('\n');
  el.innerHTML = `${cfg.title !== false ? `<div class="wh"><i>${cfg.free ? 'SINAQ MEYDANÇASI' : 'PYTHON'}</i>${ESC(cfg.title || (cfg.free ? 'Öz kodunu yaz və işlət' : 'Kodu işlət'))}</div>` : ''}
  <div class="pybox"><div class="pyhd"><span class="dots"><i></i><i></i><i></i></span><span class="fn">${ESC(cfg.file || 'main.py')}</span><button class="pyed" type="button">✏ Dəyiş</button></div><div class="pycode"></div></div>
  ${cfg.guess ? `<div class="pyg"><label>Sənin cavabın (əvvəlcə özün tap):</label><div class="row" style="gap:8px;flex-wrap:nowrap"><textarea class="inp pygi" rows="1" autocapitalize="off" spellcheck="false" placeholder="${cfg.inp && cfg.inp.length ? 'nəticəni yaz…' : 'məs. A B'}"></textarea><button class="btn" data-a="guess">Yoxla</button></div><div class="pygr"></div></div>` : ''}
  <div class="pybt"><button class="btn" data-a="run">▶ İşlət</button><button class="btn g" data-a="step">👣 Addım-addım</button><button class="btn g" data-a="reset" hidden>↺</button></div>
  <div class="pyvars" hidden></div><div class="pycon" hidden></div>`;
  const $ = s => el.querySelector(s), box = $('.pycode'), con = $('.pycon'), vars = $('.pyvars');
  function drawCode(errL = -1) {
    if (editing) {
      box.innerHTML = `<textarea class="pyta" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" rows="${Math.max(4, lines().length + 1)}" placeholder="print(&quot;Salam&quot;)">${ESC(code)}</textarea>${cfg.free ? '' : '<div class="pyedb"><button class="btn g" data-e="orig">Orijinal kod</button><button class="btn" data-e="ok">✔ Hazır</button></div>'}`;
      const ta = box.querySelector('textarea'); ta.oninput = () => { code = ta.value; ta.rows = Math.max(4, lines().length + 1); clear(); };
      box.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { if (b.dataset.e === 'orig') code = orig; editing = b.dataset.e === 'orig' ? editing : false; clear(); drawCode(); });
      $('.pyed').hidden = true; return;
    }
    $('.pyed').hidden = false;
    const cur = rt && mode === 'step' && !rt.done ? rt.nextLine() : -1, last = rt && mode === 'step' ? rt.last : -1;
    box.innerHTML = lines().map((l, i) => { const ws = /^ */.exec(l)[0].length; return `<div class="ln${i === errL ? ' er' : i === cur ? ' nx' : i === last ? ' ls' : ''}"><span class="n">${i === cur ? '➜' : i + 1}</span><span class="tx">${ws ? `<span class="ws">${'·'.repeat(ws)}</span>` : ''}${hlLine(l.slice(ws)) || ' '}</span></div>`; }).join('');
  }
  function clear() { rt = null; mode = ''; inK = 0; con.hidden = true; vars.hidden = true; $('[data-a="reset"]').hidden = true; $('[data-a="step"]').textContent = '👣 Addım-addım'; if (!editing) drawCode(); }
  function drawVars() {
    if (mode !== 'step') { vars.hidden = true; return; }
    const G = [...rt.G.entries()].filter(([k]) => k !== '__r');
    vars.hidden = false;
    vars.innerHTML = `<div class="pvh">Yaddaş (dəyişənlər) · addım ${rt.steps}</div>` + (G.length ? `<div class="pvg">${G.map(([k, v]) => { const t = tname(v); return `<div class="pv${rt.changed.has(k) ? ' ch' : ''}"><b>${ESC(k)}</b><span class="pvv">${ESC(v && v.mod ? 'math modulu' : v && v.fn ? 'funksiya' : repr(v).slice(0, 80))}</span><em class="ty ${t}">${TB[t] || t}</em></div>`; }).join('')}</div>` : '<div class="pve">Hələ dəyişən yoxdur</div>');
  }
  function drawCon(st) {
    con.hidden = false;
    let segs = rt.out, cut = 0; const tot = rt.text(), nl = (tot.match(/\n/g) || []).length;
    if (nl > 400) { let k = tot.length, c = 0; while (c < 400 && k > 0) { k = tot.lastIndexOf('\n', k - 1); c++; } cut = nl - 400; segs = [{ t: 'o', s: tot.slice(k + 1) }]; }
    let h = (cut ? `<span class="cend">… əvvəlki ${cut} sətir gizlədildi …</span>\n` : '') + segs.map(x => `<span class="${x.t === 'i' ? 'ci' : ''}">${ESC(x.s)}</span>`).join('');
    if (st === 'input') h += `<span class="cin"><span>${ESC(rt.wait)}</span><input class="cinp" value="${ESC(cfg.inp?.[inK] ?? '')}" autocapitalize="off" autocomplete="off" spellcheck="false" enterkeyhint="send"><button class="cgo" aria-label="Daxil et">⏎</button></span>`;
    if (rt.err) { const e = rt.err, hn = hint(e); h += `<div class="cer"><b>${e.type === 'Dəstəklənmir' ? 'Diqqət' : ESC(e.type)}</b>${e.line != null ? ` (sətir ${e.line + 1})` : ''}: ${ESC(e.message)}${hn ? `<small>${ESC(hn)}</small>` : ''}</div>`; }
    else if (st === 'done') h += `<div class="cend">— proqram bitdi${rt.text() ? '' : ' (ekrana heç nə çıxmadı)'} —</div>`;
    else if (st === 'ok' && mode === 'step' && !rt.out.length) h += '<div class="cend">Ekran hələ boşdur</div>';
    con.innerHTML = `<div class="ch">▶ Ekran (konsol)</div><pre>${h}</pre>`;
    const inp = con.querySelector('.cinp');
    if (inp) {
      const go = () => { rt.feed(inp.value); inK++; advance(); };
      inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
      con.querySelector('.cgo').onclick = go;
      setTimeout(() => { try { inp.focus({ preventScroll: true }); inp.select(); } catch (e) { } }, 30);
    }
  }
  function advance() {
    let st;
    if (mode === 'run') st = rt.runAll(); else st = rt.step();
    if (st === 'input' && mode === 'step' && rt.wait != null) { /* gözlə */ }
    drawCode(rt.err ? rt.err.line ?? -1 : -1); drawVars(); drawCon(st);
    const sb = $('[data-a="step"]'); sb.disabled = mode === 'step' && rt.done; sb.textContent = mode === 'step' ? (rt.done ? '✓ Bitdi' : '👣 Növbəti addım') : '👣 Addım-addım';
    $('[data-a="reset"]').hidden = false;
  }
  function start(m) {
    if (editing && !cfg.free) { editing = false; }
    rt = new Runtime(code, []); mode = m; inK = 0;
    if (rt.err || rt.done) { drawCode(rt.err ? rt.err.line : -1); vars.hidden = true; drawCon(rt.err ? 'error' : 'done'); $('[data-a="reset"]').hidden = false; $('[data-a="step"]').disabled = false; return; }
    if (m === 'step') { drawCode(); drawVars(); drawCon('ok'); $('[data-a="step"]').textContent = '👣 Növbəti addım'; $('[data-a="reset"]').hidden = false; return; }
    advance();
  }
  el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
    const a = b.dataset.a;
    if (a === 'reset') { $('[data-a="step"]').disabled = false; return clear(); }
    if (a === 'run') return start('run');
    if (a === 'guess') {
      const g = $('.pygi').value; if (!g.trim()) return;
      const r = run(code, cfg.inp || []); const nz = x => x.replace(/[\s]+/g, ' ').trim();
      let real = r.out; (cfg.inp || []).forEach(v => { real = real.replace(new RegExp(String(v).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\n'), ''); });
      if (cfg.inp && cfg.inp.length) real = r.out.split('\n').filter((_, k) => k >= cfg.inp.length).join('\n');
      const want = r.err ? r.err.type : real;
      const okk = r.err ? new RegExp(r.err.type.replace('Error', ''), 'i').test(g) || /xəta|error/i.test(g) : nz(g) === nz(real) || (nz(real) === '' && /heç|hec|bo[sş]/i.test(g));
      $('.pygr').innerHTML = `<div class="msg ${okk ? 'ok' : 'bad'}">${okk ? 'Düzdür! ' : 'Səhvdir. '}Düzgün cavab: <b style="font-family:JetBrains Mono,monospace">${r.err ? ESC(r.err.type) + ' — proqram xəta verir' : nz(real) ? ESC(nz(real)) : '(ekrana heç nə çıxmır)'}</b>${r.err && hint(r.err) ? `<br><small>${ESC(hint(r.err))}</small>` : ''}<br><small>İndi ▶ İşlət və ya 👣 Addım-addım ilə yoxla.</small></div>`;
      return;
    }
    if (a === 'step') { if (rt && mode === 'step' && !rt.done) { if (rt.wait != null) { con.querySelector('.cinp')?.focus(); return; } return advance(); } return start('step'); }
  });
  $('.pyed').onclick = () => { editing = true; clear(); drawCode(); setTimeout(() => box.querySelector('textarea')?.focus(), 20); };
  drawCode();
}

const HINT = {
  NameError: 'Belə ad yoxdur: dəyişənə əvvəlcə qiymət verilməlidir, adı da hərfi-hərfinə eyni yazılmalıdır (böyük-kiçik hərf fərqlidir).',
  SyntaxError: 'Yazılış qaydası pozulub — Python proqramı ümumiyyətlə işə salmadı.',
  IndentationError: 'Sətrin əvvəlində artıq boşluq var.',
  ZeroDivisionError: 'Sıfıra bölmək olmaz.',
  ValueError: 'Qiymət uyğun deyil: məsələn, hərfli mətni ədədə çevirmək olmur.',
  TypeError: 'Tiplər uyğun gəlmir: məsələn, mətnlə ədədi + ilə toplamaq olmaz.',
  ModuleNotFoundError: 'Belə modul yoxdur.',
  AttributeError: 'Modulda belə funksiya yoxdur.',
  Dəstəklənmir: '',
};
function hint(e) {
  if (/not callable/.test(e.message)) return 'Bu ad artıq funksiya deyil — ona qiymət verilib (məsələn, print = 5). Ona görə çağırmaq olmur.';
  if (/concatenate str/.test(e.message)) return 'Mətnə (str) yalnız mətn birləşdirmək olar. Ədədi əvvəl str() ilə mətnə çevirin.';
  if (/unsupported operand.*'(int|float)' and 'str'|unsupported operand.*'str' and '(int|float)'/.test(e.message)) return 'Ədədlə mətn arasında bu əməl olmur. Mətni int() və ya float() ilə ədədə çevirin.';
  if (e.type === 'Sonsuz dövr') return 'Şərtdəki dəyişən dövrün içində dəyişirmi? Real Python-da belə proqram Ctrl + C ilə dayandırılır.';
  if (/outside loop|not properly in loop/.test(e.message)) return 'break və continue yalnız dövrün (while, for) içində yazıla bilər.';
  if (/arg 3 must not be zero/.test(e.message)) return 'range()-də addım 0 ola bilməz.';
  if (/expected ':'/.test(e.message)) return 'if, elif, else, while və for sətrinin sonunda iki nöqtə ( : ) unudulub.';
  if (/expected an indented block/.test(e.message)) return 'if / else / while / for-dan sonrakı sətir soldan boşluqla (girinti, adətən 4 boşluq) yazılmalıdır.';
  if (/unexpected indent/.test(e.message)) return 'Bu sətrin əvvəlində artıq boşluq var: o, heç bir if-ə aid deyil, amma girintilidir.';
  if (/Maybe you meant '=='/.test(e.message)) return 'Müqayisə üçün qoşa == yazılır. Tək = dəyişənə qiymət verir.';
  if (/name '(true|false)' is not defined/.test(e.message)) return 'True və False yalnız böyük hərflə yazılır.';
  if (/math domain/.test(e.message)) return 'Mənfi ədədin kvadrat kökü yoxdur.';
  return HINT[e.type] ?? '';
}

const API = { Runtime, run, evalExpr, repr, toStr, tname, hint, PyErr, hl, hlLine, mount };
if (typeof module !== 'undefined') module.exports = API;
root.PY = API;
})(typeof window !== 'undefined' ? window : globalThis);
