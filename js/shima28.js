/* © mitsulab. 胡蝶島ガイドの「島のこびっと」：写実の桟橋と浜に七人が駆けてきて、ひとりずつ、いま気づいたことを話す。押すと、その子が話す。見えているあいだだけ動く */
const B=document.querySelector('.shima'),L=[...document.querySelectorAll('#kobit .aru a[data-k]')];
/* 立つ所：k＝[PC の x, 足の y, スマホの x, 足の y, 駆けてくる向き, むく向き]（写真の幅・高さを 1 として）。to＝浮く高さ（背の何倍か） */
const BA={fushi:[.655,.90,.19,.955,1,.25],tane:[.80,.955,.52,.965,1,0],mimi:[.742,.745,.355,.775,1,.3],yuzu:[.855,.765,.72,.785,1,-.5],kame:[.36,.87,.555,.60,-1,.55],kaeru:[.15,.585,.85,.60,-1,.5],chou:[.50,.80,.17,.66,-1,.6]};
const HI={kaeru:.72,kame:.62,yuzu:.74,chou:.78,tane:.86,fushi:1.04,mimi:1},IWA={kaeru:.70};   /* HI＝背の割合。IWA＝岩の上（PC）：奥行きは岩の足もとで決める */
const KO={mimi:['板のした、\nちゃぷっていった。','しーっ。\n……まだ、いってる。'],kaeru:['いま、ゆれた！\n……なみ、かあ。','とまってる舟は、\nなかなか見えない。'],kame:['水のなか、にぎやか。\nうえは、しずか。','いそがない。\nなみも、いそがない。'],fushi:['この板のしま、\nせまい年があるねえ。','どれ、ひと休み。\nいい木だねえ。'],chou:['しおのあじの葉。\n……これじゃない。','かぜにのるとね、\nまっすぐ行けないの。'],tane:['この水、どこまで\nつながってるの？','いちばんのり！\nもういっかい！'],yuzu:['見てないよ。\n耳は、舟のほう。','この板、\nあったかいね。']};
const SHI={fushi:'suwaru',tane:'tobu',mimi:'miru',yuzu:'neru',kame:'tatsu',kaeru:'tobu',chou:'tatsu'},JUN=['tane','mimi','kame','fushi','kaeru','yuzu','chou'];
async function hajime(){
 const{dai,Hito,still,clamp}=await import('./kobito-hp.js?v=1228i');
 let W=1,H=1,sm=0,G={t:0},mieru=0,F=document.createElement('div'),fk=0,hana=null,ju=0,jt=2.4,te=0;F.className='iu';F.setAttribute('aria-hidden','true');
 const TAKA={};   /* 形の高さ（粒の数）：はじめに一度だけ測る */
 class Ko{constructor(k){this.k=k;this.b=BA[k];this.h=new Hito(k,.05,[{t:0,p:[0,0],yaw:0}]);this.h.step=(t,dt)=>this.step(t,dt);this.ph=0;this.yaw=0;this.n=0;this.a='tatsu';this.a0=0;this.a1=0;this.deta=still?1:0;this.dt=JUN.indexOf(k)*.16;this.x=0;this.next=4+Math.random()*6}
  suru(a,s){this.a=a;this.a0=G.t;this.a1=G.t+s}
  step(t,dt){const b=this.b,tx=(sm?b[2]:b[0])*W,ty=(sm?b[3]:b[1])*H,hz=(sm?.165:.44)*H,iwa=!sm&&IWA[this.k],fy=iwa?iwa*H:ty,hh=(sm?.30:.44)*(fy-hz)*HI[this.k];let a='tatsu',w=b[5],tt=t;
   if(!this.deta){if(this.dt>0)this.dt-=dt;const s=(sm?.75:.42)*W;this.x+=(this.dt>0?0:dt)*s*1.05;const r=s-this.x;a=iwa||this.k==='chou'?'tobu':'hashiru';w=b[4]>0?-1.3:1.3;this.ph+=dt*2.3;if(r<=0){this.deta=1;this.x=0;this.suru('tefuri',1.1)}else this.r=b[4]*r}
   if(this.deta){this.r=0;if(t<this.a1){a=this.a;tt=t-this.a0;if(a==='tefuri'||a==='aizu'||a==='tobu')w=b[5]*.3}else if(t>this.next&&!still){this.suru(SHI[this.k],this.k==='fushi'||this.k==='yuzu'?5:1.6);this.next=t+7+Math.random()*7}}
   const chou=this.k==='chou';if(chou)a='kakeru';let d=w-this.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));this.yaw+=d*Math.min(1,dt*8);const h=this.h,X=tx+this.r,uki=chou?hh*(.62+.07*Math.sin(t*2)):iwa&&!this.deta?0:0,q=hh/(TAKA[this.k]||20),z=(1-fy/H)*3,m=(12+z)/12;
   Object.assign(this,{X,Y:ty-uki,S:ty,hh,uki});h.z=-z;h.x=(X-W/2)/100*m;h.y=(H-ty+uki)/100*m;h.u=q/100*m/h.ko.s;h.yaw=this.yaw;const mi=a==='miru';if(mi)a='tatsu';h.ko.pose(dt,a,tt,this.ph,0);const p=h.ko.Q.head;if(p&&mi)p.r[0]+=(-.35-p.r[0])*.16;
   if(this.bt){const bw=Math.max(44,hh*.8),bh=Math.max(44,hh*1.02);this.bt.style.cssText=`left:${(X-bw/2).toFixed(1)}px;top:${(ty-uki-hh/2-bh/2).toFixed(1)}px;width:${bw.toFixed(1)}px;height:${bh.toFixed(1)}px`}}}
 const A=Object.fromEntries(Object.keys(BA).map(k=>[k,new Ko(k)]));
 for(const k in A){const h=A[k].h,S=h.ko.s;h.u=1/S;h.x=h.y=h.z=0;h.yaw=0;TAKA[k]={fushi:19,tane:17,mimi:20,yuzu:13,kame:12,kaeru:12,chou:14}[k]}
 /* 影：朝の光は右の奥から。足もとに濃く、左の手前へうすく伸びる */
 const kage=d=>{const x=d.x,r=d.r;x.save();x.globalCompositeOperation='destination-over';for(const k in A){const o=A[k],s=o.hh*r,f=o.uki?.45:1;x.save();x.translate(o.X*r,o.S*r-s*.012);x.transform(1,-.10,0,.24,0,0);for(const[X,p,q,c]of[[0,.30,1,.92],[-.10,.40,.8,.6],[-.46,.74,.5,.5]]){x.save();x.translate(X*s,0);x.scale(1,q);const g=x.createRadialGradient(0,0,0,0,0,p*s);g.addColorStop(0,`rgba(16,26,34,${c*f})`);g.addColorStop(1,'rgba(16,26,34,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,p*s,0,7);x.fill();x.restore()}x.restore()}x.restore()};
 /* ことばは空に置き、話している子の頭の上まで、細い線を下ろす */
 const oku=()=>{if(!hana)return;const o=A[hana],w=F.offsetWidth,y=(sm?.05:.27)*H,hid=o.X+w>W-8;F.classList.toggle('hid',hid);F.style.height=Math.max(70,o.Y-o.hh*1.05-4-y).toFixed(1)+'px';F.style.transform=`translate(${(hid?Math.max(8,o.X-w):o.X).toFixed(1)}px,${y.toFixed(1)}px)`};
 const iu=(k,s=3.8)=>{const o=A[k];hana=k;F.textContent=KO[k][o.n++%2];oku();F.classList.add('on');fk=s;for(const a of L)a.classList.toggle('ima',a.dataset.k===k)};
 const damaru=()=>{F.classList.remove('on');hana=null;for(const a of L)a.classList.remove('ima')};
 G=dai(B,'inset:0;width:100%;height:100%;z-index:2',(w,h)=>{W=w;H=h;sm=matchMedia('(max-width:760px)').matches?1:0;return{cam:[w/2,h,1200,0],Z:12,al:0,ex:1.12,L:Object.values(A).map(o=>o.h),ato:kage}});
 B.append(F);for(const k of JUN){const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',L.find(a=>a.dataset.k===k).querySelector('b').textContent+'に聞く');b.addEventListener('click',()=>{te=9;const o=A[k];o.deta=1;o.x=0;o.suru('tobu',1.05);o.next=G.t+5;iu(k,4.4)});B.append(A[k].bt=b)}
 G.nao();if(!still)for(const k in A)Object.assign(A[k],{deta:0,x:0,dt:JUN.indexOf(k)*.16,a1:0});
 for(const a of L){const f=()=>{const o=A[a.dataset.k];if(o.deta)o.suru('tefuri',1.4)};a.addEventListener('pointerenter',f);a.addEventListener('focus',f)}
 let m=performance.now();const loop=n=>{requestAnimationFrame(loop);const dt=Math.min(.1,(n-m)/1000);m=n;if(!mieru)return;if(fk>0){fk-=dt;if(fk<=0)damaru();else oku()}else if(te>0)te-=dt;else if(!still&&(jt-=dt)<=0){iu(JUN[ju++%JUN.length]);jt=1.6}};
 new IntersectionObserver(e=>{mieru=e.at(-1).isIntersecting},{threshold:.25}).observe(B);requestAnimationFrame(loop);window.SHIMA={A,iu,get G(){return G}};
}
new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){o.disconnect();hajime().catch(e=>console.info('こびっとは、きょうはお休み：',e?.message??e))}},{rootMargin:'500px 0px'}).observe(B);
