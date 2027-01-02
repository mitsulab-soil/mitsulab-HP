/* © mitsulab. こびっとに触れると、足もとから、景色の全部がその子の受けとり方に変わる。どの章の、どのこびっとでも同じ。
   別の子に触れると、その子の世界へ。同じ子にもう一度か、何もない所に触れると（鍵なら Esc）、元の景色へ。
   世界の式は、四つの町と同じ物（x/09/ph/kanji_3.js）。景色と奥行きと歩みは、背景（mitsulab/js/sando.js）から受けとる */
import{fudaKo,fudaIro,hakaru}from'./fuda_ko.js?v=0102a';
const SHIKI='/x/09/ph/kanji_3.js?v=1230g';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
/* 触れた子の、ひとこと。いま見えている景色のことだけを言う（元の話は、町の表 KAN と同じ） */
const KOTO={ame:'水は、低いほうを知ってるよ。',katari:'ここに伝わる話が、糸でつながってる。',fumi:'墨で刷ると、江戸の本みたい。',mimi:'葉っぱがふるえてる。だれか、かじってるな。',kaze:'葉がゆれたら、風の道だよ。',toki:'動かないものだけが、のこる。',nae:'葉っぱだけ、明るいでしょ。',megane:'おなじ灰色。ほんとに、おなじ？',kaeru:'止まってるものは、見えにくいな。',koumori:'近いものから、声が返ってくる。',aoi:'線から線まで、1メートル。',hachi:'赤が沈んで、空が明るい。',inu:'だれか、通ったよ。匂いの線、見える？',akari:'暗いと、色から消えていくよ。',yuzu:'目をとじても、どこにいるか、わかるよ。',kinoko:'雨のこと、となりに知らせてる。',kame:'水の中は、しずかじゃないよ。',shigara:'土の中にも、水と空気の道がある。'};
const NA={ame:'アメ',katari:'カタリ',fumi:'フミ',mimi:'ミミ',kaze:'フウ',toki:'トキ',nae:'ナエ',megane:'メガネ',kaeru:'ケロ',koumori:'コウ',aoi:'碧',hachi:'ブン',inu:'クン',akari:'アカリ',yuzu:'ゆー',kinoko:'キノコ',kame:'ノコ',shigara:'シガラ'};
const VS=`#version 300 es
in vec2 p;out vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}`;
const TOSEN=`float tosen(float d){vec3 s=vec3(1.,5.,20.),q=abs(fract(d/s+.5)-.5)*s,w=vec3(.010)+vec3(.0055,.0050,.0045)*d;vec3 l=exp(-q*q/(w*w));return max(l.x*.85*(1.-smoothstep(5.,13.,d)),max(l.y*(1.-smoothstep(24.,48.,d)),l.z*.7*(1.-smoothstep(60.,130.,d))));}
vec3 kikai(vec3 c,float l,float so){float m=dot(c,vec3(.3,.59,.11));vec3 b=mix(c,vec3(m)*vec3(.94,1.,1.02),.5)*mix(.66,.92,so);return b+(vec3(1.,.93,.78)-b)*l*.85;}
/**/`;
/* 一：景色と奥行きを、町の式が読める形で置く。寄せ方は sando.js と同じ */
const MOTO=`#version 300 es
precision highp float;in vec2 v;layout(location=0) out vec4 o;layout(location=1) out vec4 o1;
uniform sampler2D C0,D0,C1,D1;uniform float X;uniform vec4 A,KJ_g;uniform vec3 K;uniform vec2 V,Z,tn,Y;uniform vec2 HO;
vec2 yose(sampler2D D,vec2 s,float ay,float h_){vec2 q=s;for(int i=0;i<5;i++){vec2 c=clamp(q,.001,.999);float iz=.075+.925*(textureLod(D,c,3.2).r*.6+textureLod(D,c,2.).r*.4);q=vec2(.5,h_)+(s-vec2(.5,h_)-K.xy*iz)*(1.-(K.z+ay)*(.10+.9*iz));}return clamp(q,.001,.999);}
void main(){vec2 s=((vec2(v.x*.5+.5,.5-v.y*.5)*V)-A.xy)/A.zw;vec3 c=vec3(0.);float D=0.;if(X<1.){vec2 q=yose(D0,s,Y.x,HO.x);c+=textureLod(C0,q,0.).rgb*(1.-X);D+=textureLod(D0,q,0.).r*(1.-X);}if(X>0.){vec2 q=yose(D1,s,Y.y,HO.y);c+=textureLod(C1,q,0.).rgb*X;D+=textureLod(D1,q,0.).r*X;}
 vec3 r=vec3(v.x*tn.x,1.,v.y*tn.y);float iz=.075+.925*D-Z.x,L=length(r),d=iz<.0075?4000.:Z.y/iz*L;r/=L;
 float so=max(smoothstep(.016,.006,iz),smoothstep(.40,.56,dot(c,vec3(.3,.59,.11)))*smoothstep(-.02,.05,c.b-c.r)*smoothstep(.0,.04,r.z)),ho=1.-smoothstep(.03,.10,fwidth(log(d)));
 vec3 P=r*min(d,90.);float y=(1.-smoothstep(.10+.014*d,.24+.04*d,P.z-KJ_g.z))*smoothstep(0.,-.02,r.z);
 float e=floor(clamp(log(max(d,.005)/.005)/11.28978,0.,1.)*65534.+.5),b=floor(e/256.);o=vec4(c,y);o1=vec4(b/255.,(e-b*256.)/255.,so,ho);}`;
