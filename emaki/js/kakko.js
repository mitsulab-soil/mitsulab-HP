/* © mitsulab. かっこをひらく。「こびっととは」の章で、こびっとのまわりの景色は、いつもその子の受けとる世界に見えている。
   触れると Hello world! → Hello ( ) world! → Hello (new) world! と字がひらき、その世界が画面いっぱいへ広がる。もう一度触れると、もどる。
   世界の式は、四つの町と同じ物（x/09/ph/kanji.js）を読む。景色と奥行きは、章の背景（mitsulab/js/sando.js）と同じ画を使う */
const SHIKI='/x/09/ph/kanji_3.js?v=1230g',GA=new URL('../../mitsulab/img/',import.meta.url).href;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
/* その子が見つけた物：PC とスマホの、画の中の割合。字を書いてある子は、その字（ない子は、町の表のひとこと） */
const MITE={ame:[[.585,.70],[.69,.545]],katari:[[.60,.64],[.30,.60],'沼に、竜がいた','見沼に伝わる話'],fumi:[[.492,.405],[.60,.415],'「大門先」の鳥居','江戸名所図会'],mimi:[[.605,.25],[.20,.33]],kaze:[[.615,.18],[.80,.31]],toki:[[.54,.41],[.605,.43]],
 nae:[[.60,.475],[.16,.33]],megane:[[.60,.67],[.69,.545]],kaeru:[[.614,.45],[.83,.405],'止まってる物は、見えにくいな。'],koumori:[[.655,.42],[.815,.36],'近い木から、先に返るよ。'],aoi:[[.585,.63],[.69,.545],'手前から奥へ、測ってる。'],
 hachi:[[.492,.405],[.605,.42]],inu:[[.58,.67],[.69,.545]],akari:[[.60,.68],[.29,.61]],yuzu:[[.615,.55],[.80,.50]],kinoko:[[.585,.68],[.69,.545]],kame:[[.56,.25],[.62,.34]],
 dote:[[.585,.68],[.69,.545]],shigara:[[.63,.62],[.80,.57]],noki:[[.614,.44],[.83,.39]],niwa:[[.60,.23],[.82,.31]],hata:[[.615,.67],[.69,.545]]};
const VS=`#version 300 es
in vec2 p;out vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}`;
/* 物さしの線（x/09/ph/app.js と同じ式） */
const TOSEN=`float tosen(float d){vec3 s=vec3(1.,5.,20.),q=abs(fract(d/s+.5)-.5)*s,w=vec3(.010)+vec3(.0055,.0050,.0045)*d;vec3 l=exp(-q*q/(w*w));return max(l.x*.85*(1.-smoothstep(5.,13.,d)),max(l.y*(1.-smoothstep(24.,48.,d)),l.z*.7*(1.-smoothstep(60.,130.,d))));}
vec3 kikai(vec3 c,float l,float so){float m=dot(c,vec3(.3,.59,.11));vec3 b=mix(c,vec3(m)*vec3(.94,1.,1.02),.5)*mix(.66,.92,so);return b+(vec3(1.,.93,.78)-b)*l*.85;}
/**/`;
/* 一：景色と奥行きを、町の式が読める形で置く。寄せ方は sando.js と同じ */
const MOTO=`#version 300 es
precision highp float;in vec2 v;layout(location=0) out vec4 o;layout(location=1) out vec4 o1;
uniform sampler2D C0,D0,C1,D1;uniform float X;uniform vec4 A,KJ_g;uniform vec3 K;uniform vec2 V,Z,tn;const float HO=.502;
float dl(vec2 q,float l){return mix(textureLod(D0,q,l).r,textureLod(D1,q,l).r,X);}
vec2 yose(vec2 s){vec2 q=s;for(int i=0;i<5;i++){vec2 c=clamp(q,.001,.999);float iz=.075+.925*(dl(c,3.2)*.6+dl(c,2.)*.4);q=vec2(.5,HO)+(s-vec2(.5,HO)-K.xy*iz)*(1.-K.z*(.10+.9*iz));}return clamp(q,.001,.999);}
void main(){vec2 s=vec2(v.x*.5+.5,.5-v.y*.5)*V,q=yose((s-A.xy)/A.zw);vec3 c=mix(textureLod(C0,q,0.).rgb,textureLod(C1,q,0.).rgb,X),r=vec3(v.x*tn.x,1.,v.y*tn.y);float iz=.075+.925*dl(q,0.)-Z.x,L=length(r),d=iz<.0075?4000.:Z.y/iz*L;r/=L;
 float so=max(smoothstep(.016,.006,iz),smoothstep(.40,.56,dot(c,vec3(.3,.59,.11)))*smoothstep(-.02,.05,c.b-c.r)*smoothstep(.0,.04,r.z)),ho=1.-smoothstep(.03,.10,fwidth(log(d)));
 vec3 P=r*min(d,90.);float y=(1.-smoothstep(.10+.014*d,.24+.04*d,P.z-KJ_g.z))*smoothstep(0.,-.02,r.z);
 float e=floor(clamp(log(max(d,.005)/.005)/11.28978,0.,1.)*65534.+.5),b=floor(e/256.);o=vec4(c,y);o1=vec4(b/255.,(e-b*256.)/255.,so,ho);}`;
