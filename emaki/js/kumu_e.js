/* © mitsulab. ホームページ制作の頁の頭の画：はじめて見る人は、どの順番で読めば、迷わずに下まで進めるか。
   置き方がばらばらだと、目の道が行ったり来たりする。こびっとに触れると、つぎに読むところが隣に来て、道が下まで続く。
   札の画は、もとの画（kumu.webp）から切り出した物 */
import{still,yomikomi,butai}from'./atama_e.js?v=1';
const F=document.querySelector('.km-m figure'),W0=1190,H0=752;
/* 読む順：見出し・文・ボタン・写真・札三枚。[もとの横, たて, 幅, 高さ, ばらばらの時の横, たて] */
const FU=[[402,240,212,78,768,508],[402,333,220,37,392,232],[405,367,111,42,836,448],[668,220,324,192,600,232],[388,431,192,162,388,431],[592,431,192,162,584,431],[794,431,187,162,396,268]];
/* 下に敷く順（大きい物から） */const SITA=[3,4,6,5,0,1,2],KO={a:[22,497,122,200],k:[226,578,100,144],h:[427,592,112,112],s:[1032,508,126,160],n:[1038,634,134,106],t:[654,66,70,60]};
const BUN={bara:'目が、何度も行き来する',soro:F.clientWidth<480?'つぎに読むところへ':'つぎに読むところへ、案内します'};
let I,sita,t0=0,sorotta=1,dare='',ugoita=0;const e=v=>{v=Math.min(1,Math.max(0,v));return 1-Math.pow(1-v,4)};
const koko=(i,t)=>{const f=FU[i],u=still?1:e((t-i*.05)/.5),s=ugoita?(sorotta?u:1-u):1;return[f[4]+(f[0]-f[4])*s,f[5]+(f[1]-f[5])*s,s]};
/* 目の道：まん中を、つぎつぎに。行は左から右、つぎの段へは、ゆるい曲がりで */
const michi=t=>FU.map((f,i)=>{const[x,y]=koko(i,t);return[x+(i<3&&f[2]>150?f[2]*.5:f[2]/2),y+f[3]/2]});
const hiku=(x,P,u)=>{/* なめらかな線を、u（0〜1）まで */const n=P.length-1,N=22,m=u*n*N;x.beginPath();let X=P[0][0],Y=P[0][1];x.moveTo(X,Y);for(let j=1;j<=Math.ceil(m);j++){const q=Math.min(j,m)/N,i=Math.min(n-1,Math.floor(q)),s=q-i,a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(n,i+2)],h=k=>.5*(2*b[k]+(c[k]-a[k])*.55*s+(6*c[k]-6*b[k]-(1.1*(c[k]-a[k])+.55*(d[k]-b[k])))*s*s+(4*b[k]-4*c[k]+.55*(c[k]-a[k])+.55*(d[k]-b[k]))*s*s*s);X=h(0);Y=h(1);x.lineTo(X,Y)}x.stroke();return[X,Y]};
const TE=.5,YOMU=2.9;/* 並べ替えのあと、読みはじめるまで・読みおわるまで（秒） */
const egaku=(S,n)=>{const x=S.x,t=still?9:(n-t0)/1000;if(!ugoita&&!still)return 0;
 if(!(sorotta&&t>1)){x.drawImage(sita,0,0);for(const i of SITA){const f=FU[i],[X,Y,s]=koko(i,t);if(s<.999){x.fillStyle='rgba(60,44,20,.2)';x.fillRect(X+4,Y+6,f[2],f[3])}x.drawImage(I,f[0],f[1],f[2],f[3],X,Y,f[2],f[3])}}
 const P=michi(t),u=Math.min(1,Math.max(0,(t-TE)/YOMU));x.lineJoin=x.lineCap='round';
 if(u>0){for(const[c,w]of[['#fffaf0',6],['#23241f',2.2]]){x.strokeStyle=c;x.lineWidth=w/Math.max(.55,S.k);const q=hiku(x,P,u);x.fillStyle=c;P.forEach(([X,Y],i)=>{if(i/6<=u+.001){x.beginPath();x.arc(X,Y,(w>4?7.5:5)/Math.max(.55,S.k),0,7);x.fill()}});x.beginPath();x.arc(q[0],q[1],(w>4?12:10)/Math.max(.55,S.k),0,7);x.stroke()}}
 if(dare)S.shirushi(KO[dare],still?1:Math.min(1,t/.25+.2));return t<TE+YOMU+.1};
const kaeru=(S,k,d='')=>{ugoita=1;sorotta=k;dare=d;t0=S.ima=performance.now();S.na(k?BUN.soro:BUN.bara);return k?BUN.soro:BUN.bara};
await yomikomi();const S=butai(F,{W0,H0,ue:1,setsumei:'こびっとたちが、写真や文章やボタンの札を持ちよって、木の枠の中にホームページを組み立てたところ。押すと、札の置き方と、読む順番の道が変わる',egaku,
 sawaru:(S,X,Y,esc)=>{if(esc){ugoita=0;sorotta=1;dare='';S.na('');return'もとの並び'}const s=kaeru(S,ugoita&&sorotta&&performance.now()-t0<900?1:!ugoita||sorotta?0:1,X==null?'':S.ataru(X,Y,KO));S.ato(7000);return s},
 jidou:S=>{const k=ugoita?!sorotta:0;kaeru(S,k?1:0,k?'a':'');S.kaku(t0);S.ugoku();S.ato(k?7600:4600)}});
I=F.querySelector('img');await I.decode().catch(()=>{});
/* 札を外した頁：写真と札のあいだの、何もない一行を、たてにのばして敷く */
sita=document.createElement('canvas');sita.width=W0;sita.height=H0;{const c=sita.getContext('2d');c.drawImage(I,378,424,626,1,378,221,626,372)}
if(still){ugoita=1;dare='';S.na(BUN.soro)}S.hajime();
