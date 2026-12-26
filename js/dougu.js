/* © mitsulab. 開発の章「道具」：参道の低い枝に、六つの道具が掛けてある。ひとつ手に取ると、枝がはねて昼の参道が開け、碧が身につける。
   受けとり方は、道具の所から広がって、画面の端まで、見えている空間の全部を変える（2026-12-25 本人「碧の周りだけ世界が変わっておかしい。全ての空間の見え方が変わるように」）。人の目とは「枝に戻す」で比べる。見え方はどれも模式 */
import { Eizo, waku, SP } from './aoi-eizo.js?v=1226h';
import { T } from './dougu-kotoba.js?v=1225a';
/* ── 道具の見え方（背景の描き手に、あとから足す） */
const GL = `uniform sampler2D sC;
/* 犬：青と黄の二つの受け口。細かい所は人より少しぼやける */
vec3 inu(vec2 u,vec3 P){vec3 c=boke(u,uCam.x*uR.w*.0018);float g=.34*c.r+.66*c.g,Y=dot(c,LW);return mix(vec3(Y),vec3(g,g,c.b),.9)*mix(.78,1.,kumo(P))*uEx;}
/* マムシ：目の像は暗く、日に温められた所がほのかに明るい */
vec3 mamushi(vec2 u,vec3 P){vec3 c=boke(gU,uCam.x*uR.w*.012);float Y=dot(c,LW),s=smoothstep(.90,1.,textureLod(sD,mi(u),3.).r),t=smoothstep(.14,.75,Y)*(1.-s);return (mix(vec3(.012,.020,.038),vec3(.070,.085,.115),smoothstep(0.,.6,Y)*(1.-s*.8))+t*vec3(.36,.125,.030))*uEx;}
/* 地磁気：磁北は真北から西へ 7.5°、伏角 49°。まばらな線が、物の後ろに隠れながら、地面へ入る */
vec3 jiba(vec2 u,vec3 P){const vec3 J=vec3(-.0856,-.7547,.6504);vec3 c=hito(u,P)*.76,r=normalize(vec3(rayOf(u),1.));float zP=length(P),a=0.,f=uCam.x*uR.w;for(int i=0;i<11;i++){float n=float(i);vec3 o=vec3((h21(vec2(n,1.7))-.5)*13.,-ME,2.6+n*1.7+h21(vec2(n,8.3))*2.4);float b=dot(r,J),e=dot(r,o),g=dot(J,o),t=min((b*e-g)/(1.-b*b),0.);vec3 Q=o+J*t;float s=dot(Q,r),d=length(Q-r*s);if(s>.4&&s<zP+.12){float x=d/s*f/max(1.,uRes.y/900.),q=fract(uT*.10-t*.045+h21(vec2(n,3.1)));a+=(exp(-x*x*.55)+.09*exp(-x*x*.02))*(.20+.80*exp(-q*5.))/(1.+s*.04);}}
 float Y=dot(c,LW);return c+mix(vec3(.50,.88,.90),vec3(1.,.95,.82),smoothstep(.05,.4,Y))*a*(.36+.6*Y)*gQ;}
/* 名前・立場：目の向く所だけに色が残り、縁が立つ。uP＝0 ことば、1 庭師、2 虫の研究者 */
vec3 tachiba(vec2 u,vec3 P){vec3 c=hito(u,P),b=look(u,3.2);sen(u);float h=P.y+ME,Y=dot(c,LW);gE*=1.-smoothstep(.10,.30,(b.b-b.r)/(dot(b,LW)+.02))*smoothstep(1.7,3.4,h);   /* 空に抜けた枝先には、線を起こさない */
 float k=uP<.5?smoothstep(.02,.4,gE)*.7+.3:uP<1.5?max(smoothstep(2.0,3.4,h),smoothstep(.34,.10,h)*smoothstep(3.2,4.2,abs(P.x))):smoothstep(.02,.25,h)*smoothstep(3.0,2.0,h)*(1.-smoothstep(16.,30.,P.z));float so=uP<.5?sora(look(u,0.),h):0.;   /* 名前だけの世界では、空も、もう少し沈む（名札が読める） */
 k*=1.-.6*so;return mix(vec3(Y)*vec3(.92,.98,1.02)*(.62-.27*so),c,k)+mix(vec3(.44,.84,.82),vec3(1.,.94,.80),smoothstep(.04,.42,Y))*gE*k*(.08+.55*Y)*gQ;}
/* 手ざわり：画の明るさのこまかな起伏を、低い光で照らしたレリーフに。uP＝0 石、1 樹皮、2 苔。石では、影（なだらかな明るさの移り）を引いて、目地と粒だけを残す */
vec3 tezawari(vec2 u,vec3 P){vec3 c0=hito(u,P);vec2 e=vec2(1.25)/uR.zw;float a=dot(look(u,2.4),LW)+.010,h=P.y+ME;vec2 g=vec2(dot(look(u+vec2(e.x,0.),0.)-look(u-vec2(e.x,0.),0.),LW),dot(look(u+vec2(0.,e.y),0.)-look(u-vec2(0.,e.y),0.),LW))/a;if(uP<.5){vec2 E=e*9.;vec2 G=vec2(dot(look(u+vec2(E.x,0.),3.)-look(u-vec2(E.x,0.),3.),LW),dot(look(u+vec2(0.,E.y),3.)-look(u-vec2(0.,E.y),3.),LW))/a;g=(g-G/9.)*4.4/(1.+16.*dot(G,G));g/=1.+.114*length(g);}float w=uT*.45,s=clamp((uP<.5?.62:.55)+dot(g,vec2(cos(w),.55+.45*sin(w)))*1.05,.04,1.5),K=textureLod(sK,mi(u),0.).r,
 m=uP<.5?smoothstep(.30,.05,h):uP<1.5?smoothstep(.06,.30,h)*(1.-smoothstep(18.,34.,P.z)):smoothstep(.02,.10,h)*smoothstep(.75,.35,h);float zen=.80*(1.-.20*smoothstep(26.,70.,P.z)),Z=max(gS,sora(c0,h)*smoothstep(14.,30.,P.z));/* 触れている面のほかも、全部が手ざわりになる。手のとどかない空は、色を失って沈む */vec3 t=uP<.5?vec3(.70,.645,.54):uP<1.5?vec3(.46,.41,.35):vec3(.33,.42,.27);t=mix(vec3(.45,.425,.385)*mix(.62,1.2,smoothstep(.02,.5,a)),t*(uP<.5?1.:mix(.75,1.15,smoothstep(.02,.5,a))),m);c0=mix(c0*.62,dot(c0,LW)*vec3(.30,.325,.34),Z);return mix(c0,t*s*(.50+.50*K),max(m,zen)*(1.-Z)*.92);}
/* 昔の道（想像図）：小径の両わき、水路、地割の境が、いまの道の面の上だけに出る */
vec3 mukashi(vec2 u,vec3 P){vec3 c=hito(u,P);float Y=dot(c,LW),o=textureLod(sC,mi(u),0.).b*smoothstep(0.,3.,uP*52.-P.z);return mix(vec3(Y)*vec3(1.05,.98,.86),c,.34)*.80+vec3(1.,.87,.60)*o*(.20+.80*Y)*mix(.5,1.,gQ);}
/* 地形：1 cm ごとの等高線。明るさが、高い所から低い所へ移る。uP＝1 は、低い所ほど青い */
vec3 chikei(vec2 u,vec3 P){vec3 c=hito(u,P);vec4 k=textureLod(sC,mi(u),0.);float Y=dot(c,LW),f=exp(-fract(k.g*3.6+uT*.13)*4.2);vec3 l=mix(vec3(.40,.86,.90),vec3(1.,.95,.82),smoothstep(.05,.45,Y));c*=.74;if(uP>.5)c=mix(c,vec3(.03,.20,.27)*(.25+1.3*Y),smoothstep(.30,.10,k.g)*step(.004,k.g)*.75);return c+l*k.r*(.18+.75*Y)*(.42+1.7*f)*mix(.5,1.,gQ);}
/* 地層：道を切り開いた断面。黒い表土の下に、火山灰の赤褐色の土 */
vec3 chisou(vec2 u,vec3 P){vec3 c=hito(u,P);vec2 r=rayOf(u);if(r.y>-.06)return c;float zg=-ME/r.y,X=r.x*zg-uP,wd=uCam.w>1.?1.25:.78,za=3.5,zb=uCam.w>1.?6.4:5.6,n1=fb(vec2(r.x*zg,zg)*1.9)-.5,n2=fb(vec2(r.x*zg,zg)*7.)-.5,e=n1*.42+n2*.12;
 float ins=min(min(zg-za-e*.5,zb+e*.4-zg),wd+e*.5-abs(X));if(ins<0.)return c*(1.-.30*smoothstep(-.10,0.,ins));float y=r.y*zb,x=r.x*zb,sh=1.;if(abs(x-uP)>wd){float zs=(sign(X)*wd+uP)/r.x;y=r.y*zs;x=zs*1.7+9.;sh=.42;}float d=-ME-y,g=fb(vec2(x,d)*vec2(2.3,3.1)),h=fb(vec2(x,d)*23.),k=fb(vec2(x,d)*vec2(80.,95.));
 vec3 s=vec3(.40,.385,.35);s=mix(s,vec3(.105,.088,.070),smoothstep(.090,.105,d+(h-.5)*.03));s=mix(s,vec3(.034,.024,.017),smoothstep(.155,.20,d+(g-.5)*.10));s=mix(s,vec3(.080,.043,.022),smoothstep(.40,.56,d+(g-.5)*.22));s=mix(s,vec3(.200,.096,.040),smoothstep(.56,.78,d+(g-.5)*.26));s*=.55+.55*h+.42*k;
 float ne=smoothstep(.985,1.,1.-abs(fb(vec2(x*2.6,d*1.1+x*.4))-.5)*1.6)*smoothstep(.12,.2,d)*smoothstep(.95,.5,d);s=mix(s,vec3(.20,.135,.080),ne*.55);return s*sh*mix(1.05,.70,smoothstep(0.,1.1,d))*smoothstep(-.01,.05,ins)*uEx;}
vec3 dogu(int v,vec2 u,vec3 P){if(v==1)return hachi(u,P);if(v==2)return koumori(u,P);if(v==3)return chikei(u,P);if(v==4)return inu(u,P);if(v==5)return mamushi(u,P);if(v==7)return jiba(u,P);if(v==8)return tachiba(u,P);if(v==9)return tezawari(u,P);if(v==10)return mukashi(u,P);if(v==12)return chisou(u,P);return hito(u,P);}`;
/* g 背景の見え方、a 碧の見え方、ps 予備の値、ha 落ち葉の速さ、ato 軌跡、oto 音、mv 目のずれ（右・上・前 m） */
const V = { sight: { g: 1, a: 1 }, dog: { g: 4, a: 4 }, pit: { g: 5, a: 5 }, batsee: { g: 2, a: 2, oto: 10 }, flight: { g: 6, ha: .18, ato: 1 }, north: { g: 7 }, hear: { g: 2, a: 2, oto: 10 }, hear20: { g: 2, a: 2, oto: 20 }, subsonic: { g: 2, a: 2, oto: 'hz' }, leafsound: { g: 6, ha: .55, oto: 'ha' }, time: { g: 6, ha: .25 }, pigeon: { g: 6, ha: .6 }, human: { g: 6, ha: 1 }, gecko: { g: 6, ha: 3 }, koyomi: { g: 0, hi: 1 }, history: { g: 10, nobi: 1 }, oldmap: { g: 10, ps: 1 }, strata: { g: 12, ana: 1 }, civil: { g: 3, ps: 0 }, language: { g: 8, ps: 0, fu: 0 }, gardener: { g: 8, ps: 1, fu: 1 }, entom: { g: 8, ps: 2, fu: 2 }, child: { g: 6, ha: 1, mv: [0, -.24, .5] }, watershed: { g: 3, ps: 1 }, touch: { g: 9, ps: 0 }, bark: { g: 9, ps: 1 }, moss: { g: 9, ps: 2 }, magnet: { g: 7 } };
/* 外で確かめる問い */
const TOI = { glasses: ['鳥居の赤は、ハチには何色？', 'What colour is the red gate to a bee?'], phones: ['鐘の音は、どこまで届く？', 'How far does a bell carry?'], dial: ['木の影は、どちらへ動く？', 'Which way will the shadows move?'], lantern: ['道の下に、川はある？', 'Is there a river under the street?'], hat: ['しゃがむと、何が大きくなる？', 'What grows larger when you crouch?'], glove: ['影は、指で読める？', 'Can your fingers read a shadow?'] };
/* 道具のある所（碧の動画の中の割合） */
const TE = { glasses: [.52, .26], phones: [.49, .26], hat: [.48, .18], dial: [.60, .635], lantern: [.475, .81], glove: [.16, .60] };
/* 名札：景色の画の中の場所（割合。PC、スマホ。r＝右の物へ短い線を引く。このときは、札の右の端の場所）。0 ことば、1 庭師、2 虫の研究者 */
const FU = [[[['鳥居', 'Gate'], [.498, .352], [.5, .385]], [['けやき', 'Zelkova'], [.892, .438, 'r'], [.90, .386]], [['灯籠', 'Lantern'], [.736, .345, 'r'], [.787, .456, 'r']], [['石', 'Stone'], [.60, .80], [.24, .64]]], [[['込みあった枝', 'Crowded branches'], [.70, .13], [.84, .36]], [['落ち葉', 'Fallen leaves'], [.93, .70], [.90, .62]]], [[['樹皮の\nすきま', 'Cracks in\nthe bark'], [.884, .385, 'r'], [.84, .375]], [['根もとの落ち葉', 'Leaves at the roots'], [.93, .703], [.195, .525]]]];
/* ぼうしをかぶった碧の幅（動画の中の割合）：ここまでの高さ、左、右 */
const HABA = [[.12, .40, .57], [.25, .30, .64], [.38, .28, .63], [.50, .26, .65], [.62, .26, .68], [.75, .30, .75], [.88, .31, .80], [1, .30, .81]];
const box = document.getElementById('s8Stage'), st = box && box.querySelector('.dg-stage');
if (st) {
  const en = () => +(document.documentElement.dataset.lang || document.documentElement.lang).startsWith('en'), $ = (q, r = st) => r.querySelector(q), $$ = (q, r = st) => [...r.querySelectorAll(q)], el = (t, c, p) => { const e = document.createElement(t); if (c) e.className = c; p && p.append(e); return e; };
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, net = navigator.connection || {}, slow = net.saveData || /2g/.test(net.effectiveType || ''), TOME = RM || slow, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }, uv = () => window.__uv;
  const dai = $('.dg-dai'), stick = document.querySelector('#sdHero .sd-stick'), A = 'img/aoi/d2/', B = 'img/view/';
  /* ── 昼の参道の側：左に言葉、下に残りの道具 */
  const ma = el('div', 'dg-ma', st), ji = el('div', 'dg-ji', ma), na = el('div', 'dg-na', ji), hi = el('div', 'dg-hi', ji), me = el('div', 'dg-me', ji), toi = el('div', 'dg-toi', ji), ba = el('a', 'dg-ba', ji), fu = el('div', 'dg-fu', ma), sh = el('div', 'dg-hoka', ma); me.setAttribute('role', 'group'); ba.target = '_blank'; ba.rel = 'noopener'; hi.setAttribute('aria-live', 'polite');
  const hoka = T.map((t, i) => { const b = el('button', 'dg-h', sh); b.type = 'button'; b.innerHTML = `<i><img src="img/view/ko_${t.k}.webp?v=1224k" width="176" height="176" alt="" decoding="async"></i><b></b>`; b.onclick = () => pick(i); return b; }), modoru = el('button', 'dg-md', ma); modoru.type = 'button'; modoru.onclick = () => back();
  const big = $$('.dg-t'); big.forEach((b, i) => b.onclick = event => {
    pick(i);
    if (event.detail === 0) me.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
  });
  // Each companion shares the tool's button, focus stop and keyboard action.
  // Anchors in the branch illustration (2360x1176 or 1000x2160).
  const allies = {
    glasses: [1405,145,801,399,'ミツバチ','Honeybee'],
    phones: [1762,370,702,946,'コウモリ','Bat'],
    dial: [1057,581,151,942,'車掌','Conductor'],
    lantern: [540,675,170,1430,'灯りの子','Light keeper'],
    hat: [870,251,330,274,'犬','Dog'],
    glove: [318,468,470,1420,'カエル','Frog']
  };
  const branch = $('picture',dai);
  const visitors = big.map((button,i)=>{
    const area=el('span','dg-companion',button);
    area.setAttribute('aria-hidden','true');
    if(T[i].k==='dial')button.style.zIndex='4';
    area.style.cssText='position:absolute;display:block;cursor:pointer';
    return {button,area,at:allies[T[i].k]}
  });
  function placeVisitors(){
    const mobile=matchMedia("(max-width:760px)").matches, scale=branch.offsetHeight/(mobile?2160:1176);
    if(!scale)return;
    const layout=visitors.map(({button,at},i)=>{
      const j=mobile?2:0, w=Math.max(46,scale*[357,123,255,128,148,114][i]);
      const h=Math.max(46,scale*[189,154,218,138,168,128][i]);
      return [branch.offsetLeft+at[j]*scale-button.offsetLeft-w/2,
              branch.offsetTop+at[j+1]*scale-button.offsetTop-h/2,w,h]
    });
    visitors.forEach(({area},i)=>{
      const [x,y,w,h]=layout[i];
      // Exclude the hat brim above the conductor's path on the wide layout.
      if(T[i].k==='dial')area.style.clipPath=mobile?'none':'polygon(0 38%,59% 30%,59% 0,100% 0,100% 100%,0 100%)';
      Object.assign(area.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'})
    })
  }
  new ResizeObserver(placeVisitors).observe(branch);
  placeVisitors();
  function nameVisitors(){
    const lang=en();
    visitors.forEach(({button,at},i)=>{
      button.setAttribute('aria-label',T[i].n[lang]+' · '+at[4+lang])
    })
  }
  nameVisitors();
  new MutationObserver(nameVisitors).observe(document.documentElement,{attributes:true,attributeFilter:['data-lang','lang']});
  ma.setAttribute('aria-hidden', 'true'); ma.inert = true;
  const kg = el('div', 'dg-kage', stick); kg.setAttribute('aria-hidden', 'true');
  let cur = -1, mode = null, E = null, al = 0, ot = 0, raf = 0, last = 0, tl = 0, vis = false;
  /* ── 言葉。下の印の名は、PC では意味の切れ目で二行に（スマホは一行のまま） */
  const futa = n => { const m = /^(.+?)(メガネ|ヘッドホン|ダイヤル|ランタン|ぼうし|グローブ)$/.exec(n) || /^(.+)( \S+)$/.exec(n); return m ? [m[1], el('br'), m[2]] : [n]; };
  // 車掌の一枚を、ほかの受け手に手渡す。別の現象を選ぶと解除。
  const relay = {dial:'time', glasses:'flight', phones:'leafsound', hat:'child'};
  const follows = () => !!(mode && V[mode.id].ha);
  const onLeaf = t => follows() && t.m.find(m => m.id === relay[t.k]);
  function kaku() { const e = en(); hoka.forEach((b, i) => { b.querySelector('b').replaceChildren(...futa(T[i].n[e])); const next = onLeaf(T[i]);
      b.setAttribute('aria-label', T[i].n[e] + (next ? (e ? ' · Leaf · ' : '・落ち葉・') + (i===cur ? mode : next).n[e] : ''));
      let mark = b.querySelector('svg');
      if (next && !mark) {
        mark = document.createElementNS('http://www.w3.org/2000/svg','svg');
        mark.setAttribute('viewBox','0 0 24 24'); mark.setAttribute('aria-hidden','true');
        mark.style.cssText='width:18px;height:18px;display:block;position:absolute;top:-7px;right:-3px;pointer-events:none;filter:drop-shadow(0 1px 2px #111)';
        mark.innerHTML='<path d="M5 17 Q1 6 21 2 Q21 22 7 19 L17 6 L4 22 L2 21Z" fill="#ffdf99" stroke="#352515" stroke-width="1.2" stroke-linejoin="round"/>';
        b.appendChild(mark);
      } else if (!next && mark) mark.remove();
       b.setAttribute('aria-pressed', i === cur); }); modoru.textContent = e ? 'Put it back' : '枝に戻す'; if (cur < 0) return; const t = T[cur], m = mode; na.textContent = t.n[e]; el('small', '', na).textContent = follows() ? (e ? 'Leaf · model' : '落ち葉・模式') : (e ? 'model' : '模式'); { const o = m.o[e], k = o.indexOf('、') + 1; hi.replaceChildren(...(!e && k > 1 && k < o.length - 1 && o.length > (SP() ? 14 : 18) ? [o.slice(0, k), el('br'), o.slice(k)] : [o])); } toi.textContent = TOI[t.k][e]; ba.textContent = t.ba[e]; ba.href = t.ba[2];
    me.setAttribute('aria-label', e ? t.n[1] + ' functions' : t.n[0] + 'の機能'); if (me._t !== t.id + e) { me._t = t.id + e; me.replaceChildren(...t.m.map(q => { const b = el('button'); b.type = 'button'; b.dataset.id = q.id; b.textContent = q.n[e]; b.onclick = () => kiri(q); return b; })); } for (const b of me.children) b.setAttribute('aria-pressed', b.dataset.id === m.id);
    const F = V[m.id].fu; fu.replaceChildren(...(F == null ? [] : FU[F].map(([n, p, s]) => { const x = el('span'); x.textContent = SP() ? n[e].replace('\n', e ? ' ' : '') : n[e]; x._p = SP() ? s : p; x.className = x._p[2] || ''; return x; }))); okuFu(); yoke(); hakaru(); uv() && uv().mojiLater && uv().mojiLater(); }
  const okuFu = () => { if (!fu.firstChild) return; const w = waku(), a = SP() ? .5 : 1.6, iw = w.k * a, d = ma.getBoundingClientRect().top, x0 = (w.W - iw) / 2, y0 = (w.H - w.k) / 2; fu._o = 1 - ss(.10, .34, Math.abs(d) / w.H); for (const x of fu.children) { x._w ??= x.offsetWidth / 2; x._h ??= x.offsetHeight / 2; const p = x._c = [Math.max(x._w + 10, Math.min(w.W - x._w - 10, x0 + x._p[0] * iw - (x._p[2] ? x._w : 0))), y0 + x._p[1] * w.k]; x.style.transform = `translate(${p[0].toFixed(0)}px,${(p[1] - d).toFixed(0)}px) translate(-50%,-50%)`; } };
  /* 碧・言葉・下の列に重なる名札は、出さない */
  const yoke = () => { if (!fu.firstChild) return; const o = ma.getBoundingClientRect(), g = document.createRange(), R = [...ji.children, modoru].map(e => { g.selectNodeContents(e); return g.getBoundingClientRect(); }).concat(sh.getBoundingClientRect()), r = E && E.J && E.rect();
    for (const x of fu.children) { const [cx, cy] = x._c, l = cx - x._w, q = cx + x._w, t = cy - x._h, b = cy + x._h; let hit = t < 66 || R.some(z => z.width && l < z.right + 30 && q > z.left - 30 && t < z.bottom - o.top + 6 && b > z.top - o.top - 6); if (!hit && r) for (const y of [t, cy, b]) { const f = (y - r[1]) / r[3], h = f > .11 && HABA.find(z => f <= z[0]); if (h && l < r[0] + r[2] * h[2] + 12 && q > r[0] + r[2] * h[1] - 12) hit = true; } x.style.visibility = hit ? 'hidden' : ''; } };
  /* ── 碧 */
  let hidari = -.50; const shift = () => { if (cur < 0) { shift.c = -1; return SP() ? hidari : 0; } const J = E && E.J; if (T[cur].k !== 'glove') { hidari = -.50; shift.c = cur; } else if (SP() && J && J.na === 'glove' && shift.c !== cur) { shift.c = cur;   /* スマホのグローブ：伸ばした指先（画の左から 100）から反対の袖（732）までが、画面のまん中に収まる所に立つ */
    const o = J._ || (J._ = [J.f, J.y]); J.f = o[0] / .9; J.y = (o[1] + J.h) / .9 - J.h;   /* 伸ばした手と反対の袖が、両端にかからない大きさ。足もとの高さは変えない */
    const w = waku(), z = J.D, q = 1 / (1 - w.mv[2] / z); hidari = Math.max(-.50, Math.min(-.30, z * ((w.W / 2 - w.cx - (J.x + 416) * w.f / J.f * q) / (w.f * q) + w.mv[0] / z - w.mv[0] / w.piv))); } return SP() ? hidari : 0; }, tePos = () => { const r = E && E.J && E.rect(), w = waku(), p = TE[T[cur].k]; return r ? [r[0] + r[2] * p[0], r[1] + r[3] * p[1]] : [w.W * (SP() ? .6 : .7), w.H * .55]; };
  function hirogeru(now) { const u = uv(); if (!u || !u.dogu || !mode) return; const v = V[mode.id], [x, y] = tePos(), w = waku(), sp = SP(), X = u.D && u.D.T, kawari = X && X.on && X.r > w.W * .5;   /* もう広がっているときは、全部がその場で次の見え方に替わる */ u.dogu({ g: v.g || 0, x, y, R: v.g ? Math.hypot(w.W, w.H) + (sp ? 180 : 300) : 0, r0: kawari ? 1e9 : 60, haya: 1, b: sp ? 90 : 150, tw: 1, mv: v.mv || null, lk: v.hi ? hikari() : null, ps: v.nobi ? 0 : v.ana ? (sp ? -.12 : .12) : v.ps || 0, ji, al, now }); }
  /* じかんランタンと、ときのダイヤル：手に持った道具が、画面の下に切れない所まで碧を上げる。スマホは、下の道具の絵より上に。言葉に当たるときは、少し小さく */
  const hakaru = () => { if (cur < 0 || !/^(lantern|dial)$/.test(T[cur].k) || !SP()) return; const k = [cur, en(), innerWidth, innerHeight] + ''; if (taka.k === k) return; taka.k = k; taka.r = sh.offsetTop; taka.t = ji.offsetTop + ba.offsetTop + ba.offsetHeight; };
  const taka = () => { const J = E && E.J, n = J && J.na, la = n === 'lantern', di = n === 'dial', sp = SP(); if (E) E.yk = (la || di) && sp ? .035 : 0; if (!la && !di) return; const w = waku(), q = 1 / (1 - w.mv[2] / J.D), h = ma.clientHeight, o = J._ || (J._ = [J.f, J.y]), t0 = w.f / o[0] * q, yz = (w.mv[1] / J.D - w.mv[1] / w.piv) * w.f * q, c = di ? .70 : .905; let t, y; if (sp) { const b = (taka.r || h - 78) - (di ? 14 : 8); t = Math.min(t0, Math.max(t0 * .78, (b - (taka.t || 260) - 6) / (J.h * (c - .143)))); y = b - c * J.h * t; } else if (di) { t = t0; y = h - 58 - c * J.h * t; } else { t = Math.min(t0, (h - 82) / (J.h * .857)); y = h + 2 - J.h * t; } if (di) y = Math.min(y, w.cy + o[1] * t + yz); J.f = w.f * q / t; J.y = (y - w.cy - yz) / t; };
  /* 一日の光：朝 → 昼 → 夕方の灯り → 朝。26 秒でひとめぐり */
  const hikari = () => { const q = (tl % 26) / 26, a = ss(0, .16, q) - ss(.86, 1, q) * 0, h = ss(.10, .28, q) * (1 - ss(.42, .60, q)), y = ss(.42, .60, q) * (1 - ss(.84, .98, q)); return [cl(1 - h - y), h, y]; };
  const atama = () => { if (E) return E; E = new Eizo(stick, 'aoi-cv'); const { oku, yomu } = Eizo.prototype;   /* 一枚と動画で、立つ所を一つにそろえる */
    E.oku = u => { const s = E.S[u]; if (s) { E.J = s.J; taka(); } return oku.call(E, u); }; E.yomu = async u => { const q = await yomu.call(E, u), s = E.S[u]; if (s) q.J = s.J; return q; }; return E; };
  function kiri(m) { if (mode === m) return; mode = m; tl = 0; kaku(); hirogeru(1); naru(); leaf(); if (E) { E.kd = V[m.id].a || 0; E.km = 0; } mawasu(); }
  /* 押したら：言葉と景色はその場で替わり、枝は上へはねて薄れる */
  function pick(i) { const t = T[i], first = cur < 0; if (i === cur) return; cur = i; vis = true; mode = onLeaf(t) || t.m[0]; tl = 0; st.classList.add('on'); ma.inert = false; ma.removeAttribute('aria-hidden'); dai.inert = true; const e = atama(), u = A + t.k; if (e.gl && e.S[u]) { e.J = e.S[u].J; e.shift = shift(); } kaku(); if (e.gl) { const s = e.S[u]; e.shift = shift(); e.kd = V[mode.id].a || 0; e.km = 0; if (s) { e.J = s.J; al = first ? 0 : .35; } (TOME ? e.ichimai(u, '_k').then(() => { if (cur === i) { al = 1; e.oku(u); mawasu(); } }) : e.nagasu(u)).catch(() => { }); } hirogeru(1); naru(); leaf(); if (first) yose(); mawasu();
    window.dispatchEvent(new CustomEvent('dogu', { detail: { id: t.k } })); }
  function back() { if (cur < 0) return; const b = big[cur]; cur = -1; mode = null; st.classList.remove('on'); ma.inert = true; ma.setAttribute('aria-hidden', 'true'); dai.inert = false; uv() && uv().dogu && uv().dogu(null); shizuka(); leaf(); mawasu(); uv() && uv().mojiLater && uv().mojiLater(); b.focus({ preventScroll: true }); }
  /* 選んだら、画面いっぱいの所へなめらかに */
  function yose() { const r = st.getBoundingClientRect(), y = scrollY + r.top, a = y, b = y + Math.max(0, r.height - innerHeight), to = cl(scrollY, a, b), y0 = scrollY, d = to - y0; if (Math.abs(d) < 4) return; if (RM) return scrollTo({ top: to, behavior: 'instant' }); const t0 = performance.now(), D = cl(Math.abs(d) * .9, 260, 620); let stop = 0; const x = () => { stop = 1; }; for (const e of ['wheel', 'touchstart', 'keydown']) addEventListener(e, x, { once: true, passive: true }); const f = n => { if (stop) return; const q = cl((n - t0) / D), k = 1 - Math.pow(1 - q, 3); scrollTo({ top: y0 + d * k, behavior: 'instant' }); if (q < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
  /* ── 落ち葉：道具の見え方の内と外で、流れる速さがちがう */
  const lc = el('canvas', 'dg-ha', stick), lx = lc.getContext('2d'), li = new Image(); let L = [], focusLeaf = null; lc.setAttribute('aria-hidden', 'true');
  const leaf = () => { const v = mode && V[mode.id]; lc.style.display = v && v.ha ? 'block' : 'none';
    if (!v || !v.ha) { L = []; focusLeaf = null; return; }
    focusLeaf ??= {age:.12, h:.88, trail:[]};
     if (!li.src) li.src = B + 'ha6.webp?v=1223m'; if (!L.length) for (let i = 0; i < (SP() ? 16 : 30); i++) L.push(umare({}, 1)); for (const l of L) l.a = []; };
  const umare = (l, any) => { const z = 1.9 + Math.random() * 4.6, w = waku(), hw = w.W / w.f / 2 * z; return Object.assign(l, { z, x: (Math.random() * 2 - 1) * hw * 1.05, y: any ? -1.55 + Math.random() * (1.6 + z * .5) : z * w.cy / w.f + .1, s: .058 + Math.random() * .026, k: Math.floor(Math.random() * 6), p: Math.random() * 6.3, q: .75 + Math.random() * .5, t: Math.random() * 9, r: Math.random() * 6.3, h: Math.random() < .6 ? 1 : .62, a: [] }); };
  // 同じ葉の正規化した高さを、描画と音の両方で読む。低モーション時は静止した位置で比較。
  function drawLeaf(dt, w, d, v) {
    const a = focusLeaf, sp = SP();
    a.age += (RM ? 0 : dt * v.ha * .32);
    if (a.age >= 1) { a.age %= 1; a.trail.length = 0; }
    a.h = 1 - a.age;
    if (a.width !== w.W || a.height !== w.H) { a.trail.length = 0; a.width = w.W; a.height = w.H; }
    const phase = a.age * 14, cx = w.W*(sp ? .29 : .55), cy = w.H*(sp ? .31 : .19);
    const x = cx + w.W*(sp ? .092 : .061)*Math.sin(phase);
    const y = cy + w.H*(sp ? .46 : .62)*a.age;
    const r = .6*Math.cos(phase)-.22, size = cl(w.H*.085,42,78);
    const opacity = al * ss(0,.09,a.age) * (1-ss(.91,1,a.age));
    const paint = ([X,Y,R,S],alpha) => {
      const c = Math.cos(R)*size*d, s = Math.sin(R)*size*d;
      lx.setTransform(c*S,s*S,-s,c,X*d,Y*d); lx.globalAlpha = alpha;
      lx.drawImage(li,4*112,0,112,112,-.5,-.5,1,1);
    };
    const point = [x,y,r,.75+.24*Math.cos(phase*1.7)];
    if (v.ato && !RM) {
      a.trail.forEach((p,i)=>paint(p,opacity*(sp ? .50 : .32)*(i+1)/a.trail.length));
      const last = a.trail[a.trail.length-1];
      if (!last || Math.hypot(x-last[0],y-last[1]) > 12) a.trail.push(point);
      if (a.trail.length>6) a.trail.shift();
    } else a.trail.length=0;
    paint(point,opacity);
  }
  function ochiru(dt) { const v = V[mode.id], w = waku(), d = Math.min(devicePixelRatio || 1, 1.5), W = Math.round(w.W * d), H = Math.round(w.H * d); if (lc.width !== W || lc.height !== H) { lc.width = W; lc.height = H; } lx.setTransform(1, 0, 0, 1, 0, 0); lx.clearRect(0, 0, W, H); if (!li.complete || !li.naturalWidth) return; const X = uv() && uv().D && uv().D.T, mvv = w.mv, smallScreen = SP();
    // 控えの葉は操作目盛の手前で薄くする。
    const clearType = (x,y) => smallScreen
      ? ss(.28,.36,y/w.H) * (1-ss(.76,.86,y/w.H))
      : Math.max(ss(.37,.43,x/w.W), 1-ss(.28,.38,y/w.H), ss(.65,.75,y/w.H)) * (1-ss(.78,.85,y/w.H));
    if (RM) return drawLeaf(0,w,d,v);
    for (const l of L) { const px = w.cx + (l.x - mvv[0]) * w.f / l.z, py = w.cy - (l.y - mvv[1]) * w.f / l.z, inn = X && X.g ? 1 - ss(X.r - X.b * .4, X.r + X.b * .4, Math.hypot(px - X.x, (py - X.y) * .86)) : 1, k = 1 + (v.ha - 1) * inn, t = dt * k; l.t += t; const sw = Math.sin(l.t * l.q * 5.2 + l.p); l.y -= t * (.95 - .38 * Math.abs(sw)); l.x += t * (.42 * Math.cos(l.t * l.q * 2.6 + l.p) + .22); l.r += t * 1.6 * sw; if (l.y < -1.56) umare(l);
      if (v.ato && inn > .4) { if (!l.c || (l.c -= dt) <= 0) { l.c = .16; l.a.push([l.x, l.y, l.r, sw]); if (l.a.length > 9) l.a.shift(); } } else l.a.length = 0;
      const e = (x, y, r, sw, o) => { const q = l.s * w.f / l.z * d, g = Math.cos(l.t * 0 + sw * 1.25); lx.setTransform(Math.cos(r) * q, Math.sin(r) * q, -Math.sin(r) * q * g, Math.cos(r) * q * g, (w.cx + (x - mvv[0]) * w.f / l.z) * d, (w.cy - (y - mvv[1]) * w.f / l.z) * d); lx.globalAlpha = o * clearType((w.cx + (x - mvv[0]) * w.f / l.z),(w.cy - (y - mvv[1]) * w.f / l.z)); lx.drawImage(li, l.k * 112, 0, 112, 112, -.5, -.5, 1, 1); };
      l.a.forEach((a, i) => e(a[0], a[1], a[2], a[3], .07 + .30 * i / l.a.length * al)); lx.filter = 'none'; e(l.x, l.y, l.r, sw, l.h * al); } drawLeaf(dt,w,d,v); }
  /* ── 音：押したときだけ、短く */
  let ac = null, nd = []; const shizuka = () => { clearInterval(ot); for (const n of nd) try { n.stop(); } catch (e) { } nd = []; };
  function naru() { shizuka(); const k = mode && V[mode.id].oto; if (!k) return; if (!ac) { const m = mode; setTimeout(() => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } if (mode === m && cur >= 0) naru(); }, 240); return; }   /* 音の用意は重いので、景色が替わってから */ ac.resume(); const g = ac.createGain(); g.gain.value = .11; g.connect(ac.destination); const ton = (f0, f1, d, v = 1, at = 0) => { const o = ac.createOscillator(), q = ac.createGain(), t = ac.currentTime + at; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); q.gain.setValueAtTime(.0001, t); q.gain.exponentialRampToValueAtTime(v, t + Math.min(.01, d * .2)); q.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(q).connect(g); o.start(t); o.stop(t + d + .02); nd.push(o); };
    if (k === 'hz') { ton(200, 200, 2.4, 1); return; } if (k === 'ha') { let n = 0; ot = setInterval(() => { const l = focusLeaf; if (!l || n++ > 40) return shizuka(); if (!li.naturalWidth || l.age < .035 || l.age > .965) return; const h = l.h; ton(180 + 620 * h, 175 + 610 * h, .16, .7); }, 170); return; }
    /* アブラコウモリ 80 → 45 kHz、一声およそ 4 ミリ秒を、10 倍・20 倍にのばす */ const f = 80000 / k, h = 45000 / k, d = .004 * k; let n = 0; const go = () => { if (n++ > 7) return shizuka(); ton(f, h, d, 1); ton(f, h, d, .12, .02 * k / 10 + .05); }; go(); ot = setInterval(go, 90 * k / 10 + 260); }
  /* ── こま：碧の濃さ、落ち葉、一日の光 */
  function koma(n) { raf = 0; const dt = Math.min(.1, (n - (last || n - 16)) / 1000); last = n; const on = cur >= 0 && vis, r = st.getBoundingClientRect(), off = Math.max(0, r.top, innerHeight - r.bottom) / innerHeight, go = on ? 1 - ss(.10, .42, off) : 0, tgt = go; al += (tgt - al) * (1 - Math.exp(-dt * (tgt > al ? 9 : 14))); if (Math.abs(tgt - al) < .004) al = tgt; tl += dt; if (RM && mode) tl = V[mode.id].hi ? 17 : 8;   /* 動きを減らす設定：替わりきった所で止める */
    if (E && E.gl) { E.al = al; const v = mode && V[mode.id]; let k = v && v.a ? ss(.0, .8, tl) : 0; if (v && v.hi) { const q = hikari(); E.kd = q[2] > .02 ? 12 : 11; k = q[2] > .02 ? q[2] : q[0]; } E.km = uv() && uv().dogu ? k : 0; E.shift = shift(); taka(); E.paint(); if (al <= .003 && !on) E.tomeru(); else if (!document.hidden && E.src === E.v) E.tsuzuku(); }
    if (kg._o !== al) { kg._o = al; kg.style.opacity = al.toFixed(3); } if (tl > .5 && fu._y !== mode) { fu._y = mode; yoke(); }
    const u = uv(); if (u && u.dogu && mode) { const v = V[mode.id]; if (go < .05 && u.D.T.on) { u.dogu(null); shizuka(); } else if (go > .3 && !u.D.T.on) hirogeru(); if (u.D.T.on) { u.D.T.al = al; if (v.hi) u.D.T.lk = hikari(); if (v.nobi) u.D.T.ps = ss(0, 7, tl); if (v.hi || v.nobi) u.kick(); } fu.style.opacity = go * ss(.15, .6, tl) * (fu._o ?? 1); } if (L.length) ochiru(dt); if (on || al > 0) mawasu(); else last = 0; }
  function mawasu() { if (!raf) raf = requestAnimationFrame(koma); }
  new IntersectionObserver(e => { vis = e[e.length - 1].isIntersecting; if (vis) mawasu(); }, { rootMargin: '10%' }).observe(st);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { E && E.tomeru(); shizuka(); } else mawasu(); }); addEventListener('resize', () => { if (cur >= 0) { hakaru(); okuFu(); yoke(); hirogeru(); mawasu(); } });
  addEventListener('keydown', e => { if (e.key === 'Escape' && cur >= 0 && ma.contains(document.activeElement)) back(); });
  new MutationObserver(kaku).observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] }); kaku(); addEventListener('scroll', () => { if (cur >= 0) okuFu(); }, { passive: true });
  /* ── 先に用意しておく：はじめの一枚 → 見え方 → 動画（押してから待たせない） */
  const idle = f => (window.requestIdleCallback || (g => setTimeout(g, 80)))(f, { timeout: 900 });
  (async () => { const e = atama(); for (const t of T) { try { await e.ichimai(A + t.k, TOME ? '_k' : '_h'); } catch (x) { } await new Promise(idle); }
    const add = async () => { const u = uv(); if (!u || !u.view || u.view._dg) return; const w = u.view; w._dg = 1; const d = SP() ? 'sp' : 'pc', b = await fetch(`${B}chi_${d}.avif?v=1223m`).then(r => r.blob()).then(b => createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })); await w.more(GL); w.put('C', b); if (mode) hirogeru(); u.kick(); }; addEventListener('uv-ready', () => add().catch(x => console.warn('道具の見え方', x))); RM && uv() && uv().yoi && uv().yoi(); if (uv() && uv().view && uv().D.has.H) add().catch(x => console.warn('道具の見え方', x));
    if (!TOME) for (const t of T) { try { await e.yomu(A + t.k); } catch (x) { } await new Promise(idle); } })();
  window.__dg = { pick, kiri, back, get E() { return E; }, T, V };
}
