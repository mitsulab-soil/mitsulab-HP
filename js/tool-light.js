/* 道具からの光が、空中に像を結ぶ（HP・胡蝶島・森・街で共通に使う）。© mitsulab
   使い方：const L = makeLight(THREE, scene, { kind:'lens', n:4 });
   毎こま L.update(dt, { src, pts, sel, on, press, t }) ── src＝光源（世界の座標）・pts＝層の中心の並び・sel＝選んでいる層・on＝0〜1 の現れ・press＝押してからの秒
   kind：lens（重なったレンズ）／wave（音の面）／ring（目盛りの輪）／level（目の高さの面）／relief（手ざわりの起伏）／strata（地面の断面） */
const KIND = { lens: 0, wave: 1, ring: 2, level: 3, relief: 4, strata: 5, halo: 6, touch: 7 };
const SPAN = { lens: [.155, .112], wave: [.165, .08], ring: [.12, .12], level: [.17, .058], relief: [.155, .085], strata: [.165, .075] };
const NOISE = 'float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}';
const LAYER_F = `precision highp float;varying vec2 v;varying float vz;uniform float uT,uK,uS,uP,uI,uB,uPx;uniform int uM;uniform vec3 uC,uA;${NOISE}
float ln(float d,float w){float b=w+uB*.05+uPx*.7;return exp(-d*d/(b*b))*w/b*1.6;}
void main(){vec2 p=v;float r=length(p),a=atan(p.y,p.x);if(r>1.)discard;
 float edge=smoothstep(1.,.55,r),I=0.,A=0.;float g=smoothstep(.35,1.,uK),fr=smoothstep(0.,.7,uK);
 if(uM==0){ /* レンズ：ふちへ向かって明るむ厚み。なかに、その目の細かさ */
  float R=.86,d=r-R;float rim=smoothstep(R-.5,R,r)*(1.-smoothstep(R,R+.05+uB*.1,r));I=rim*rim*.62+ln(d,.012)*.5*smoothstep(-.1,.0,fr-.5+.5*sin(a*.5+2.2));I+=.085*(1.-smoothstep(.2,R,r));
  if(uI<.5){A=(.35+.65*vn(mat2(.8,.6,-.6,.8)*p*5.+uT*.08))*.13;}
  else if(uI<1.5){A=(.5+.5*sin(p.y*34.))*.12+smoothstep(.5,.0,abs(p.x+.32))*.1+smoothstep(.5,.0,abs(p.x-.32))*.1;}
  else if(uI<2.5){A=smoothstep(.75,.0,length(p-vec2(.18,-.05)))*.5*(.8+.2*vn(mat2(.8,.6,-.6,.8)*p*4.+uT*.1));}
  else{float w=fract(r*4.2-uT*.35);A=smoothstep(.12,.0,abs(w-.5))*.4;}
  A*=1.-smoothstep(R-.1,R,r);}
 else if(uM==1){ /* 音の面：奥へ重なる波 */
  float f=uI<.5?9.:18.;for(int i=0;i<7;i++){float y=(float(i)-3.)*.2,e=exp(-p.x*p.x*2.6);float w=y+.09*e*sin(p.x*f-uT*2.2+float(i)*.55);I+=ln(p.y-w,.012)*(.5+.07*float(i));}I+=.07*edge;}
 else if(uM==2){ /* 目盛りの輪 */
  float R=.86;I=ln(r-R,.012)*.8+.05*edge+smoothstep(.5,R,r)*(1.-step(R,r))*.16;float n=uI<.5?96.:uI<1.5?60.:uI<2.5?32.:24.;float k=abs(fract(a/6.2832*n+uT*.02)-.5)/n*6.2832*r;A=smoothstep(.014+uB*.02,.0,k)*smoothstep(R-.16,R-.14,r)*(1.-step(R,r))*.8;}
 else if(uM==3){ /* 目の高さの面：水面のような薄い層 */
  I=.34*edge*edge+ln(r-.9,.02)*.75;float w=vn(p*vec2(3.,9.)+uT*.12);A=smoothstep(.07,.0,abs(w-.5))*.8*edge;}
 else if(uM==4){ /* 手ざわり：起伏の等しい高さの線 */
  float w=uI<.5?vn(p*vec2(5.,5.)):uI<1.5?vn(p*vec2(9.,2.2)):vn(p*13.);w=w*.7+.3*vn(p*9.+3.);float c=abs(fract(w*7.+.02*uT)-.5);I=.16*edge+w*w*.4*edge;A=smoothstep(.36,.5,c)*1.05*edge;}
 else if(uM==5){ /* 地面の断面 */
  for(int i=0;i<5;i++){float y=-.62+float(i)*.3+.1*(vn(vec2(p.x*2.2+float(i)*7.,uI))-.5);I+=ln(p.y-y,.014)*.6+smoothstep(.22,.0,y-p.y)*step(p.y,y)*(.05+.03*float(i));}I*=edge*2.1;vec2 g=p*20.,i=floor(g),c=i+.2+.6*vec2(h1(i),h1(i+7.));A=step(.8,h1(i+3.))*smoothstep(.17,.05,length(g-c))*.7*edge;}
 else if(uM==7){ /* 対象の手ざわり：横から光が当たって、起伏だけが浮く */
  vec2 f=uI<.5?vec2(9.,13.):uI<1.5?vec2(13.,2.):vec2(24.,24.);
  #define H7(q) (vn(mat2(.8,.6,-.6,.8)*((q)*f))*.5+vn(mat2(.28,.96,-.96,.28)*((q)*f)*1.9+4.)*.3+vn(mat2(-.6,.8,-.8,-.6)*((q)*f)*3.7+9.)*.2)
  vec2 e=vec2(.02,0.);float gx=H7(p+e)-H7(p-e),gy=H7(p+e.yx)-H7(p-e.yx);float l=max(0.,gx*.8+gy*.6);float show=smoothstep(0.,.35,uK*1.35-r);I=(pow(l*3.2,1.5)*.9+.05)*smoothstep(1.,.35,r)*show;if(uP<5.){float fq=(uI>.5&&uI<1.5)?p.y:p.x,fz=exp(-(fq-uP)*(fq-uP)*16.);I*=.45+1.1*fz;}}
 else{ /* 対象のしるし：うしろから当たった光。ふちが片側から明るむ */
  float d=r-.62;float side=.45+.55*cos(a-2.2);I=exp(-d*d*46.)*.5*side+exp(-d*d*700.)*.55*side*side+.1*smoothstep(1.,.3,r);I*=smoothstep(1.,.8,r);}
 if(uM<6){float q=mix(.2,1.,smoothstep(.16,.62,abs(p.y)));A*=q;if(uM==1||uM>2)I*=q;} /* ことばの通る帯は静かに */
 float scan=.93+.07*sin(gl_FragCoord.y*1.9),rip=0.;if(uP<1.2){float R=uP*1.25,d=r-R;rip=exp(-d*d*90.)*(1.-uP/1.2)*.9*step(.5,uS);}
 float sweep=exp(-pow((r-g*1.3)*5.,2.))*(1.-g)*.6;
 float b=(I*fr+A*g*(1.-.65*uB)+sweep)*mix(.5,1.35,uS)*scan+rip;
 gl_FragColor=vec4(mix(uC,uA,A*g*uS*.6)*b*smoothstep(0.,.12,uK),1.);}`;
