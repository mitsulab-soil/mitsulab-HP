/* © mitsulab. 内部モデルの class の字をそのまま読み、GPU の式に組みなおす。
   見せるコード・言葉を選ぶコード・景色を描くコードを、ひとつにするための部品。
   読めるのは、数の計算だけ（const と return、＋−×÷、くらべる、? :、kotowari.js の計算のことば）。 */
const SHU = /\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/|(\d+\.?\d*(?:e-?\d+)?|\.\d+)|([\p{L}_$][\p{L}\p{N}_$ー]*)|(=>|<=|>=|===|&&|\|\||[-+*/%<>=?:.,;(){}\[\]!])/uy;
const kiru = s => { const T = []; SHU.lastIndex = 0; let m; while (SHU.lastIndex < s.length) { const i = SHU.lastIndex; m = SHU.exec(s); if (!m) throw new Error('読めない字: ' + s.slice(i, i + 20)); if (m[1]) T.push({ t: 'n', v: m[1], i }); else if (m[2]) T.push({ t: 'i', v: m[2], i }); else if (m[3]) T.push({ t: 'o', v: m[3], i }); } return T; };
const TSU = { '||': 1, '&&': 2, '===': 3, '<': 4, '>': 4, '<=': 4, '>=': 4, '+': 5, '-': 5, '*': 6, '/': 6 };

/* class の字 → { na, kazu:{名:{v,i,n}}, hou:{P:{hiki,bun}} } */
export function yomu(src) {
  const T = kiru(src); let k = 0;
  const p = () => T[k], v = () => T[k]?.v, na = x => { if (v() !== x) throw new Error(`「${x}」のはずが「${v()}」: ` + src.slice(p()?.i, p()?.i + 30)); return T[k++]; };
  const shiki = (b = 0) => { let a = tan(); for (;;) { const o = v(), y = TSU[o]; if (y && y > b) { k++; a = { k: 'b', o, a, b: shiki(y) }; } else if (o === '?' && b === 0) { k++; const c = shiki(); na(':'); a = { k: '?', a, b: c, c: shiki() }; } else return a; } };
  const tan = () => { const t = T[k++]; if (t.v === '-') return { k: '-', a: shiki(6) }; if (t.v === '!') return { k: '!', a: shiki(6) };
    let a; if (t.t === 'n') a = { k: 'n', v: t.v, i: t.i }; else if (t.v === '(') { a = { k: '(', a: shiki() }; na(')'); }
    else if (t.v === '[') { a = { k: '[', l: [], i: t.i }; while (v() !== ']') { a.l.push(shiki()); if (v() === ',') k++; } k++; }
    else if (t.v === '{') { a = { k: '{', l: [], i: t.i }; while (v() !== '}') { const n = T[k++]; if (v() === ':') { k++; a.l.push([n.v, shiki()]); } else a.l.push([n.v, { k: 'i', v: n.v }]); if (v() === ',') k++; } k++; }
    else if (t.t === 'i') a = { k: 'i', v: t.v }; else throw new Error('式が読めない: ' + src.slice(t.i, t.i + 30));
    for (;;) { if (v() === '.') { k++; a = { k: '.', a, v: T[k++].v }; } else if (v() === '(') { k++; const l = []; while (v() !== ')') { l.push(shiki()); if (v() === ',') k++; } k++; a = { k: 'c', a, l }; } else return a; } };
  na('class'); const R = { na: T[k++].v, src, kazu: {}, hou: {} }; while (v() !== '{') k++; k++;
  while (v() !== '}') { const n = T[k++];
    if (v() === '=') { k++; const s = p(), e = shiki(); na(';'); if (e.k === 'n') R.kazu[n.v] = { v: +e.v, i: s.i, n: s.v.length }; }
    else { na('('); const hiki = []; while (v() !== ')') { hiki.push(T[k++].v); if (v() === ',') k++; } k++; na('{'); const bun = [];
      while (v() !== '}') { const t = T[k++]; if (t.v === 'const') { const m = T[k++]; na('='); bun.push({ k: 'const', n: m.v, e: shiki(), i: t.i }); na(';'); } else if (t.v === 'return') { bun.push({ k: 'return', e: shiki(), i: t.i }); na(';'); } else throw new Error(`${R.na}.${n.v}：const と return だけ使えます: ` + src.slice(t.i, t.i + 30)); }
      k++; R.hou[n.v] = { hiki, bun }; } }
  return R;
}
export const HOU = ['P', 'M', 'R', 'E', 'Q'];
const HITOTSU = { p: 'P', m: 'M', r: 'R', e: 'E' };

