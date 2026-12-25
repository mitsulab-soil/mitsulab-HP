/* © mitsulab. 03 音楽考古学：材（木・革・金具・布） */
export const G0 = `in vec3 vW,vN;in vec2 vUv;uniform sampler2D uT1,uLum,uTb;
float fin(vec2 p){return (texture(uT1,p).r-.5)/.44;}float mid(vec2 p){return (texture(uT1,p).b-.5)/.16;}float clo(vec2 p){return (texture(uT1,p).a-.4)/.18;}
vec3 jijo3(vec3 x){return x*x;}
vec3 omote(){vec3 N=normalize(vN);return dot(N,uEye-vW)<0.?-N:N;}
// 画の高さの差から、面の向きを少し変える
vec3 yuragi(vec3 N,vec3 g){return normalize(N-(g-N*dot(g,N)));}
vec3 katamuki(float h){vec3 dx=dFdx(vW),dy=dFdy(vW),N=normalize(vN),a=cross(dy,N),b=cross(N,dx);float d=dot(dx,a);return (a*dFdx(h)+b*dFdy(h))*sign(d)/max(abs(d),1e-7);}
`;
export const KI = G0 + `uniform vec3 uIro;uniform float uHaba,uTo;void main(){vec3 N=omote();float to=uTo*ss(.050,.085,max(length(dFdx(vW)),length(dFdy(vW))));vec2 u=vec2(vUv.x/34.,vUv.y*uHaba+.13);vec3 c=texture(uTb,u).rgb;c*=c;float l=dot(c,vec3(.4,.4,.2)),g=texture(uTb,u*vec2(1.7,3.1)+.4).g;g*=g;
 float te=ss(-.6,1.4,mid(vUv*vec2(.05,.5)));vec3 A=uIro*(.45+3.6*l)*(.72+1.6*g)*mix(.82,1.12,te);float h=(l*.5+g*.35)*.055+.0016*fin(vUv*vec2(.3,1.3));A*=1.-.30*ss(.8,1.8,clo(vUv*vec2(.06,.4)));A*=mix(1.,(.58+.66*ss(-1.2,1.3,mid(vUv*vec2(.019,.07)+.31)))*(1.-.26*ss(.1,1.5,clo(vUv*vec2(.031,.05)+.7))),to);
 if(to>0.){float sj=.6*mid(vec2(vUv.x*.011+.4,vUv.y*1.7))+.4*mid(vec2(vUv.x*.029,vUv.y*3.9+.2)),su=ss(.1,1.5,mid(vec2(vUv.x*.037+.6,vUv.y*.35))+.35*sj);A*=1.+to*.22*sj;A=mix(A,A*1.40+vec3(.030,.021,.013),to*.55*su);A*=1.-to*.34*ss(.3,1.6,clo(vec2(vUv.x*.045+.1,vUv.y*.25+.4)));}      // 木目のすじ、にぎられて淡くなった所、くすみ
 vec3 n=yuragi(N,katamuki(h)*.8);o=nuru(vW,A,N,n,mix(.50,.34,te)-.07*to,.045+.035*to,1.,vec3(0.));}`;                // to＝離れて見るときの、色むらとつや（竪琴だけ）
// 台の板：木目は長い方へ流れ、角は手ずれで淡く、面には手のあぶらとほこりの汚れ（uHan＝半分の寸法）
export const ITA = G0 + `in vec3 vL;uniform vec3 uIro,uHan;void main(){vec3 N=omote(),d=max(vec3(0.),uHan-abs(vL));bool z=uHan.z>uHan.y;float u=z?vL.z:vL.y,v=vL.x+(z?vL.y:vL.z)*.9,w=v+.55*mid(vec2(u/37.,v/11.)+.3),s=.60*mid(vec2(u/170.+.2,w/5.3))+.40*mid(vec2(u/76.+.5,w/1.9)),m=mid(vec2(u,v)/9.+.6),c=clo(vec2(u/21.,v/17.)+.3),l=dot(jijo3(texture(uTb,vec2(u/64.,v/34.)+.13).rgb),vec3(.4,.4,.2));
 float m1=min(d.x,min(d.y,d.z)),m3=max(d.x,max(d.y,d.z)),fu=ss(.50,.04,d.x+d.y+d.z-m1-m3+.17*m),su=ss(.1,1.7,mid(vec2(u/19.+.1,v/7.+.7))+.35*s);
 vec3 A=uIro*(.62+2.3*l)*(1.+.24*s);A=mix(A,uIro*2.0+vec3(.035,.026,.018),clamp(.50*fu+.30*su,0.,.7));A*=1.-.34*ss(.0,1.7,c+.3*m);
 vec3 n=yuragi(N,katamuki(.012*s+.10*l*.3)*.8);o=nuru(vW,A,N,n,mix(.58,.42,su),.04,1.,vec3(0.));}`;