const CONE_V = `attribute vec2 au;uniform vec3 uO,uX,uY,uN;uniform float uK,uW;varying float u;varying float a;varying vec3 vN,vP;
void main(){u=au.x;a=au.y;vec3 e=uN+(uX*cos(a)+uY*sin(a))*uW;float k=u*uK;vec3 s=uO+normalize(uX+vec3(1e-5))*cos(a)*.004+vec3(0.,.004,0.)*sin(a);vec3 P=mix(s,e,k);
 vec3 t=-uX*sin(a)+uY*cos(a),ax=normalize(uN-uO+vec3(1e-5));vN=normalize(cross(t,ax));vec4 m=viewMatrix*vec4(P,1.);vP=P;gl_Position=projectionMatrix*m;}`;
const CONE_F = `precision highp float;varying float u;varying float a;varying vec3 vN,vP;uniform float uT,uF,uE,uQ;uniform vec3 uC;${NOISE}
void main(){vec3 d=normalize(cameraPosition-vP);float f=abs(dot(normalize(vN),d));float n=vn(vec2(a*5.,u*2.-uT*.1))*.5+vn(vec2(a*17.,uT*.07))*.5;
 float b=(.1+.9*pow(1.-u,2.2))*(.35+.65*f)*(.55+.75*n)*smoothstep(1.,.82,u)*mix(1.,uQ,smoothstep(.42,.0,u))*(1.-uE*smoothstep(.1,.62,u));gl_FragColor=vec4(uC*b*uF,1.);}`;
