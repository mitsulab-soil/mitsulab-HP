/* © mitsulab. アニメの頁の頭の画：同じ場所にいる二人は、同じものを見ているのか。触れた子の見え方に、画が変わる。
   画は、第一話《雨のあとの配達便》の中で使っている二人の見え方を、表紙とおなじ場面で描いた物（mitsulab/anime/img/me_*.webp） */
import{SP,still,gazo,yomikomi,butai,wa_}from'./atama_e.js?v=1';
const F=document.querySelector('.km-m figure'),D='/mitsulab/anime/img/me_',E=(SP?'_sp':'')+'.webp?v=1',W0=1600,H0=1000;
const KO={ame:[552,158,300,340],toki:[803,62,320,470],happa:[806,590,142,76]},NA={ame:'アメは、しずくの行き先を追う',toki:'トキは、昔の川の跡をたどる',happa:'ふたつの道が、重なる所'},JUN=['ame','toki','happa'];
const naka=k=>[KO[k][0]+KO[k][2]/2,KO[k][1]+KO[k][3]*(k==='happa'?.5:.8)];
await yomikomi();let G=null,ima='',mae='',t0=0,tm=0,px=800,py=500,jibun=0;
/* 線：赤＝はじまりからの道のり、緑＝流れの目もり、青＝濃さ。毎こま、進みぐあいと光の流れを、色に直す（まとめて計算できない時は、一点ずつ） */
const hayai=(i,r,g,b,al,nagare)=>{const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const G=c.getContext('webgl',{antialias:false,depth:false});if(!G)return 0;const P=G.createProgram();
 for(const[k,s]of[[G.VERTEX_SHADER,'attribute vec2 a;varying highp vec2 v;void main(){v=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0.,1.);}'],[G.FRAGMENT_SHADER,`precision highp float;varying highp vec2 v;uniform sampler2D s;uniform float p,t;void main(){vec4 d=texture2D(s,v);float a=${nagare?'pow(.5+.5*sin(d.g*6.2832-t*4.),5.)':'.8+.2*sin(d.g*6.2832-t*5.)'};float q=p*1.012-d.r;a=q<0.?0.:min(1.,a+(p<1.?max(0.,1.-q/.055):0.))*d.b*${al.toFixed(2)};gl_FragColor=vec4(vec3(${[r,g,b].map(n=>(n/255).toFixed(3))})*a,a);}`]]){const o=G.createShader(k);G.shaderSource(o,s);G.compileShader(o);G.attachShader(P,o)}
 G.linkProgram(P);if(!G.getProgramParameter(P,G.LINK_STATUS))return 0;G.useProgram(P);G.pixelStorei(G.UNPACK_COLORSPACE_CONVERSION_WEBGL,G.NONE);G.bindTexture(G.TEXTURE_2D,G.createTexture());G.texImage2D(G.TEXTURE_2D,0,G.RGB,G.RGB,G.UNSIGNED_BYTE,i);for(const[k,v]of[[G.TEXTURE_MIN_FILTER,G.NEAREST],[G.TEXTURE_MAG_FILTER,G.NEAREST],[G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE],[G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE]])G.texParameteri(G.TEXTURE_2D,k,v);
 G.bindBuffer(G.ARRAY_BUFFER,G.createBuffer());G.bufferData(G.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),G.STATIC_DRAW);const a=G.getAttribLocation(P,'a');G.enableVertexAttribArray(a);G.vertexAttribPointer(a,2,G.FLOAT,false,0,0);const up=G.getUniformLocation(P,'p'),ut=G.getUniformLocation(P,'t');let osoi;
 return(p,t)=>{if(G.isContextLost())return(osoi||=suji_(i,r,g,b,al,nagare))(p,t);G.uniform1f(up,p);G.uniform1f(ut,t%62.832);G.drawArrays(G.TRIANGLE_STRIP,0,4);return c}};