export const KAWAGAWA = G0 + `void main(){vec3 N=omote();float s=vUv.x*3.1+vUv.y*.9+.10*mid(vUv*vec2(.5,.8)),w=fract(s),m=clo(vUv*vec2(.22,.6)),f=mid(vUv*vec2(.7,2.));vec3 A=vec3(.205,.110,.055)*(1.+.22*f)*(.72+.34*w);A=mix(A,vec3(.36,.235,.14),.30*ss(.6,1.9,m));
 vec3 n=yuragi(N,katamuki(.05*w*ss(1.,.9,w)+.012*f+.006*m)*.8);o=nuru(vW,A,N,n,.50,.045,.55+.45*ss(0.,.3,w),vec3(0.));}`;
export const KANE = G0 + `void main(){vec3 N=omote();float m=mid(vUv*vec2(.13,.7)),c=clo(vUv*vec2(.11,.5)),p=ss(-.4,1.2,m+.4*c);vec3 A=mix(vec3(.21,.135,.062),vec3(.105,.135,.098),p*.7);vec3 n=yuragi(N,katamuki(.006*m+.004*c)*.8);vec4 q=nuru(vW,A,N,n,mix(.34,.7,p),mix(.38,.05,p),1.,vec3(0.));q.rgb*=mix(vec3(1.,.86,.62),vec3(1.),p);o=q;}`;
export const NUNOV = `in vec3 position,normal;in vec2 uv;in float aA;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;out vec3 vW,vN;out vec2 vUv;out float vA;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;vUv=uv;vA=aA;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const NUNO = G0 + `in float vA;uniform sampler2D uNu;uniform vec3 uIro;uniform vec4 uFu;uniform float uHe;   // vA＝くぼみの暗さ、uFu＝上にのる物の線（xz→xz）、uHe＝ふちのほつれ（1 は 30×17 cm の布）
void main(){vec3 N=omote();vec2 u=vUv/vec2(27.,13.5);float h=texture(uNu,u).r,m=mid(vUv/13.),m2=mid(vUv.yx/31.+.4),f=fin(vUv/6.);
 float pu=fwidth(vUv.x)+fwidth(vUv.y);if(uHe>0.&&pu<.13){vec2 a=vec2(min(vUv.x,30.-vUv.x),min(vUv.y,17.-vUv.y))+.05*vec2(mid(vec2(vUv.y/9.,.2)),mid(vec2(vUv.x/9.,.6)))+.018*vec2(fin(vec2(vUv.y/6.,.3)),fin(vec2(vUv.x/6.,.7)));if(a.x<.03||a.y<.03)discard;}
 vec2 b=uFu.zw-uFu.xy,p=vW.xz-uFu.xy;float t=clamp(dot(p,b)/dot(b,b),0.,1.),q=length(p-b*t),ct=1.-.58*exp(-q*q/.17)-.22*exp(-q*q/1.6);
 vec3 A=uIro*(.44+1.12*h)*(1.+.05*m+.06*m2+.03*f);A=mix(A,A*vec3(.80,.68,.52),.35*ss(.6,2.2,m2+.6*m));
 vec3 n=yuragi(N,katamuki(.030*h)*.8);o=nuru(vW,A,N,n,.97,.03,(.62+.62*h)*ct*vA,vec3(.05,.045,.035));}`;