/* 三：どこまでを、その子の世界にするか。境目は、足もとから、落ち葉や影や幹の形にそってにじむ。字のある所には、木かげを落とす */
const FUCHI=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D C,M;uniform vec2 tn,V;uniform float gz,Kg,al;uniform vec4 c[5],q[5],J[4];uniform float Ja[4];uniform int n;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float nn(vec2 p){vec2 i=floor(p),f=p-i;f*=f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
void main(){vec2 fc=v*.5+.5;vec4 a=texture(C,fc),m=texelFetch(M,ivec2(clamp(fc,0.,.9999)*vec2(textureSize(M,0))),0);vec3 r=normalize(vec3(v.x*tn.x,1.,v.y*tn.y));
 float d=min(.005*exp((m.r*256.+m.g)*255./65534.*11.28978),90.);if(a.a>.01){float t=gz/min(r.z,-.004);if(t<90.&&abs(t-d)<.45*d)d=t;}
 vec3 P=r*d;float l=dot(textureLod(C,fc,3.5).rgb,vec3(.3,.59,.11)),k=0.,z=P.z-gz,u=(nn(vec2(P.x+z*.7,P.y-z*.5)*1.1)*.5+nn(vec2(P.x-z,P.y+z*.6)*3.1+7.)*.3+nn(vec2(P.x+z,P.y)*8.3+3.)*.2-.5)*.95+(l-.42)*.34;
 for(int i=0;i<n;i++){float t=q[i].w,x=length((P-c[i].xyz)*vec3(1.,1.,t>1.5?1.6:1.));if(t>1.5)k=max(k,q[i].y*smoothstep(-.02,.20,.74-x/c[i].z_+u));else if(t>0.)k=max(k,c[i].w>50.?1.:q[i].y*smoothstep(-.55,.55,c[i].w-log(clamp(x,.3,90.))+u));}
 vec2 s=vec2(fc.x,1.-fc.y)*V;float ko=0.;for(int i=0;i<4;i++){vec4 j=J[i];if(j.z<=j.x)continue;vec2 e=max(abs(s-(j.xy+j.zw)*.5)-(j.zw-j.xy)*.5,0.)/vec2(min(330.,V.x*.26),190.);ko=max(ko,exp(-dot(e,e)*2.)*Ja[i]);}
 o=vec4(vec3((1.-Kg)*(1.-.60*ko)),k*al);}`.replace('c[i].z_','(c[i].w*.526)');
const CSS=`#kobitachi .kk{position:absolute;left:34%;top:4%;translate:-50% 0;z-index:6;pointer-events:none;display:flex;align-items:baseline;white-space:nowrap;font:600 clamp(38px,3.9vw,64px)/1.2 var(--min);letter-spacing:.02em;color:#fbf7ec;text-shadow:0 0 3px #14100acc,0 2px 14px #14100acc,0 0 40px #14100a99;opacity:0;transition:opacity .16s}
#kobitachi .kk.on{opacity:1}#kobitachi .kk.kieru{opacity:0;transition:opacity .7s}
#kobitachi .kk i{font-style:normal;display:inline-block;overflow:hidden;width:.28em;transition:width .3s cubic-bezier(.2,.9,.3,1)}#kobitachi .kk i>span{display:flex;justify-content:space-between;opacity:0;transition:opacity .2s}
#kobitachi .kk i{position:relative}#kobitachi .kk i u{position:absolute;left:0;right:0;text-align:center;text-decoration:none;opacity:0;transition:opacity .25s}#kobitachi .kk[data-d="2"] i{width:1.75em}#kobitachi .kk[data-d="3"] i{width:3.1em}#kobitachi .kk[data-d="2"] i>span,#kobitachi .kk[data-d="3"] i>span{opacity:1}#kobitachi .kk[data-d="3"] i u{opacity:1}
#kobitachi .kk i>span{padding:0 .26em}
#kobitachi .kk-k{position:absolute;z-index:6;pointer-events:none;font:500 100px/1 var(--min);color:#fbf7ec;opacity:0;will-change:transform,opacity}
#kobitachi .kk-m{position:absolute;left:0;top:0;z-index:5;pointer-events:none;margin:0;width:max-content;max-width:min(78vw,20em);text-align:center;font:500 clamp(18px,1.5vw,24px)/1.5 var(--min);letter-spacing:.04em;color:#fbf7ec;padding-bottom:40px;opacity:0;transition:opacity .4s;text-shadow:0 0 3px #14100a,0 0 8px #14100ae0,0 1px 18px #14100acc;word-break:keep-all;overflow-wrap:anywhere}
#kobitachi .kk-m small{display:block;font-size:.72em;letter-spacing:.06em}#kobitachi .kk-m::after{content:"";position:absolute;left:var(--l,50%);top:calc(100% - 40px);height:var(--g,34px);border-left:1.5px solid #fbf7ec}#kobitachi .kk-m.on{opacity:1}
#kobitachi .sousa .hana{line-height:1.25}#kobitachi .hana small{display:block;font-size:12.5px;letter-spacing:.1em;margin-top:5px;font-weight:500}
#kobitachi .kk-a{position:absolute;left:50%;top:calc(50% + 112px);translate:-50% 0;min-height:44px;display:flex;align-items:center;white-space:nowrap;color:#fbf7ec;font:500 16px/1 var(--min);letter-spacing:.06em;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.35em;text-shadow:0 0 3px #0a0b09,0 1px 8px #0a0b09e6,0 0 22px #0a0b09b3;opacity:0;visibility:hidden;transition:opacity .3s,visibility .3s}
#kobitachi.haitta .kk-a{opacity:1;visibility:visible}#kobitachi.haitta .koe1,#kobitachi.hirogaru .koe1,#kobitachi:has(.kk-m.on) .koe1{opacity:0!important}
@media(max-width:760px){#kobitachi .kk{left:50%;top:7.5%;font-size:min(10.4vw,42px)}#kobitachi .kk-a{top:calc(50% + 106px)}#kobitachi .kk-m{padding-bottom:30px}#kobitachi .kk-m::after{top:calc(100% - 28px)}}@media(max-width:760px) and (max-height:720px){#kobitachi .kk-a{top:calc(50% + 97px)}}@media(min-width:761px) and (max-height:800px){#kobitachi .kk-a{top:calc(50% + 84px)}}
#kk-c{position:fixed;left:0;top:0;width:100vw;height:100lvh;z-index:-1;pointer-events:none}`;
export function hajimeru({KT,KOBI,ID,still}){
 const Y=KT.querySelector('.yoko'),HA=KT.querySelector('[data-hanasu]'),SO=KT.querySelector('.sousa'),towa=document.querySelector('.towa'),SPq=matchMedia('(max-width:760px)');
 document.head.insertAdjacentHTML('beforeend','<style>'+CSS+'</style>');
 const E=(t,c,h)=>{const e=document.createElement(t);e.className=c;e.innerHTML=h||'';return e};
 const kk=E('div','kk','Hello<i><span><b style="font-weight:inherit">(</b><u>new</u><b style="font-weight:inherit">)</b></span></i>world!'),k1=E('span','kk-k','('),k2=E('span','kk-k',')'),mo=E('p','kk-m'),aru=E('a','kk-a','この子と町を歩く');for(const e of[kk,k1,k2])e.setAttribute('aria-hidden','true');mo.setAttribute('aria-live','polite');KT.append(kk,k1,k2,mo);SO.append(aru);
 const at=()=>((Math.round(Y.scrollLeft/Math.max(1,Y.clientWidth))%ID.length)+ID.length)%ID.length,b0=HA.innerHTML,naka=()=>{const r=KT.getBoundingClientRect();return Math.max(0,Math.min(innerHeight,r.bottom)-Math.max(0,r.top))/Math.min(innerHeight,r.height)};
 /* 状態：0＝いつもの景色、1＝ひらいている途中、2＝その子の世界の中 */
 let j=0,ko=-1,mae=-1,t0=0,vv=0,mv=0,nokori=null,to=[],G=null,okuri=0,OK=false;
 const mato=(ms,f)=>to.push(setTimeout(f,still?0:ms)),tomeru=()=>{to.forEach(clearTimeout);to=[]};
 /* 画の中の割合 → 画面 */
 const ari=()=>{const W=innerWidth,H=KC?.H||innerHeight,b=G?.b||(SPq.matches?.5:1.6),k=Math.max(W/b,H);return[(W-b*k)/2,(H-k)/2,b*k,k]},ten=k=>{const m=MITE[k][+SPq.matches],a=ari();return[a[0]+m[0]*a[2],a[1]+m[1]*a[3]]};
 let KC=null;
 const fuda=k=>{const m=MITE[k],[x,y]=ten(k),o=KT.getBoundingClientRect(),W=innerWidth,sp=SPq.matches;mo.textContent='';for(const s of(m[2]||G?.KAN[k]?.hito||'').split(/(?<=、)/)){const b=E('span','');b.style.display='inline-block';b.textContent=s;mo.append(b)}if(m[3])mo.append(E('small','',m[3]));mo.style.width='';{const b=[...mo.querySelectorAll('span')];if(b.at(-1)?.offsetTop>b[0]?.offsetTop)mo.style.width=Math.ceil(Math.max(...b.map(s=>s.offsetLeft+s.offsetWidth))-Math.min(...b.map(s=>s.offsetLeft)))+2+'px'}const w=mo.offsetWidth,h=mo.offsetHeight,h0=towa.getBoundingClientRect(),mg=!sp&&h0.bottom>0&&h0.top<innerHeight?h0.left-20:W-14,X=Math.max(14,Math.min(mg-w,x-w/2));/* スマホは、子どもたちの頭の上に字を置いて、線を物までのばす */const y1=y-o.top;let sen=sp?Math.max(22,y1-(Math.max(0,-o.top)+innerHeight*.155+h-30)-4):34,ue=y1-sen-4-(h-(sp?30:40));/* PC：大きな Hello (new) world! に重なる時は、そのすぐ下へ */if(!sp&&kk.classList.contains('on')&&!kk.classList.contains('kieru')){const q=kk.getBoundingClientRect(),a=q.top-o.top,b=q.bottom-o.top;if(X+o.left<q.right+8&&X+w+o.left>q.left-8&&ue<b+4&&ue+h-40>a-4){ue=b+6;sen=Math.max(0,y1-4-(ue+h-40))}}mo.style.setProperty('--g',sen.toFixed(0)+'px');mo.style.setProperty('--l',cl(x-X,8,w-8).toFixed(1)+'px');mo.style.transform=`translate(${X.toFixed(1)}px,${ue.toFixed(1)}px)`};
 const hiraku=()=>{/* かっこが、左右へひらく。字のすぐ下から出て、字の下だけを広がる。Hello (new) world! にも、右の縦書きにも重ねない */if(still)return;const o=KT.getBoundingClientRect(),B=kk.querySelectorAll('b'),h0=towa.getBoundingClientRect(),ue=kk.getBoundingClientRect().bottom,D=Math.max(240,innerHeight-ue),S=D/118,mg=!SPq.matches&&h0.bottom>0&&h0.top<innerHeight?h0.left-20*S:innerWidth+20*S;[k1,k2].forEach((e,n)=>{const r=B[n].getBoundingClientRect(),x=r.left+r.width/2,s=r.height/120,y=ue+59*s;e.style.left=x-o.left-17+'px';e.style.top=y-o.top-50+'px';e.animate([{transform:`scale(${s})`,opacity:0},{opacity:.9,offset:.14},{opacity:.7,offset:.55},{transform:`translate(${(n?mg:-20*S)-x}px,${ue+D/2-y}px) scale(${S})`,opacity:0}],{duration:900,easing:'cubic-bezier(.35,.05,.35,1)'})})};
 const bo=()=>{const s=j===2;HA.innerHTML=s?'<b>もどる</b>':b0;KT.classList.toggle('haitta',s);KT.classList.toggle('hirogaru',j===1);if(ko>=0)aru.href=(/^(ishi|akari)$/.test(ID[ko])?'/x/12/':ID[ko]==='aoi'?'/x/14/':ID[ko]==='kame'?'/x/58/':'/x/09/')+'?kobit='+ID[ko];/* イシ・アカリは川越へ。碧は渋谷へ、ノコは胡蝶島へ */aru.tabIndex=s?0:-1};aru.tabIndex=-1;
 const naru=i=>{ko=i;KOBI.koe(i);const x=ten(ID[i])[0];mato(950,()=>KOBI.miseru(i,x))};
 const mono=()=>{fuda(ID[ko]);mo.classList.add('on')};
 /* 三：世界に入る */
 const hairu=()=>{if(j!==1)return;tomeru();kk.dataset.d=3;kk.classList.add('on');hiraku();j=2;t0=performance.now();vv=still?1:Math.max(vv,.02);nokori=null;bo();G?.okosu();mato(560,mono);to.push(setTimeout(()=>kk.classList.add('kieru'),1900))};
 const iru=i=>{tomeru();mo.classList.remove('on');nokori=null;mae=-1;vv=0;j=1;kk.classList.remove('kieru');kk.dataset.d=1;kk.classList.add('on');naru(i);bo();G?.saki(ID[i]);if(still)return hairu();mato(380,()=>kk.dataset.d=2);const f=()=>G.ok(ID[i])?hairu():to.push(setTimeout(f,60));mato(800,f)};
 /* となりの子の世界へ */
 const utsuru=i=>{if(i===ko)return;tomeru();mo.classList.remove('on');kk.classList.add('kieru');mae=ko;mv=1;vv=still?1:.0;naru(i);bo();G.saki(ID[i]);G.okosu();mato(700,mono)};
 /* 四：もどる。見つけた物が一つ、小さく残る */
 const deru=(hayaku)=>{if(!j)return;tomeru();const k=ID[ko],s=j;j=0;mae=-1;bo();KOBI.miseru(null);if(s===2&&!hayaku){kk.classList.remove('kieru');kk.dataset.d=2;void kk.offsetWidth;mato(140,()=>kk.dataset.d=1);to.push(setTimeout(()=>kk.classList.add('kieru'),900));nokori={k,t:performance.now(),i:ko};to.push(setTimeout(()=>mo.classList.remove('on'),4200))}else{kk.classList.add('kieru');mo.classList.remove('on');nokori=null}if(still)vv=0;G?.okosu()};
 const okuru=i=>{const w=Y.clientWidth;okuri=performance.now()+(still?60:900);Y.scrollTo({left:i*w,behavior:still||Math.abs(i-at())>3?'auto':'smooth'})};
 /* 触れた所の子。まわりの子に触れたら、その子が前へ来て、その子の世界に入る */
 const dare=e=>{if(!e.detail||!e.clientX)return at();const o=KT.getBoundingClientRect(),x=e.clientX-o.left,y=e.clientY-o.top;let b=at(),m=1e9;for(const q of KOBI.ashi()){const c=(q.y+q.ue)/2,h=(q.y-q.ue)/2+14,w=q.w+10,a=Math.hypot(Math.max(0,Math.abs(x-q.x)-w*.4)/w,(y-c)/h*.9);if(a<1&&a+q.d*.12<m){m=a+q.d*.12;b=q.i}}return b};
 KT.addEventListener('click',e=>{const f=e.target.closest?.('.fureru'),h=e.target.closest?.('[data-hanasu]');if(!f&&!h||!OK)return;e.stopImmediatePropagation();e.preventDefault();const i=f?dare(e):at();if(j===1)return i===ko?hairu():0;if(j===2)return i===ko||h?deru():(okuru(i),utsuru(i));if(i!==at())okuru(i);iru(i)},true);
 addEventListener('keydown',e=>{if(e.key==='Escape'&&j){e.stopImmediatePropagation();deru()}},true);
 { const HE=window.__HELLO,d=HE&&Object.getOwnPropertyDescriptor(HE,'ima');/* 世界の中では、ことばは一つ。独り言は、だまる */if(d?.configurable)Object.defineProperty(HE,'ima',{configurable:true,get:()=>j||mo.classList.contains('on')?999:d.get.call(HE)})}
 const f0=window.__kohito;window.__kohito=()=>OK?(j?deru():iru(at())):f0?.();
 setInterval(()=>{if(j&&naka()<.5)return deru(1);if(performance.now()<okuri)return;const i=at();if(j===2&&i!==ko)utsuru(i);else if(j===1&&i!==ko)deru(1);if(nokori&&nokori.i!==i){nokori=null;mo.classList.remove('on')}},120);
 /* ── 画：章が近づいてから、読んで組む */
 const io=new IntersectionObserver(e=>{if(e[e.length-1].isIntersecting){io.disconnect();egaku().then(()=>OK=true).catch(e=>console.warn('kakko',e))}},{rootMargin:'120% 0px'});io.observe(KT);
 async function egaku(){
  const{KAN,FXI,egaki}=await import(SHIKI);const c=document.createElement('canvas');c.id='kk-c';c.setAttribute('aria-hidden','true');const gl=c.getContext('webgl2',{alpha:true,premultipliedAlpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)throw'webgl2';const SP=SPq.matches,k_=SP?'sp':'pc';
  /* 町の式のうち、ぼかしの段を使う二か所を、ここでも使えるように（ここの景色は、ぼかしの段を持っている） */
  {const s0=gl.shaderSource.bind(gl);gl.shaderSource=(x,t)=>s0(x,t.replace(':texture(A,fc+o*.5/tn).rgb;}\n/* 視線',':textureLod(A,fc+o*.5/tn,e*.8).rgb;}\n/* 視線').replace('return vec4(texture(A,p).rgb,(1.','return vec4(textureLod(A,p,l*.7).rgb,(1.'))}
  const bm=async f=>createImageBitmap(await(await fetch(f)).blob()),tex=b=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,b);for(const[a,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,v);gl.generateMipmap(gl.TEXTURE_2D);b.close();return t},T=[];let b_=1.6;
  for(const n of['hare','yuu']){const[a,d]=await Promise.all([bm(GA+`${n}_${SP?'sp_900.avif':'pc_2160.avif'}`).catch(()=>bm(GA+`${n}_${SP?'sp_600':'pc_1440'}.webp`)),bm(GA+`oku/${n}_${k_}.webp`)]);if(n==='hare')b_=a.width/a.height;T.push(tex(a));await new Promise(requestAnimationFrame);T.push(tex(d))}
  const kumi=(f,L)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,f]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(x);gl.attachShader(p,x)}gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);const u={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i--;){const n=gl.getActiveUniform(p,i).name;u[n.replace('[0]','')]=gl.getUniformLocation(p,n)}gl.useProgram(p);L.forEach((n,i)=>gl.uniform1i(u[n],i));return{p,u}};
  gl.bindVertexArray(gl.createVertexArray());gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const PM=kumi(MOTO,['C0','D0','C1','D1']),PF=kumi(FUCHI,['C','M']),S={frames:0,tr:0},EG=egaki(gl,VS,TOSEN+'\n',S),Zb=SP?[.122,2.50]:[.096,2.62],ME=1.5;/* 奥行きの画の目盛り。目の高さを 1.5 m とみなす */
  /* 景色の写し（ぼかしの段つき） */
  let W=0,H=0,w=0,h=0,sc=1,Ta=null,Fa=gl.createFramebuffer(),kawaru=1,kiri=null;
  const nao=()=>{const nw=innerWidth,nh=SP?Math.max(innerHeight,c.offsetHeight||0):innerHeight;if(nw===W&&(SP?Math.abs(nh-H)<160:nh===H)&&!kiri)return;kiri=null;W=nw;H=nh;KC={H};const r=Math.min(devicePixelRatio||1,Math.sqrt((SP?.85e6:1.45e6)/(W*H)))*sc;w=c.width=Math.round(W*r);h=c.height=Math.round(H*r);if(Ta)gl.deleteTexture(Ta);Ta=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,Ta);gl.texStorage2D(gl.TEXTURE_2D,6,gl.RGBA8,w,h);for(const[a,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,v);gl.bindFramebuffer(gl.FRAMEBUFFER,Fa);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,Ta,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);kawaru=1};
  /* 感じ方の口（町の kasane と同じ名前の uniform） */
  const C=new Float32Array(20),Q=new Float32Array(20),V=[0,0,0,0],Lt=[0,3,-1.2,1],MT=new Float32Array(48),J=[];let n=0,nami=-1,nk=0,mn=0;const MONO=[];
  const KS={get n(){return n},jun:J,f:i=>Q[i*4],inu:0,g:[0,0,-ME,0],fuda(){},set(gl,u,f){const q=k=>u[k]??u[k+'[0]'];if(q('KJ_n')!=null)gl.uniform1i(q('KJ_n'),n);if(!q('KJ_q'))return;gl.uniform4fv(q('KJ_c'),C);gl.uniform4fv(q('KJ_q'),Q);gl.uniform4f(q('KJ_v'),...V);gl.uniform4f(q('KJ_l'),...Lt);if(!u.KJ_g)return;gl.uniform4f(u.KJ_g,f===16?-.02:0,0,-ME,0);/* 土木の子だけ、道の横の傾き 2% を見せる */gl.uniform4f(u.KJ_p,0,0,0,1);gl.uniform3f(u.KJ_e,0,0,ME);gl.uniform3f(u.KJ_s,-.92,-.39,-1e4);gl.uniform2f(u.KJ_k,.94,.34);if(u.KJ_mn){const L=f>=28?MONO.map(q=>f===29?[q[0],q[1],q[2],q[4]?-1:1]:[q[0],q[1],q[2],1]):HITO;L.slice(0,12).forEach((q,i)=>MT.set(q,i*4));gl.uniform1i(u.KJ_mn,Math.min(12,L.length));gl.uniform4fv(u.KJ_m,MT)}if(u.KJ_an)gl.uniform1i(u.KJ_an,0)}};let HITO=[];
  const fx=k=>FXI[KAN[k]?.fx],a4=()=>{const k=Math.max(W/b_,H);return[(W-b_*k)/2,(H-k)/2,b_*k,k]},F=()=>.98*a4()[3];
  /* 画面の点 → 地面の上の点、または、その距離の点 */
  const chi=(x,y)=>{const f=F(),t=(y-H/2)/f;if(t<.012)return null;const D=ME/t;return[(x-W/2)/f*D,D,-ME]},tate=(x,y,D)=>{const f=F();return[(x-W/2)/f*D,D,-(y-H/2)/f*D]};
  let mk=null;const DM=async()=>{const b=await bm(GA+`oku/hare_${k_}.webp`),q=document.createElement('canvas');q.width=b.width;q.height=b.height;const x=q.getContext('2d',{willReadFrequently:true});x.drawImage(b,0,0);mk={w:b.width,h:b.height,d:x.getImageData(0,0,b.width,b.height).data}};await DM();
  const kyori=(u,v)=>{const i=(cl(v*mk.h|0,0,mk.h-1)*mk.w+cl(u*mk.w|0,0,mk.w-1))*4,z=.075+.925*mk.d[i]/255-Zb[0];return z<.0075?60:Math.min(60,Zb[1]/z)},mono=k=>{const m=MITE[k][+SP],a=a4();return tate(a[0]+m[0]*a[2],a[1]+m[1]*a[3],kyori(m[0],m[1]))};
  const mados=()=>{const a=a4();MONO.length=0;for(const[u,v,z]of SP?[[.64,.585,1],[.50,.415,0],[.83,.405,1],[.30,.60,1]]:[[.47,.62,1],[.492,.405,0],[.372,.44,1],[.30,.60,1],[.62,.60,1]]){const p=tate(a[0]+u*a[2],a[1]+v*a[3],kyori(u,v));MONO.push([...p,1,z])}};
  /* 光と歩み：背景と同じ値 */
  let px=0,py=0,qx=0,qy=0,k0='';addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;px=e.clientX/W-.5;py=e.clientY/H-.5},{passive:true});
  const SHO=document.getElementById('kobitto'),HYO=SHO?null:KT.querySelector('.kd');/* 図鑑の頁には章がない。景色の値は sando.js の頁の値（X .8・暗さ .36）にそろえ、右の表のうしろにも木かげを落とす */
  const Jr=new Float32Array(16),Ja=new Float32Array(4),ON=new Set();let la=0,ima=0,tm=0,oso=16,sm=[0,0,0],zen=0,L_=new Set();
  const narabe=()=>{/* いま要る式を、近い順に */const s=new Set(),p=k=>{const f=fx(k);f&&s.add(f)};if(ko>=0&&j)p(ID[ko]);p(ID[at()]);if(nokori)p(nokori.k);for(const q of KOBI.ashi().sort((a,b)=>Math.abs(a.d)-Math.abs(b.d)).slice(0,4))p(q.k);s.ima=s.size;for(let i=1;i<ID.length;i++)p(ID[(at()+i)%ID.length]);return s};
  G={KAN,b:b_,ok:k=>EG.ok(fx(k)),saki(){L_=narabe()},okosu(){tm=0;kawaru|=2}};
  KC={H:innerHeight};{const s=document.getElementById('sando');s?s.after(c):document.body.prepend(c)}nao();addEventListener('resize',()=>{nao();if(j===2)fuda(ID[ko])});
  const KA=new Map();let keshi=1;
  const wa=now=>{requestAnimationFrame(wa);const dt=Math.min(.05,(now-la)/1000);la=now;if(document.hidden)return;const o=KT.getBoundingClientRect(),mi=naka();if(mi<=.02){if(keshi){keshi=0;c.style.visibility='hidden'}return}if(!keshi){keshi=1;c.style.visibility='';kawaru=1}
   if(kiri)nao();S.frames++;if(S.frames%20===1)L_=narabe();for(const i of[1,3,4]){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,Ta)}EG.kumu(w,h,L_);
   /* 値を進める */
   const d0=dt/(still?.001:1);if(j===2&&ko>=0){if(G.ok(ID[ko]))vv=Math.min(1,vv+d0/1.05);mv=vv<1?1:0}else if(j===0)vv=Math.max(0,vv-d0/.55);
   if(nami>=0||1){nami+=dt*15;if(nami>72)nk=1;if(nami>110)nami=0}
   qx+=(px-qx)*.06;qy+=(py-qy)*.06;const vh=H,yk=cl(scrollY/Math.max(1,document.documentElement.scrollHeight-vh)),su=SHO?cl((.52-SHO.getBoundingClientRect().top/vh)/Math.max(.01,SHO.offsetHeight/vh)):0,mz=(a,b,q)=>Math.abs(b-a)<4e-4?b:a+(b-a)*(1-Math.exp(-dt*q));sm=[mz(sm[0],SHO?.12+.05*su:.8,5),mz(sm[1],SHO?.14+.01*su:.36,5),mz(sm[2],still?0:.05*ss(0,1,scrollY/vh)+.10*yk,7)];
   const key=[qx.toFixed(4),qy.toFixed(4),sm[0].toFixed(3),sm[2].toFixed(4),w,h].join();if(key!==k0){k0=key;kawaru|=1}
   zen=vv>0;if(still&&!kawaru&&S.frames%12)return;if(!zen&&!still&&!(kawaru&1)&&(S.frames&1))return;/* まわりだけの時は、一つおきに描く */
   /* まわりの子の、足もと */
   const A=KOBI.ashi(),f_=F(),kids=A.filter(q=>q.d>-.6).sort((a,b)=>a.d-b.d);HITO=kids.map((q,i)=>{const p=chi(q.x,q.y+o.top);return p&&[p[0],p[1],p[2]+.12,q.i===ko?1:.55+.45*Math.sin(now/600+q.i*2.4)]}).filter(Boolean);
   const m=[],R=new Set();for(const[k,q]of KA)q.y=Math.max(0,q.y-dt*3.2*(q.iru?0:1));for(const q of KA.values())q.iru=0;
   for(const q of kids.slice(0,4)){const f=fx(q.k);if(!EG.ok(f))continue;const p=chi(q.x,q.y+o.top);if(!p)continue;const e=KA.get(q.k)||KA.set(q.k,{y:0}).get(q.k);e.iru=1;e.y=Math.min(1,e.y+(still?1:dt*1.4)*(vv>.6?0:1));e.p=p;e.R=p[1]*(q.d<.5?.60:.40)*ss(.02,.09,1.5/p[1]);e.d=q.d}
   for(const[k,q]of KA)if(q.y<=0&&!q.iru)KA.delete(k);
   const K0=ko>=0&&(zen)?ID[ko]:null;for(const[k,q]of[...KA].sort((a,b)=>b[1].d-a[1].d))if(k!==K0&&vv<.42&&q.R>.2&&EG.ok(fx(k)))m.push([fx(k),[q.p[0],q.p[1],q.p[2]+.15],q.R*1.9,q.y*(1-ss(.05,.42,vv)),1,2]);
   if(nokori&&!j){const s=(now-nokori.t)/1000,p=mono(nokori.k);if(s>9)nokori=null;else if(EG.ok(fx(nokori.k)))m.push([fx(nokori.k),p,p[1]*.17*1.9,ss(0,.5,s)*(1-ss(7,9,s)),1,2])}
   if(K0&&EG.ok(fx(K0))){const q=KA.get(K0),p=q?.p||chi(W*.4,H*.7),e=1-(1-vv)**1.6,l0=Math.log(Math.max(.5,q?.R||1))-.5,z=vv>=1?99:l0+(5.6-l0)*e;if(mae>=0&&j===2&&vv<1&&EG.ok(fx(ID[mae])))m.unshift([fx(ID[mae]),[0,0,0],99,1,1,1]);else if(vv>=1)mae=-1;m.push([fx(K0),[p[0],p[1],p[2]+.15],z,1,1,1]);if(m.length>5)m.splice(1,m.length-5)}
   while(m.length>5)m.shift();
   {/* 同じ式が二つある時は、あとの物だけ */const s=new Set();for(let i=m.length;i--;)if(s.has(m[i][0]))m.splice(i,1);else s.add(m[i][0])}
   n=m.length;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.SCISSOR_TEST);gl.disable(gl.BLEND);gl.viewport(0,0,w,h);if(!n){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);return}
   J.length=0;m.forEach((q,i)=>{C.set([...q[1],q[2]],i*4);Q.set([q[0],q[3],q[4],q[5]],i*4);J.push(i)});if(!m.some(q=>q[0]===13)){nami=0;nk=0}V[0]=nami;V[1]=nk;V[2]=still?7:now/1000%3600;
   {const q=KA.get(K0||kids[0]?.k)||[...KA.values()][0],e=KA.get('akari')||q;if(e?.p){Lt[0]=e.p[0]+.25;Lt[1]=e.p[1]-.1;Lt[2]=e.p[2]+.55;Lt[3]=still?1.6:1.6+.08*Math.sin(now/170)*Math.sin(now/410)}}if(m.some(q=>q[0]>=28))mados();
   const t=[W/2/f_,H/2/f_],a=a4();
   gl.useProgram(PM.p);for(let i=0;i<5;i++){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,T[i%4])}EG.mae(PM.u,KS,w,h);if(kawaru&1){kawaru=0;const fb=gl.getParameter(gl.FRAMEBUFFER_BINDING);T.forEach((x,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x)});const u=PM.u;gl.uniform1f(u.X,sm[0]);gl.uniform4f(u.A,...a);gl.uniform3f(u.K,still?0:qx*.022,still?0:qy*.010,sm[2]);gl.uniform2f(u.V,W,H);gl.uniform2f(u.Z,...Zb);gl.uniform2f(u.tn,...t);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb);gl.readBuffer(gl.COLOR_ATTACHMENT0);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,Fa);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,Ta);gl.generateMipmap(gl.TEXTURE_2D)}kawaru=0;
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
   /* まわりだけの時は、その所だけを描く */
   if(!zen){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const q of m){const r=q[2]*.526*1.18,p=q[1],D=Math.max(.8,p[1]-r),s=f_/Math.max(.8,p[1]-r*.2);x0=Math.min(x0,W/2+f_*p[0]/p[1]-r*s*1.1);x1=Math.max(x1,W/2+f_*p[0]/p[1]+r*s*1.1);y0=Math.min(y0,H/2-f_*(p[2]+r)/p[1]-20);y1=Math.max(y1,H/2+f_*(p[2]>-1?r-p[2]:ME)/D+4)}const r=w/W,X0=cl(Math.floor(x0*r),0,w),X1=cl(Math.ceil(x1*r),0,w),Y0=cl(Math.floor((H-y1)*r),0,h),Y1=cl(Math.ceil((H-y0)*r),0,h);gl.enable(gl.SCISSOR_TEST);gl.scissor(X0,Y0,Math.max(0,X1-X0),Math.max(0,Y1-Y0))}
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,Ta);{const fb=EG.mae({},KS,w,h)&&gl.getParameter(gl.FRAMEBUFFER_BINDING);const M=gl.getFramebufferAttachmentParameter(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.FRAMEBUFFER_ATTACHMENT_OBJECT_NAME);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,M);
    EG.ato([1,0,0,0,1,0,0,0,1],t,w,h,0,1);
    /* 境目と、字のうしろの木かげ */
    gl.useProgram(PF.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,Ta);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,M)}
   Jr.fill(0);Ja.fill(0);let i=0;for(const[e,v]of[[towa,1],[zen?Y.children[0]&&[...Y.children].find(q=>+q.dataset.i===at())?.querySelector('.ko'):null,.62],[zen?SO:null,.5],[zen?HYO:null,.8]]){if(!e)continue;const g=e.getBoundingClientRect();if(g.bottom<-120||g.top>vh+120||!g.width)continue;const s=e===SO;Jr.set(s?[g.left+g.width*.3,g.top+60,g.right-g.width*.3,g.bottom+90]:[g.left,g.top,g.right,g.bottom],i*4);Ja[i++]=v*(e===towa?1:ss(0,.6,vv))}
   const u=PF.u;gl.uniform2f(u.tn,...t);gl.uniform2f(u.V,W,H);gl.uniform1f(u.gz,-ME);gl.uniform1f(u.Kg,sm[1]*(1-.45*ss(0,1,vv)));gl.uniform1f(u.al,1);gl.uniform4fv(u.c,C);gl.uniform4fv(u.q,Q);gl.uniform1i(u.n,n);gl.uniform4fv(u.J,Jr);gl.uniform1fv(u.Ja,Ja);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ZERO,gl.SRC_COLOR,gl.ONE,gl.ZERO);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND);gl.disable(gl.SCISSOR_TEST);
   /* 重い時は、細かさを下げる */
   if(zen&&S.frames>60){oso=oso*.95+dt*50;if(oso>21&&sc>.75&&now-tm>1500){tm=now;sc*=.85;kiri=1;oso=16}}};
  requestAnimationFrame(wa);window.__KK={get j(){return j},get vv(){return vv},get n(){return n},EG,KA,get sc(){return sc},iru,deru,ima:()=>[...Array(n)].map((_,i)=>[Q[i*4],Q[i*4+1],C[i*4+3],Q[i*4+3]])};
  /* 最初の数人の式ができるまで待つ */
 }
}