const DUST_V = `attribute vec4 aq;uniform vec3 uO,uX,uY,uN;uniform float uK,uT,uH;varying float b;void main(){float u=fract(aq.x+uT*.018*(.4+aq.w)),a=aq.y*6.2832+uT*.12*(aq.w-.5),r=sqrt(aq.z)*.92;vec3 P=mix(uO,uN+(uX*cos(a)+uY*sin(a))*r,u);P.y+=sin(uT*.5+aq.y*20.)*.004;vec4 m=viewMatrix*vec4(P,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(uH*(.0016+.0022*aq.w)/-m.z,1.2,4.5);b=sin(u*3.1416)*(.35+.65*aq.w)*step(u,uK);}`;
export function makeLight(T, scene, o = {}) {
  const C = new T.Color(o.color || 0x9fdfe2), A = new T.Color(o.accent || 0xd9f6ff), kind = o.kind || 'lens', g = new T.Group(); g.frustumCulled = false; scene.add(g);
  /* 透けた画面の上でも、黒く塗らずに光だけを足す */
  const bl = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, toneMapped: false };
  const add = { ...bl, side: T.DoubleSide };
  const pg = new T.PlaneGeometry(2, 2), LV = 'varying vec2 v;varying float vz;void main(){v=position.xy;vec4 m=modelViewMatrix*vec4(position,1.);vz=-m.z;gl_Position=projectionMatrix*m;}';
  const layer = (m, i) => { const q = new T.Mesh(pg, new T.ShaderMaterial({ ...add, vertexShader: LV, fragmentShader: LAYER_F, uniforms: { uT: { value: 0 }, uK: { value: 0 }, uS: { value: 0 }, uP: { value: 9 }, uI: { value: i }, uB: { value: .4 }, uPx: { value: .01 }, uM: { value: KIND[m] }, uC: { value: C }, uA: { value: A } } })); q.frustumCulled = false; q.renderOrder = 5; g.add(q); return q; };
  const cg = new T.BufferGeometry(), N = 48, M = 10, au = [], ix = []; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) au.push(j / M, i / N * Math.PI * 2); for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; ix.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); }
  cg.setAttribute('au', new T.Float32BufferAttribute(au, 2)); cg.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(au.length / 2 * 3), 3)); cg.setIndex(ix);
  const ends = () => ({ uO: { value: new T.Vector3() }, uX: { value: new T.Vector3(.1, 0, 0) }, uY: { value: new T.Vector3(0, .1, 0) }, uN: { value: new T.Vector3() } });
  const cone = () => { const e = ends(), sh = [1, .55].map(w => { const q = new T.Mesh(cg, new T.ShaderMaterial({ ...add, vertexShader: CONE_V, fragmentShader: CONE_F, uniforms: { ...e, uK: { value: 0 }, uW: { value: w }, uT: { value: 0 }, uF: { value: 0 }, uE: { value: 0 }, uQ: { value: 1 }, uC: { value: C } } })); q.frustumCulled = false; q.renderOrder = 4; g.add(q); return q; });
    return { e, set(src, c, x, y, k, f, t, end = 0, near = 1) { e.uO.value.copy(src); e.uN.value.copy(c); e.uX.value.copy(x); e.uY.value.copy(y); for (const q of sh) { q.visible = k > .001 && f > .001; const u = q.material.uniforms; u.uK.value = k; u.uF.value = f; u.uT.value = t; u.uE.value = end; u.uQ.value = near; } } }; };
  const dg = new T.BufferGeometry(), dn = o.dust ?? 46, aq = new Float32Array(dn * 4).map(() => Math.random()); dg.setAttribute('aq', new T.BufferAttribute(aq, 4)); dg.setAttribute('position', new T.BufferAttribute(new Float32Array(dn * 3), 3));
  /* 光源のまたたかない小さな芯 */
  const c2 = document.createElement('canvas'); c2.width = c2.height = 64; { const x = c2.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.12, 'rgba(225,250,252,.7)'); gr.addColorStop(.4, 'rgba(160,225,230,.16)'); gr.addColorStop(1, 'rgba(120,200,210,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); }
  const tex = new T.CanvasTexture(c2), core = new T.Sprite(new T.SpriteMaterial({ ...bl, map: tex, depthTest: false, opacity: 0 })); core.renderOrder = 6; g.add(core);
  /* 碧や石畳にうっすら当たる光 */
  const pl = new T.PointLight(C, 0, 1.5, 1.6); g.add(pl);
  const pool = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ ...bl, map: tex, color: C, opacity: 0 })); pool.rotation.x = -Math.PI / 2; pool.renderOrder = 1; g.add(pool);
  const L = [], beams = [cone(), cone()], dust = beams.map(b => { const q = new T.Points(dg, new T.ShaderMaterial({ ...add, vertexShader: DUST_V, fragmentShader: 'precision mediump float;varying float b;uniform vec3 uC;uniform float uF;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(uC*b*uF*smoothstep(.5,.0,d),1.);}', uniforms: { ...b.e, uK: { value: 0 }, uT: { value: 0 }, uH: { value: 800 }, uF: { value: 0 }, uC: { value: A } } })); q.frustumCulled = false; q.renderOrder = 5; g.add(q); return q; });
  const marks = []; const V = () => new T.Vector3(), c = V(), x = V(), y = V(), s = (a, p, q) => { const k = Math.min(1, Math.max(0, (a - p) / (q - p))); return k * k * (3 - 2 * k); };
  let t = 0, lit = 0;
  const api = { group: g, color: C, light: pl, kind, setKind(k) { if (k === api.kind) return; api.kind = k; for (const q of L) { q.material.uniforms.uM.value = KIND[k]; q.userData.s = 0; } },
    /* pts：[{ p:世界の点, side:1|-1 }]  marks：[{ p, r, k }]（対象。k＝0〜1） */
    update(dt, { src, pts, sel = -1, on = 0, press = 9, cam, px = 800, marks: mk = [], power = 1, spill = 1, near = 1, still = false, ground = 0 }) {
      t += still ? 0 : dt; g.visible = on > .001; if (!g.visible || !src) { pl.intensity = 0; return; }
      const [SX, SY] = SPAN[api.kind]; while (L.length < pts.length) L.push(layer(api.kind, L.length)); const hit = press < .6 ? Math.exp(-press * 5) : 0; lit += ((sel >= 0 ? 1 : 0) - lit) * Math.min(1, dt * 8);
      const bx = [[1e9, -1e9, 1e9, -1e9, 0, 0], [1e9, -1e9, 1e9, -1e9, 0, 0]];
      L.forEach((q, i) => { const P = pts[i]; q.visible = !!P; if (!P) return; const on1 = i === sel ? 1 : 0, u = q.material.uniforms, S = q.userData.s = (q.userData.s || 0) + (on1 - (q.userData.s || 0)) * (still ? 1 : Math.min(1, dt * 9)), sd = P.side;
        const far = sel < 0 ? 1 : Math.min(3, Math.abs(i - sel)); q.userData.f = (q.userData.f ?? far) + (far - (q.userData.f ?? far)) * Math.min(1, dt * 7); const dz = .09 * S - .075 * q.userData.f, br = still ? 0 : Math.sin(t * .8 + i * 1.7) * .003;
        q.position.set(P.x ?? P.p.x + sd * SX * .92, P.p.y + br, P.p.z); /* 手前へ出ても、ことばの中心からずれない */ if (cam) q.position.addScaledVector(c.copy(q.position).sub(cam.position), -dz / Math.max(.2, cam.position.z - P.p.z)); else q.position.z += dz; q.rotation.set(api.kind === 'level' ? -1.0 : api.kind === 'ring' ? -.12 : -.06, -sd * .46, sd * .02); const k0 = .9 + .16 * S + .05 * hit * on1; q.scale.set(SX * k0, SY * k0 * (api.kind === 'level' ? 1.9 : 1), 1);
        u.uT.value = t; u.uK.value = s(on, .18 + i * .05, .8 + i * .05); u.uS.value = S; u.uP.value = on1 ? press : 9; u.uB.value = .12 + .32 * (1 - S) * Math.min(1, .5 + q.userData.f * .25); u.uPx.value = 2.2 / Math.max(20, px * SY / 1.3);
        const b = bx[sd > 0 ? 0 : 1]; b[0] = Math.min(b[0], q.position.x - SX * .8); b[1] = Math.max(b[1], q.position.x + SX * .8); b[2] = Math.min(b[2], q.position.y - SY * .8); b[3] = Math.max(b[3], q.position.y + SY * .8); b[4] += q.position.z; b[5]++; });
      const bk = s(on, .02, .5); beams.forEach((b, j) => { const B = bx[j], d = dust[j], on2 = B[5] > 0; if (!on2) { b.set(src, src, x, y, 0, 0, t); d.visible = false; return; } c.set((B[0] + B[1]) / 2, (B[2] + B[3]) / 2, B[4] / B[5]); x.set((B[1] - B[0]) / 2, 0, (j ? -1 : 1) * .05); y.set(0, (B[3] - B[2]) / 2, 0); const here = sel < 0 || (pts[sel] && (pts[sel].side > 0) === (j === 0)) ? 1 : .55; b.set(src, c, x, y, bk, .34 * power * here * (1 + .7 * hit), t, 0, near); d.visible = bk > .1; const u = d.material.uniforms; u.uK.value = bk; u.uT.value = t; u.uF.value = .8 * here * s(on, .3, 1); u.uH.value = px; });
      core.position.copy(src); core.material.opacity = s(on, 0, .06) * (.72 + .28 * hit); core.scale.setScalar(.1 + .05 * hit + .03 * (1 - s(on, 0, .5)));
      pl.position.copy(src); pl.position.z += .34; pl.position.x += .1 * (pts[Math.max(0, sel)]?.side || 1); pl.intensity = s(on, 0, .3) * (.06 + .035 * hit) * power * spill;
      pool.position.set((bx[0][5] ? (bx[0][0] + bx[0][1]) / 2 : src.x) * .6 + src.x * .4, ground + .012, src.z + .05); pool.scale.set(1.5, 1.1, 1); pool.material.opacity = .2 * s(on, .2, .9) * power;
      /* 対象：道具からの細い光が届き、うしろからふちが明るむ */
      mk.forEach((m, i) => { const e = marks[i] ||= { q: layer('halo', 0), b: cone() }, k = m && m.p ? m.k : 0; e.q.visible = k > .01; if (k <= .01) { if (e.q2) e.q2.visible = false; e.b.set(src, src, x, y, 0, 0, t); return; } const r = Math.max(.035, m.r * 1.5) * (1.25 - .25 * k); e.q.position.copy(m.p); if (cam) e.q.quaternion.copy(cam.quaternion); e.q.scale.set(r * 1.35, r * 1.35, 1); const u = e.q.material.uniforms; u.uK.value = k; u.uS.value = .55; u.uB.value = .1; u.uT.value = t; x.set(r * .62, 0, 0); y.set(0, r * .62, 0); e.b.set(m.src || src, m.p, x, y, s(k, 0, .7), .2 * power * k / (1 + 1.6 * Math.max(0, (m.src || src).distanceTo(m.p) - .5)), t, 1, near); const tx = m.tex ?? -1; if (tx >= 0) { const q2 = e.q2 ||= layer('touch', 0), w = q2.material.uniforms; q2.visible = true; q2.position.copy(m.p); if (cam) q2.quaternion.copy(cam.quaternion); q2.scale.set(tx === 1 ? .13 : .3, tx === 1 ? .34 : tx === 2 ? .12 : .1, 1); w.uI.value = tx; w.uK.value = k; w.uS.value = 1; w.uB.value = 0; w.uT.value = t; w.uP.value = m.fp ?? 9; } else if (e.q2) e.q2.visible = false; });
      for (let i = mk.length; i < marks.length; i++) { marks[i].q.visible = false; if (marks[i].q2) marks[i].q2.visible = false; marks[i].b.set(src, src, x, y, 0, 0, t); } } };
  return api;
}
