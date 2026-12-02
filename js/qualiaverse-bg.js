/* © mitsulab. 2026-12-03 背景：Qualiaverse ── 同じ氷川参道に、受けとり方の世界が、ひとつに溶けないまま重なる（すべて模式）。
   地＝氷川参道の 3D から撮った一枚（img/hero/sando_real_*）。その撮影のカメラ（目の高さ 1.6 m）に合わせて、道の上に四つの層を遠近どおりに置く。
     ミツバチ：道の脇の花に、紫外で見える蜜標（中心が濃く、筋が蜜へ導く）／コウモリ：超音波の波面と、幹からの反響／
     昔の地図：寛永 5 年（1628）まで中山道だったと伝わる道筋を、墨と朱の古地図の線で／センサー・AI：走査の面が道を進み、点群がたまる。
   視点：スクロールに合わせて、カメラが首を振る（見下ろす・見上げる・寄る）。回転とズームなので、写真と層はずれずに動く。
   光の玉・紫・板は使わない。完璧な直線は使わない（線は細かく分けて少し揺らす）。reduced-motion では動かさず一枚で重ねる。 */
export function start(){
  const stick=document.querySelector('.sd-stick');if(!stick||document.getElementById('qvbg'))return;
  const img=stick.querySelector('.sd-poster');if(!img)return;
  const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv=document.createElement('canvas');cv.id='qvbg';cv.setAttribute('aria-hidden','true');
  cv.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:0;transition:opacity .6s';
  stick.after(cv);   // 写真の暗さ（.sd-stick の透明度）を受けず、層だけを少し明るく見せる
  const cx=cv.getContext('2d');
  // 撮影のカメラ（3D から書き出した参道の位置から合わせた）：u=U0+FX·X/Z, v=V0+FY·(HC−Y)/Z（u,v は画の幅・高さで 0〜1）
  const CAM={pc:{w:1920,h:1200,U0:0.505,V0:0.502,FY:1.03},sp:{w:900,h:1800,U0:0.512,V0:0.4915,FY:0.677}};
  const HC=1.6;
  let W=0,H=0,DPR=1,mob=false,C=CAM.pc,FX=0.645,sc=1,ox=0,oy=0;
  function size(){const r=stick.getBoundingClientRect();W=r.width||innerWidth;H=r.height||innerHeight;mob=innerWidth<761;
    C=mob?CAM.sp:CAM.pc;FX=C.FY*C.h/C.w;DPR=Math.min(devicePixelRatio||1,mob?1.5:2);
    cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);sc=Math.max(W/C.w,H/C.h);ox=(W-C.w*sc)/2;oy=(H-C.h*sc)/2;dirty=1}
  const P=(X,Y,Z)=>[(C.U0+FX*X/Z)*C.w,(C.V0+C.FY*(HC-Y)/Z)*C.h];   // 画の画素へ
  const cl=v=>v<0?0:v>1?1:v,sm=x=>{x=cl(x);return x*x*(3-2*x)};
  // 揺らぎ（同じ所はいつも同じに揺れる）
  const hs=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)};
  const R=(i,a,b)=>a+(b-a)*hs(i+0.37);
  // ── 視点の場面（f＝画のどこを画面の中央へ、z＝寄り、w＝四つの層の強さ［蜂, 蝙蝠, 地図, 走査］）
  const K=[
    {f:[0.5,0.5],z:1.06,w:[0.55,0.55,0.55,0.55]},   // 冒頭：四つがいっしょに薄く重なる
    {f:[0.36,0.64],z:1.45,w:[1,0.25,0.3,0.25]},      // 足もとの花：ミツバチの見え方
    {f:[0.6,0.36],z:1.38,w:[0.25,1,0.25,0.3]},      // 梢：コウモリの声
    {f:[0.5,0.62],z:1.28,w:[0.3,0.25,1,0.3]},        // 道の先：昔の地図
    {f:[0.5,0.46],z:1.5,w:[0.3,0.3,0.35,1]},       // 鳥居へ寄る：センサーと AI
    {f:[0.5,0.52],z:1.1,w:[0.7,0.7,0.7,0.7]}        // 引いて、全部が重なる
  ];
  const SPAN=()=>innerHeight*(mob?1.5:1.7);
  function target(){if(rm)return K[5];const s=scrollY/SPAN();let i=Math.floor(s),t=sm(s-i);
    const g=j=>j<=5?K[j]:K[1+((j-1)%5)];const a=g(i),b=g(i+1);
    return{f:[a.f[0]+(b.f[0]-a.f[0])*t,a.f[1]+(b.f[1]-a.f[1])*t],z:a.z+(b.z-a.z)*t,w:a.w.map((x,k)=>x+(b.w[k]-x)*t)}}
  const cur=JSON.parse(JSON.stringify(target()));
  // ── 層の中身（位置は決まった揺らぎで、毎回同じ）
  const FL=[];{const n=mob?22:40;for(let i=0;i<n;i++){const sd=i%2?1:-1;FL.push({X:sd*R(i,5.2,9.5),Z:R(i+50,3.2,22),r:R(i+90,0.1,0.17),a:R(i+130,0,6.28),k:Math.floor(R(i+170,5,6.99))})}}
  // 幹（3D から書き出した木の根もとを、地面の上の位置へ戻す）
  const TR=[[-9.8,18.8],[12,36.9],[-7.9,38],[11.2,42.2],[-6.3,48.3],[-36,50.3],[-13.5,66.4],[24.8,70.3],[-14.1,72.3]];
  const PC=[];const PCN=mob?260:1500;let pcI=0;
  function ln(pts,col,al,w){if(al<0.01)return;cx.beginPath();pts.forEach((p,i)=>i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));cx.strokeStyle=`rgba(${col},${al})`;cx.lineWidth=w;cx.stroke()}
  // 地面の上の線を、細かく分けて少し揺らす（墨の手書きの線）
  function gline(x0,z0,x1,z1,seed,jit,n){const o=[];for(let i=0;i<=n;i++){const t=i/n,z=z0+(z1-z0)*t;o.push(P(x0+(x1-x0)*t+Math.sin(seed+t*9.1)*jit+(hs(seed+i)-0.5)*jit*0.6,0,z))}return o}
  let tt=0,dirty=1,raf=0,lt=0,LW=1;
  function bee(w){if(w<0.02)return;   // ミツバチ：人には一色の花が、紫外では中心の濃い蜜標と筋に分かれる（模式）
    FL.forEach((f,i)=>{if(f.Z<1)return;const c=P(f.X,0,f.Z),r=FX*f.r/f.Z*C.w,sq=0.42+0.1*Math.sin(i);if(r<1.2)return;
      cx.save();cx.translate(c[0],c[1]);cx.scale(1,sq);cx.rotate(f.a+Math.sin(tt*0.6+i)*0.05);
      for(let k=0;k<f.k;k++){const a=k*6.283/f.k;cx.beginPath();cx.ellipse(Math.cos(a)*r*0.55,Math.sin(a)*r*0.55,r*0.52,r*0.3,a,0,6.283);
        cx.fillStyle=`rgba(226,236,170,${0.4*w})`;cx.fill();cx.strokeStyle=`rgba(236,242,196,${Math.min(1,w)})`;cx.lineWidth=LW;cx.stroke()}
      cx.fillStyle=`rgba(14,30,32,${0.75*w})`;cx.beginPath();cx.arc(0,0,r*0.42,0,6.283);cx.fill();
      if(!mob)for(let k=0;k<f.k*2;k++){const a=k*3.1416/f.k+0.2;ln([[Math.cos(a)*r*0.2,Math.sin(a)*r*0.2],[Math.cos(a)*r*0.78,Math.sin(a)*r*0.78]],'18,40,40',0.8*w,LW)}
      cx.restore()})}
  function bat(w){if(w<0.02)return;   // コウモリ：梢の下を飛びながら超音波を出し、波面が広がり、幹に当たって返る（模式）
    const bx=2.5+Math.sin(tt*0.23)*2.5,bz=10+Math.sin(tt*0.17)*2,by=5.2+Math.sin(tt*0.4)*0.5,b=P(bx,by,bz),s=FX*C.w/bz;
    const wing=Math.sin(tt*9)*0.5;ln([[b[0]-0.25*s,b[1]-0.06*s*wing],[b[0],b[1]],[b[0]+0.25*s,b[1]-0.06*s*wing]],'214,236,248',0.9*w,LW*1.2);
    for(let k=0;k<5;k++){const f=(tt*0.45+k/5)%1,Rr=0.4+f*9,a=Math.min(1,(1-f)*1.1*w);if(a<0.02)continue;
      const n=40,pts=[];for(let i=0;i<=n;i++){const th=-2.7+2.1*i/n+Math.sin(i*0.7+k)*0.01;pts.push(P(bx+Math.cos(th)*Rr*1.0,by+Math.sin(th)*Rr*0.55,bz+Math.sin(th*0.6)*Rr*0.25))}
      cx.setLineDash([LW*5,LW*3]);ln(pts,'200,232,250',a,LW*1.3);cx.setLineDash([])}
    TR.slice(0,mob?3:5).forEach((t,j)=>{const d=Math.hypot(t[0]-bx,t[1]-bz),f=((tt*0.45-d/28)%1+1)%1;if(f>0.35)return;const a=(1-f/0.35)*0.7*w,Rr=0.8+f*6;
      const pts=[];for(let i=0;i<=16;i++){const th=1.6+1.9*i/16;pts.push(P(t[0]+Math.cos(th)*Rr,2.5+Math.sin(th)*Rr*0.5,t[1]))}ln(pts,'232,244,250',a,LW*0.9)})}
  function oldmap(w){if(w<0.02)return;   // 昔の地図：寛永 5 年（1628）まで中山道だったと伝わる道筋（墨と朱の二重線・模式）
    const a=w*0.42;cx.setLineDash([LW*7,LW*5]);ln(gline(-2.2,11,-1.9,140,1.3,0.12,36),'232,176,120',a,LW*2);ln(gline(2.2,11,2.0,140,4.1,0.12,36),'232,176,120',a,LW*2);ln(gline(-2.2,7,-2.15,11,1.3,0.1,4),'232,176,120',a*0.35,LW*1.6);ln(gline(2.2,7,2.15,11,4.1,0.1,4),'232,176,120',a*0.35,LW*1.6);
    cx.setLineDash([]);[18,34,60,100].forEach((z,i)=>{const c=P(0,0,z),r=Math.max(2,FX*0.9/z*C.w);cx.beginPath();cx.ellipse(c[0],c[1],r,r*0.45,0,0,6.283);cx.strokeStyle=`rgba(226,170,120,${a})`;cx.lineWidth=LW*1.3;cx.stroke()});   /* 道の上の小さな丸＝古地図の宿・立場の印（模式） */
    [[-9,9],[-8,26],[9.5,17],[8.5,40]].forEach((m,i)=>{const pts=[];for(let k=0;k<=18;k++){const th=k/18*6.283;pts.push(P(m[0]+Math.cos(th)*0.9*(1+0.08*Math.sin(th*3+i)),0,m[1]+Math.sin(th)*0.9))}ln(pts,'222,168,118',a*0.7,LW)})}
  function scan(w){   // センサー・AI：走査の面が道を奥へ進み、当たった所に点がたまる（模式）
    const zs=3+((tt*5.5)%70);
    if(!rm&&w>0.02){const n=mob?4:22;for(let i=0;i<n;i++){const X=-11+22*hs(pcI*1.7+i),Z=zs+hs(pcI+i*3.1)*1.4;PC[pcI%PCN]=[X,0,Z,tt];pcI++}
      TR.forEach((t,j)=>{if(Math.abs(t[1]-zs)<1.6)for(let i=0;i<4;i++){PC[pcI%PCN]=[t[0]+(hs(pcI)-0.5)*0.6,hs(pcI+5)*6,t[1],tt];pcI++}})}
    if(w<0.02)return;cx.fillStyle=`rgba(150,232,240,1)`;
    for(const p of PC){if(!p)continue;const age=tt-p[3],a=Math.max(0,1-age/9)*w;if(a<0.03)continue;const q=P(p[0],p[1],p[2]),d=Math.max(1.6,LW*2.4*8/p[2]+LW*1.4);cx.globalAlpha=a*0.6;cx.fillRect(q[0]-d/2,q[1]-d/2,d,d)}
    cx.globalAlpha=1;
    const pts=[];for(let i=0;i<=40;i++){const X=-12+24*i/40;pts.push(P(X,0.02+Math.sin(i*0.9+tt)*0.02,zs))}ln(pts,'150,232,240',0.8*w,LW);
    // 鳥居を見つけた枠（角だけ）
    const tb=[P(-6.4,0,53),P(6.1,10,53)],x0=tb[0][0],y1=tb[0][1],x1=tb[1][0],y0=tb[1][1],L=(x1-x0)*0.14;
    [[x0,y0,1,1],[x1,y0,-1,1],[x0,y1,1,-1],[x1,y1,-1,-1]].forEach(([x,y,sx,sy],i)=>ln([[x+sx*L,y+R(i,-1,1)],[x+R(i+3,-1,1),y+R(i+7,-1,1)],[x+R(i+9,-1,1),y+sy*L]],'150,232,240',0.85*w,LW*1.2))}
  function draw(){
    const g=target(),k=rm?1:0.075;cur.f[0]+=(g.f[0]-cur.f[0])*k;cur.f[1]+=(g.f[1]-cur.f[1])*k;cur.z+=(g.z-cur.z)*k;cur.w=cur.w.map((x,i)=>x+(g.w[i]-x)*(rm?1:0.05));
    const z=cur.z;let tx=W/2-z*(ox+cur.f[0]*C.w*sc),ty=H*0.5-z*(oy+cur.f[1]*C.h*sc);
    tx=Math.min(0,Math.max(W-z*W,tx));ty=Math.min(0,Math.max(H-z*H,ty));
    img.style.transformOrigin='0 0';img.style.transform=`translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${z.toFixed(4)})`;
    cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);
    const m=DPR*z*sc;cx.setTransform(m,0,0,m,DPR*(tx+z*ox),DPR*(ty+z*oy));LW=(mob?1.3:1.5)/(z*sc);
    const ww=cur.w;oldmap(ww[2]);scan(ww[3]);bee(ww[0]);bat(ww[1]);
    return Math.abs(g.z-cur.z)>1e-3||Math.abs(g.f[0]-cur.f[0])>1e-4||Math.abs(g.f[1]-cur.f[1])>1e-4||cur.w.some((x,i)=>Math.abs(x-g.w[i])>0.004)}
  const top=document.getElementById('top');
  function loop(n){raf=0;if(document.hidden)return;const on=!top||top.classList.contains('active');cv.style.opacity=on?(mob?'.62':'.72'):'0';if(!on){lt=0;return}
    const dt=lt?Math.min(0.05,(n-lt)/1000):0.016;
    if(mob&&lt&&n-lt<31){raf=requestAnimationFrame(loop);return}   // スマホは 30 コマで足りる（軽さ）
    lt=n;tt+=dt;draw();if(!rm)raf=requestAnimationFrame(loop)}
  const kick=()=>{if(!raf)raf=requestAnimationFrame(loop)};
  addEventListener('scroll',kick,{passive:true});addEventListener('resize',()=>{size();kick()});
  document.addEventListener('visibilitychange',kick);
  if(top)new MutationObserver(kick).observe(top,{attributes:true,attributeFilter:['class']});
  size();tt=2.5;draw();kick();
}
