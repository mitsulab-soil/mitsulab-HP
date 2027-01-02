/* もりのまち：こびっとに触れると、その子の受けとり方で町が変わる（2027-01-01 mitsulab）
   《大宮をあるく》の omiya/ukete.js と同じ考え。町の形はそのままで、材料の仕上げに一段だけ足し、その子が手がかりにしている物だけに色を残す */
(()=>{'use strict';const T=window.THREE,M=window.MACHI;if(!T||!M)return;
const N=14,U={ukS:{value:0},ukA:{value:0},ukR:{value:0},ukO:{value:new T.Vector3},ukT:{value:0},ukV:{value:[...Array(N)].map(()=>new T.Vector4(0,0,0,-1))}},still=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* 材料のしるし userData.f：1 こびっと 2 車 */
const VH=`varying vec3 vWp;
`,VB=`#include <fog_vertex>
{vec4 w=vec4(transformed,1.);
#ifdef USE_INSTANCING
w=instanceMatrix*w;
#endif
vWp=(modelMatrix*w).xyz;}`,
FH=`varying vec3 vWp;uniform float ukF,ukS,ukA,ukR,ukT;uniform vec3 ukO;uniform vec4 ukV[${N}];
float uh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
`,FB=`#include <dithering_fragment>
if(ukA>.001&&(ukF<.5||ukF>1.5&&ukS!=11.)){float k=ukA*(1.-smoothstep(ukR*.9,ukR,distance(vWp.xz,ukO.xz)));if(k>.001){
vec3 c0=gl_FragColor.rgb,c=c0,b=diffuseColor.rgb,n=normalize(cross(dFdx(vWp),dFdy(vWp)));float y=vWp.y,l=dot(c,vec3(.3,.59,.11)),e=0.;vec3 u=mix(vec3(.50,.47,.42),vec3(.90,.875,.82),smoothstep(.02,.9,l));
bool ha=b.g>b.r*1.08&&b.g>b.b*1.25&&distance(vWp.xz,vec2(69.,-55.))>9.&&distance(vWp.xz,vec2(142.,14.))>19.;/* 電話ボックスと社の屋根は、葉ではない */
if(ukS<1.5){if(y<1.4&&y>-.1&&!ha&&b.b>b.r*.5){e=1.;c=mix(c,vec3(1.,.90,.66),b.r>.6?.30+.25*sin(ukT*2.4-(vWp.x+vWp.z)*.06):0.);}}
else if(ukS<2.5){if(b.b>b.r*1.35&&distance(vWp.xz,vec2(-4.,30.))<34.&&y<4.){e=1.;vec2 q=vWp.xz/9.,z=floor(q);float r=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 m=z+vec2(float(i),float(j));float h=uh(vec3(m,3.)),p=fract(ukT*.32+h*7.),d=distance(q,m+.2+.6*vec2(h,uh(vec3(m,9.))));r=max(r,(1.-smoothstep(.0,.07,abs(d-p*1.1)))*(1.-p));}c=mix(mix(c,vec3(.16,.50,.55),.6),vec3(.94,1.,.96),r);}
else if(ha){e=.8;vec3 q=floor((vWp-.01*n)/1.1);float h=uh(q);if(h>.972)c=mix(c,vec3(.95,1.,1.),.45+.55*max(0.,sin(ukT*1.7+uh(q+7.)*40.)));}}
else if(ukS<3.5){if(y<2.1&&y>-9.){e=1.;c*=.82+.34*uh(floor(vec3(vWp.x,9.,vWp.z)/3.3+.01));for(int i=0;i<12;i++){float g=ukV[i].w;if(g>0.)c+=vec3(.30,.24,.12)*(1.-smoothstep(0.,1.1,abs(distance(vWp.xz,ukV[i].xz)-g*16.)))*(1.-g);}}}
else if(ukS<4.5){for(int i=0;i<12;i++){float g=ukV[i].w;if(g<=0.)continue;float r=distance(vWp,ukV[i].xyz),f=1.-smoothstep(.7,1.,g);g*=46.;e=max(e,(1.-smoothstep(g-6.,g,r))*f);u+=vec3(.16,.13,.05)*(1.-smoothstep(0.,1.2,abs(r-g)))*f;}}
else if(ukS<5.5)u=mix(u,vec3(.87,.845,.79),.5);
else if(ukS<6.5){e=max(1.-smoothstep(30.,40.,distance(vWp.xz,vec2(-92.,-72.))),1.-smoothstep(15.,23.,distance(vWp.xz,vec2(-46.,8.))));c=mix(c,c*vec3(1.22,.98,.70)+vec3(.05,.02,0.),.7+.3*sin(ukT*1.6));}
else if(ukS<7.5){if(y>.3&&(ha||b.r>.45&&b.r>b.g*1.25&&b.b>b.g*.9||y>1.75&&y<9.&&vWp.x<-118.&&abs(vWp.z)<42.)){e=1.;c*=1.08+.10*sin(ukT*2.+vWp.x*.2+vWp.z*.1);}}
else if(ukS<8.5){if(y>9.&&abs(n.y)>.7)e=1.;}
else if(ukS<9.5){if(ukF<.5&&y>1.9&&b.r>b.g*1.22&&b.r<b.g*3.2&&b.g>b.b*1.25&&b.b<.34){e=1.;c*=1.12;}}
else if(ukS<10.5)e=1.-smoothstep(9.,10.,y);
else if(ukS>11.5){
#ifdef STANDARD
float h=smoothstep(.22,.5,dot(reflectedLight.directDiffuse,vec3(1.))/max(.03,b.r+b.g+b.b));e=h;c*=vec3(1.05,1.02,.95);u*=mix(vec3(.74,.77,.84),vec3(1.),h);
#endif
}
gl_FragColor.rgb=mix(c0,mix(u,c,clamp(e,0.,1.)),k);}}`;
T.Material.prototype.onBeforeCompile=function(s){if(!(this.isMeshStandardMaterial||this.isMeshBasicMaterial)||!s.fragmentShader.includes('#include <dithering_fragment>'))return;Object.assign(s.uniforms,U);s.uniforms.ukF={value:this.userData.f||0};s.vertexShader=VH+s.vertexShader.replace('#include <fog_vertex>',VB);s.fragmentShader=FH+s.fragmentShader.replace('#include <dithering_fragment>',FB)};
/* ツギ・シズク・コノミ・ゆー・みー は《大宮をあるく》と同じ受けとり方 */
const KO={tsugi:[1,'場所と場所の、つぎ目。','Where one place meets another.'],shizuku:[2,'ひと粒の、水。','One drop of water.'],konomi:[3,'足もとの、小さなちがい。','Small changes underfoot.'],yuzu:[4,'声のする所。','Where the voices are.'],mayu:[5,'だれの顔か。','Whose face is it?'],uro:[6,'あたたかい所。','The warm places.'],nae:[7,'育っている物。','Things that are growing.'],zakuro:[8,'とまれる、高い所。','High places to land.'],gen:[9,'木でできた物。','Things made of wood.'],tane:[10,'背のとどく所。','As high as I can reach.'],toki:[11,'動いている物。','Things on the move.'],fushi:[12,'日のあたる所。','Where the sun falls.']};
let ima=null,nokori=0;
M.when('icon',()=>{const c={},f=(g,n)=>g?.traverse(o=>{if(o.isMesh){const m=c[o.material.uuid+n]||=Object.assign(o.material.clone(),{userData:{f:n}});o.material=m}});M.KURUMA.forEach(k=>f(k.g||k.o||k.root,2));M.KO.forEach(o=>f(o.root,1))});
/* 触れると始まり、同じ子にもう一度触れるか、しばらくたつと、もとの町へ */
M.ukete=o=>{if(ima===o){ima=null;return null}const k=KO[o.k];ima=o;nokori=11;U.ukS.value=k[0];U.ukA.value=1;U.ukR.value=still?1e5:16;U.ukO.value.set(o.x,o.y,o.z);oku();return k};M.uketeYameru=()=>ima=null;
const oku=()=>{const v=U.ukV.value;M.KO.forEach((o,i)=>{if(i<N)v[i].set(o.x,o.y+o.tall*.7,o.z,still?.6:(U.ukT.value*.42+i*.37)%1)})};
/* はじまりに一度だけ：ツギが跳ねて、まわりがひと息だけツギの世界になり、もどる。触れると何が起きるかを、言葉でなく見せる（2027-01-03） */
let chi=0;M.chirari=o=>{if(still||ima||chi||!o)return;chi=.001;U.ukS.value=KO[o.k][0];U.ukO.value.set(o.x,o.y,o.z);o.q.unshift({n:'suru',act:'tobu',s:1.1,yaw:o.wyaw});if(o.now?.n==='suru'){const n=o.now;o.q.splice(1,0,n);o.now=null}};
M.when('koma',dt=>{U.ukT.value+=still?0:dt;if(ima)chi=0;if(chi){chi+=dt;const t=chi/3,e=Math.sin(Math.PI*Math.min(1,t));U.ukR.value=8+78*e;U.ukA.value=Math.min(1,e*3);oku();if(t>=1){chi=0;U.ukA.value=0}return}if(ima){U.ukR.value=Math.min(1e5,U.ukR.value*(1+dt*3)+dt*60);if((nokori-=dt)<=0)ima=null}else if(U.ukA.value>0)U.ukA.value=Math.max(0,U.ukA.value-(dt||.016)*3.5);if(U.ukA.value>0)oku()});
M.UKETE={U,KO,get ima(){return ima}}})();