const suji_=(i,r,g,b,al,nagare)=>{const c=document.createElement('canvas'),w=c.width=i.naturalWidth,h=c.height=i.naturalHeight,x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);const d=x.getImageData(0,0,w,h).data,n=[];const c2=document.createElement('canvas');c2.width=w;c2.height=h;const x2=c2.getContext('2d');for(let j=0;j<d.length;j+=4)if(d[j+2])n.push(j);
 const P=Uint32Array.from(n),A=Uint8Array.from(n,j=>d[j]),B=Uint8Array.from(n,j=>d[j+1]),K=Uint8Array.from(n,j=>d[j+2]),o=x.createImageData(w,h),q=o.data;for(const j of P){q[j]=r;q[j+1]=g;q[j+2]=b}let y0=h,y1=0;for(const j of P){const y=j/4/w|0;y<y0&&(y0=y);y>y1&&(y1=y)}
 const S=new Float32Array(256);return(p,t)=>{const pp=p*258;for(let v=0;v<256;v++)S[v]=nagare?Math.pow(.5+.5*Math.sin(v/256*6.2832-t*4),5):.8+.2*Math.sin(v/256*6.2832-t*5);for(let m=0;m<P.length;m++){const a=A[m];q[P[m]+3]=a>pp?0:Math.min(1,S[B[m]]+(p<1&&pp-a<14?(14-pp+a)/14:0))*al*K[m]}x2.putImageData(o,0,0,0,y0,w,y1-y0+1);return c2}};
const suji=(...a)=>hayai(...a)||suji_(...a);
const keshiki=(S,k,t)=>{if(!k)return;const x=S.x,p=still?1:Math.min(1,t/1.7+.04);if(k==='toki'){x.drawImage(G.toki,0,0,W0,H0);x.drawImage(G.kawa(1,still?.6:t),0,0,W0,H0)}else{if(k==='happa')x.drawImage(G.futari,0,0,W0,H0);x.drawImage(G.ame(k==='happa'?1:p,still?.6:t),0,0,W0,H0)}S.shirushi(KO[k],still?1:Math.min(1,t/.3+.15))};
const kaeru=(S,k,X,Y)=>{mae=ima;tm=t0;ima=k;t0=S.ima=performance.now();[px,py]=X==null?k?naka(k):[800,500]:[X,Y];S.na(NA[k]);return NA[k]||'もとの景色'};
const S=butai(F,{W0,H0,setsumei:'森の道で向かいあう、黄色いフードのアメと、青い帽子のトキ。足もとに、葉っぱが一枚。押すたびに、ひとりずつの見え方に変わる',
 egaku:(S,n)=>{const t=(n-t0)/1000;if(ima||mae)wa_(S,W0,H0,px,py,t0?(t+.05)/.9:1,()=>keshiki(S,mae,(n-tm)/1000),()=>keshiki(S,ima,t));return ima||t<1},
 sawaru:(S,X,Y,esc)=>{if(esc)return kaeru(S,'');const a=X==null?'':S.ataru(X,Y,KO);let k=a||['ame','toki','happa',''][(JUN.indexOf(ima)+1)%4];if(a&&a===ima&&jibun)k='';jibun=1;const s=kaeru(S,k,...(a?[X,Y]:[]));S.ato(k?7000:4000);return s},
 jidou:S=>{jibun=0;kaeru(S,['ame','toki','happa',''][(JUN.indexOf(ima)+1)%4]);S.kaku(t0);S.ugoku();S.ato(ima?4600:2600)}});
const[toki,futari,a,k]=await Promise.all(['toki','futari','ame','kawa'].map(n=>gazo(D+n+E)));G={toki,futari,ame:suji(a,245,189,74,1),kawa:suji(k,240,252,255,.75,1)};
S.x.drawImage(toki,0,0,1,1);S.x.drawImage(futari,0,0,1,1);if(still){ima='ame';S.na(NA.ame)}S.hajime();