/* モデルが、場のどの量を受けとるか（コードに書いてある物だけが届く） */
export function uketoru(R) { const S = new Set, f = x => { if (!x || typeof x !== 'object') return; if (Array.isArray(x)) return x.forEach(f); if (x.k === '.' && x.a.k === 'i' && x.a.v === 'ba') S.add(x.v); Object.values(x).forEach(f); }; HOU.forEach(h => f(R.hou[h]?.bun)); return [...S]; }

/* GPU の式へ。ba の量は baGL(名) が返す。モデルの数は uN[番号] に置き、いつでも替えられる */
export function gpu(R, jun, baGL) {
  const N = new Map, id = s => { if (!N.has(s)) N.set(s, 'v' + N.size); return N.get(s); }, ks = Object.keys(R.kazu); let o = '';
  const g = (e, h) => { switch (e.k) {
    case 'n': return /[.e]/.test(e.v) ? e.v : e.v + '.0';
    case '(': return '(' + g(e.a, h) + ')'; case '-': return '(-' + g(e.a, h) + ')'; case '!': return '(!' + g(e.a, h) + ')';
    case 'b': return '(' + g(e.a, h) + (e.o === '===' ? '==' : e.o) + g(e.b, h) + ')'; case '?': return '(' + g(e.a, h) + '?' + g(e.b, h) + ':' + g(e.c, h) + ')';
    case 'i': return id(h + ':' + e.v); case '[': return 'vec3(' + e.l.map(x => g(x, h)).join(',') + ')';
    case 'c': return e.a.v + '(' + e.l.map(x => g(x, h)).join(',') + ')';
    case '.': { const a = e.a.v; if (a === 'ba') return baGL(e.v); if (a === 'this') { const i = ks.indexOf(e.v); if (i < 0) throw new Error(`${R.na}：this.${e.v} が無い`); return `uN[${jun + i}]`; } if (HITOTSU[a]) return id(HITOTSU[a] + '=' + e.v); } }
    throw new Error('GPU の式にできない: ' + JSON.stringify(e)); };
  for (const h of HOU) for (const b of R.hou[h].bun) { if (b.k === 'const') o += `float ${id(h + ':' + b.n)}=${g(b.e, h)};\n`; else if (h === 'Q') o += `return ${g(b.e, h)};\n`; else for (const [n, e] of b.e.l) o += `float ${id(h + '=' + n)}=${g(e, h)};\n`; }
  return o;
}

/* 一行ずつ、いまの場所の値を出す（code の欄で、どの行で何が使われたかを見せる） */
export function tadoru(R, mo, ba, FN) {
  const X = {}, L = [];
  const g = (e, h, S) => { switch (e.k) { case 'n': return +e.v; case '(': return g(e.a, h, S); case '-': return -g(e.a, h, S); case '!': return !g(e.a, h, S);
    case '?': return g(e.a, h, S) ? g(e.b, h, S) : g(e.c, h, S); case 'i': return S[e.v]; case '[': return e.l.map(x => g(x, h, S)); case 'c': return FN[e.a.v](...e.l.map(x => g(x, h, S)));
    case '.': { const a = e.a.v; return a === 'ba' ? ba[e.v] : a === 'this' ? mo[e.v] : X[HITOTSU[a]][e.v]; }
    case 'b': { const a = g(e.a, h, S), b = g(e.b, h, S); return { '+': a + b, '-': a - b, '*': a * b, '/': a / b, '<': a < b, '>': a > b, '<=': a <= b, '>=': a >= b, '===': a === b, '&&': a && b, '||': a || b }[e.o]; } } };
  for (const h of HOU) { const S = {}; X[h] = {}; for (const b of R.hou[h].bun) if (b.k === 'const') { S[b.n] = g(b.e, h, S); L.push({ i: b.i, h, n: b.n, v: S[b.n] }); } else if (h === 'Q') { X.Q = g(b.e, h, S); L.push({ i: b.i, h, v: X.Q }); } else for (const [n, e] of b.e.l) X[h][n] = g(e, h, S); }
  return { L, X };
}
