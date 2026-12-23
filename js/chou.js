/* © mitsulab. 氷川参道の背景を、アサギマダラが一、二匹、ゆっくり飛ぶ。羽ばたきの連なりと滑空を不規則に切りかえ、羽ばたくたびに少し浮き、滑空では沈む。
   字のある所はよけて飛び、重なる時は字の後ろで見えなくなる（字のある所の地図は js/umwelt-view.js の __uv.fusagu）。動きを減らす設定では飛ばない */
export function start(){
  const stick=document.querySelector('#sdHero .sd-stick');if(!stick||matchMedia('(prefers-reduced-motion: reduce)').matches||document.getElementById('qbf'))return;
  const sp=()=>innerWidth<761,ji=(x,y)=>window.__uv&&window.__uv.fusagu?window.__uv.fusagu(x,y):0;let W=0,H=0;const size=()=>{const r=stick.getBoundingClientRect();W=r.width||innerWidth;H=r.height||innerHeight};size();addEventListener('resize',size);
  const bc=document.createElement('canvas');bc.id='qbf';bc.setAttribute('aria-hidden','true');bc.style.cssText='position:absolute;left:0;top:0;pointer-events:none';
  stick.appendChild(bc);const bx=bc.getContext('2d');
  let BW=0,BH=0,BD=1;function bsz(){BW=W;BH=H;BD=Math.min(devicePixelRatio||1,1.5);bc.width=Math.round(BW*BD);bc.height=Math.round(BH*BD);bc.style.width=BW+'px';bc.style.height=BH+'px'}
  const rnd=Math.random,nz=(t,s)=>Math.sin(t*1.3+s)*0.6+Math.sin(t*2.9+s*1.7)*0.3+Math.sin(t*5.3+s*2.3)*0.1;   // なめらかなゆらぎ
  const mk=(k,sd)=>({sd,seed:k,p:[sd*0.8,0.9,2.2+rnd()],h:rnd()*6.28,pt:0,rl:0,v:0,vy:0,ph:rnd()*6.28,th:0.5,thH:0.5,st:'flap',tl:0.6+rnd(),op:0,a:0,sx:W*(.5+sd*.34),sy:H*.4,g:[.5+sd*.34,.4],gt:0,m:0});
  let B=[];function reset(){bsz();B=sp()?[mk(1,1)]:[mk(1,-1),mk(7,1)]}
  // 翅の画（アサギマダラ：浅葱色の半透明の斑を焦げ茶の翅脈と縁が囲む。後翅は栗色。最初に一度だけ描いて、やわらかくぼかして使い回す）
  function spr(f){const K=4,c=document.createElement('canvas');c.width=30*K;c.height=38*K;const g=c.getContext('2d');g.setTransform(K,0,0,K,K,19*K);
    const P=new Path2D(),Q=new Path2D();
    if(f){P.moveTo(0,0);P.bezierCurveTo(2,-7,15,-17,26,-16);P.bezierCurveTo(27,-12,24,-6,18,-2.5);P.bezierCurveTo(11,-0.5,4,1,0,0.6);   // 前翅：細長く先がとがり気味
      Q.moveTo(1.5,-0.6);Q.bezierCurveTo(3,-6,12,-12.5,19,-12.5);Q.bezierCurveTo(20,-9,17,-5,13,-2.6);Q.bezierCurveTo(8,-1.2,4,-0.2,1.5,-0.6)}
    else{P.moveTo(0,0.6);P.bezierCurveTo(7,-1,15.5,2,16,8.5);P.bezierCurveTo(15,14.5,7,17,3,12);P.bezierCurveTo(1,8.5,0,4,0,0.6);   // 後翅：丸い
      Q.moveTo(1.2,1.4);Q.bezierCurveTo(6,0.4,12,2.6,12.4,7.6);Q.bezierCurveTo(11.6,11.6,6.5,13,4,10);Q.bezierCurveTo(2.2,7.5,1.2,4.4,1.2,1.4)}
    const dk=f?'rgb(92,80,74)':'rgb(122,100,88)',vn=f?'rgba(86,74,68,0.75)':'rgba(92,58,44,0.9)';
    g.save();g.clip(P);g.fillStyle=dk;g.fillRect(-2,-20,32,40);
    g.fillStyle='rgba(226,244,246,1)';g.fill(Q);                       // 浅葱色の半透明の斑（広く）
    if(f){g.beginPath();g.ellipse(21.5,-8.2,2.4,1.2,-0.4,0,7);g.ellipse(23.4,-11.4,1.4,0.8,-0.5,0,7);g.fill();
      g.fillStyle='rgba(236,240,238,0.9)';for(const[x,y,r]of[[24.6,-14.2,0.55],[22.2,-14.6,0.5],[25.4,-9.4,0.45],[23.2,-5.6,0.5],[20.4,-4.2,0.45]]){g.beginPath();g.arc(x,y,r,0,7);g.fill()}}
    g.strokeStyle=vn;g.lineWidth=0.7;g.beginPath();                    // 翅脈の網目（放射＋中室の横脈）
    const n=f?8:8;for(let i=0;i<n;i++){const an=f?-0.98+i*0.135:-0.25+i*0.24,R=f?28:18;g.moveTo(0.5,0.3);g.lineTo(0.5+R*Math.cos(an),0.3+R*Math.sin(an))}
    if(f){g.moveTo(9.5,-7.2);g.lineTo(11,-2.2)}else{g.moveTo(6.4,2);g.lineTo(4.6,6.6)}g.stroke();
    if(f){g.lineWidth=3.2;g.strokeStyle=dk;g.stroke(P)}g.restore();   // 縁（前翅は焦げ茶・後翅は栗色）
    const d=document.createElement('canvas');d.width=c.width;d.height=c.height;const h=d.getContext('2d');h.filter='blur(1.1px)';h.drawImage(c,0,0);return d}
  const SF=spr(1),SH=spr(0);
  // 3D：参道の奥行きの中を飛ぶ。体の向き F・横 S・上 U、翅は付け根で上下に回る板（前翅・後翅の 4 枚）。透視で画面へ写す（翅は小さいので板ごとの一次の写像で足りる）
  const K3=0.0034,cam=()=>({f:BH*(sp()?0.95:0.9),hx:BW/2,hy:BH*(sp()?0.45:0.55),ch:sp()?1.5:1.3}),
    add=(p,q,m)=>[p[0]+q[0]*m,p[1]+q[1]*m,p[2]+q[2]*m];
  function one(s,C){const al=s.op*s.a*Math.max(0.35,Math.min(1,1.15-s.p[2]/12));if(al<0.01||s.p[2]<0.7)return;
    const P=q=>[C.hx+q[0]*C.f/q[2],C.hy-(q[1]-C.ch)*C.f/q[2],q[2]];
    const cp=Math.cos(s.pt),F=[Math.cos(s.h)*cp,Math.sin(s.pt),Math.sin(s.h)*cp];let S=[-F[2],0,F[0]];const n=Math.hypot(S[0],S[2])||1;S=[S[0]/n,0,S[2]/n];
    let U=[S[1]*F[2]-S[2]*F[1],S[2]*F[0]-S[0]*F[2],S[0]*F[1]-S[1]*F[0]];const cr=Math.cos(s.rl),sr=Math.sin(s.rl);[S,U]=[add(S.map(x=>x*cr),U,sr),add(U.map(x=>x*cr),S,-sr)];
    const it=[];
    for(const o of[1,-1])for(const fw of[1,0]){const th=fw?s.th:s.thH,W3=add(S.map(x=>x*o*Math.cos(th)),U,Math.sin(th)),base=add(s.p,F,K3*(fw?1:-0.5));
      it.push({z:add(base,W3,K3*12)[2],d:()=>{const p0=P(base),p1=P(add(base,W3,K3)),p2=P(add(base,F,-K3));
        bx.setTransform(BD*(p1[0]-p0[0]),BD*(p1[1]-p0[1]),BD*(p2[0]-p0[0]),BD*(p2[1]-p0[1]),BD*p0[0],BD*p0[1]);bx.drawImage(fw?SF:SH,-1,-19,30,38)}})}
    it.push({z:s.p[2],d:()=>{bx.setTransform(BD,0,0,BD,0,0);const hd=P(add(s.p,F,K3*7)),tl=P(add(s.p,F,-K3*9)),w=Math.max(0.8,K3*2.4*C.f/s.p[2]);
      bx.globalAlpha=al*0.7;bx.strokeStyle='rgb(40,34,30)';bx.lineCap='round';bx.lineWidth=w;bx.beginPath();bx.moveTo(hd[0],hd[1]);bx.lineTo(tl[0],tl[1]);bx.stroke();
      bx.globalAlpha=al*0.35;bx.lineWidth=Math.max(0.5,w*0.25);bx.beginPath();for(const o of[1,-1]){const e=P(add(add(add(s.p,F,K3*16),U,K3*3),S,K3*3*o));bx.moveTo(hd[0],hd[1]);bx.lineTo(e[0],e[1])}bx.stroke();bx.globalAlpha=al}});
    it.sort((x,y)=>y.z-x.z);bx.globalAlpha=al;for(const x of it)x.d();bx.setTransform(BD,0,0,BD,0,0);bx.globalAlpha=1}
  const DR=[];let lt=0,braf=0,vis=true,T0=performance.now();
  function step(now){braf=0;if(!vis||document.hidden)return;const dt=Math.min(0.05,(now-(lt||now))/1000);lt=now;const t=(now-T0)/1000;
    if(bc.width!==Math.round(W*BD)||BW!==W||BH!==H){bsz();DR.push([0,0,BW,BH])}
    bx.setTransform(BD,0,0,BD,0,0);for(const r of DR)bx.clearRect(r[0],r[1],r[2],r[3]);DR.length=0;const C=cam(),wind=nz(t*0.07,3)*0.06;
    for(const s of B){s.tl-=dt;const k=s.seed;
      if(s.tl<=0){const low=s.p[1]<0.45;            // 状態の切りかえ：羽ばたき⇄滑空、下草の高さでは時々とまる
        if(s.st==='flap'){s.st=low&&rnd()<0.35?'rest':'glide';s.tl=s.st==='rest'?2+rnd()*4:0.3+rnd()*0.9}
        else{s.st='flap';s.tl=0.5+rnd()*1.6}}
      /* 行き先：いつもの飛ぶ所に近く、字のない所。字の地図を見て、半秒に一度えらび直す */
      const tz=(sp()?2:2.5)+(sp()?0.6:1.0)*nz(t*0.04,k+9);if((s.gt-=dt)<0){s.gt=0.5;const ux=0.5+s.sd*(sp()?0.2+0.15*nz(t*0.05,k+2):0.34+0.1*nz(t*0.05,k+2)),uy=(sp()?0.3:0.43)+0.12*nz(t*0.06,k+5);let bc0=1e9;
        for(let i=0;i<9;i++)for(let n=0;n<8;n++){const x=0.06+0.11*i,y=0.13+0.1*n,c=Math.hypot((x-ux)*BW/BH,y-uy)+0.3*Math.hypot((x-s.sx/BW)*BW/BH,y-s.sy/BH)+2.4*Math.max(ji(x*BW,y*BH),ji(x*BW,(y-0.05)*BH),ji(x*BW,(y+0.05)*BH));if(c<bc0){bc0=c;s.g=[x,y]}}}
      const tx=(s.g[0]-0.5)*tz*BW/C.f,tY=Math.max(0.5,C.ch+(C.hy-s.g[1]*BH)*s.p[2]/C.f);
      const ta=Math.atan2(tz-s.p[2],tx-s.p[0]),dh=Math.atan2(Math.sin(ta-s.h),Math.cos(ta-s.h)),turn=dh*(0.45+1.6*s.m)+nz(t*0.45,k)*1.5*(1-0.6*s.m);
      if(s.st!=='rest')s.h+=turn*dt;s.rl+=(Math.max(-0.5,Math.min(0.5,-turn*0.5))-s.rl)*dt*3;
      const sp0=s.p[1]<0.45?0.28:0.5;let tth;
      if(s.st==='flap'){s.ph+=dt*3.2*6.283;s.v+=(sp0-s.v)*dt*2;s.vy+=((tY-s.p[1])*(0.6+s.m)+0.3*Math.sin(s.ph)-s.vy)*dt*3;tth=-0.15+1.4*(0.5+0.5*Math.cos(s.ph))}
      else if(s.st==='glide'){s.v+=(sp0*0.8-s.v)*dt;s.vy+=((tY-s.p[1])*0.3-0.12-s.vy)*dt*1.5;tth=0.38}
      else{s.v*=1-dt*4;s.vy*=1-dt*4;tth=1.3+0.15*Math.sin(t*0.8+k)}
      s.th+=(tth-s.th)*Math.min(1,dt*(s.st==='flap'?30:5));s.thH+=(s.th-s.thH)*Math.min(1,dt*14);
      s.pt+=(Math.max(-0.35,Math.min(0.35,Math.atan2(s.vy,s.v+0.1)*0.6))-s.pt)*dt*3;
      s.p[0]+=(Math.cos(s.h)*s.v+wind)*dt;s.p[2]+=Math.sin(s.h)*s.v*dt;s.p[1]=Math.max(0.5,s.p[1]+s.vy*dt);
      const q=[C.hx+s.p[0]*C.f/s.p[2],C.hy-(s.p[1]-C.ch)*C.f/s.p[2]];s.sx=q[0];s.sy=q[1];
      if(s.p[2]<0.9||s.p[2]>8||q[0]<-60||q[0]>BW+60||q[1]<-60||q[1]>BH+40){const z=2+1.5*rnd();s.p=[(s.sd<0?-1:1)*(BW/2+30)*z/C.f,Math.max(0.1,C.ch+(C.hy-BH*(sp()?0.145:0.38+0.1*rnd()))*z/C.f),z];s.h=s.sd<0?0.3*rnd():Math.PI-0.3*rnd();s.op=0}
      s.op=Math.min(1,s.op+dt*0.5);
      const rr=Math.min(BW,K3*36*C.f/Math.max(0.7,s.p[2]))+4,e=rr*0.7;s.m=Math.max(ji(s.sx,s.sy),ji(s.sx-e,s.sy),ji(s.sx+e,s.sy),ji(s.sx,s.sy-e),ji(s.sx,s.sy+e));
      s.a+=(0.85*(1-Math.min(1,Math.max(0,(s.m-0.08)/0.34)))-s.a)*Math.min(1,dt*9);   // 字に重なる時は、字の後ろで見えなくなる
      one(s,C);DR.push([s.sx-rr,s.sy-rr,rr*2,rr*2])}
    braf=requestAnimationFrame(step)}
  const go=()=>{if(!braf&&vis&&!document.hidden){lt=0;braf=requestAnimationFrame(step)}};
  reset();
  if(stick&&'IntersectionObserver'in window)new IntersectionObserver(e=>{vis=e[0].isIntersecting;go()}).observe(stick);
  document.addEventListener('visibilitychange',go);addEventListener('resize',()=>{bsz()});
  go();
}
