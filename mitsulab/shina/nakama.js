/* こびっとたち：小人を歩かせる・転ばせる・のぞかせる（2026-12-23。2026-12-24 から立体。形は moku/kobito.bin、作り方は 09_Auto/scripts/machi/kobito.py。
   WebGL2 が使えないときだけ、もとの絵 moku/nk/<名>.webp で動く）
   立ち姿 <div class="tachi" data-k="tsugi"></div>（置いた枠いっぱいに、その子と小道具）
   置き場 <div class="niwa" data-nk="tsugi gen" data-mono="zairyo:18 cedar:80"></div>
   のぞき <span class="nozoki" data-k="yuzu" data-from="left"></span>  絵は moku/nk/<名>.webp（240pxのコマを12列3段） */
(()=>{'use strict';
const NE=(document.currentScript&&document.currentScript.src||'').replace(/nakama\.js.*$/,'')+'moku/nk/';
const still=matchMedia('(prefers-reduced-motion: reduce)').matches,R=Math.random,pick=a=>a[R()*a.length|0],clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const N={tsugi:['ツギ','hito',['ようこそ、杜へ。','こっち、こっち。','この板、運んできます。'],'first','はじめまして図鑑'],
gen:['ゲン','hito',['木は、急がせると割れる。','ほぞの具合、どうだい。','よし、組むか。'],'jobs','おしごと図鑑'],
shizuku:['シズク','hito',['また、来てくれる？','お花、どうぞ。'],'goodbye','さよなら図鑑'],
toki:['トキ','hito',['お忘れ物は、ありませんか。','まもなく、夕方です。'],'forgotten','わすれもの図鑑'],
konomi:['コノミ','hito',['お茶が入りましたよ。','木の実、拾ってきたの。'],'bando','ばんどう札所図鑑'],
uro:['ウロ','hito',['ふふ、見えているよ。','その本なら、三段目だ。'],'saikoku','さいこく札所図鑑'],
nae:['ナエ','hito',['きょうは、何の日？','芽が出たよ。'],'today','きょうは図鑑'],
fushi:['フシ','hito',['ゆっくりで、いいんじゃよ。','よっこらしょ。'],'chichibu','ちちぶ札所図鑑'],
tane:['タネ','kodomo',['ねえねえ、どこいくの。','みーつけた。'],'year','ことしは図鑑'],
mayu:['みー','kemono',['めえ。']],yuzu:['ゆー','kemono',['にゃあ。']],zakuro:['ゆず','tori',['ちちっ。']]};
/* 動き：[コマ,何拍か]。1拍=75ミリ秒。歩きだけは、進んだ距離に足を合わせる */
const A={aruku:[0,1,2,3,4,5,6,7].map(i=>[i,1]),tatsu:[[8,7],[9,7],[8,6],[10,1],[8,5]],tefuri:[11,12,13,14,13,12,11,12,13,14].map(i=>[i,1.6]),
korobu:[[15,1],[16,1],[17,1],[18,1.4],[19,3],[20,5],[21,11],[20,2],[22,2],[23,2],[24,3]],suwaru:[[25,6],[26,6],[25,6],[26,6],[25,7]],nozoku:[[27,6],[28,7],[27,5],[28,8]],
tobu:[29,30,31,32,33,29,30,31,32,33].map(i=>[i,1]),kakureru:[[8,14]]};
const HABA={zairyo:62,andon:26,cedar:34,tree:34,hedge:46,stump:26,boxes:40,hut:46,pine:42,maple:46,sakura:44,bamboo:44,signpost:20,mado:80};/* 小道具の幅（240pxで描いた絵の中での%） */
const NAGASA={tatsu:2,tefuri:1.35,korobu:2.6,suwaru:2.4,nozoku:2,tobu:1.05,kakureru:1,odoru:1.75,yomu:3.4,tataku:2.4,neru:8,banzai:1.9,ageru:.5};/* 何秒つづけるか */
const KOROBI={tane:.06,nae:.034,mayu:.016,yuzu:.01,zakuro:0,gen:0};/* 転びやすさ。子どもは時々、働く大人はごくたまに、ゲンは転ばない */
const HAKU=.075,HAYASA={tori:.86,kemono:.78,kodomo:.86,fushi:.5};/* 1秒に進む長さ（コマの大きさの何倍か） */
const AISATSU=['やあ。','おっと。','おさきに。','どうも。'];
if(document.documentElement.lang==='en'){const E={tsugi:['Tsugi','This way!','Welcome to the woods.'],gen:['Gen','Wood takes its time.','Right, let’s build.'],shizuku:['Shizuku','Come again soon?','A flower for you.'],toki:['Toki','Got everything with you?','Next stop, evening.'],konomi:['Konomi','Tea is ready.','I found some acorns.'],uro:['Uro','I can see you.','Third shelf, that book.'],nae:['Nae','It sprouted!','What day is it today?'],fushi:['Fushi','No need to hurry.','Heave-ho.'],tane:['Tane','Where are you going?','Found you!'],mayu:['Mii','Baa.'],yuzu:['Yuu','Meow.'],zakuro:['Yuzu','Tweet.']};for(const k in E){N[k][0]=E[k][0];N[k][2]=E[k].slice(1);N[k].length=3}AISATSU.splice(0,9,'Hello.','Oops.','After you.')}
const yards=[];let T=0,timer=0,paused=false,last=0,acc=0;
try{localStorage.removeItem('nakama')}catch(e){}
/* ── 立体：1枚のGLで描き、それぞれの場所の紙（canvas）へ写す。奥行きは立体どうしで決まるので、すれ違っても重ならない */
const U=.0262,D2=Math.PI/180,TAU=Math.PI*2,SP=.32,CP=Math.sqrt(1-SP*SP);/* U＝1ますの大きさ（--t の何倍か）、SP＝見下ろす角度のsin */
const DOGU={cedar:['s_tree',1.5],tree:['s_tree',1.4],zairyo:['d_logs',1.15,.2],boxes:['d_crate',1.6,.35],andon:['lantern',1.05],sakura:['sakura',1.05],maple:['s_maple',1.45],bamboo:['s_bamboo',1.5],pine:['pine',1.1],hut:['d_bench',1.4],signpost:['d_ladder',1.5,.3],stump:['d_stump',1.3],hedge:['d_fence',1.2]};
/* 3行4列の変換 */
const kake=(a,b)=>{const o=new Float32Array(12);for(let r=0;r<3;r++){const p=a[r*4],q=a[r*4+1],s=a[r*4+2];for(let c=0;c<4;c++)o[r*4+c]=p*b[c]+q*b[4+c]+s*b[8+c];o[r*4+3]+=a[r*4+3]}return o};
const gyo=(x,y,z,rx=0,ry=0,rz=0,s=1)=>{const a=Math.cos(ry),b=Math.sin(ry),c=Math.cos(rz),d=Math.sin(rz),e=Math.cos(rx),f=Math.sin(rx);return[a*c*s,(-a*d*e+b*f)*s,(a*d*f+b*e)*s,x,d*s,c*e*s,-c*f*s,y,-b*c*s,(b*d*e+a*f)*s,(-b*d*f+a*e)*s,z]};
const RT={ok:false,dpr:Math.min(2,window.devicePixelRatio||1),async yomu(){
  const c=this.c=document.createElement('canvas'),gl=this.gl=c.getContext('webgl2',{antialias:true,alpha:true,stencil:true,premultipliedAlpha:true});if(!gl)throw 0;c.addEventListener('webglcontextlost',e=>{e.preventDefault();this.sen=1});
  let b=await(await fetch(NE.replace('nk/','kobito.bin?v=1'))).arrayBuffer();const h=new Uint8Array(b,0,2);if(h[0]===31&&h[1]===139)b=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const n=new DataView(b).getUint32(0,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),B0=new Uint8Array(b,4+n),B=new Uint8Array(B0.length+36);B.set(B0);for(let d=0;d<6;d++)B.set([0,0,0,d,255,J.pal.length],B0.length+d*6);J.pal.push('ffffff');J.idx.hako=[B0.length/6,6,0,0,0,1,1,1];this.idx=J.idx;this.nk=J.nk;const pal=J.pal.map(q=>[0,2,4].map(i=>parseInt(q.substr(i,2),16))),F=B.length/6,V=new ArrayBuffer(F*32),P=new Int8Array(V),C=new Uint8Array(V),I=new Uint32Array(F*6),AO=[143,189,224,255];
  for(const k in J.idx){const[st,m,...lo]=J.idx[k];for(let j=st;j<st+m;j++){const o=j*6,dr=B[o+3],ao=B[o+4],q=pal[B[o+5]],ax=dr>>1,sg=dr&1?0:1,u=(ax+1)%3,t=(ax+2)%3,a4=[],f=.97+((B[o]*7+B[o+1]*13+B[o+2]*5)%7)*.01;for(let e=0;e<4;e++){const r=[B[o],B[o+1],B[o+2]],w=(j*4+e)*8,a=ao>>(e*2)&3;r[ax]+=sg;r[u]+=e===1||e===2?1:0;r[t]+=e>1?1:0;a4.push(a);for(let i=0;i<3;i++){P[w+i]=r[i]+lo[i];C[w+4+i]=Math.min(255,q[i]*f)}P[w+3]=dr;C[w+7]=AO[a]}I.set((a4[0]+a4[2]<a4[1]+a4[3]?[1,2,3,1,3,0]:[0,1,2,0,2,3]).map(e=>j*4+e),j*6)}}
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x},p=gl.createProgram();
  gl.attachShader(p,sh(gl.VERTEX_SHADER,`#version 300 es
layout(location=0)in vec4 a;layout(location=1)in vec4 c;uniform vec4 m[3];uniform vec4 s;uniform float k,g;uniform vec4 q;out vec3 v;
const vec3 L=normalize(vec3(-.5,.86,.55));
void main(){vec4 p=vec4(a.xyz,1.);vec3 w=vec3(dot(m[0],p),dot(m[1],p),dot(m[2],p));int d=int(a.w+.5);vec3 n=vec3(0.);n[d>>1]=(d&1)==1?-1.:1.;n=normalize(vec3(dot(m[0].xyz,n),dot(m[1].xyz,n),dot(m[2].xyz,n)));
if(k>.5){w.xz-=L.xz/L.y*max(w.y-g,0.)*.8;w.y=g;v=vec3(0.);}else{vec3 b=pow(q.a>.5?q.rgb:c.rgb,vec3(2.2));float h=n.y*.5+.5;v=b*c.a*(mix(vec3(.30,.27,.25),vec3(.60,.62,.64),h)+vec3(1.02,.94,.82)*max(dot(n,L),0.));v=pow(v,vec3(.4545));}
gl_Position=vec4(w.x*s.x-1.,(s.z+w.y*${CP.toFixed(4)}-w.z*${SP})*s.y-1.,-(w.z*${CP.toFixed(4)}+w.y*${SP})*s.w,1.);}`));
  gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;in vec3 v;uniform float k;uniform sampler2D t;uniform vec3 z;out vec4 o;void main(){o=k>.5?vec4(0.,0.,0.,.2):vec4(v,1.);if(z.z>.5){vec4 a=texture(t,gl_FragCoord.xy*z.xy);float h=z.z<1.5?a.r:z.z<2.5?a.g:1.-a.r;if(k>.5&&z.z<2.5)h=max(h,a.r);o*=1.-smoothstep(.25,.75,h);if(o.a<.02)discard;}}`));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw gl.getProgramInfoLog(p);gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,V,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.BYTE,false,8,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.UNSIGNED_BYTE,true,8,4);
  this.u=Object.fromEntries(['m','s','k','g','q','t','z'].map(q=>[q,gl.getUniformLocation(p,q)]));gl.enable(gl.DEPTH_TEST);gl.enable(gl.SCISSOR_TEST);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);this.ok=true},
 /* 紙 cx（幅w・高さh px）へ、部品の並び l を描く。y0＝奥の足もとの、下からの高さ */
 kaku(cx,w,h,l,y0,u=1,kata=null){if(this.sen||w<2||h<2)return;const gl=this.gl,c=this.c,mx=u===1?3000:2200,r=w*this.dpr>mx?mx/w:this.dpr,W=Math.round(w*r),H=Math.round(h*r),cv=cx.canvas;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}if(c.width<W)c.width=W;if(c.height<H)c.height=H;
  gl.viewport(0,0,W,H);gl.scissor(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);gl.uniform4f(this.u.s,2*u/w,2*u/h,y0,u===1?1/2400:1/900);if(kata)gl.bindTexture(gl.TEXTURE_2D,kata);
  const all=e=>{for(const g of l){if(e&&g.nashi)continue;gl.uniform1f(this.u.g,g.g||0);const z=kata?(e?(g.o?3:g.m===2?2:1):g.m||0):0;gl.uniform3f(this.u.z,1/W,1/H,z);for(const[k,m,q]of g){const i=this.idx[k];gl.uniform4fv(this.u.m,m);if(q)gl.uniform4f(this.u.q,q[0],q[1],q[2],1);else gl.uniform4f(this.u.q,0,0,0,0);gl.drawElements(gl.TRIANGLES,i[1]*6,gl.UNSIGNED_INT,i[0]*24)}}};
  gl.uniform1f(this.u.k,1);gl.enable(gl.BLEND);gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);gl.depthMask(false);all(1);gl.depthMask(true);gl.disable(gl.STENCIL_TEST);if(!kata)gl.disable(gl.BLEND);gl.uniform1f(this.u.k,0);all();
  cx.clearRect(0,0,W,H);cx.drawImage(c,0,c.height-H,W,H,0,0,W,H)},
 /* 物かげの型紙を読む（赤＝立っている物、緑＝はしご） */
 async kata(src){const im=new Image;im.src=src;await im.decode();const gl=this.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);return t}};
/* 小道具を置く */
const oki=(k,x,z,s,ry=0,rz=0,y=0)=>{const i=RT.idx[k];return[[k,kake(gyo(x,y,z,0,ry,rz,s),[1,0,0,-i[2]-i[5]/2,0,1,0,-i[3],0,0,1,-i[4]-i[7]/2])]]};
const kf=(u,...a)=>{for(let i=1;i<a.length;i++)if(u<=a[i][0]){const[p,q]=a[i-1],[r,s]=a[i],e=(u-p)/(r-p);return q+(s-q)*e*e*(3-2*e)}return a[a.length-1][1]};
const OKISA={mayu:.80,yuzu:.76,zakuro:.72};
/* 頭の上にのせて運ぶもの：[形, 大きさ]。SE＝頭のてっぺんの高さ */
const NIMOTSU=[['d_crate',1.05],['d_logs',.62],['d_flowery',.7],['s_maple',.5],['d_ball',.7]],SE={tsugi:23,gen:21.9,shizuku:23,toki:24.8,konomi:23,uro:27.5,nae:19.9,fushi:22.9,tane:15.5};
const noseru=(k,[n,s])=>{const i=RT.idx[n];return['up',n,kake(gyo(0,SE[k],.5,0,0,0,s),[1,0,0,-i[2]-i[5]/2,0,1,0,-i[3],0,0,1,-i[4]-i[7]/2])]};
const EN=document.documentElement.lang==='en';
/* 小人の体：部品ごとの付け根と、動きの角度（町の machi.js と同じ） */
class Ko{constructor(k){const d=RT.nk[k];this.k=k;this.kind=d.kind;this.s=OKISA[k]||1;this.hy=d.hy;let pv;if(d.kind==='hito'){const L=this.leg=d.L,h=d.hy;pv={legL:[-1,L,.5],legR:[2,L,.5],armL:[-4,h-1,.5],armR:[5,h-1,.5],body:[.5,L,.5],head:[.5,h,.5]}}
   else if(d.kind==='yotsu'){const b=k==='yuzu'?-5.5:-6.5;pv={legFL:[-2.5,3,3.5],legFR:[2.5,3,3.5],legBL:[-2.5,3,b],legBR:[2.5,3,b],body:[0,3,-1],head:[0,d.hy+2,4],tail:[0,7,-9]}}
   else pv={legL:[-1.5,1,0],legR:[1.5,1,0],wingL:[-5,8,-2],wingR:[5,8,-2],body:[0,1,0],head:[0,7,1]};
   this.P=Object.entries(pv).map(([n,p])=>({n,p,ashi:n.startsWith('leg'),r:[0,0,0],w:[0,0,0],x:p[0]-(d.kind==='hito'?.5:0)}));this.Q=Object.fromEntries(this.P.map(p=>[p.n,p]));this.mz=this.mr=this.uz=this.le=this.kt=0}
 r(n,x=0,y=0,z=0){const p=this.Q[n];if(p)p.w=[x*D2,z*D2,-y*D2]}
 pose(dt,a,t,ph,look){const h=this.kind,{sin,cos,abs,max,min,PI}=Math;for(const p of this.P)p.w=[0,0,0];let mz=0,mr=0,uz=0,le=0,kt=0,k=16;const b2=sin(t*PI);this.act=a;
  if(a==='aruku'){k=60;const p=ph*TAU,A=sin(p),B=abs(cos(p));if(h==='hito'){this.r('legL',-34*A);this.r('legR',34*A);this.r('armL',26*A);this.r('armR',-26*A);uz=.6*B;this.r('head',0,-4*A,3*A);le=4}
    else if(h==='yotsu'){for(const[n,q]of[['legFL',0],['legBR',0],['legFR',.5],['legBL',.5]])this.r(n,-32*sin(p+q*TAU));uz=.7*B;this.r('head',3*sin(p*2),0,2.5*A);this.r('tail',0,14*A,18*A)}
    else{const j=max(0,A);mz=3.6*j;this.r('wingL',0,-42*j);this.r('wingR',0,42*j);this.r('head',-6*j);this.r('legL',30*j);this.r('legR',30*j)}}
  else if(a==='tatsu'){uz=.2*b2;this.r('armL',2);this.r('head',0,2.4*b2);this.r('tail',0,20*b2);this.r('wingL',0,-3*b2);this.r('wingR',0,3*b2)}
  else if(a==='tefuri'){const b=sin(t*TAU*1.9);this.r('armR',0,-(150+20*b));this.r('head',0,7);this.r('tail',0,28*b);if(h!=='hito'){this.r('legFR',-70-18*b);this.r('head',-6,8*b)}this.r('wingL',0,-60-30*b);this.r('wingR',0,60+30*b)}
  else if(a==='suwaru'||a==='yomu'){if(h==='hito'){this.r('legL',-88+8*b2);this.r('legR',-88-8*b2);mz=-(this.leg-1.2);this.r('head',0,3*b2);this.r('armL',-24);this.r('armR',-24);if(a==='yomu'){this.r('armL',-66,8);this.r('armR',-66,-8);this.r('head',14+3*b2,0,4*sin(t*1.3))}}else if(h==='yotsu'){this.r('legFL',-80);this.r('legFR',-80);this.r('legBL',80);this.r('legBR',80);mz=-1.9;this.r('head',6+2*b2);this.r('tail',0,0,60)}else mz=-.8}
  else if(a==='tataku'){const u=(t*1.7)%1,e=x=>x*x*(3-2*x),s=u<.55?e(u/.55):1-e(clamp((u-.55)/.18,0,1));this.r('armR',-30-120*s);this.r('armL',-30-40*s);this.r('head',10-12*s);uz=.6*s;k=34}
  else if(a==='tobu'){const j=abs(sin(t*PI*1.9));k=40;mz=7*j;this.r('armL',0,150*j);this.r('armR',0,-150*j);this.r('legL',-20*j);this.r('legR',24*j);for(const n of['legFL','legFR'])this.r(n,-40*j);for(const n of['legBL','legBR'])this.r(n,40*j);this.r('wingL',0,-90*j);this.r('wingR',0,90*j);this.r('head',-8*j)}
  else if(a==='odoru'){const u=sin(t*TAU*1.15),j=abs(cos(t*TAU*1.15));k=30;mz=2.4*j;this.r('armL',0,70+60*u);this.r('armR',0,-70+60*u);this.r('head',0,12*u);this.r('legL',0,10*u);this.r('legR',0,10*u);this.r('tail',0,40*u);this.r('wingL',0,-60*j);this.r('wingR',0,60*j)}
  else if(a==='hashiru'){k=60;const p=ph*TAU,A=sin(p),B=abs(cos(p));if(h==='hito'){this.r('legL',-56*A);this.r('legR',56*A);this.r('armL',62*A-14,14);this.r('armR',-62*A-14,-14);uz=1.7*B;le=13;this.r('head',-7,-5*A,3*A)}else if(h==='yotsu'){const C=sin(p+.9);for(const n of['legFL','legFR'])this.r(n,-52*A);for(const n of['legBL','legBR'])this.r(n,52*C);mr=7*C;mz=2.2*max(0,A);this.r('head',-5*C);this.r('tail',-26,10*A)}else{mz=7+1.4*A;const f=sin(t*34);this.r('wingL',0,-60-44*f);this.r('wingR',0,60+44*f);le=16;this.r('legL',34);this.r('legR',34)}}
  else if(a==='hakobu'||a==='mochiage'){k=40;const p=ph*TAU,A=a==='hakobu'?sin(p):0,B=a==='hakobu'?abs(cos(p)):.5+.5*sin(t*7);this.r('legL',-32*A);this.r('legR',32*A);const f=a==='hakobu'?0:2.5*sin(t*9);this.r('armL',-12,154+f);this.r('armR',-12,-154+f);this.r('head',4,-2*A);uz=.6*B}
  else if(a==='bon'){k=40;const p=ph*TAU,A=sin(p);this.r('legL',-30*A);this.r('legR',30*A);this.r('armL',-72,7);this.r('armR',-72,-7);uz=.5*abs(cos(p));this.r('head',0,-3*A,2*A)}
  else if(a==='banzai'){k=30;const j=abs(sin(t*PI*2.1));mz=6*j;this.r('armL',-20,168+8*j);this.r('armR',-20,-168-8*j);this.r('head',-12,6*sin(t*PI*2.1));this.r('legL',-16*j);this.r('legR',20*j);for(const n of['legFL','legFR'])this.r(n,-50*j);for(const n of['legBL','legBR'])this.r(n,50*j);this.r('tail',-20*j);this.r('wingL',0,-90*j);this.r('wingR',0,90*j)}
  else if(a==='osu'){k=40;const p=ph*TAU,A=sin(p);this.r('legL',-36*A);this.r('legR',36*A);this.r('armL',-84,5);this.r('armR',-84,-5);le=17;uz=.6*abs(cos(p));this.r('head',-10,0,2*A)}
  else if(a==='noboru'){k=30;const p=ph*TAU,A=sin(p);if(h==='yotsu'){mr=-78;mz=6;for(const n of['legFL','legBR'])this.r(n,-34*A);for(const n of['legFR','legBL'])this.r(n,34*A);this.r('head',24);this.r('tail',-20,12*A)}else{this.r('armL',-146+34*A);this.r('armR',-146-34*A);this.r('legL',-34+30*A);this.r('legR',-34-30*A);this.r('head',-12,4*A)}}
  else if(a==='nuru'){k=26;const u=sin(t*4.6);this.r('armR',-104+42*u,-6);this.r('armL',-34,6);this.r('head',-8+8*u,3*u);uz=.35*(1+u)}
  else if(a==='neru'){k=8;const b=sin(t*1.5);if(h==='hito'){this.r('legL',-86);this.r('legR',-86);mz=-(this.leg-1.2);this.r('armL',-20);this.r('armR',-20);this.r('head',22+6*b,7);le=3+1.4*b}else if(h==='yotsu'){for(const n of['legFL','legFR'])this.r(n,-84);for(const n of['legBL','legBR'])this.r(n,84);mz=-1.9;this.r('head',26+3*b,0,30);this.r('tail',0,0,70)}else{mz=-.8;this.r('head',30+4*b,0,40)}uz=.3*b}
  else if(a==='ashibura'){k=20;this.r('legL',-20+26*sin(t*3.4));this.r('legR',-20-26*sin(t*3.4));mz=-(this.leg-.6);this.r('armL',12,10);this.r('armR',12,-10);this.r('head',0,5*sin(t*1.7))}
  else if(a==='haneru'){k=30;this.r('armL',0,140);this.r('armR',0,-140);this.r('legL',-46);this.r('legR',34);for(const n of['legFL','legFR'])this.r(n,-62);for(const n of['legBL','legBR'])this.r(n,62);this.r('wingL',0,-80);this.r('wingR',0,80);this.r('tail',-30);this.r('head',-8)}
  else if(a==='aizu'){k=26;const u=sin(t*6.2);this.r('armR',0,-(128+34*u));this.r('armL',-122,-16);this.r('head',0,5*u);uz=.4*abs(u)}
  else if(a==='tenohira'){k=14;this.r('armR',0,-(94+1.5*b2));this.r('armL',-6,6);this.r('head',0,24,3*b2);uz=.12*b2}
  else if(a==='bonyari'){k=8;this.r('armL',-150,-12);this.r('head',-16,9);uz=.2*b2}
  else if(a==='nozoku'){k=12;kt=-13-2*b2;le=8;this.r('head',2,-10-6*b2,12*b2);this.r('armR',-60,-20);this.r('armL',-20,14);this.r('tail',0,20*b2)}
  else if(a==='korobu'){k=60;const u=clamp(t/2.5,0,1);mr=kf(u,[0,0],[.12,10],[.26,82],[.32,76],[.38,84],[.62,84],[.78,40],[.92,-5],[1,0]);mz=kf(u,[0,0],[.12,1.4],[.2,2.4],[.26,.2],[.32,.9],[.38,0],[1,0]);const q=kf(u,[0,0],[.12,-60],[.26,-172],[.62,-165],[.82,-60],[1,0]),hd=kf(u,[0,0],[.2,-16],[.38,-8],[.5,-46],[.62,-44],[.82,-10],[1,0]),l=kf(u,[0,0],[.12,34],[.26,14],[.38,0],[.5,-18],[1,0]);if(h==='yotsu')mr*=.4;mz+=(h==='hito'?3:0)*sin(clamp(mr,0,90)*D2);for(const n of['armL','armR','wingL','wingR'])this.r(n,q);this.r('legL',l);this.r('legR',-l*.6);this.r('head',hd)}
  if(this.ude&&(a==='tatsu'||a==='tobu'||a==='aruku'))this.r('armR',this.ude[0]+3*b2,this.ude[1]);
  if(this.Q.head)this.Q.head.w[1]+=clamp(look||0,-1.1,1.1);const f=1-Math.exp(-dt*k);for(const p of this.P)for(let i=0;i<3;i++)p.r[i]+=(p.w[i]-p.r[i])*(i===1?min(1,f*.6+.02):f);this.mz+=(mz-this.mz)*f;this.uz+=(uz-this.uz)*f;this.mr+=(mr*D2-this.mr)*f;this.le+=(le*D2-this.le)*f;this.kt+=(kt*D2-this.kt)*f}
 katati(x,z,yaw,u,y=0){const o=[],mid=kake(gyo(x,y,z,0,yaw,0,u*this.s),gyo(0,this.mz,0,this.mr)),up=kake(mid,gyo(0,this.uz,0,this.le,0,this.kt));const M=this.mochi&&{mid,up};for(const p of this.P){const[a,b,c]=p.p,j=kake(p.ashi?mid:up,gyo(p.x,b,c,p.r[0],p.r[1],p.r[2]));if(M)M[p.n]=j;o.push(['n_'+this.k+'_'+p.n,kake(j,[1,0,0,-a,0,1,0,-b,0,0,1,-c])])}if(M)for(const[t,k,m,q]of this.mochi)M[t]&&o.push([k,kake(M[t],m),q]);if(this.act==='yomu'&&this.kind==='hito'){const i=RT.idx.d_book;o.push(['d_book',kake(kake(up,gyo(0,this.hy-4.6,6.4,.75,0,0,.46)),[1,0,0,-i[2]-i[5]/2,0,1,0,-i[3],0,0,1,-i[4]-i[7]/2])])}return o}}
class Hito{
 constructor(y,k){this.y=y;this.k=k;[this.name,this.kind,this.kotoba,this.hon,this.dai]=N[k];const e=this.el=document.createElement('div');e.className='nk nk-'+this.kind;if(!RT.ok){e.innerHTML='<i></i>';this.i=e.firstChild;this.i.style.backgroundImage=`url(${NE}${k}.webp)`}y.el.append(e);
  this.x=R()*y.w;this.dir=R()<.5?1:-1;this.d=this.dg=R()<.5?R()*.3:.7+R()*.3;this.kyo=0;this.ma=0;this.rei=0;this.act='tatsu';this.tm=0;this.goal=null;this.yaw=this.dir*.5;this.look=0;this.ko=RT.ok?new Ko(k):null;this.next=null;e.addEventListener('click',ev=>{if(!ev.target.closest('a'))this.osu()});e.addEventListener('pointerenter',ev=>{if(ev.pointerType==='mouse'&&!this.fk)this.iu(pick(this.kotoba),2600)})}
 go(act,next){this.act=act;this.tm=0;this.next=next||null;this.haya=0}
 hashiru(x,next,lane){this.to(x,next,lane);this.haya=1;this.ma=0}
 koe(ja,en,ms=1700){this.iu(this.kind==='hito'||this.kind==='kodomo'?EN?en:ja:pick(this.kotoba),ms)}
 /* 荷物を拾いに行って、頭にのせ、別の場所へ運ぶ */
 hakobu(){const y=this.y,a=y.pad,b=y.w-y.pad,m=R()<.5;this.to(m?a:b,()=>this.go('ageru',()=>{this.ko.mochi=[noseru(this.k,pick(NIMOTSU))];if(R()<.4)this.koe('よいしょ。','Heave-ho.',1300);this.to(m?a+(b-a)*(.45+R()*.5):b-(b-a)*(.45+R()*.5),()=>this.go('ageru',()=>{this.ko.mochi=null;this.go('banzai')}))}))}
 to(x,next,lane){const w=this.y.w;this.goal=clamp(x,this.y.pad,w-this.y.pad);this.hold=lane!==undefined;if(this.hold)this.dg=lane?.85:.1;const m=this.goal>this.x?1:-1;if(m!==this.dir){this.dir=m;this.ma=.1}this.go('aruku',next)}
 osu(){if(this.act==='korobu')return;this.go(this.kind==='hito'&&R()<.5?'tefuri':'tobu');this.iu(pick(this.kotoba),5200,true)}
 iu(t,ms,link){this.y.el.querySelectorAll('.fuki').forEach(f=>f.remove());const f=this.fk=document.createElement('div');f.className='fuki';const b=document.createElement('b');b.textContent=this.name;f.append(b,t);if(link&&this.hon&&!this.y.el.closest('.nolink')){const a=document.createElement('a');a.href=this.hon+'.html#read';a.textContent=this.dai+'を開く';f.append(a)}
  this.el.append(f);clearTimeout(this.ft);if(!this.yokeru(f,link)){f.remove();this.fk=null;return}this.ft=setTimeout(()=>{f.remove();this.fk=null},ms)}
 /* ふきだしの場所：頭の上。文章にかぶるときは頭の横へ、横にも空きが無ければ黙る（押されたときは、かならず答える） */
 yokeru(f,link){const e=this.el.getBoundingClientRect(),k=e.height/this.el.offsetHeight||1,w=f.offsetWidth*k,h=f.offsetHeight*k,W=document.documentElement.clientWidth,x=e.left+e.width*.393,y=e.bottom-parseFloat(getComputedStyle(f).bottom)*k,t=e.height,
   naka=d=>clamp(x-w/2+d,8,Math.max(8,W-8-w))-(x-w/2),L=moji(y-h-4,y+h),kaburu=(d,s,m)=>L.some(q=>q.right>x-w/2+d-m&&q.left<x+w/2+d+m&&q.bottom>y-h+s+1&&q.top<y+s-1),oku=(d,s)=>{f.style.setProperty('--zu',d/k+'px');if(s)f.style.marginBottom=-s/k+'px';return true};
  if(!kaburu(naka(0),0,30))return oku(naka(0),0);
  const s=h/2+t*.15,m=x<W/2?1:-1;for(const v of[m,-m]){const d=v*(w/2+t*.2);if(Math.abs(naka(d)-d)<1&&!kaburu(d,s,0))return oku(d,s)}
  return link?oku(naka(0),0):false}
 /* つぎに何をするか */
 omou(){const y=this.y,r=R();if(y.kakari&&!this.next){this.go(r<.45?'tatsu':r<.65?'tefuri':r<.8?'tobu':r<.9?'suwaru':'nozoku');return}const o=y.hito.filter(h=>h!==this);
  if(this.next){const f=this.next;this.next=null;f();return}
  if(this.ko)this.ko.mochi=null;
  if(y.mono.length&&r<.24){const m=pick(y.mono),s=R()<.5?-1:1;this.to(m.x+s*m.w*.1,()=>{this.dir=s;this.go('kakureru',()=>{this.to(m.x+s*(m.w*.5+y.t*.045),()=>{this.dir=s;this.go('nozoku',()=>this.to(m.x+s*m.w*.1,()=>this.go('kakureru'),0))},0)})},0);return}
  if(o.length&&r<.38){const h=pick(o);this.to(h.x+(this.x<h.x?-1:1)*y.t*.36,()=>{this.dir=h.x>this.x?1:-1;this.go(this.kind==='hito'?'tefuri':'tobu');if(h.act==='tatsu'||h.act==='suwaru'){h.dir=-this.dir;h.go('tobu')}},h.d>.5?1:0);return}
  if(r<.70){this.to(y.pad+R()*(y.w-2*y.pad));if(R()<.5)this.dg=R()<.5?R()*.3:.7+R()*.3;if(r>.62){this.haya=1;this.ma=0}return}
  if(r<.78&&this.ko&&SE[this.k]&&!o.some(h=>h.ko.mochi)){this.hakobu();return}
  if(r<.81&&this.kind!=='tori'){this.go('odoru');return}if(r<.83&&(this.k==='uro'||this.k==='tsugi'||this.k==='toki')){this.go('yomu');return}if(r<.86){this.go('suwaru');return}
  if(r<.885&&this.ko&&!o.some(h=>h.act==='neru')){this.go('neru',()=>{this.go('tobu');this.koe('はっ。','Oh!',1200)});this.koe('ふわあ……。','Yawn…',1900);return}
  if(r<.93){this.go('tefuri');return}if(r<.96){this.go('tobu');return}this.go('tatsu')}
 step(dt){const y=this.y;this.rei-=dt;this.tm+=dt;this.look*=Math.exp(-dt*4);if(this.act==='aruku')this.aruku(dt);
  else{if(this.tm>=NAGASA[this.act])this.omou();if(this.act==='korobu'&&this.tm<.36)this.x+=this.dir*y.t*.4*dt}
  this.d+=clamp(this.dg-this.d,-dt*1.9,dt*1.9);this.kaku(dt)}
 /* 歩く：向きを変える前にひと呼吸。小道具は奥か手前へ回り、人とは左右でなく奥と手前へよけ合う */
 aruku(dt){const y=this.y,t=y.t;if(this.ma>0){this.ma-=dt;return}
  let v=t*(this.k==='fushi'?HAYASA.fushi:HAYASA[this.kind]||.82)*(this.haya?2.3:this.ko&&this.ko.mochi?.78:1);
  if(!this.hold)for(const m of y.mono){const e=(m.x-this.x)*this.dir;if(e>-m.w*.6&&e<m.w*.5+t*.5&&(this.goal-m.x)*this.dir>-m.w*.4)this.dg=this.d>.5?.9:.08}
  for(const o of y.hito){if(o===this||o.act==='korobu')continue;const e=(o.x-this.x)*this.dir;if(e<-t*.05||e>t*.62)continue;
   if(o.act==='aruku'&&o.dir===this.dir){if(Math.abs(o.d-this.d)<.4&&e<t*.42)v*=.55;continue}
   if(Math.abs(o.d-this.d)<.6&&!this.hold){const f=this.d===o.d?this.dir>0:this.d>o.d;this.dg=f?1:0;if(!o.hold&&o.act==='aruku')o.dg=f?0:1}
   if(e<t*.5)this.look=(o.x>this.x?1:-1)*.5;if(e<t*.4)v*=.8;/* すれ違うときは、少しゆっくり */
   if(e<t*.3&&this.rei<=0&&o.rei<=0){this.rei=o.rei=7;if(R()<.35&&!y.kakari){if(this.kind==='hito'||this.kind==='kodomo')this.iu(pick(AISATSU),1100);else o.kind==='hito'&&o.iu(document.documentElement.lang==='en'?'Oh, '+this.name+'.':'おや、'+this.name+'。',1200)}}}
  const s=v*dt;this.x+=this.dir*s;this.kyo+=s;
  if((this.goal-this.x)*this.dir<=0){this.x=this.goal;this.act='tatsu';this.tm=99;return}
  if(!(this.ko&&this.ko.mochi)&&R()<dt*(KOROBI[this.k]??.003)){const g=this.goal,nx=this.next,h=this.hold?+(this.dg>.5):undefined;this.go('korobu',()=>{this.iu(this.kind==='hito'||this.kind==='kodomo'?(document.documentElement.lang==='en'?'Ouch…':'……いたた。'):pick(this.kotoba),1500);this.to(g,nx,h)});y.kakeyoru(this)}}
 kaku(dt=0){const y=this.y,t=y.t,d=this.d,z=d<.5?10+Math.round(d*30):60+Math.round(d*30);if(z!==this.z)this.el.style.zIndex=this.z=z;
  for(const m of y.mono)if(d<.5&&this.act==='aruku'&&Math.abs(this.x-m.x)<m.w*.22&&!m.yure)m.yure=1;/* うしろを通ると、少しゆれる */
  if(this.ko){const ma=this.act==='aruku'&&this.ma>0,ni=this.ko.mochi,g=this.act==='aruku'?(this.ma>0?.5:this.haya?1.2:1.02):this.act==='tefuri'||this.act==='odoru'?.12:this.act==='nozoku'?.9:this.act==='korobu'?1.1:.55,w=this.dir*g;this.yaw=dt?this.yaw+(w-this.yaw)*(1-Math.exp(-dt*9)):w;this.ko.pose(dt||9,ni?(this.act==='aruku'&&!ma?'hakobu':'mochiage'):this.act==='kakureru'||ma?'tatsu':this.act==='ageru'?'suwaru':this.act==='aruku'&&this.haya?'hashiru':this.act,this.tm,this.kyo/(t*U*(this.ko.leg||2.4)*(this.haya?4.4:2.5)*this.ko.s),this.look);this.el.style.transform=`translate(${(this.x-t*.393).toFixed(1)}px,${y.ashi(d).toFixed(1)}px)`;return}
  const l=A[this.act]||A.tatsu;let f=0,q=this.tm/HAKU;if(this.act==='aruku')f=this.ma>0?8:Math.floor(this.kyo/(t*.055))%8;else{q%=l.reduce((a,b)=>a+b[1],0);for(const[c,n]of l){f=c;if((q-=n)<0)break}}
  const s=(this.kind==='kodomo'?.96:1)*(.95+.09*d);this.i.style.backgroundPosition=`${f%12/11*100}% ${(f/12|0)/2*100}%`;this.i.style.transform=`scale(${this.dir*s},${s})`;this.el.style.transform=`translate(${(this.x-t*.393).toFixed(2)}px,${((d-.42)*t*.075).toFixed(2)}px)`}
}
class Niwa{
 constructor(el){this.el=el;el.setAttribute('aria-hidden','true');this.seen=false;this.kakari=el.classList.contains('kakari');this.hito=[];this.mono=[];this.size();
  (el.dataset.mono||'').split(' ').filter(Boolean).forEach(s=>{const[k,p]=s.split(':'),m={k,p:+p};if(!RT.ok){const im=new Image;im.src=`${NE}m-${k}.webp`;im.className='mono mono-'+k;im.alt='';im.style.left=p+'%';el.append(im)}this.mono.push(m)});this.size();
  this.names=el.dataset.nk.split(' ').filter(Boolean);if(this.w<700&&el.dataset.sp)this.names=el.dataset.sp.split(' ')}
 size(){this.w=this.el.clientWidth;if(!this.hk){this.hk=document.createElement('b');this.hk.style.cssText='position:absolute;visibility:hidden;height:0;width:var(--t);margin-bottom:var(--g)';this.el.append(this.hk)}this.t=this.hk.getBoundingClientRect().width||150;this.pad=this.el.dataset.pad?+this.el.dataset.pad*this.w:this.t*.2;this.mono.forEach(m=>{m.x=m.p/100*this.w;m.w=this.t*HABA[m.k]/100});if(!RT.ok)return;
  const g=this.g=parseFloat(getComputedStyle(this.hk).marginBottom)||0,t=this.t;this.haba=this.kakari||(this.names||[]).length===1?0:t*.2;this.te=Math.max(this.haba?3:g,g-t*.15);this.shita=Math.ceil(t*.06);if(!this.cv){this.cv=document.createElement('canvas');this.el.prepend(this.cv);this.cx=this.cv.getContext('2d')}this.ch=Math.ceil(t*1.42+this.te+this.shita);this.cv.style.cssText=`position:absolute;left:0;bottom:${-this.shita}px;width:${this.w}px;height:${this.ch}px;z-index:2;pointer-events:none;max-width:none`}
 /* 奥行き d（0＝奥、1＝手前）のとき、足もとが もとの高さから何px下がるか */
 ashi(d){return this.g-this.te-(1-d)*this.haba}
 egaku(){if(!this.cv||!this.on)return;const t=this.t,l=[];for(const m of this.mono){const k=DOGU[m.k];if(!k)continue;if(m.yure){m.yure+=.05;if(m.yure>4)m.yure=0}l.push(oki(k[0],m.x,.5*this.haba/SP,t*U*k[1],k[2]||0,m.yure?Math.sin(m.yure*5)*.03*(1-m.yure/4):0))}
  for(const h of this.hito)l.push(h.ko.katati(h.x,h.d*this.haba/SP,h.yaw,t*U));RT.kaku(this.cx,this.w,this.ch,l,this.shita+this.te+this.haba)}
 start(){if(this.on)return;this.on=true;if(!this.w){this.size();if(this.w>=700)this.names=this.el.dataset.nk.split(' ').filter(Boolean)}this.hito=this.names.map(k=>new Hito(this,k));const n=this.hito.length;this.hito.forEach((h,i)=>{h.x=this.pad+(this.w-2*this.pad)*(n===1?.5:(i+.2+R()*.6)/n);h.tm=R()*2;if(this.kakari){h.dir=-1;h.act='tefuri'}h.kaku()});this.size();this.hito.forEach(h=>h.kaku());this.egaku()}
 /* 端からひとり、歩いて入ってくる */
 fuyasu(k){const h=new Hito(this,k),m=R()<.5;h.x=m?-this.t*.2:this.w+this.t*.2;this.hito.push(h);h.to(this.pad+R()*(this.w-2*this.pad),()=>h.go('tefuri'));return h}
 kaeru(k){this.names=[k];if(!this.on)return;this.hito.forEach(h=>h.el.remove());const h=new Hito(this,k);this.hito=[h];if(still||paused){h.x=this.w/2;h.dir=-1;h.act='tefuri';h.tm=.2;h.kaku();this.egaku();return}h.x=this.w*.9;h.to(this.w*.5,()=>{h.dir=-1;h.go('tefuri')},1)}
 kakeyoru(h){const o=this.hito.filter(a=>a!==h&&a.act!=='korobu').sort((a,b)=>Math.abs(a.x-h.x)-Math.abs(b.x-h.x))[0];if(o&&Math.abs(o.x-h.x)<this.w*.5)o.to(h.x+(o.x<h.x?-1:1)*this.t*.36,()=>{o.dir=h.x>o.x?1:-1;o.go(o.kind==='hito'?'tefuri':'tobu')})}
 /* みんなで：追いかけっこと、行列 */
 minna(){const H=this.hito.filter(h=>h.act!=='korobu'&&h.act!=='neru'&&!(h.ko&&h.ko.mochi));if(H.length<2)return;const w=this.w,p=this.pad,g=w-2*p;
  if(H.length<3||R()<.6){const a=pick(H),b=H.filter(h=>h!==a).sort((u,v)=>Math.abs(u.x-a.x)-Math.abs(v.x-a.x))[0],s=a.x>w/2?-1:1,e=s>0?w-p:p,f=p+g*(s>0?.28:.72),k=this.t*.55;b.koe('まてー！','Wait for me!');
   a.hashiru(e,()=>a.hashiru(f,()=>a.go('banzai'),1),1);b.hashiru(e-s*k,()=>b.hashiru(f+s*k,()=>b.go(R()<.5?'suwaru':'tobu'),0),0);return}
  const s=R()<.5?1:-1,e=s>0?w-p:p,L=H.sort((u,v)=>(v.x-u.x)*s);L[0].koe('しゅっぱーつ！','Follow me!');L.forEach((h,i)=>h.to(e-s*i*Math.min(this.t*.5,g/L.length),()=>h.go('tatsu',()=>{h.dir=-s;h.go('banzai')}),i%2))}
 step(dt){this.hito.forEach(h=>h.step(dt));if(!this.kakari&&(this.asobi=(this.asobi===undefined?4+R()*7:this.asobi)-dt)<0){this.asobi=11+R()*10;this.minna()}if(R()<dt*.06){const h=pick(this.hito);if(h&&!h.fk&&h.act!=='korobu'&&h.act!=='kakureru')h.iu(pick(h.kotoba),2600)}}
}
/* 画面の縦 a〜b にかかっている、文字の行 */
function moji(a,b){const L=[],g=document.createRange(),mi=e=>{for(const c of e.childNodes){if(c.nodeType===3){if(!c.data.trim())continue;g.selectNodeContents(c);for(const q of g.getClientRects())if(q.width>3&&q.bottom>a&&q.top<b)L.push(q)}
  else if(c.nodeType===1&&!c.matches('.niwa,script,style,canvas,video,img,svg')){const r=c.getBoundingClientRect();if(r.width>4&&r.bottom>a&&r.top<b||getComputedStyle(c).display==='contents')mi(c)}}};for(const c of document.body.children)if(!/fixed|sticky/.test(getComputedStyle(c).position))mi(c);document.querySelectorAll('.mo-annai').forEach(mi);document.querySelectorAll('.mk-subhero>figure').forEach(e=>{const r=e.getBoundingClientRect();if(r.bottom>a&&r.top<b)L.push(r)});return L}
/* 物かげからのぞく */
class Nozoki{constructor(el){this.el=el;const k=el.dataset.k;el.setAttribute('aria-hidden','true');el.innerHTML='<i></i>';this.i=el.firstChild;if(RT.ok){this.ko=new Ko(k);this.cv=document.createElement('canvas');this.cv.style.cssText='display:block;width:100%;height:100%';this.i.append(this.cv);this.cx=this.cv.getContext('2d')}else this.i.style.backgroundImage=`url(${NE}${k}.webp)`;this.d=el.dataset.from||'left';this.p=0;this.g=0;this.w=.8+R()*3;this.tm=0;this.size();el.addEventListener('pointerenter',()=>{if(this.p>.5){this.g=0;this.w=2+R()*3;this.haya=true}})}
 size(){this.t=this.i.clientWidth}start(){}step(dt){this.w-=dt;this.tm+=dt;if(this.w<=0){if(this.g){this.g=0;this.w=1.8+R()*5}else{this.g=1;this.w=2.2+R()*2.4;this.haya=false}}this.p+=clamp(this.g-this.p,-dt*(this.haya?7:2.2),dt*1.7);this.kaku(dt)}
 kaku(dt=0){const q=(1-this.p)*100,d=this.d;this.i.style.transform=d==='left'?`translateX(${-q}%)`:d==='right'?`translateX(${q}%) scaleX(-1)`:`translateY(${q}%)`;if(this.ko){this.ko.pose(dt||9,'nozoku',this.tm,0,0)}else{const f=this.tm%1<.5?27:28;this.i.style.backgroundPosition=`${f%12/11*100}% ${(f/12|0)/2*100}%`}}
 egaku(){if(this.ko&&(this.p>.01))RT.kaku(this.cx,this.t,this.t,[this.ko.katati(this.t*.393,0,.75,this.t*U)],this.t*.165)}}
/* 立ち姿：枠いっぱいに、その子と小道具。指す方を見る。押すと応える */
const SHIGUSA={tsugi:['yomu','tefuri'],gen:['tataku','suwaru'],shizuku:['tefuri','odoru'],toki:['tefuri','yomu'],konomi:['suwaru','odoru'],uro:['yomu','nozoku'],nae:['tobu','tefuri'],fushi:['suwaru','tefuri'],tane:['tobu','odoru'],mayu:['suwaru','tefuri'],yuzu:['suwaru','odoru'],zakuro:['tobu','tefuri']},
SOBA={tsugi:[['d_ladder',13,-9,1.25,-.3],['d_crate',-12,-7,1,.4]],gen:[['d_logs',-11,-12,1,.35],['d_stump',11,-3,1.1]],shizuku:[['d_flowerP',12,-7,.8],['s_flower',-12,-8,.6]],toki:[['lantern',13,-8,.95],['d_crate',-11,-7,.8,.3]],konomi:[['d_table',12,-6,1.05],['d_cup',12,-6,.5,0,6.6]],uro:[['d_book',-12,-6,.7,.5],['d_book',-12,-6,.62,-.2,5],['lantern',15,-9,.8]],nae:[['d_flowery',-12,-7,.85],['d_flowerP',13,-9,.7]],fushi:[['d_stump',-13,-6,1.4],['bonsai',-13,-6,.6,0,5.6]],tane:[['d_ball',12,0,.8],['d_crate',-12,-7,1.1,.3]],mayu:[['s_flower',14,-9,.8],['s_flower',-15,-10,.65,1]],yuzu:[['d_crate',-13,-9,1.3,.3],['d_ball',11,2,.6]],zakuro:[['s_maple',12,-12,1.1],['d_stump',-9,-4,1.1]]};
class Tachi{constructor(el){this.el=el;const k=this.k=el.dataset.k;el.setAttribute('role','img');el.setAttribute('aria-label',N[k][0]);if(!RT.ok){const im=new Image;im.src=NE.replace('nk/','nakama/')+k+'.webp';im.alt='';im.className='ts';el.append(im);return}
  this.ko=new Ko(k);this.cv=document.createElement('canvas');this.cv.className='ts';el.prepend(this.cv);this.cx=this.cv.getContext('2d');this.tei=el.dataset.act||'tatsu';this.act=this.tei;this.tm=R()*1.6;this.yaw=.25;this.look=0;this.nl=0;this.size();
  const h=el.closest('a,.hitori,.heya')||el;h.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();this.nl=clamp((e.clientX-r.left)/r.width*2-1,-1,1)});h.addEventListener('pointerenter',()=>{if(this.act!=='korobu')this.suru('tefuri')});h.addEventListener('pointerleave',()=>this.nl=0);el.addEventListener('click',()=>this.suru(R()<(KOROBI[this.k]??.003)*8?'korobu':'tobu'))}
 suru(a){this.act=a;this.tm=0}size(){this.w=this.el.clientWidth;this.h=this.el.clientHeight}start(){this.size()}
 step(dt){this.tm+=dt;if(this.tm>NAGASA[this.act]&&(this.tei==='tatsu'||this.act!==this.tei))this.suru(this.act!==this.tei?this.tei:pick(SHIGUSA[this.k]));this.look+=(this.nl-this.look)*(1-Math.exp(-dt*6));this.kaku(dt)}
 kaku(dt=0){if(!this.ko)return;const w=this.el.dataset.muki?+this.el.dataset.muki:(this.act==='nozoku'?.7:.22)+this.look*.5;this.yaw+=(w-this.yaw)*(1-Math.exp(-(dt||9)*5));this.ko.pose(dt||9,this.act,this.tm,this.tm*1.3,this.look*.5)}
 egaku(){if(!this.ko||!this.w)return;const u=Math.min(this.h*.62/26,this.w/(this.w<this.h*.9?27:34))*(+this.el.dataset.s||1),x=this.w/2;RT.kaku(this.cx,this.w,this.h,[...(this.el.dataset.nashi===undefined&&this.w>this.h*.92?SOBA[this.k]:[]).map(([k,a,z,s,r,y])=>oki(k,x+a*u,z*u,u*s,r||0,0,(y||0)*u)),this.ko.katati(x,0,this.yaw,u)],this.h*(+this.el.dataset.y||.17))}}
let osoi=0;function tick(now){timer=requestAnimationFrame(tick);const ms=now-last,dt=Math.min(.05,ms/1000||.016);last=now;
 if(RT.ok&&RT.dpr>1&&ms<400){osoi=osoi*.95+(ms>30?.05:0);if(osoi>.7){RT.dpr=1;osoi=0}}/* おそい端末では、細かさを下げる */
 for(const y of yards)if(y.seen){y.step(dt);y.egaku&&y.egaku()}}
function run(){const go=!paused&&!still&&!document.hidden&&yards.some(y=>y.seen);if(go&&!timer){last=performance.now();timer=requestAnimationFrame(tick)}if(!go&&timer){cancelAnimationFrame(timer);timer=0}}
const io=new IntersectionObserver(l=>{for(const e of l){const y=e.target._y;y.seen=e.isIntersecting;if(y.seen){y.start();if(still||paused){y.kaku?.();y.hito?.forEach(h=>h.kaku());y.egaku?.()}}}run()},{rootMargin:'120px 0px'});
const mk=(s,C)=>document.querySelectorAll(s).forEach(el=>{const y=new C(el);el._y=y;yards.push(y);if(y instanceof Nozoki&&(still||paused)){y.p=1;y.kaku();y.egaku()}io.observe(el)});
const narabu=()=>{mk('.niwa',Niwa);mk('.nozoki',Nozoki);mk('.tachi',Tachi)};window.NAKAMA=RT.yomu().then(()=>{narabu();return{RT,Ko,SP,N,kake,gyo,oki,kf,yards,R,pick,clamp,still,yasumi:()=>paused,run}},e=>{RT.ok=false;window.nakamaErr=String(e);narabu();return null});
document.addEventListener('visibilitychange',run);let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>yards.forEach(y=>{const w=y.w;y.size();y.hito?.forEach(h=>{h.x*=y.w/(w||y.w);if(h.goal!==null)h.goal*=y.w/(w||y.w);h.kaku()});y.kaku&&y.kaku();y.egaku&&y.egaku()}),150)});
/* 動きを止めるボタン */
document.querySelectorAll('.yasumi').forEach(b=>{const f=()=>{b.textContent=document.documentElement.lang==='en'?(paused?'Let them walk':'Let them rest'):paused?'なかまを歩かせる':'なかまを休ませる';b.setAttribute('aria-pressed',paused)};if(still)b.hidden=true;f();b.onclick=()=>{paused=!paused;f();run()}});
/* 見出しに呼ばれたら手を振る（案内役） */
window.nakamaVersion=1;
})();
