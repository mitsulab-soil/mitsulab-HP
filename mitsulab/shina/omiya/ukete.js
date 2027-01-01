/* こびっとに触れると、その子の受けとり方で町が変わる（2027-01-01 mitsulab）
   町の形も札もそのまま。材料の仕上げの式に一段だけ足して、その子が手がかりにしている物だけを残す。
   1 ツギ＝物と物のつぎ目／2 シズク＝葉の先の粒と水／3 コノミ＝足もとの小さなちがい／4 ゆー＝声のする所／5 みー＝だれの顔か */
window.OMIYA_UKETE=(T=>{'use strict';
const N=10,U={ukS:{value:0},ukA:{value:0},ukR:{value:0},ukO:{value:new T.Vector3},ukT:{value:0},ukV:{value:[...Array(N)].map(()=>new T.Vector4(0,0,0,-1))},ukM:{value:1}};
/* 部品のしるし userData.f：1 こびっと 2 水 4 石だたみ 5 葉 6 地面に散る物 7 道（空から） */
const VH=`attribute vec4 fa;varying vec3 vWp;varying vec4 vE;uniform float ukF;
`,VB=`#include <fog_vertex>
{vec4 w=vec4(transformed,1.);vE=vec4(0.);
#ifdef USE_INSTANCING
w=instanceMatrix*w;vE.w=-1.;if(ukF>3.5&&ukF<4.5){float a=length(instanceMatrix[0].xyz),b=length(instanceMatrix[2].xyz);vE=vec4((position.x+.5)*a,(position.z+.5)*b,a,b);}
#else
vE=fa;
#endif
vWp=(modelMatrix*w).xyz;}`,
FH=`varying vec3 vWp;varying vec4 vE;uniform float ukF,ukS,ukA,ukR,ukT,ukM;uniform vec3 ukO;uniform vec4 ukV[${N}];
float uh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
`,FB=`#include <dithering_fragment>
if(ukA>.001&&ukF<.5||ukA>.001&&ukF>1.5){float d=distance(vWp.xz,ukO.xz),k=ukA*(1.-smoothstep(ukR-2.5*ukM,ukR,d));if(k>.001){
vec3 c=gl_FragColor.rgb,u=mix(vec3(.50,.47,.42),vec3(.90,.875,.82),smoothstep(.02,.9,dot(c,vec3(.3,.59,.11)))),b=diffuseColor.rgb;float e=0.;
if(ukS<1.5){bool w=b.r>b.g*1.38&&b.g>b.b*1.12&&b.r>.03&&(vE.z>.001||b.r>b.g*5.5);if(ukF<.5&&vE.w>-.5){e=w?.96:0.;if(vE.z>.001){vec3 o=w?c:u;vec2 q=min(vE.xy,vE.zw-vE.xy);float l=min(q.x,q.y),g=max(vE.z,vE.w),s=min(vE.z,vE.w),t=vE.z>vE.w?q.x:q.y;
if(g>.9&&s>.1&&g>s*1.7&&t<min(.2,g*.14))o=mix(o,mix(vec3(1.,.84,.46),vec3(1.,.95,.78),.5+.5*sin(ukT*2.6-t*9.+g*3.)),w?1.:.8);else if(l<min(.022,s*.12)&&(w||s>.25))o*=w?.42:.66;if(w)c=o;else u=o;}}}
else if(ukS<2.5){if(ukF>1.5&&ukF<2.5){vec2 q=vWp.xz/(3.4*ukM),z=floor(q);float r=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 n=z+vec2(float(i),float(j));float h=uh(vec3(n,3.)),p=fract(ukT*.32+h*7.);float l=distance(q,n+.2+.6*vec2(h,uh(vec3(n,9.))));r=max(r,(1.-smoothstep(.0,.045,abs(l-p*1.1)))*(1.-p));}c=mix(mix(c,vec3(.16,.50,.55),.7),vec3(.94,1.,.96),r);e=1.;}
else if(ukF>4.5&&ukF<5.5||b.g>b.r*1.12&&b.g>b.b*1.9){e=.9;vec3 q=vWp/(.17*ukM);float h=uh(floor(q)),o=uh(floor(q)+7.);if(h>.965){vec3 f=abs(fract(q)-.5);if(max(f.x,max(f.y,f.z))<.5)c=mix(c,vec3(1.,1.,.94),.35+.65*max(0.,sin(ukT*1.7+o*40.)));}}}
else if(ukS<3.5){if(ukF>5.5&&ukF<6.5){e=1.;c=mix(c,vec3(.86,.30,.12),.35);}else if(ukF>6.5&&ukF<7.5)e=1.;else if(ukF>3.5&&ukF<4.5){e=1.;float h=uh(floor(vec3(vWp.x-vE.x+.3,1.,vWp.z-vE.y+.3)*9.));vec2 q=min(vE.xy,vE.zw-vE.xy);c=mix(c*(.70+h*.46),c*vec3(1.16,.92,.66),step(.72,h)*.8);if(min(q.x,q.y)<.028)c*=.5;
for(int i=0;i<5;i++){float r=distance(vWp.xz,ukV[i].xz),g=ukV[i].w;if(g>0.)c+=vec3(.42,.34,.18)*(1.-smoothstep(.0,.14,abs(r-g)))*(1.-g/1.9);}}
else if(vE.z>.001&&ukF<.5&&vWp.y<1.9&&abs(normalize(cross(dFdx(vWp),dFdy(vWp))).y)>.93){e=1.;float h=uh(floor(vec3(vWp.x-vE.x,1.,vWp.z-vE.y)*5.));vec2 q=min(vE.xy,vE.zw-vE.xy);c*=.78+h*.4;if(min(q.x,q.y)<.02)c*=.5;}}
else if(ukS<4.5){for(int i=0;i<${N};i++){float g=ukV[i].w;if(g<=0.)continue;float r=distance(vWp,ukV[i].xyz),f=1.-smoothstep(6.*ukM,8.*ukM,g);e=max(e,(1.-smoothstep(g-1.2*ukM,g,r))*f);u+=vec3(.16,.13,.05)*(1.-smoothstep(0.,.16*ukM,abs(r-g)))*f;}}
if(ukS>4.5)u=mix(u,vec3(.87,.845,.79),.5);gl_FragColor.rgb=mix(u,c,e);if(k<1.)gl_FragColor.rgb=mix(c0_,gl_FragColor.rgb,k);}}`.replace('{float d=','{vec3 c0_=gl_FragColor.rgb;float d=');
const tsukeru=(s,m)=>{if(!s.vertexShader.includes('#include <fog_vertex>')||!s.fragmentShader.includes('#include <dithering_fragment>')||!s.fragmentShader.includes('diffuseColor'))return;Object.assign(s.uniforms,U);s.uniforms.ukF={value:m.userData.f||0};s.vertexShader=VH+s.vertexShader.replace('#include <fog_vertex>',VB);s.fragmentShader=FH+s.fragmentShader.replace('#include <dithering_fragment>',FB)};
T.Material.prototype.onBeforeCompile=function(s){if(this.isMeshStandardMaterial||this.isMeshBasicMaterial)tsukeru(s,this)};
const KO={tsugi:[1,'物と物の、つぎ目。','Where one thing meets another.'],shizuku:[2,'ひと粒の、水。','One drop of water.'],konomi:[3,'足もとの、小さなちがい。','Small changes underfoot.'],yuzu:[4,'声の、する所。','Where the voices are.'],mayu:[5,'だれの、顔か。','Whose face is it?']};
return{U,N,tsukeru,KO}})(window.THREE);