const FUCHI=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D C,M;uniform vec2 tn,V;uniform float gz,Kg,al;uniform vec4 c[5],q[5],J[4];uniform float Ja[4];uniform int n;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float nn(vec2 p){vec2 i=floor(p),f=p-i;f*=f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
void main(){vec2 fc=v*.5+.5;vec4 a=texture(C,fc),m=texelFetch(M,ivec2(clamp(fc,0.,.9999)*vec2(textureSize(M,0))),0);vec3 r=normalize(vec3(v.x*tn.x,1.,v.y*tn.y));
 float d=min(.005*exp((m.r*256.+m.g)*255./65534.*11.28978),90.);if(a.a>.01){float t=gz/min(r.z,-.004);if(t<90.&&abs(t-d)<.45*d)d=t;}
 vec3 P=r*d;float l=dot(textureLod(C,fc,3.5).rgb,vec3(.3,.59,.11)),k=0.,z=P.z-gz,u=(nn(vec2(P.x+z*.7,P.y-z*.5)*1.1)*.5+nn(vec2(P.x-z,P.y+z*.6)*3.1+7.)*.3+nn(vec2(P.x+z,P.y)*8.3+3.)*.2-.5)*.95+(l-.42)*.34;
 for(int i=0;i<n;i++){float t=q[i].w,x=length((P-c[i].xyz)*vec3(1.,1.,t>1.5?1.6:1.));if(t>1.5)k=max(k,q[i].y*smoothstep(-.02,.20,.74-x/c[i].z_+u));else if(t>0.)k=max(k,c[i].w>50.?1.:q[i].y*smoothstep(-.55,.55,c[i].w-log(clamp(x,.3,90.))+u));}
 vec2 s=vec2(fc.x,1.-fc.y)*V;float ko=0.;for(int i=0;i<4;i++){vec4 j=J[i];if(j.z<=j.x)continue;vec2 e=max(abs(s-(j.xy+j.zw)*.5)-(j.zw-j.xy)*.5,0.)/vec2(min(330.,V.x*.26),190.);ko=max(ko,exp(-dot(e,e)*2.)*min(Ja[i],1.));}
 o=vec4(vec3((1.-Kg)),k*al);}`.replace('c[i].z_','(c[i].w*.526)');

/* この頁の六人（ナエ・フウ・トキ・碧・ミミ・キノコ）は、町の式より明るく、ひと目でちがう世界に。受けとる物は同じで、色と光の強さが見せ方 */
const AKARUI=[
['k=kjBee(a,so,ha);','{k=kjBee(a,so,ha);k=mix(k,(vec3(l)*1.35+.035)*vec3(1.06,.90,.52),ha*(1.-so)*.86);}'],['c*=mix(vec3(1.),vec3(1.20,.90,.66),ha*(1.-so)*g*(1.-m));',''],
['*smoothstep(.56,.80,kjn(vec2(dot(W.xy,KJ_k)*.35-T*.9,W.z*.5)))','*smoothstep(.40,.95,kjn(vec2(atan(r.x,r.y)*5.-T*.8,r.z*6.+.4*sin(r.x*3.)))*.7+kjn(vec2(r.x*13.-T*1.1,r.z*15.))*.3)'],['max(b,n*.75)*g)','max(b,n*.62)*g)'],
/* アカリ：夕方の明るさ。灯りの届く所だけ、色が濃い */
['k=mix(kjKure(a),mix(vec3(l),a,.5)*vec3(.56,.55,.64),so);','k=mix(mix(vec3(l),a,.42)*vec3(1.04,.90,.84)+vec3(.045,.028,.030),mix(vec3(l),a,.40)*vec3(1.16,.95,.80)+vec3(.05,.015,.0),so);'],
['c*=1.-vec3(.30,.27,.16)*g','c*=1.-vec3(.05,.07,.05)*g'],['a*vec3(1.26,.95,.60)*mix(1.12,1.,m)','((vec3(l)+(a-l)*1.55)*vec3(1.46,1.12,.74)+vec3(.05,.025,.0))*mix(1.08,1.,m)'],
/* コウ：明るい霧。近い物ほど明るく、声の届いた所から、形が銀色に */
['k=vec3(.045,.053,.058)+l*vec3(.30,.33,.335);','{float n_=exp(-min(dc,90.)*.045);k=mix(vec3(.58,.61,.625),vec3(.30,.325,.335)+l*vec3(.76,.79,.80),mix(.50,1.,n_)*(1.-so));k=mix(k,vec3(.85,.88,.89),.75*smoothstep(.18,.34,a.r-max(a.g,a.b)));}'],
['mix(vec3(1.,.83,.55),vec3(.86,.88,.80),smoothstep(3.,26.,dd))*ri','mix(vec3(.98,.98,.94),vec3(.88,.93,.95),smoothstep(3.,26.,dd))*ri'],
/* ケロとゆー：ぼやけた中にも、鳥居の影 */
['s,.28)*.42+vec3(.330,.350,.300);','s,.28)*.42+vec3(.330,.350,.300);{vec3 z=kjB(ua,fc,vec2(0.),1.4);k=mix(k,vec3(.60,.34,.30),.62*(1.-y)*smoothstep(.09,.24,z.r-max(z.g,z.b)));}'],
['*(.97+.03*sin(T*.7));','*(.97+.03*sin(T*.7));{vec3 z=kjB(ua,fc,vec2(0.),1.6);k=mix(k,vec3(.47,.20,.17),.55*(1.-y)*smoothstep(.09,.24,z.r-max(z.g,z.b)));}'],
/* クンとシガラ：すこし明るく */
['k=kjInu(a);','{k=min(kjInu(a)*1.24+vec3(.035,.033,.024),1.);k*=mix(vec3(1.),vec3(.56,.50,.38),smoothstep(.12,.30,a.r-max(a.g,a.b)));}'],
['k=mix(mix(vec3(l),a,.74)*vec3(.86,.83,.72),mix(vec3(l),a,.6)*vec3(.88,.90,.88),so);','k=mix(mix(vec3(l),a,.80)*vec3(1.05,1.02,.90)+.025,mix(vec3(l),a,.65)*vec3(1.02,1.04,1.02),so);'],
['mix(vec3(.165,.125,.088),vec3(.60,.49,.355),','mix(vec3(.27,.205,.145),vec3(.74,.61,.45),'],
/* カメ：水の中でも、鳥居の影がうっすら */
['float q=1.-exp(-min(dc,70.)*.050);','float q=.86*(1.-exp(-min(dc,70.)*.040)),t_=smoothstep(.18,.34,a.r-max(a.g,a.b))*smoothstep(6.,12.,dc);'],
['mix(vec3(.105,.315,.325),vec3(.30,.62,.60),smoothstep(-.10,.45,r.z)),max(q,so));','mix(vec3(.17,.43,.43),vec3(.38,.74,.70),smoothstep(-.10,.45,r.z)),max(q,so));k=mix(k,vec3(.12,.27,.30),t_*.62);'],
/* まわりの色は、ぼかしの段から読む（葉のまわりに、升目を出さない） */
[':texture(A,fc+o*.5/tn).rgb;}\n/* 読む前に',':textureLod(A,fc+o*.5/tn,2.2).rgb;}\n/* 読む前に'],
/* ナエ：葉だけが、内から光る（葉は、目に見えない遠赤色の光を強くかえす） */
['k=mix(mix(vec3(l),a,.34)*vec3(.84,.77,.78),mix(vec3(l),a,.4)*vec3(.70,.66,.73),so);','k=mix(mix(vec3(l),a,.30)*vec3(.98,.88,.96)+vec3(.045,.03,.05),mix(vec3(l),a,.55)*vec3(.80,.74,1.0),so);'],
['vec3(1.,.84,.79)*(.30+l*1.45),e*g*.92)','vec3(1.,.87,.76)*(.50+l*1.6),e*g*.96)'],['*(1.-e*.6)*(1.-so*.5)*.34*','*(1.-e*.6)*(1.-so*.5)*.50*'],
/* フウ：すきとおった空気の中を、風の筋が道じゅうに */
['k=mix(vec3(l),a,.70)*vec3(.80,.83,.86);','k=mix(vec3(l),a,.82)*vec3(1.0,1.07,1.10)+vec3(.025,.04,.045);'],['if(r.z>.24)break;float e','if(r.z>.5)break;float e'],['*step(.52,ra)*','*step(.22,ra)*'],['min(n,1.)*.46*(1.-smoothstep(.07,.24,r.z))','min(n,1.)*.95*(1.-smoothstep(.22,.5,r.z))'],
/* トキ：長い露光。雲は空を流れる筋に、木もれ日は道を流れる光の帯に。石と幹は、そのまま */
['k=mix(vec3(l),a,.72)*mix(vec3(.91,.97,1.05),vec3(1.11,.985,.85),.5+.5*sin(T*.55+dot(r.xy,KJ_k)*1.6));','{k=mix(vec3(l),a,.92)*mix(vec3(1.02,1.05,1.13),vec3(1.15,1.04,.90),.5+.5*sin(T*.55+dot(r.xy,KJ_k)*1.6));vec2 v_=vec2(r.x,r.z-.02);float q=atan(v_.x,abs(v_.y)+.02),L_=log(length(v_)+.05),n=kjn(vec2(q*9.,L_*1.1-T*.22))*.6+kjn(vec2(q*27.+3.,L_*1.6-T*.34))*.4;k=mix(k,vec3(1.,.93,.82),so*smoothstep(.42,.80,n)*.80);float x=W.x*1.6+.5*sin(W.y*.16),b=kjn(vec2(x*2.2,W.y*.16-T*.55))*.6+kjn(vec2(x*7.,W.y*.10-T*.8))*.4;k+=vec3(1.,.78,.42)*smoothstep(.50,.80,b)*y*.40*smoothstep(50.,10.,D);}'],
['mix(.52,1.14,smoothstep(.38,.58,k))','mix(.80,1.16,smoothstep(.38,.58,k))'],['mix(.76,1.08,smoothstep(.25,.75,k))','mix(.90,1.10,smoothstep(.25,.75,k))'],
/* 碧：近いほど赤く、遠いほど青い。1メートルごとに、線 */
['k=mix(a,vec3(l)*vec3(.94,1.,1.02),.5)*mix(.66,.92,so);','{float q=clamp(log(max(D,1.5)/1.5)/3.6,0.,1.);vec3 e=mix(mix(vec3(1.,.50,.36),vec3(1.,.80,.42),smoothstep(.0,.30,q)),mix(vec3(.34,.76,.62),vec3(.40,.50,.86),smoothstep(.55,1.,q)),smoothstep(.26,.58,q));k=mix(mix(a,e*(.20+1.05*l),.74),mix(vec3(l),vec3(.62,.66,.90),.5)*.95,so);}'],
/* ミミ：かじられた葉から、ふるえが枝と幹をつたう */
['k=mix(vec3(l),a,.40)*mix(vec3(.80,.75,.66),vec3(.80,.80,.75),so)+vec3(.02,.018,.012);','{k=mix(vec3(l),a,.55)*mix(vec3(1.06,.98,.82),vec3(1.05,1.0,.86),so)+vec3(.035,.03,.015);float t_=(1.-y)*(1.-so)*smoothstep(45.,12.,D)*smoothstep(-.05,.35,h),q=h*.55+T*.55+kjn(W.xy*.5)*2.2,b=exp(-pow((fract(q)-.5)*7.,2.));k+=vec3(1.,.74,.30)*b*t_*(.18+l*1.1);}'],
/* キノコ：土の中で、白い糸の網が、となりへ、となりへ */
['k=mix(mix(vec3(l),a,.40)*vec3(.66,.60,.68),mix(vec3(l),a,.35)*vec3(.80,.76,.82),so);','k=mix(mix(vec3(l),a,.62)*vec3(1.10,.99,1.02)+.03,mix(vec3(l),a,.55)*vec3(1.04,.94,1.0),so);'],
['mix(vec3(.135,.105,.125),vec3(.50,.415,.42),clamp(l*1.2,0.,1.))','mix(vec3(.27,.165,.15),vec3(.58,.42,.36),clamp(l*1.2,0.,1.))'],['s_+=e*(.20+1.1*g_)','s_+=e*(.75+1.1*g_)'],['*min(s_,1.2)*.62*z)','*min(s_,1.3)*.80*z+vec3(1.,.93,.88)*kjSuji(W.xy*2.3,.035)*.34*smoothstep(12.,3.,D))'],
];
/* 軽い式：18人ぶんの世界を、一つの小さな式で。町の式は子ごとに大きく、Safari では一つの組み立てに1〜3秒かかる。
   組み上がるまでは、これで足もとからひろげ、できたら町の式へ、溶けて替わる。色は町の式（と上の AKARUI）にそろえる */
const HAYA=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D C,M;uniform vec2 tn;uniform float gz,T;uniform vec4 c[5],q[5],m_[12],L4;uniform int n,mn;uniform float k_[5];
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float nn(vec2 p){vec2 i=floor(p),f=p-i;f*=f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}
float sj(vec2 q,float w){float n=nn(q),x=nn(q+vec2(.06,0.))-n,z=nn(q+vec2(0.,.06))-n;return smoothstep(w*1.6,w*.4,abs(n-.5)/(length(vec2(x,z))/.06+.9));}
vec3 S(vec2 u,float e){vec3 s=vec3(0.);for(int j=0;j<8;j++){float t=float(j);s+=textureLod(C,u+vec2(cos(t*2.4),sin(t*2.4))*.0016*exp2(e)*sqrt(t+.5)*vec2(tn.y/tn.x,1.),e).rgb;}return s*.125;}
void main(){vec2 u=v*.5+.5;vec4 b=textureLod(C,u,0.),m=texelFetch(M,ivec2(clamp(u,0.,.9999)*vec2(textureSize(M,0))),0);vec3 r=normalize(vec3(v.x*tn.x,1.,v.y*tn.y)),a=b.rgb;
 float D=min(.005*exp((m.r*256.+m.g)*255./65534.*11.28978),90.),ha=smoothstep(.022,.085,a.g-a.b)*smoothstep(.92,1.05,a.g/(a.r+.012))*smoothstep(.02,.10,a.g),so=m.b*(1.-ha),y=b.a*(1.-so);
 if(y>.01){float t=gz/min(r.z,-.004);if(t<90.&&abs(t-D)<.45*D)D=t;}vec3 P=r*D;float l=lu(a),h=P.z-gz,px=smoothstep(40.,8.,D);vec4 R=vec4(0.);
 for(int i=0;i<n;i++){float w=q[i].w,x=length(P-c[i].xyz),e=log(clamp(x,.3,90.));w=(w>1.5?1.-smoothstep(c[i].w*.55,c[i].w,x):c[i].w>50.?1.:smoothstep(-.7,.7,c[i].w-e))*q[i].y;float W=c[i].w<50.&&q[i].w<1.5?exp(-pow((c[i].w-e)*2.4,2.)):0.;int f=int(q[i].x);vec3 k=a,g=vec3(l);
 if(w<.004)continue;
 if(f==7){vec3 z=textureLod(C,vec2(u.x+(nn(vec2(P.x*3.,P.y*2.+T))-.5)*.02,clamp(2.*(.5+0.)-u.y+(nn(P.xy*2.+T*.4)-.5)*.03,.01,.99)),2.).rgb;k=mix(g,a,.8)*vec3(.93,.97,1.02)+vec3(.03);k=mix(k,z*vec3(.72,.80,.90)+.02,y*.62*smoothstep(.30,.62,nn(P.xy*.5)*.7+nn(P.xy*1.7)*.3+.12));}
 else if(f==29){k=mix(g,a,.86)*mix(vec3(.98,.88,.78),vec3(.95,.90,.89),so);for(int j=0;j<4;j++){float t=float(j),s=(u.x-.15-.18*t)/.30,z=.60+.16*sin(3.14*s)+.03*t-u.y;if(s>0.&&s<1.)k+=vec3(1.,.80,.42)*(exp(-z*z*90000.)+.22*exp(-z*z*2500.))*.9*smoothstep(0.,1.,T*.0+1.);}}
 else if(f==28){float s=lu(textureLod(C,u,1.5).rgb),d=lu(textureLod(C,u,4.5).rgb);float i_=smoothstep(.02,-.10,s-d*.92)*(1.-so)+smoothstep(.20,.10,s)*.7;vec3 pa=vec3(.88,.84,.74)+.03*(nn(u*vec2(300.,500.))-.5);k=mix(pa*(.80+.22*smoothstep(.1,.6,s)),vec3(.13,.12,.12),clamp(i_,0.,1.)*.86);k=mix(k,vec3(.80,.20,.12),smoothstep(.12,.28,a.r-max(a.g,a.b)*1.15)*.85);}
 else if(f==23){k=mix(g,a,.55)*mix(vec3(1.06,.98,.82),vec3(1.05,1.0,.86),so)+vec3(.035,.03,.015);float z=fract(h*.55+T*.55+nn(P.xy*.5)*2.2)-.5;k+=vec3(1.,.74,.30)*exp(-z*z*49.)*(1.-y)*(1.-so)*smoothstep(45.,12.,D)*(.18+l*1.1);}
 else if(f==12){k=mix(g,a,.82)*vec3(1.,1.07,1.10)+vec3(.025,.04,.045);float s=0.;for(int j=0;j<5;j++){float t=float(j),z=gz+.22+t*t*.16+t*.30+.0;if(abs(r.z)<.004)continue;float d=z/r.z;if(d<.8||d>30.||d>D)continue;vec2 p=r.xy*d;float A=dot(p,vec2(.94,.34)),B=(dot(p,vec2(.34,-.94))+.3*sin(A*.32+t*1.7))*1.5+t*.37,ra=h2(vec2(floor(B),t*7.+3.)),X=fract(A*(.07+.05*ra)-T*(.42+.3*ra)+ra);s+=smoothstep(.09,0.,abs(fract(B)-.5))*smoothstep(0.,.75,X)*smoothstep(1.,.9,X)*step(.22,ra)*smoothstep(24.,6.,d);}k+=(1.-k*.75)*min(s,1.)*.9*(1.-smoothstep(.22,.5,r.z));}
 else if(f==6){vec3 z=S(u,3.);k=mix(a,z,ha*.9);k=mix(vec3(lu(k)),k,.92)*mix(vec3(1.02,1.05,1.13),vec3(1.15,1.04,.90),.5+.5*sin(T*.55+r.x*1.6));float X=P.x*1.6+.5*sin(P.y*.16),B=nn(vec2(X*2.2,P.y*.16-T*.55))*.6+nn(vec2(X*7.,P.y*.10-T*.8))*.4,Q=atan(r.x,abs(r.z-.02)+.02),N=nn(vec2(Q*9.,log(length(r.xz)+.05)*1.1-T*.22))*.6+nn(vec2(Q*27.,3.-T*.34))*.4;k=mix(k,vec3(1.,.93,.82),so*smoothstep(.42,.8,N)*.8)+vec3(1.,.78,.42)*smoothstep(.5,.8,B)*y*.4*px;}
 else if(f==3){k=mix(mix(g,a,.30)*vec3(.98,.88,.96)+vec3(.045,.03,.05),mix(g,a,.55)*vec3(.80,.74,1.),so);k=mix(k,vec3(1.,.87,.76)*(.5+l*1.6),ha*(1.-.35*y)*.96);}
 else if(f==22){vec3 s=textureLod(C,u,2.).rgb,z=textureLod(C,u,6.).rgb;vec3 d=(s-lu(s))/(lu(s)+.1)-(z-lu(z))/(lu(z)+.1);k=clamp(g+(a-g)*1.12+d*(.05+l*1.1),0.,1.);}
 else if(f==24){vec3 s=S(u,4.);k=mix(vec3(lu(s)),s,.28)*.42+vec3(.33,.35,.30);{vec3 z=textureLod(C,u,1.4).rgb;k=mix(k,vec3(.60,.34,.30),.62*(1.-y)*smoothstep(.09,.24,z.r-max(z.g,z.b)));}float B=0.;for(int j=0;j<mn;j++)B=max(B,m_[j].w*smoothstep(1.15,.22,length(P-m_[j].xyz)));k=mix(k,(g+(a-g)*1.35)*1.1,B);}
 else if(f==13){float s=smoothstep(.02,.16,abs(l-lu(textureLod(C,u,2.5).rgb)));k=mix(vec3(.58,.61,.625),vec3(.30,.325,.335)+l*vec3(.76,.79,.80),mix(.50,1.,exp(-D*.045))*(1.-so));k=mix(k,vec3(.85,.88,.89),.75*smoothstep(.18,.34,a.r-max(a.g,a.b)));k+=(1.-k*.8)*vec3(.92,.95,.95)*s*.45*(1.-so)*(.35+.65*exp(-pow(fract(D*.045-T*.35)-.5,2.)*18.));}
 else if(f==14){float t=clamp(log(max(D,1.5)/1.5)/3.6,0.,1.);vec3 z=mix(mix(vec3(1.,.50,.36),vec3(1.,.80,.42),smoothstep(0.,.3,t)),mix(vec3(.34,.76,.62),vec3(.40,.50,.86),smoothstep(.55,1.,t)),smoothstep(.26,.58,t));k=mix(mix(a,z*(.20+1.05*l),.74),mix(g,vec3(.62,.66,.90),.5)*.95,so);float dw=max(fwidth(D),.001),s=abs(fract(D)-.5);k+=(vec3(1.,.93,.78)-k)*smoothstep(dw*1.6+.012,dw*.4,.5-s)*y*smoothstep(.7,.2,dw)*.8;}
 else if(f==1){k=vec3(a.g*1.05+.02*ha,a.b*.52+a.g*.42-.05*ha,mix(a.b*.70+l*.06-.07*ha,a.b*1.05,so));k=max(mix(vec3(lu(k)),k,1.05),0.);k=mix(k,(g*1.35+.035)*vec3(1.06,.90,.52),ha*(1.-so)*.86);k=mix(k,k*vec3(.82,.76,1.0)+vec3(.05,.03,.06),so);}
 else if(f==2){float t=.42*a.r+.58*a.g;k=vec3(t*1.02,t*.96,mix(t,a.b,.92))*1.07+vec3(.035,.033,.024);k*=mix(vec3(1.),vec3(.56,.50,.38),smoothstep(.12,.30,a.r-max(a.g,a.b)));float s=0.;for(int j=0;j<3;j++){float t=float(j),z=P.x+.16*sin(P.y*.7)-(t-1.)*.62-.2*sin(P.y*.45+t*2.1);s+=exp(-z*z*(5.+3.*t))*smoothstep(.3,.8,nn(vec2(P.x*3.+t*7.,P.y*1.3-T*(.3+.12*t)))*.65+nn(vec2(P.x*8.,P.y*3.4-T*.7+t*3.))*.35);}k+=(1.-k*.7)*vec3(1.,.66,.2)*s*y*.7*smoothstep(26.,5.,D);}
 else if(f==5){k=mix(mix(g,a,.42)*vec3(1.02,.87,.81)+vec3(.045,.028,.03),mix(g,a,.40)*vec3(1.16,.95,.80)+vec3(.05,.015,.0),so);vec3 z=L4.xyz-P;float d=dot(z,z);k=mix(k,((g+(a-g)*1.55)*vec3(1.46,1.12,.74)+vec3(.05,.025,.0))*1.08,(1.-exp(-L4.w/(d+.4)*2.4))*(1.-so)*.95);}
 else if(f==25){float t=lu(S(u,5.));k=mix(vec3(.46,.262,.225),vec3(.86,.60,.485),smoothstep(.02,.85,t));{vec3 z=textureLod(C,u,1.6).rgb;k=mix(k,vec3(.47,.20,.17),.55*(1.-y)*smoothstep(.09,.24,z.r-max(z.g,z.b)));}for(int j=0;j<mn;j++){vec3 V=m_[j].xyz+vec3(0.,0.,.16);float L=length(V),X=acos(clamp(dot(r,V/L),-1.,1.))*max(L,1.2);k+=(1.-k*.72)*vec3(1.,.86,.66)*(exp(-X*X*3.4)*(.45+.75*m_[j].w)+exp(-X*X*22.)*.55*m_[j].w)*.5;}k=min(k,vec3(1.,.93,.8));}
 else if(f==26){k=mix(mix(g,a,.62)*vec3(1.1,.99,1.02)+.03,mix(g,a,.55)*vec3(1.04,.94,1.),so);vec3 t=mix(vec3(.27,.165,.15),vec3(.58,.42,.36),clamp(l*1.2,0.,1.))*(.86+.28*nn(P.xy*8.));float s=sj(P.xy*.92,.017),z=.5+.5*sin(T*1.6-nn(P.xy*.3)*12.);t+=(1.-t)*(vec3(1.,.9,.86)*s*(.55+.4*z)+vec3(1.,.93,.88)*sj(P.xy*2.3,.016)*.34)*smoothstep(26.,5.,D);k=mix(k,t,y*smoothstep(60.,24.,D));}
 else if(f==27){float t=max(.86*(1.-exp(-min(D,70.)*.04)),so);k=mix(mix(g,a,.62)*vec3(.60,1.02,.93)*1.02,mix(vec3(.17,.43,.43),vec3(.38,.74,.70),smoothstep(-.10,.45,r.z)),t);k=mix(k,vec3(.12,.27,.30),.62*smoothstep(.18,.34,a.r-max(a.g,a.b))*smoothstep(6.,12.,D));vec2 Q=P.xy*1.15;Q+=vec2(nn(Q*.8+T*.3),nn(Q*.8-T*.26+9.))*1.5;k+=vec3(.62,1.,.86)*pow(1.-min(abs(nn(Q)-.5)*3.2,1.),5.)*(y*.27+.1*(1.-y))*(1.-so)*(.35+l)*exp(-D*.06);}
 else if(f==17){k=mix(mix(g,a,.80)*vec3(1.05,1.02,.90)+.025,mix(g,a,.65)*vec3(1.02,1.04,1.02),so);float s=sj(P.xy*.55+3.,.026),z=sj(P.xy*1.3+17.,.022);k=mix(k,mix(k*vec3(.84,.74,.62),vec3(.26,.46,.48),s*.7)+vec3(.9,.8,.6)*z*.22,y*smoothstep(40.,10.,D));}
 k+=(1.-k)*vec3(1.,.86,.60)*W*.45;
 float A=w*k_[i];R=vec4(mix(R.rgb,k,A/max(A+R.a*(1.-A),1e-4)),A+R.a*(1.-A));}
 o=n==0?vec4(a,1.):R;}`;
/* 準備ができるまでの、その子の世界の色。[重ね方, 色]を、下から順に */
const IRO={ame:[['color','#7f9f9c78'],['soft-light','#c8dcdc38']],katari:[['multiply','#ffe6c4d0']],fumi:[['color','#d8ccb2'],['normal','#ddd3bba8']],mimi:[['soft-light','#ffd86ac0']],kaze:[['screen','#46708066']],toki:[['soft-light','#ffd28acc']],nae:[['color','#c4a4cec0'],['screen','#b09aaac0']],megane:[['saturation','#ff2a7a40'],['soft-light','#d8a0ff50']],kaeru:[['color','#8f9488d8'],['normal','#9da397a0']],aoi:[['color','#5a78b8c8'],['soft-light','#7fc0a870']],hachi:[['color','#c7a468c0'],['soft-light','#ffd98050']],inu:[['color','#b3a87ec8'],['soft-light','#fff0c050']],yuzu:[['normal','#bc7560c4']],kinoko:[['color','#a86a66a0'],['soft-light','#ffd0c860']],kame:[['color','#1f9a90f0'],['multiply','#86cdc4b0']],koumori:[['color','#a6adb0'],['screen','#6c7276a0']],akari:[['color','#bb9478b0'],['soft-light','#ffb87a60']],shigara:[['soft-light','#d8a860c0']]};
const CSS=`.kk_i{position:fixed;width:320px;height:320px;margin:-160px;border-radius:50%;z-index:-1;pointer-events:none;transition:opacity .5s linear;will-change:transform,opacity}#kk-c{position:fixed;left:0;top:0;width:100vw;height:100lvh;z-index:-1;pointer-events:none}
.fu_koto.fu_koto{position:absolute;left:0;top:0;z-index:30;pointer-events:none;margin:0;width:max-content;max-width:min(84vw,24em);text-align:center!important;font:500 clamp(18px,1.55vw,24px)/1.5 var(--min);letter-spacing:.04em;color:#fbf7ec;padding-bottom:22px;opacity:0;transition:opacity .3s;text-shadow:0 0 3px #14100a,0 0 8px #14100ae0,0 1px 18px #14100acc;word-break:keep-all!important;overflow-wrap:anywhere;text-wrap:balance!important}
.fu_koto::after{content:"";position:absolute;left:var(--l,50%);bottom:2px;height:15px;border-left:1.5px solid #fbf7ec}.fu_koto.v{font-size:clamp(16px,1.25vw,19px);font-weight:600;text-shadow:0 0 2px #14100a,0 0 5px #14100a,0 0 11px #14100a,0 0 20px #14100ad9}.fu_koto.on{opacity:1;transition-duration:.12s}
.fu_b{position:absolute;inset:0;z-index:4;pointer-events:none}.fu_b button{position:absolute;left:0;top:0;width:48px;height:48px;margin:0;padding:0;border:0;border-radius:6px;background:none;pointer-events:none}.fu_b button:focus-visible{outline:2px solid #fbf7ec;outline-offset:3px}
body.fu_te,body.fu_te *{cursor:pointer}
body.emaki .ko_{pointer-events:auto;cursor:pointer;-webkit-tap-highlight-color:transparent}.ko_:not(.yuku_).fu_{translate:0 -4px}
body.emaki{-webkit-tap-highlight-color:transparent}
.fuda .ga{isolation:isolate}.fk_{position:absolute;inset:0;pointer-events:none;transition:opacity .4s;-webkit-mask:linear-gradient(#000 50%,#0004 68%,#0002);mask:linear-gradient(#000 50%,#0004 68%,#0002)}.fh_{position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none}`;
export function hajimeru({KT,KOBI,ID,still}){
 const SA=window.SANDO,TB=document.querySelector('#tobira'),SU=document.querySelector('#sue'),Y=KT.querySelector('.yoko'),SPq=matchMedia('(max-width:760px)');
 document.head.insertAdjacentHTML('beforeend','<style>'+CSS+'</style>');
 hakaru(still);
 const mo=document.createElement('p');mo.className='fu_koto';mo.setAttribute('aria-hidden','true');document.body.append(mo);
 const yomi=document.createElement('p');yomi.setAttribute('role','status');yomi.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);margin:0';document.body.append(yomi);
 const at=()=>((Math.round(Y.scrollLeft/Math.max(1,Y.clientWidth))%ID.length)+ID.length)%ID.length;
 /* ── いま見えている子：足もと（画面の px）・頭の上・体の半分の幅。冒頭・章・ふち・足もとの、どこでも同じ形で返す */
 const TOB={hachi:1,koumori:1},SE={nae:20,ame:18,inu:17,kaeru:12,koumori:18,hachi:12,kame:11,kinoko:17,yuzu:17,akari:18};
 const hako=e=>{const r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.width?r:null};
 const dai=(D,r,ba)=>{const[c,y0,f,e]=D.cam;return D.L.filter(q=>q.ko&&NA[q.k]).map(q=>{const Z=D.Z-q.z,s=f*q.u/Z;return{k:q.k,q,ba,key:ba+q.k,x:r.left+c+f*q.x/Z,y:r.top+y0+f*e/Z,shita:r.top+y0+f*(e-(q.y||0))/Z,ue:r.top+y0+f*(e-(q.y||0))/Z-(SE[q.k]||25)*s,w:(TOB[q.k]?10:8.5)*s,d:0}})};
 const FU=[...document.querySelectorAll('.ko_')].map((e,i)=>({e,k:(e.dataset.b||'').match(/_([a-z]+)\.webp/)?.[1],i})).filter(q=>NA[q.k]);
 const hakoC=d=>d&&!d.nai?hako(d.c):null;
 const minna=()=>{const L=[];let r;if(r=hakoC(window.__D0))L.push(...dai(window.__D0,r,'t'));if(r=hakoC(KOBI.dai)){for(const q of KOBI.ashi())L.push({...q,q:KOBI.at(q.i),ba:'k',key:'k'+q.k,x:q.x+r.left,y:q.y+r.top,ue:q.ue+r.top-(q.y-q.ue)*.1,shita:q.y+r.top-(TOB[q.k]?q.w*.6:0)})}
  if(window.__SUE&&(r=hako(SU)))L.push(...dai(window.__SUE,r,'s'));for(const o of FU){const e=o.e.firstElementChild||o.e;if(r=hako(e))L.push({k:o.k,e:o.e,ba:'f',key:'f'+o.i,x:r.left+r.width/2,y:r.bottom,shita:r.bottom,ue:r.top,w:r.width/2,d:0})}L.push(...fudaKo());return L};
 /* 触れた所の子。指でも押せるよう、小さな子も 48px ぶんはある */
 const dare=(x,y,yutori=1)=>{let b=null,m=1;for(const q of minna()){const h=Math.max((q.shita-q.ue)/2+6,24*yutori),w=Math.max(q.w+4,24*yutori),a=Math.max(Math.abs(x-q.x)/w,Math.abs(y-(q.shita+q.ue)/2)/h);const v=a+(q.d>.5?q.d*.06:0);if(a<1&&v<m){m=v;b=q}}return b};
 /* ── 状態：ko＝いまの世界の子、p＝世界のひろがる元（目から m） */
 let matsu=null,ko=null,mae=null,vv=0,oto_=0,P0=null,G=null,ct=0,saki_=null,sawatta=0;const iv=new Map;
 const iu=(o)=>{mo.textContent='';for(const s of KOTO[o.k].split(/(?<=[、。？])/)){const b=document.createElement('span');b.style.display='inline-block';b.textContent=s;mo.append(b)}saki_=o.key;yomi.textContent=NA[o.k]+'の世界。'+KOTO[o.k];mo.classList.add('on');clearTimeout(ct);ct=setTimeout(damaru,5200);oku()};
 const damaru=()=>{mo.classList.remove('on')};
 /* ひとことは、いつもその子の頭の上。上に入らない時は、足もとの下 */
 const oku=()=>{if(!saki_)return;const o=minna().find(q=>q.key===saki_);if(!o){damaru();saki_=null;return}const V=o.ba==='v'?o.ga.closest('.fuda').getBoundingClientRect():null;mo.classList.toggle('v',!!V);mo.style.maxWidth=V?(V.width-20)+'px':'';const w=mo.offsetWidth,h=mo.offsetHeight,W=document.documentElement.clientWidth,X=V?cl(o.x-w/2,V.left+10,V.right-w-10):cl(o.x-w/2,14,W-w-14);let y=V?Math.max(o.ue-h-6,V.top+10):o.ue-h-4;if(o.ba==='t'){/* 題字にかからない高さへ、線をのばす */const J=(window.__ji?.()||[]),t=window.__D0.c.getBoundingClientRect().top;for(const j of J)if(j.left<X+w&&j.right>X&&j.top+t<y+h&&j.bottom+t>y)y=Math.min(y,j.top+t-h-4)}y=Math.max(y,64);mo.style.setProperty('--l',cl(o.x-X,8,w-8).toFixed(1)+'px');mo.style.transform=`translate(${(X+scrollX).toFixed(1)}px,${(y+scrollY).toFixed(1)}px)`};
 /* 画がまだの時：その子の色が、足もとから、すぐにひろがる。画ができたら、溶けて替わる */
 let iro=null,tome=0,omoi=80/* こまの間（ms）のならし。いそがしい時は、できていても、先に色を出す */;let iroT=0;const usureru=q=>{for(const e of q.L){e.style.opacity='0';setTimeout(()=>e.remove(),560)}},kiero=()=>{const q=iro;iro=null;q&&usureru(q)};
 const iroru=o=>{const mae_=iro,x=o.x,y=Math.min(innerHeight*.97,o.y),R=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))/112*1.05;let c=document.getElementById('kk-c')||document.getElementById('sando');const q=iro={L:[],t0:performance.now()};
  /* 重ね方は、下の景色へじかに効くように、一枚ずつ body に置く */for(const[b,k]of IRO[o.k]){const i=document.createElement('i');i.className='kk_i';i.setAttribute('aria-hidden','true');i.style.cssText=`left:${x}px;top:${y}px;mix-blend-mode:${b};background:radial-gradient(closest-side,${k} 70%,${k.slice(0,7)}00)`;c?c.after(i):document.body.prepend(i);c=i;q.L.push(i);if(still)i.style.transform=`scale(${R})`;else i.animate([{transform:'scale(.35)'},{transform:`scale(${R})`}],{duration:900,easing:'cubic-bezier(.3,.1,.35,1)',fill:'both'})}
  if(mae_)setTimeout(()=>usureru(mae_),still?0:500);/* つぎの数こまは、重い準備をせず、先に見せる */tome=performance.now()+160;window.__OMOI=tome+60;window.__HIKAE=tome-85};addEventListener('pointerdown',()=>{window.__OMOI=Math.max(window.__OMOI||0,performance.now()+300)},{capture:true,passive:true});
 const haneru=o=>{if(o.ba==='k')KOBI.koe(o.i);else if(o.q)o.q.yobu=performance.now()};
 const B=new Map;const shirushi=()=>{for(const[k,b]of B)b.setAttribute('aria-pressed',String(k===ko));KT.querySelectorAll('.fureru').forEach((b,i)=>b.setAttribute('aria-pressed',String(ID[+b.closest('article').dataset.i]===ko)));for(const o of FU)o.e.classList.toggle('fu_',o.k===ko)};
 const deru=()=>{if(!ko)return;ko=matsu=null;fudaIro(null);mae=null;damaru();kiero();yomi.textContent='元の景色';SA.modoru(innerWidth/2,innerHeight*.8);shirushi();G?.okosu()};
 const iru=(o)=>{sawatta=1;haneru(o);if(ko===o.k)return deru();mae=ko&&vv>.5?ko:null;ko=o.k;vv=still?1:0;P0=null;G&&(P0=G.chi(o.x,o.y));if(!P0)P0=[(o.x-innerWidth/2)/innerWidth*3,4,-1.5];
  /* まず、足もとから光の輪がひろがる（どの子でも、すぐに）。その内がわに、その子の世界 */
  SA.hikari(o.x,Math.min(innerHeight*.97,o.y));/* 画の準備がまだの時も、色とことばは、すぐに */matsu=null;iu(o);fudaIro(o.k,o,IRO,still);if(G?.dekita(o.k)&&!(omoi>45&&vv<=0&&!mae))kiero();else iroru(o);shirushi();G?.saki();G?.okosu()};
 const okuru=i=>Y.scrollTo({left:i*Y.clientWidth,behavior:still||Math.abs(i-at())>3?'auto':'smooth'});
 /* 選ぶ画面から：その子が前へ来て、世界が替わる。もう一度で、もとの景色 */
 const erabuK=k=>{const i=ID.indexOf(k);if(i<0)return;if(ko===k&&i===at())return deru();const r=hakoC(KOBI.dai),L=r?KOBI.ashi():[],q=L.sort((a,b)=>Math.abs(a.d)-Math.abs(b.d))[0],x=q?q.x+r.left:innerWidth*(innerWidth<761?.5:.27),y=q?q.y+r.top:innerHeight*.66,H=innerHeight*.3;if(i!==at()){const tobi=Math.abs(i-at())>1;Y.scrollTo({left:i*Y.clientWidth,behavior:still||tobi?'instant':'smooth'});if(tobi)KOBI.kuru()}if(ko===k)ko=null;iru({k,i,ba:'k',key:'k'+k,x,y,ue:y-H,shita:y,w:60,d:0})};
 const erabu=o=>{if(o.ba==='k'&&o.i!==at())okuru(o.i);iru(o)};
 document.addEventListener('click',e=>{const t=e.target;if(!(t instanceof Element))return;const f=t.closest('.fureru,.fu_b button');if(f&&(!e.detail||f.dataset.k)){e.preventDefault();/* 鍵・読み上げ。冒頭のボタンは、見た目の指定が効く前に指が当たっても、その子に */const o=f.dataset.k?minna().find(q=>q.ba==='t'&&q.k===f.dataset.k):minna().find(q=>q.ba==='k'&&q.i===at());return o&&iru(o)}
  const k=t.closest('.ko_'),fd=!f&&!k&&e.detail&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!t.closest('.moto3 a')&&t.closest('.fuda');if(fd){/* 札の画の中の子に触れた時だけ、世界が変わる。ほかの所は、いつもどおり頁へ */const o=dare(e.clientX,e.clientY,.9);if(o?.ba==='v'){e.preventDefault();return erabu(o)}if(fd.matches('a'))return}const a=!f&&!k&&t.closest('a,button,input,textarea,select,summary,label,nav,.mt-obi,[role=dialog]');if(a)return;const o=k?minna().find(q=>q.e===k):dare(e.clientX,e.clientY);if(o){e.preventDefault();return erabu(o)}if(ko&&!String(getSelection()))deru()});
 addEventListener('keydown',e=>{if(e.key==='Escape')deru()});
 Y.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();okuru((at()+d+ID.length)%ID.length)}});
 {let m=-1;const f=()=>{const i=at();if(i===m)return;m=i;KT.querySelectorAll('.fureru').forEach(b=>b.tabIndex=+b.closest('article').dataset.i===i?0:-1)};Y.addEventListener('scroll',f,{passive:true});f()}
 /* 冒頭の子：鍵と読み上げのためのボタン（指とマウスは、上の dare が受ける） */
 const hb=document.createElement('div');hb.className='fu_b';hb.style.cssText='position:absolute;inset:0;pointer-events:none';hb.setAttribute('role','group');hb.setAttribute('aria-label','こびっと。えらぶと、その子の世界に変わります');TB.append(hb);
 const naraberu=()=>{const r=hako(TB),c=hakoC(window.__D0);if(!r||!c)return;const L=dai(window.__D0,c,'t'),S=new Set(L.map(q=>q.k));for(const[k,b]of B)if(!S.has(k)){b.remove();B.delete(k)}for(const q of L){let b=B.get(q.k);if(!b){b=document.createElement('button');b.type='button';b.style.cssText='position:absolute;left:0;top:0;width:48px;height:48px;margin:0;padding:0;border:0;background:none;pointer-events:none';b.dataset.k=q.k;b.setAttribute('aria-label',NA[q.k]+'の世界を見る');b.setAttribute('aria-pressed',String(ko===q.k));B.set(q.k,b);hb.append(b)}b.style.transform=`translate(${(q.x-r.left-24).toFixed(0)}px,${((q.shita+q.ue)/2-r.top-24).toFixed(0)}px)`}};
 setInterval(()=>{if(!document.hidden)naraberu()},400);naraberu();
 /* マウスが近づくと、その子の足もとに、世界がすこし見える */
 let mx=-1,my=-1,mk=null,mt=0;addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;mx=e.clientX;my=e.clientY;const n=performance.now();if(n-mt<50)return;mt=n;const t=e.target instanceof Element&&e.target.closest('a,button:not(.fureru),nav,.mt-obi'),q=t&&!t.matches('.fuda')?null:dare(mx,my,.6);mk=q&&(!t||q.ba==='v')?q.key:null;document.body.classList.toggle('fu_te',!!mk)},{passive:true});
 /* 誘い：だれか一人が、こちらを見て手を上げ、足もとの世界がすこしひらいて、もどる。一度触れたら、もうしない */
 let sk=null,st=0,sn=0,sm=performance.now()+1500;
 const sasou=n=>{if(sawatta||still||n<sm)return;const r=hako(TB);if(!r||r.top<-r.height*.12)return;const J=window.__KOJI,mada=J&&J.T<J.KK,A=dai(window.__D0,window.__D0.c.getBoundingClientRect(),'t').filter(q=>G?.ok(q.k)&&q.x>30&&q.x<innerWidth-30&&!TOB[q.k]&&(!mada||q.k===(SPq.matches?'ame':'megane')||q.k==='kaze'));if(!A.length)return;/* 足もとの地面が広く見える、手前の子から */A.sort((a,b)=>b.shita-a.shita);const q=A[sn%Math.min(A.length,4)];sn++;sk=q.key;st=n;q.q.sasou=n+2400;sm=n+7600};
 /* ── 画 */
 /* 端末がいそがしい時など、画の仕組みが途中で失われることがある（とくに Safari）。そのままだと、言葉だけが変わる。すぐ作り直して、いまの子の世界を、足もとからひろげ直す */
 let kai=0,basho=null;const okosu_=(ma)=>setTimeout(()=>egaku().catch(e=>{console.warn('fureru',e);if(e!=='webgl2'&&kai++<8)okosu_(700)}),ma);okosu_(350);
 async function egaku(){
  const{KAN,FXI,egaki}=await import(SHIKI);const c=document.createElement('canvas');c.id='kk-c';c.setAttribute('aria-hidden','true');c.style.visibility='hidden';const gl=c.getContext('webgl2',{alpha:true,premultipliedAlpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)throw'webgl2';let shinda=0;c.addEventListener('webglcontextlost',()=>{if(shinda)return;shinda=1;c.remove();G=null;window.__ZEN=0;if(ko)vv=still?1:0;mae=null;if(kai++<8)okosu_(120)});const SP=SPq.matches;
  /* 町の式のうち、ぼかしの段を使う二か所を、ここでも使えるように（ここの景色は、ぼかしの段を持っている） */
  {const s0=gl.shaderSource.bind(gl);gl.shaderSource=(x,t)=>s0(x,AKARUI.reduce((t,[a,b])=>t.replace(a,()=>b),t).replace(':texture(A,fc+o*.5/tn).rgb;}\n/* 視線',':textureLod(A,fc+o*.5/tn,e*.8).rgb;}\n/* 視線').replace('return vec4(texture(A,p).rgb,(1.','return vec4(textureLod(A,p,l*.7).rgb,(1.'))}
  const tex=b=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,b);for(const[a,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,v);gl.generateMipmap(gl.TEXTURE_2D);return t};
  /* 景色の画：いま歩いている所の一組だけを持つ。遠くなったら手ばなす */
  const GA=new Map;let KM=null;const motsu=n=>{if(!GA.has(n)){const o={};GA.set(n,o);SA.yomu(n).then(async([a,d])=>{while(performance.now()<(window.__OMOI||0))await new Promise(f=>setTimeout(f,30));o.b=a.width/a.height;o.c=tex(a);a.close();setTimeout(()=>{o.d=tex(d);/* 奥行きの数も持つ（遠さを読むため） */const q=document.createElement('canvas');q.width=d.width;q.height=d.height;const x=q.getContext('2d',{willReadFrequently:true});x.drawImage(d,0,0);o.mk={w:q.width,h:q.height,d:x.getImageData(0,0,q.width,q.height).data};d.close();o.ok=1;kawaru=1},30)}).catch(()=>GA.delete(n))}return GA.get(n)};
  const kumi_=()=>{const s=SA.ima_(),a=motsu(s.a),b=s.X>0?motsu(s.b):a;if(a.ok&&b.ok){KM={a,b:b,X:s.X,s};for(const[n,o]of GA)if(o.ok&&n!==s.a&&n!==s.b&&!s.chikai.includes(n)){gl.deleteTexture(o.c);gl.deleteTexture(o.d);GA.delete(n)}}return s};
  const kumi=(f,L)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,f]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(x);gl.attachShader(p,x)}gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);const u={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i--;){const n=gl.getActiveUniform(p,i).name;u[n.replace('[0]','')]=gl.getUniformLocation(p,n)}gl.useProgram(p);L.forEach((n,i)=>gl.uniform1i(u[n],i));return{p,u}};
  gl.bindVertexArray(gl.createVertexArray());gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const X=gl.getExtension('KHR_parallel_shader_compile');let PH=null;const hy=gl.createProgram();for(const[t,c_]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,HAYA]]){const x=gl.createShader(t);gl.shaderSource(x,c_);gl.compileShader(x);gl.attachShader(hy,x)}gl.bindAttribLocation(hy,0,'p');gl.linkProgram(hy);
  const haya=()=>{if(PH||X&&!gl.getProgramParameter(hy,X.COMPLETION_STATUS_KHR))return PH;if(!gl.getProgramParameter(hy,gl.LINK_STATUS)){console.warn('haya',...gl.getAttachedShaders(hy).map(x=>gl.getShaderInfoLog(x)));X||0;return PH=null}const u={};for(let i=gl.getProgramParameter(hy,gl.ACTIVE_UNIFORMS);i--;){const n=gl.getActiveUniform(hy,i).name;u[n.replace('[0]','')]=gl.getUniformLocation(hy,n)}gl.useProgram(hy);gl.uniform1i(u.C,0);gl.uniform1i(u.M,1);return PH={p:hy,u}};
  const PM=kumi(MOTO,['C0','D0','C1','D1']),PF=kumi(FUCHI,['C','M']),S={frames:0,tr:0},EG=egaki(gl,VS,TOSEN+'\n',S),ME=1.5;/* 目の高さを 1.5 m とみなす */
  let W=0,H=0,w=0,h=0,sc=1,Ta=null,Fa=gl.createFramebuffer(),kawaru=1,kiri=null;
  const nao=()=>{if(shinda)return;const nw=innerWidth,nh=SP?Math.max(innerHeight,c.offsetHeight||0):innerHeight;if(nw===W&&(SP?Math.abs(nh-H)<160:nh===H)&&!kiri)return;kiri=null;W=nw;H=nh;const r=Math.min(devicePixelRatio||1,Math.sqrt((SP?.85e6:1.45e6)/(W*H)))*sc;w=c.width=Math.round(W*r);h=c.height=Math.round(H*r);if(Ta)gl.deleteTexture(Ta);Ta=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,Ta);gl.texStorage2D(gl.TEXTURE_2D,6,gl.RGBA8,w,h);for(const[a,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,v);gl.bindFramebuffer(gl.FRAMEBUFFER,Fa);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,Ta,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);kawaru=1};
  /* 感じ方の口（町の kasane と同じ名前の uniform） */
  const C=new Float32Array(20),Q=new Float32Array(20),V=[0,0,0,0],Lt=[0,3,-1.2,1],MT=new Float32Array(48),J=[];let n=0,nami=0,nk=0;const MONO=[];let HITO=[];
  const KS={get n(){return n},jun:J,f:i=>Q[i*4],inu:0,g:[0,0,-ME,0],fuda(){},set(gl,u,f){const q=k=>u[k]??u[k+'[0]'];if(q('KJ_n')!=null)gl.uniform1i(q('KJ_n'),n);if(!q('KJ_q'))return;gl.uniform4fv(q('KJ_c'),C);gl.uniform4fv(q('KJ_q'),Q);gl.uniform4f(q('KJ_v'),...V);gl.uniform4f(q('KJ_l'),...Lt);if(!u.KJ_g)return;gl.uniform4f(u.KJ_g,0,0,-ME,0);gl.uniform4f(u.KJ_p,0,0,0,1);gl.uniform3f(u.KJ_e,0,0,ME);gl.uniform3f(u.KJ_s,-.92,-.39,-1e4);gl.uniform2f(u.KJ_k,.94,.34);if(u.KJ_mn){const L=f>=28?MONO.map(q=>f===29?[q[0],q[1],q[2],q[4]?-1:1]:[q[0],q[1],q[2],1]):HITO;L.slice(0,12).forEach((q,i)=>MT.set(q,i*4));gl.uniform1i(u.KJ_mn,Math.min(12,L.length));gl.uniform4fv(u.KJ_m,MT)}if(u.KJ_an)gl.uniform1i(u.KJ_an,0)}};
  const fx=k=>FXI[KAN[k]?.fx],a4=()=>{const b=KM?.a.b||(SP?.5:1.6),k=Math.max(W/b,H);return[(W-b*k)/2,(H-k)/2,b*k,k]},F=()=>.98*a4()[3],Zb=()=>KM?.s.zb||(SP?[.122,2.50]:[.096,2.62]);
  const hoy=()=>{const a=a4();return a[1]+(KM?.s.ho||.502)*a[3]};
  /* 画面の点 → 地面の上の点 */
  const chi=(x,y)=>{const f=F(),t=(y-hoy())/f;if(t<.03)return null;const D=ME/t;return[(x-W/2)/f*D,D,-ME]},tate=(x,y,D)=>{const f=F();return[(x-W/2)/f*D,D,-(y-hoy())/f*D]};
  const kyori=(u,v)=>{const mk=KM?.a.mk;if(!mk)return 12;const z0=Zb(),i=(cl(v*mk.h|0,0,mk.h-1)*mk.w+cl(u*mk.w|0,0,mk.w-1))*4,z=.075+.925*mk.d[i]/255-z0[0];return z<.0075?60:Math.min(60,z0[1]/z)};
  const mados=()=>{const a=a4();MONO.length=0;for(const[u,v,z]of KM.s.mono||(SP?[[.64,.585,1],[.50,.415,0],[.83,.405,1],[.30,.60,1]]:[[.47,.62,1],[.492,.405,0],[.372,.44,1],[.30,.60,1],[.62,.60,1]])){const p=tate(a[0]+u*a[2],a[1]+v*a[3],kyori(u,v));MONO.push([...p,1,z])}};
  const Jr=new Float32Array(16),Ja=new Float32Array(4);let la=0,k0='',oso=16,tm=0,L_=new Set(),mieta=0/* 初めは隠れている。準備の前に触れられていても、次の一こまで必ず出す */;const KA=new Map,KARA=Object.assign(new Set,{ima:0}),HK=new Map,Cz=new Float32Array(20),Qz=new Float32Array(20),kz_=new Float32Array(5);const dk=k=>EG.ok(fx(k))||!!haya();
  const narabe=()=>{/* いま要る式を、近い順に */const s=new Set(),p=k=>{const f=fx(k);f&&s.add(f)};if(ko)p(ko);const A=minna();if(mk)p(mk.slice(1));if(!sawatta&&sn<2&&hako(TB))p(SPq.matches?'ame':'megane');if(hako(KT))p(ID[at()]);s.ima=99;for(const q of A.sort((a,b)=>(a.d||0)-(b.d||0)))p(q.k);for(const k in NA)p(k);return s};
  G={KAN,EG,KA,dekita:k=>!!KM&&(EG.ok(fx(k))||!!PH),ok:k=>(EG.ok(fx(k))||!!haya())&&!!KM,chi,saki(){L_=narabe()},okosu(){tm=0;kawaru|=2}};
  if(gl.isContextLost()){shinda=1;throw'ushinatta'}if(!basho){basho=document.createComment('');const e=document.getElementById('sando');e?e.after(basho):document.body.prepend(basho)}basho.after(c);nao();if(ko){const o=minna().find(q=>q.k===ko);P0=o&&chi(o.x,o.y)||P0;vv=still?1:0}addEventListener('resize',nao);
  const wa=now=>{if(shinda)return;requestAnimationFrame(wa);const dt=Math.min(.05,(now-la)/1000);la=now;if(document.hidden)return;omoi+=(Math.min(400,now-(iroT||now))-omoi)*.08;iroT=now;if(performance.now()<tome){if(mo.classList.contains('on'))oku();return}sasou(now);if(mo.classList.contains('on'))oku();if(kiri)nao();
   S.frames++;const s=SA.ima_();if(S.frames%12===1){L_=narabe();kumi_()}else if(KM){const a=GA.get(s.a),b=s.X>0?GA.get(s.b):a;if(a?.ok&&b?.ok)KM={a,b,X:s.X,s}}
   if(!KM||KM.a.c==null)return;for(const i of[1,3,4]){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,Ta)}{const J_=window.__KOJI;EG.kumu(w,h,!sawatta&&J_&&J_.T<J_.KK&&now<12e3?KARA:L_)}haya();
   const kf=ko&&dk(ko);if(kf&&iro){/* 色のひろがった所まで、世界もひろがった形で、色から溶ける */vv=still?1:Math.max(vv,Math.min(1,(performance.now()-iro.t0)/900));kiero()}if(kf)vv=Math.min(1,vv+(still?1:dt/1.05));else if(!ko)vv=still?0:Math.max(0,vv-dt/.6);if(!ko&&vv<=0)oto_=0;else if(ko)oto_=ko;
   nami+=dt*15;if(nami>72)nk=1;if(nami>110)nami=0;const zen=vv>0&&oto_;
   /* 足もとの、小さな世界 */
   const L=minna();for(const q of KA.values())q.iru=0;const kids=[];{const r=hako(KT),mi=r?Math.min(innerHeight,r.bottom)-Math.max(0,r.top):0;for(const q of L){let y=0,R=0;const p=chi(q.x,q.y);if(!p)continue;if(q.ba==='k'&&mi>innerHeight*.2&&q.d>-.6){y=1;R=p[1]*(q.d<.5?.60:.40)*ss(.02,.09,1.5/p[1])}else if(q.key===sk){const t=(now-st)/1000;y=ss(.25,.9,t)*(1-ss(2.0,2.8,t));R=p[1]*.42*(.6+.4*y);if(t>2.9)sk=null}else if(q.key===mk){y=.9;R=p[1]*.26}if(y>0)kids.push({...q,p,R,y1:y})}}
   kids.sort((a,b)=>(a.d||0)-(b.d||0));for(const q of kids.slice(0,4)){if(!dk(q.k))continue;const e=KA.get(q.key)||KA.set(q.key,{y:0,k:q.k}).get(q.key);e.iru=1;e.y=q.key===sk?q.y1:Math.min(q.y1,e.y+(still?1:dt*(q.ba==='k'?1.4:6))*(vv>.6?0:1));e.p=q.p;e.R=q.R;e.d=q.d||0}
   for(const[k,q]of KA){if(!q.iru)q.y-=dt*3.2;if(q.y<=0&&!q.iru)KA.delete(k)}
   const mieru=zen||[...KA.values()].some(q=>q.y>0);if(!mieru){if(mieta){mieta=0;c.style.visibility='hidden'}window.__ZEN=0;return}
   const key=[s.qx.toFixed(4),s.qy.toFixed(4),s.X.toFixed(3),s.a,s.vz.toFixed(4),w,h].join();if(key!==k0){k0=key;kawaru|=1}
   if(!zen&&!still&&!(kawaru&1)&&(S.frames&1))return;/* まわりだけの時は、一つおきに描く */
   HITO=L.map((q,i)=>{const p=chi(q.x,q.y);return p&&[p[0],p[1],p[2]+.12,q.k===ko?1:.55+.45*Math.sin(now/600+i*2.4)]}).filter(Boolean);
   if(!HITO.length&&P0)HITO=[[P0[0],P0[1],P0[2]+.12,1]];
   const m=[],K0=zen?oto_:null;for(const q of[...KA.values()].sort((a,b)=>b.d-a.d))if(q.k!==K0&&vv<.42&&q.R>.1&&dk(q.k))m.push([fx(q.k),[q.p[0],q.p[1],q.p[2]+.15],q.R*1.9,q.y*(1-ss(.05,.42,vv)),1,2]);
   if(K0&&dk(K0)){const e=1-(1-vv)**1.6,l0=Math.log(Math.max(.12,P0[1]*.05))-.5,z=vv>=1?99:l0+(5.6-l0)*e;if(mae&&vv<1&&dk(mae))m.unshift([fx(mae),[0,0,0],99,1,1,1]);else if(vv>=1)mae=null;m.push([fx(K0),[P0[0],P0[1],P0[2]+.15],z,1,1,1])}
   while(m.length>5)m.shift();{const s=new Set;for(let i=m.length;i--;)if(s.has(m[i][0]))m.splice(i,1);else s.add(m[i][0])}
   for(const q of m){const o=EG.ok(q[0]);let v_=HK.get(q[0]);if(v_==null)v_=o?0:1;else if(o)v_=still?0:Math.max(0,v_-dt/.4);HK.set(q[0],v_)}for(const f of[...HK.keys()])if(!m.some(q=>q[0]===f))HK.delete(f);const nz=m.length,mh=m.filter(q=>EG.ok(q[0]));
   n=mh.length;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.SCISSOR_TEST);gl.disable(gl.BLEND);gl.viewport(0,0,w,h);if(!nz){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);window.__ZEN=0;return}
   if(!mieta){mieta=1;c.style.visibility='';kawaru|=1}
   J.length=0;mh.forEach((q,i)=>{C.set([...q[1],q[2]],i*4);Q.set([q[0],q[3],q[4],q[5]],i*4);J.push(i)});m.forEach((q,i)=>{Cz.set([...q[1],q[2]],i*4);Qz.set([q[0],q[3],q[4],q[5]],i*4)});if(!m.some(q=>q[0]===13)){nami=0;nk=0}V[0]=nami;V[1]=nk;V[2]=still?7:now/1000%3600;
   {const q=(K0&&P0)||[...KA.values()].find(q=>q.k==='akari')?.p||[...KA.values()][0]?.p;if(q){Lt[0]=q[0]+.25;Lt[1]=q[1]-.1;Lt[2]=q[2]+.55;Lt[3]=still?1.6:1.6+.08*Math.sin(now/170)*Math.sin(now/410)}}if(m.some(q=>q[0]>=28))mados();
   const a=a4(),f_=F(),t=[W/2/f_,H/2/f_],T=[KM.a.c,KM.a.d,KM.b.c,KM.b.d],nuno=()=>T.forEach((x,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x)});
   gl.useProgram(PM.p);nuno();gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,T[0]);{const n_=n;n=Math.max(1,n);EG.mae(PM.u,KS,w,h);n=n_}if(kawaru&1){const fb=gl.getParameter(gl.FRAMEBUFFER_BINDING);nuno();const u=PM.u;gl.uniform1f(u.X,KM.X);gl.uniform4f(u.A,...a);gl.uniform3f(u.K,still?0:s.qx*.022,still?0:s.qy*.010,s.vz);gl.uniform2f(u.Y,s.za,s.zb_);gl.uniform2f(u.HO,...(s.ho2||[.502,.502]));gl.uniform2f(u.V,W,H);gl.uniform2f(u.Z,...Zb());gl.uniform2f(u.tn,...t);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb);gl.readBuffer(gl.COLOR_ATTACHMENT0);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,Fa);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,Ta);gl.generateMipmap(gl.TEXTURE_2D)}kawaru=0;
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
   /* まわりだけの時は、その所だけを描く */
   if(!zen){const hy=hoy();let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const q of m){const r=q[2]*.526*1.18,p=q[1],D=Math.max(.8,p[1]-r),s=f_/Math.max(.8,p[1]-r*.2);x0=Math.min(x0,W/2+f_*p[0]/p[1]-r*s*1.1);x1=Math.max(x1,W/2+f_*p[0]/p[1]+r*s*1.1);y0=Math.min(y0,hy-f_*(p[2]+r)/p[1]-20);y1=Math.max(y1,hy+f_*(p[2]>-1?r-p[2]:ME)/D+4)}const r=w/W,X0=cl(Math.floor(x0*r),0,w),X1=cl(Math.ceil(x1*r),0,w),Y0=cl(Math.floor((H-y1)*r),0,h),Y1=cl(Math.ceil((H-y0)*r),0,h);gl.enable(gl.SCISSOR_TEST);gl.scissor(X0,Y0,Math.max(0,X1-X0),Math.max(0,Y1-Y0))}
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,Ta);{const n_=n;n=Math.max(1,n);EG.mae({},KS,w,h);n=n_;const M=gl.getFramebufferAttachmentParameter(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.FRAMEBUFFER_ATTACHMENT_OBJECT_NAME);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,M);
    if(n)EG.ato([1,0,0,0,1,0,0,0,1],t,w,h,0,1);
    /* 軽い式：まだ本式のない世界と、替わりかけの世界 */
    const Z=m.filter(q=>HK.get(q[0])>0);if((Z.length||!n)&&haya()){const u=PH.u;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.useProgram(PH.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,Ta);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,M);gl.uniform2f(u.tn,...t);gl.uniform1f(u.gz,-ME);gl.uniform1f(u.T,V[2]);gl.uniform4f(u.L4,...Lt);{const L=HITO.slice(0,12);L.forEach((q,i)=>MT.set(q,i*4));gl.uniform1i(u.mn,L.length);gl.uniform4fv(u.m_,MT)}
     if(!n){gl.uniform1i(u.n,0);gl.drawArrays(gl.TRIANGLES,0,3)}
     if(Z.length){const c=new Float32Array(20),q_=new Float32Array(20);Z.forEach((q,i)=>{c.set([...q[1],q[2]],i*4);q_.set([q[0],q[3],q[4],q[5]],i*4);kz_[i]=HK.get(q[0])});gl.uniform1i(u.n,Z.length);gl.uniform4fv(u.c,c);gl.uniform4fv(u.q,q_);gl.uniform1fv(u.k_,kz_);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND)}}
    gl.useProgram(PF.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,Ta);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,M)}
   Jr.set(s.Jr);Ja.set(s.Ja);
   const u=PF.u;gl.uniform2f(u.tn,...t);gl.uniform2f(u.V,W,H);gl.uniform1f(u.gz,-ME);gl.uniform1f(u.Kg,s.kg*(1-.45*vv));gl.uniform1f(u.al,1);gl.uniform4fv(u.c,Cz);gl.uniform4fv(u.q,Qz);gl.uniform1i(u.n,nz);gl.uniform4fv(u.J,Jr);gl.uniform1fv(u.Ja,Ja);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ZERO,gl.SRC_COLOR,gl.ONE,gl.ZERO);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND);gl.disable(gl.SCISSOR_TEST);
   window.__ZEN=vv>=1&&!!ko?1:0;/* 全部がその子の世界になったら、下の景色は休む */
   /* 重い時は、細かさを下げる */
   if(zen&&S.frames>60){oso=oso*.95+dt*50;if(oso>21&&sc>.6&&now-tm>1500){tm=now;sc*=.85;kiri=1;oso=16}}};
  requestAnimationFrame(wa);window.__KK={get vv(){return vv},get n(){return n},get ko(){return ko},EG,KA,fx,HK,haya,get sc(){return sc}};
 }
 window.FURERU={erabuK,iru:k=>{const o=minna().find(q=>q.k===k);o&&erabu(o);return!!o},deru,minna,get ko(){return ko},KOTO};/* 仕組みが届く前に選ばれていた子 */if(window.__ER)requestAnimationFrame(()=>{const k=window.__ER;window.__ER=null;k&&!ko&&erabuK(k)});
}
