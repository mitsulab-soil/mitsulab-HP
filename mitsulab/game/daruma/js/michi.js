/* © mitsulab. 参道の、量と置き物。描く側（GPU）と、勝ち負けを決める側（JS）が、おなじ数を使う */
export const CAM = { h: 1.12, p: -15.5 * Math.PI / 180, t: Math.tan(24 * Math.PI / 180), as: 1.6 };
const S = Math.sin(CAM.p), C = Math.cos(CAM.p);
/* 場の点（右・上・奥、m）→ 画の中の位置（0〜1）と奥行き */
export const utsusu = (x, y, z) => { const Y = (y - CAM.h) * C - z * S, Z = (y - CAM.h) * S + z * C; return [.5 + x / Z / (2 * CAM.t * CAM.as), .5 - Y / Z / (2 * CAM.t), Z]; };
/* 画の中の位置 → 地面（高さ y）の点 */
export const jimenHe = (u, v, y = 0) => { const X = (u - .5) * 2 * CAM.t * CAM.as, Y = (.5 - v) * 2 * CAM.t, d = Y * C + S; if (d > -.02) return null; const Z = (y - CAM.h) / d; return [X * Z, Z * (C - Y * S)]; };
/* 立っている物：右・奥・太さ（m）。見通しを さえぎる */
export const TATSU = [[1.05, 4.13, .125], [-.86, 3.46, .150], [.56, 4.55, .150], [-.47, 5.0, .035], [.47, 4.97, .035], [-1.95, 5.90, .42]];
/* 相手の目 K から、点 P が どれだけ見えるか（0〜1）。木のうしろは 0 */
export const mieru = (x, z, k, haba = .02) => { let m = 1; const dx = k[0] - x, dz = k[1] - z, L = Math.hypot(dx, dz) || 1e-6;
  for (const [a, b, r] of TATSU) { const t = ((a - x) * dx + (b - z) * dz) / (L * L); if (t <= 0 || t >= 1) continue; const e = Math.abs((a - x) * dz - (b - z) * dx) / L, q = Math.min(1, Math.max(0, (e - r + haba) / (2 * haba))); m = Math.min(m, q * q * (3 - 2 * q)); } return m; };
export const GL_BA = `
const float cH=${CAM.h.toFixed(4)},cS=${S.toFixed(6)},cC=${C.toFixed(6)},cT=${CAM.t.toFixed(6)},cA=${CAM.as.toFixed(3)};
const vec3 TA[${TATSU.length}]=vec3[${TATSU.length}](${TATSU.map(a => `vec3(${a.map(v => v.toFixed(3))})`)});
vec3 basho(vec2 g,float Z){float X=(g.x-.5)*2.*cT*cA,Y=(.5-g.y)*2.*cT;return vec3(X*Z,cH+Z*(Y*cC+cS),Z*(cC-Y*cS));}
vec3 utsusu(vec3 p){float Y=(p.y-cH)*cC-p.z*cS,Z=(p.y-cH)*cS+p.z*cC;return vec3(.5+p.x/Z/(2.*cT*cA),.5-Y/Z/(2.*cT),Z);}
float mieru(vec2 P,vec2 K,float h){float m=1.;vec2 d=K-P;float L=max(length(d),1e-6);for(int i=0;i<${TATSU.length};i++){vec2 q=TA[i].xy-P;float t=dot(q,d)/(L*L);if(t<=0.||t>=1.)continue;m=min(m,smoothstep(-h,h,abs(q.x*d.y-q.y*d.x)/L-TA[i].z));}return m;}
/* 世界は、ケロの目から、まるくなめらかに広がる。uE：目の所（画の中）・大きさ・ふちのやわらかさ */
uniform vec4 uE;float hiro(vec2 g){return uE.z<=0.?0.:1.-smoothstep(uE.z-uE.w,uE.z,length((g-uE.xy)*vec2(cA,1.)));}
float okuyuki(vec4 q){return exp2((floor(q.r*255.+.5)*256.+floor(q.g*255.+.5))/65535.*9.);}`;
