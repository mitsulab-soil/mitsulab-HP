/* © mitsulab. 内部モデルの式で使う、計算のことば。同じ名前の計算が、画面を描く側（GPU）にもある */
export const { exp, log, pow, sqrt, abs, min, max, sin, cos, floor } = Math;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const step = (a, x) => (x < a ? 0 : 1);
export const yama = (波長, 山, 幅) => exp(-(((波長 - 山) / 幅) ** 2) / 2);   // 釣り鐘の形。山の波長で 1、離れるほど小さい
export const fract = x => x - Math.floor(x);
export const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
