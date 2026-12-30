/* © mitsulab. こびっとの感じ方：表（KAN）と、その画の式（GLSL）と、重ね方。四つの町で共通。
   S.kan = { moto: k, tasu: [k, …] } … moto＝いま一緒に歩いている案内。tasu＝足した子。合わせて三つまで。
   名前・性格・感じ方は、十七人（こびっと図鑑）と、町の道の言葉（place.michi）にそろえる */
export const KAN = {
  ame: { na: 'アメ', mi: '雨の子', kan: '水のゆくえ', fx: 'mizu', iro: '#e7b737', hito: '水は、低いほうを知ってるよ。',
    kai: '降った雨は、いちばん低い所をさがして流れます。歩道は平らに見えて、水が流れるように、横へ2％ほど傾けるのが標準です。水が町のどこを通り、どこに集まるかが見えてきます。',
    tane: '国土交通省 道路構造令の解説（歩道の横断勾配） https://www.mlit.go.jp/road/sign/pdf/kouzourei_3-6.pdf' },
  konomi: { na: 'コノミ', mi: '木の実の子', kan: '日なたと影', fx: 'kage', iro: '#cc665a', hito: '影をたどると、枝に着くよ。',
    kai: '太陽は点ではなく、空の上で半度ほどの幅があります。そのため、高い枝の影ほど、ふちがぼけます。影の濃さとふちを見ると、何が、どのくらい高い所で光をさえぎっているかに気づきます。',
    tane: 'Miller EE, Norman JM 1971, Agronomy Journal 63: 739-743' },
  tsugi: { na: 'ツギ', mi: '道の案内の子', kan: '人の通り道', fx: 'ato', iro: '#6f8fc4', hito: 'みんなが通ると、道になる。',
    kai: '草の上を人が歩くと、踏まれた所は次の人も歩きやすくなります。くり返すうちに、細い道が一本にまとまっていきます。町のどこを人が選んで歩いてきたかに、目が向きます。',
    tane: 'Helbing D, Keltsch J, Molnár P 1997, Nature 388: 47-50' },
  tane: { na: 'タネ', mi: 'いちばん小さい子', kan: '犬の目と鼻', fx: 'inu', iro: '#e4b43c', hito: '赤と緑が、よく似てる。',
    kai: '犬の、色を見分ける目の細胞は二種類で、赤と緑は見分けにくい色です。かわりに鼻がよく、足あと五つ分の匂いから、人の進んだ向きを選んだ実験があります。だれがどちらへ行ったかが、地面に残っています。',
    tane: 'Neitz J, Geist T, Jacobs GH 1989, Visual Neuroscience 3: 119-125／Hepper PG, Wells DL 2005, Chemical Senses 30: 291-298' },
  gen: { na: 'ゲン', mi: '大工の子', kan: '重さの通り道', fx: 'omo', iro: '#5f7fae', hito: '屋根の重さは、足もとへ。',
    kai: '木の家では、上からの重さを、柱や梁が受けもちます。屋根の重さは、柱をつたって地面へ届きます。どの柱が何を支えているか、建物の立ち方に気づきます。',
    tane: 'パナソニック 木造軸組の解説（鉛直荷重は柱や梁が負担） https://www2.panasonic.biz/jp/report/house/200906/pdf/125-p22_p23.pdf' },
  ishi: { na: 'イシ', mi: '石の子', kan: '石の長い時間', fx: 'ishi', iro: '#b9bab0', hito: '石は、ゆっくりできたんだ。',
    kai: '石垣や敷石に使う花崗岩は、地下のマグマが、ゆっくり冷えて固まった石です。葉や雲が動くあいだも、石はそこにあります。町のなかで、長くとどまっている物に気づきます。',
    tane: '産総研 地質標本館 おすすめ標本ストーリー（稲田花崗岩） https://www.gsj.jp/Muse/story/src/story_014.pdf' },
  fushi: { na: 'フシ', mi: '木の節の長老', kan: '木をつたうふるえ', fx: 'furue', iro: '#b07a48', hito: '枝のゆれは、根もとまで来る。',
    kai: '草や木の上でくらす虫には、茎や枝をつたうふるえで、仲間を見つけるものがいます。葉をかむふるえや、風のゆれも、枝から幹へつたわります。立っている物が、どこまでつながっているかに気づきます。',
    tane: 'Čokl A, Virant-Doberlet M 2003, Annual Review of Entomology 48: 29-50／Appel HM, Cocroft RB 2014, Oecologia 175: 1257-1266' },
  kaze: { na: 'フウ', mi: '風の子', kan: '風の流れ', fx: 'kaze', iro: '#9cbdb9', hito: '葉がゆれたら、風の道だよ。',
    kai: '風は見えませんが、動かされた物は見えます。葉と小枝がたえず動いていれば、風力3、秒速およそ4〜5メートルです。どこで風が抜け、どこで止まるか、町の形が風を曲げていることに気づきます。',
    tane: 'US National Weather Service, Beaufort Wind Scale https://www.weather.gov/mfl/beaufort' },
  koke: { na: 'コケ', mi: '苔の子', kan: 'しめりけ', fx: 'koke', iro: '#7e9c6c', hito: '日かげの下のほう、すき。',
    kai: 'コケは乾くと縮んで休み、雨や朝つゆでぬれると、体の表面から水を吸って、もとの姿に戻ります。日の当たらない、水の残る所が居場所です。壁の下や石のすきまの、乾きにくい所に気づきます。',
    tane: '兵庫県立人と自然の博物館 ひとはく新聞 https://www.hitohaku.jp/publication/newspaper/92-1-4.pdf' },
  toki: { na: 'トキ', mi: '時計の子', kan: '時の流れ', fx: 'toki', iro: '#c9a55a', hito: '動かない物だけが、のこる。',
    kai: '東京スカイツリーの展望台に精密な時計を置くと、地上の時計より、一日におよそ10億分の4秒だけ速く進みました。時の進みは、場所でもわずかに違います。流れていく物と、長くとどまる物の差に気づきます。',
    tane: 'Takamoto M et al. 2020, Nature Photonics 14: 411-415' },
  nae: { na: 'ナエ', mi: '若葉の子', kan: '葉がかえす光', fx: 'nae', iro: '#a8ba7e', hito: '葉っぱは、となりに気づくよ。',
    kai: '葉は、人の目にはほとんど見えない遠赤色の光を、強くはね返します。植物の若い茎は、その光を受けて、かげになる前に背をのばす速さを上げました。町のどこに葉があるかが、ひと目で分かります。',
    tane: 'Ballaré CL, Scopel AL, Sánchez RA 1990, Science 247: 329-332' },
  megane: { na: 'メガネ', mi: '色を見くらべる子', kan: 'ミツバチの色', fx: 'bee', iro: '#c99a4a', hito: '赤が沈んで、空が明るい。',
    kai: 'ミツバチの、色を見分ける細胞は、紫外線・青・緑の光に強く応え、赤い光は感じにくいことが分かっています。三つの光を、人に見える色へ移しました。人の目に目立つ赤い物が、だれにでも目立つわけではないと気づきます。',
    tane: 'Hempel de Ibarra N, Vorobyev M, Menzel R 2014, J Comp Physiol A 200: 411-433' },
  mimi: { na: 'ミミ', mi: '音をきく子', kan: '返ってくる声', fx: 'koe', iro: '#e0b98a', hito: '近い壁から、先に返るよ。',
    kai: '声は、物に当たると返ってきます。近い物ほど早く、遠い物ほど遅く返ります。舌を鳴らした音の返りで、まわりの物を知る人もいます。壁の近さや、空いている所が、音で分かることに気づきます。',
    tane: 'Thaler L, Goodale MA 2016, WIREs Cognitive Science 7: 382-393' },
  akari: { na: 'アカリ', mi: '灯りの子', kan: '灯りと昔の町', fx: 'akari', iro: '#f0b45a', hito: '暗いと、色から消えていくよ。',
    kai: '星明かりほどの暗さでは、人は色を見分けられません。夜に飛ぶスズメガの一種は、同じ暗さで色を見分けました。灯りの届く所だけに色が残り、場所によっては、昔の町の景色も現れます。',
    tane: 'Kelber A, Balkenius A, Warrant EJ 2002, Nature 419: 922-925' },
  aoi: { na: '碧', mi: '計算機の子', kan: '距離でできた町', fx: 'kikai', iro: '#8fb0a8', hito: '線から線まで、1メートル。',
    kai: '1メートルは、光が真空を2億9979万2458分の1秒に進む長さと決められています。機械は、その物さしで景色を測ります。手前は1メートルごと、遠くは5メートルごとの線で、町の奥ゆきと坂に気づきます。',
    tane: 'BIPM, SI base unit: metre https://www.bipm.org/en/si-base-units/metre' },
};
/* 前の六つの道具の入り口（?tool=）から、いちばん近い子へ */
export const TOOL_KO = { glasses: 'megane', see: 'megane', phones: 'mimi', listen: 'mimi', dial: 'toki', clock: 'toki', lantern: 'akari', record: 'akari', hat: 'tane', words: 'tane', glove: 'koke', feel: 'koke' };

/* ---------- 画の式 ----------
   一つの感じ方を、二つに分けて描く。「地」＝その子に届かない物がしずまる分（案内だけ）、「もの」＝その子が受けとる物（案内も、足した子も）。
   だから、いくつ重ねても地は一つで濁らず、受けとる物だけが上に足される。使わない式は計算しない。
   距離・高さ・地面・葉・空・日かげは、地点の画と距離の画から読む。色や光は、人に見える形への置きかえ */
export const FXI = { bee: 1, inu: 2, nae: 3, kage: 4, akari: 5, toki: 6, mizu: 7, koke: 8, ato: 9, furue: 10, omo: 11, kaze: 12, koe: 13, kikai: 14, ishi: 15 };
/* 共通の口と、こびっとの体にも同じ世界の色をかける式（look の終わりで使う）。
   KJ_c＝広がりの中心（目から m）と、広がった先（距離の対数）。KJ_q＝x 式の番号・y 強さ・z 地の分・w 1＝近くから替わる、-1＝近くから去る、2＝見つけた物のまわりだけ */
export const KLOOK = `uniform vec4 KJ_c[5],KJ_q[5];uniform int KJ_n;uniform vec4 KJ_v,KJ_l;
float kjL(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec3 kjBee(vec3 a,float so,float ha){float l=kjL(a);vec3 k=vec3(a.g*1.05+.02*ha,a.b*.52+a.g*.42-.05*ha,mix(a.b*.70+l*.06-.07*ha,a.b*1.05,so));return max(mix(vec3(l),k,1.05),0.)*mix(vec3(1.),vec3(.93,.89,1.01),so);}
vec3 kjInu(vec3 a){float m=.42*a.r+.58*a.g;return vec3(m*1.02,m*.96,mix(m,a.b,.92))*.86;}
vec3 kjKure(vec3 a){float l=kjL(a);return mix(vec3(l),a,.26)*vec3(.52,.55,.66)*(.68+.32*l);}
float kjW(int i,float d){vec4 c=KJ_c[i];float t=KJ_q[i].w;if(t>1.5)return 1.-smoothstep(c.w*.55,c.w,d);float w=c.w>50.?1.:smoothstep(-.7,.7,c.w-log(clamp(d,.3,90.)));return t<0.?1.-w:w;}
vec3 kanLook(vec3 c,float D){vec3 a=c;for(int i=0;i<KJ_n;i++){int f=int(KJ_q[i].x);if(f==0)continue;float g=length(KJ_c[i].xyz),w=kjW(i,g<.01?D:max(abs(D-g),.35))*KJ_q[i].y,h=w*KJ_q[i].z,l=kjL(a);if(w<.004)continue;
 if(f==1)c=mix(c,kjBee(a,0.,0.),h);else if(f==2)c=mix(c,kjInu(a)*1.08,h);else if(f==3)c=mix(c,mix(vec3(l),a,.30)*.92,h);
 else if(f==5){float d=D-length(KJ_l.xyz);c=mix(c,kjKure(a)*1.15,h);c=mix(c,a*vec3(1.16,.96,.74),(1.-exp(-2.2*KJ_l.w/(d*d+.55)))*w*mix(.6,1.,KJ_q[i].z));}
 else if(f==13){float s=D-KJ_v.x;c=mix(c,vec3(.05,.055,.055)+l*vec3(.52,.52,.47),h)+vec3(1.,.83,.55)*(exp(-s*s/.20)*1.1+(s<0.?exp(s*.17)*.55:0.))*mix(.38,1.,smoothstep(1.,16.,KJ_v.x))*clamp(l*1.5+.05,0.,1.)*w*mix(.45,1.,KJ_q[i].z);}
 else if(f==14)c=mix(c,kikai(a,.55*exp(-pow((fract(D*16.)-.5)/.13,2.)),0.),w*mix(.35,1.,KJ_q[i].z));
 else if(f>=9&&f<=11)c=mix(c,mix(vec3(l),a,.6)*.88,h);}return c;}
`;
/* 景色の式。FS の main の前に入れる（A・DA・uvOf・dOf・zOf・smp・haha 以外の名は kj で始まる） */
const KGL = `
uniform vec4 KJ_g,KJ_p;uniform int KJ_i;uniform vec3 KJ_e,KJ_s;uniform vec2 KJ_k;
/* KJ_g＝地面（傾き x,y・目から下の高さ）、w＝道の上の m。KJ_p＝道のまん中（目から x,y）と向き、KJ_e＝目の位置、KJ_s＝影の伸びる向き（xy）と海の高さ（z）、KJ_k＝風の向き、KJ_i＝いま描いている一人 */
float kjh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float kjn(vec2 p){vec2 i=floor(p),f=p-i;f*=f*(3.-2.*f);return mix(mix(kjh(i),kjh(i+vec2(1.,0.)),f.x),mix(kjh(i+vec2(0.,1.)),kjh(i+1.),f.x),f.y);}
float kjha(vec3 a){return smoothstep(.022,.085,a.g-a.b)*smoothstep(.92,1.05,a.g/(a.r+.012))*smoothstep(.02,.10,a.g);}
/* その向きの、画の色と距離。歩くあいだは画面の外を読めないので、x＝読めた分 */
vec4 kjM(vec3 d,float l){if(walk<.5)return vec4(textureLod(A,uvOf(d,yA),l).rgb,1.);vec3 w=d*R;vec2 p=vec2(w.x/tn.x,w.z/tn.y)/max(w.y,.05);float m=max(abs(p.x),abs(p.y));p=clamp(p,-.995,.995)*.5+.5;return vec4(texture(A,p).rgb,(1.-smoothstep(.94,1.,m))*step(.05,w.y));}
float kjD(vec3 d){if(walk<.5)return dOf(DA,uvOf(d,yA)).x;vec3 w=d*R;vec2 p=clamp(vec2(w.x/tn.x,w.z/tn.y)/max(w.y,.05),-.99,.99)*.5+.5;return zOf(texture(DA,p));}
/* 少し横を見た色（o＝角度）。まわりの平均にも使う */
vec3 kjO(vec2 ua,vec2 fc,vec2 o){return walk<.5?textureLod(A,ua+vec2(o.x,-o.y)*vec2(.5,1.)/PI,1.).rgb:texture(A,fc+o*.5/tn).rgb;}
/* 読む前に、見る所をずらす：風にゆれる葉、ふるえる幹 */
void kjYure(vec3 r,inout vec2 ua,inout vec2 fc){float d=walk<.5?dOf(DA,ua).x:zOf(texture(DA,fc));if(d>90.)return;vec3 P=r*d,W=P+KJ_e;vec2 o=vec2(0.);
 {int i=KJ_i,f=FX;float w=kjW(i,length(P-KJ_c[i].xyz))*KJ_q[i].y;if(w<.01)return;float h=P.z-KJ_g.z-dot(P.xy,KJ_g.xy);
  if(f==12){float a=dot(W.xy,KJ_k),n=max(kjha(kjO(ua,fc,vec2(0.))),kjha(kjO(ua,fc,vec2(.006,0.))));o+=w*n*smoothstep(.1,.6,h)*vec2(kjn(vec2(a*.8-KJ_v.z*1.5,h*1.3))-.5,(kjn(vec2(a*1.6-KJ_v.z*2.1,h*2.+9.))-.5)*.5)*.016*min(1.,5./d);}
  else{float p=fract(h*.17-KJ_v.z*.30+kjn(W.xy*.45)*1.6);o.x+=w*smoothstep(.1,.5,h)*exp(-pow((p-.5)*6.,2.))*sin(h*34.-KJ_v.z*26.)*.0030*min(1.,5./d);}}
 ua+=vec2(o.x,-o.y)*vec2(.5,1.)/PI;fc+=o*.5/tn;}
/* 日なたの分：明るさと、赤みから */
float kjHi(vec3 a){return smoothstep(.0,1.,(kjL(a)-.38)*3.2+(a.r-a.b)*2.0+.5);}
/* その子の世界の重み。見つけた物のまわりでは、その子の世界が先 */
float kjG(int i,vec3 P,float sa){return kjW(i,length(P-KJ_c[i].xyz))*KJ_q[i].y*(KJ_q[i].w<1.5?1.-sa:1.);}
vec3 kanji(vec3 c,vec3 a,vec3 r,vec2 ua,vec2 fc,float dc,float so,float ho,float kjy_){
 float dist=dc,D=min(dc,90.),l=kjL(a),ha=kjha(a);so*=1.-ha;float T=KJ_v.z,sa=0.,w_=0.;vec3 P=r*D,W=P+KJ_e;const vec3 KI=vec3(1.,.86,.60);
 float h=P.z-KJ_g.z-dot(P.xy,KJ_g.xy),y=kjy_*(1.-so);
 /* 地面の模様は、距離の画の粗さが出ないように、平らな地面との交わりで描く */
 if(y>.01){float t=KJ_g.z/min(r.z-dot(KJ_g.xy,r.xy),-.004);if(t<90.&&abs(t-D)<.45*D){P=r*t;W=P+KJ_e;D=t;}}
 float umi=1.-smoothstep(.02,.14+.01*D,P.z-KJ_s.z);for(int i=0;i<KJ_n;i++)if(KJ_q[i].w>1.5)sa=max(sa,kjW(i,length(P-KJ_c[i].xyz))*KJ_q[i].y);
 /* 広がっていく先は、うすい光の波。どの子を足しても、押した所から世界が替わるのが分かる */
 {int i=KJ_i;float t=KJ_q[i].w,e=KJ_c[i].w,b=0.,q=length(P-KJ_c[i].xyz);if(t==1.&&e<50.&&KJ_q[i].z<.2){float x=(e-log(clamp(q,.3,90.)))*2.4;b=exp(-x*x)*smoothstep(-2.6,-.8,e)*(1.-smoothstep(3.,4.3,e));}else if(t>1.5){float x=(q-e*.80)/(e*.16+.02);b=exp(-x*x)*.55;}w_+=b*KJ_q[i].y;}
 /* 地 */
 {int i=KJ_i,f=FX;float g=kjG(i,P,sa)*KJ_q[i].z;vec3 k=a;
  if(f==1)k=kjBee(a,so,ha);
  else if(f==2)k=kjInu(a);
  else if(f==3)k=mix(mix(vec3(l),a,.34)*vec3(.84,.77,.78),mix(vec3(l),a,.4)*vec3(.70,.66,.73),so);
  else if(f==4){float s=kjHi(a);k=mix(mix(vec3(l),a,.55)*vec3(.58,.66,.90),a*vec3(1.06,.99,.86)+vec3(.03,.02,.0),s);k=mix(k,a*vec3(.86,.93,1.02),so);}
  else if(f==5)k=mix(kjKure(a),mix(vec3(l),a,.5)*vec3(.56,.55,.64),so);
  else if(f==6)k=mix(vec3(l),a,.72)*mix(vec3(.91,.97,1.05),vec3(1.11,.985,.85),.5+.5*sin(T*.55+dot(r.xy,KJ_k)*1.6));
  else if(f==7)k=mix(mix(vec3(l),a,.74)*vec3(.74,.79,.84),vec3(.60,.66,.71),.20*smoothstep(14.,90.,D)*(1.-so));
  else if(f==8)k=mix(mix(vec3(l),a,.42)*vec3(1.04,1.01,.94)*.92,mix(vec3(l),a,.5),so);
  else if(f>=9&&f<=11)k=mix(vec3(l),a,.50)*vec3(.70,.71,.74);
  else if(f==12)k=mix(vec3(l),a,.70)*vec3(.80,.83,.86);
  else if(f==15)k=mix(vec3(l),a,.62)*vec3(1.,.985,.95)*.94;
  else if(f==13)k=vec3(.045,.053,.058)+l*vec3(.30,.33,.335);
  else if(f==14)k=mix(a,vec3(l)*vec3(.94,1.,1.02),.5)*mix(.66,.92,so);
  c=mix(c,k,g);}
 /* もの */
 {int i=KJ_i,f=FX;float g=kjG(i,P,sa),m=KJ_q[i].z;
  if(f==1){if(m<.99){float rd=smoothstep(.05,.20,a.r-max(a.g*1.08,a.b));c=mix(c,mix(c*vec3(.22,.26,.36),mix(c,c*vec3(.78,.72,1.18)+vec3(.03,.0,.10),so),so),g*(1.-m)*max(max(rd,so*.55),0.));c*=mix(vec3(1.),vec3(1.20,.90,.66),ha*(1.-so)*g*(1.-m));}}
  else if(f==2||f==9){/* 地面に残った跡。道の向きに沿って続く帯 */
   vec2 q=P.xy-KJ_p.xy;float z=dot(q,KJ_p.zw),x=q.x*KJ_p.w-q.y*KJ_p.z,b=0.;float Z=z+KJ_g.w;x+=.16*sin(Z*.7);
   if(y>.01){if(f==2){for(int j=0;j<3;j++){float e=float(j),v=x-(e-1.)*.62-.20*sin(Z*.45+e*2.1);b+=exp(-v*v*(5.+3.*e))*smoothstep(.30,.80,kjn(vec2(x*3.+e*7.,Z*1.3-T*(.30+.12*e)))*.65+kjn(vec2(x*8.,Z*3.4-T*.7+e*3.))*.35);}
     c+=(1.-c*.7)*vec3(1.,.66,.20)*b*y*g*.72*smoothstep(26.,5.,D);}
    else{for(int j=0;j<4;j++){float e=float(j),v=x-(e-1.5)*.42-.55*sin(Z*.13+e*1.9)*smoothstep(0.,8.,abs(z));float f_=fract(Z*1.55+e*.37),s_=v-(fract(floor(Z*1.55+e*.37)*.5)>.2?.07:-.07);b+=exp(-v*v*14.)*.34+exp(-s_*s_*420.-(f_-.5)*(f_-.5)*26.)*.62*smoothstep(12.,4.,D)*(.35+.65*smoothstep(.45,.75,kjn(vec2(e*9.,Z*.35-T*.9))));}b=min(b+exp(-x*x*.9)*.22,1.);c+=(1.-c*.75)*vec3(1.,.90,.74)*b*y*g*.52*smoothstep(34.,6.,D);}}}
  else if(f==3){float k=0.;for(int j=0;j<6;j++){float t=float(j)*1.047+.4;k+=kjha(kjO(ua,fc,vec2(cos(t),sin(t))*.020));}k/=6.;k*=smoothstep(.22,.60,k)*(1.-.7*y);float e=ha*(1.-so)*(1.-.35*y);c=mix(c,vec3(1.,.84,.79)*(.30+l*1.45),e*g*.92);c+=(1.-c*.6)*vec3(.80,.24,.26)*k*(1.-e*.6)*(1.-so*.5)*.34*(.85+.15*sin(T*1.1+W.x))*g;}
  else if(f==4){/* 日なたには光がたまり、影の向きに沿って流れる */float s=kjHi(a)*(1.-so),x=dot(W.xy,vec2(KJ_s.y,-KJ_s.x)),z=dot(W.xy,KJ_s.xy);float n=kjn(vec2(x*7.,z*.55-T*.35))*.6+kjn(vec2(x*19.,z*1.1-T*.5))*.4;c=mix(c,c*mix(vec3(.80,.85,1.),vec3(1.),s),g*(1.-m)*(1.-so)*.8);c+=vec3(1.,.80,.44)*s*(y*smoothstep(.42,.80,n)*.30*smoothstep(40.,8.,D)+.06)*g;}
  else if(f==5){vec3 e=KJ_l.xyz-P;float d=dot(e,e),E=KJ_l.w/(d+.40),q=acos(clamp(dot(r,normalize(KJ_l.xyz)),-1.,1.));c*=1.-vec3(.30,.27,.16)*g*(1.-m)*(1.-.6*so);c=mix(c,a*vec3(1.26,.95,.60)*mix(1.12,1.,m),(1.-exp(-E*2.4))*(1.-so)*g*mix(.9,1.,m));c+=vec3(1.,.70,.38)*(.20*exp(-q*q/.0030)+.05/(1.+q*q*160.))*KJ_l.w*step(length(KJ_l.xyz)*.9,dist+.6)*g;}
  else if(f==6){/* 長く見つづけた時の景色：葉と雲は流れ、石と建物は残る。雲の影が、はやく渡る */float hs=0.;if(y<.99){vec3 s=vec3(0.);for(int j=0;j<7;j++)s+=kjO(ua,fc,vec2(cos(float(j)*2.4),sin(float(j)*2.4))*.0040*sqrt(float(j)));s/=7.;/* 葉かどうかは、ならした色で決める（一点の色だと、画の升目が出る） */hs=kjha(s)*(1.-y);c=mix(c,mix(s,mix(vec3(kjL(s)),s,.72)*mix(vec3(.91,.97,1.05),vec3(1.11,.985,.85),.5+.5*sin(T*.55+dot(r.xy,KJ_k)*1.6)),m),hs*g);}
   /* 雲の影は、向きと平らな地面だけで決める（距離の画を使うと、葉の一枚ごとに飛んで升目が出る）。遠くと空は、向きだけの大きな明暗へつなぐ */float E=min(KJ_g.z/min(r.z-dot(KJ_g.xy,r.xy),-.004),60.);vec2 V=KJ_e.xy+r.xy*E;float k=kjn(V*.10+KJ_k*-T*.62)*.7+kjn(V*.27-KJ_k*T*1.1)*.3;c*=mix(1.,mix(.52,1.14,smoothstep(.38,.58,k)),g*.85*smoothstep(38.,10.,E));k=kjn(vec2(dot(r.xy,vec2(.8,.6)),r.z*1.3+dot(r.xy,vec2(-.5,.7))*.5)*1.7-T*vec2(.16,.03));c*=mix(1.,mix(.76,1.08,smoothstep(.25,.75,k)),g*smoothstep(10.,38.,E));}
  else if(f==15){/* 石の時間：葉も空も、またたく間に過ぎる淡いもの。動かない石と地面だけが、目地や粒までくっきり残る */
   float hi_=max(a.r,max(a.g,a.b)),st=(1.-ha)*(1.-so)*smoothstep(.42,.16,(hi_-min(a.r,min(a.g,a.b)))/(hi_+.06));vec3 v=vec3(0.);for(int j=0;j<6;j++){float t=float(j)*1.047;v+=kjO(ua,fc,vec2(cos(t),sin(t))*.0075);}v/=6.;
   float n=kjn(vec2(W.x+W.y*.6,W.z*5.+W.x*.3)*1.7)*.6+kjn(vec2(W.x-W.y,W.y+W.z*2.)*4.3)*.4;vec3 k=c*(1.+clamp((l-kjL(v))*3.2,-.22,.20))*mix(vec3(.95,.97,1.),vec3(1.08,1.01,.91),smoothstep(.30,.70,n));c=mix(c,k,st*g*smoothstep(60.,14.,D)*mix(.85,1.,m));
   float u=.5+.5*sin(T*.9+kjn(W.xy*.3)*6.);c=mix(c,vec3(l*.55+.36)*vec3(1.,.985,.95),max(ha*(1.-so),0.)*g*(.50+.25*u));}
  else if(f==7){/* 地面の水：ぬれた面と水たまりに空と町が映り、低いほうへ流れる */
   if(y>.01){vec2 q=W.xy;float n=kjn(q*.50)*.62+kjn(q*1.6+7.)*.38,b=max(smoothstep(.45,.55,n),umi),e=0.;vec2 o=vec2(0.);for(int j=0;j<2;j++){vec2 gg=q*(2.6+float(j)*1.3)+float(j)*3.7,cc=floor(gg);float ra=kjh(cc+float(j)*17.),t=fract(T*(.40+.2*ra)+ra);vec2 v=fract(gg)-vec2(.3+.4*kjh(cc+5.),.3+.4*kjh(cc+9.));float L=length(v),x=exp(-pow((L-t*.42)*22.,2.))*(1.-t)*(1.-t)*step(.62,ra);e+=x;o+=v/(L+1e-3)*x;}
    float np=smoothstep(30.,5.,D);vec3 nn=normalize(vec3((o*.10+(vec2(kjn(q*7.+T*.7),kjn(q*7.-T*.6+5.))-.5)*mix(.13,.035,b))*np,1.)),v=reflect(r,nn);v.z=abs(v.z)+.01;v=normalize(v);float t=clamp(kjD(v)-D,.4,60.);vec4 u=kjM(normalize(P+v*t),mix(3.5,1.,b));float fr=mix(.16,.92,pow(1.-clamp(-r.z,0.,1.),2.6))*mix(.45,1.,b);
    vec2 lo=P.xy-KJ_p.xy,q2=vec2(abs(lo.x*KJ_p.w-lo.y*KJ_p.z),dot(lo,KJ_p.zw)+KJ_g.w),fl=normalize(vec2(.022,-dot(KJ_g.xy,KJ_p.zw)));float ax=dot(q2,vec2(fl.y,-fl.x)),az=dot(q2,fl),s=kjn(vec2(ax*9.,az*.9-T*1.1))*.6+kjn(vec2(ax*21.,az*1.6-T*1.7))*.4;
    vec3 x=mix(c,c*mix(.66,.46,b),1.);x=mix(x,u.rgb*vec3(.90,.95,1.),fr*u.a);x+=vec3(.92,.96,1.)*(e*.16*smoothstep(12.,3.,D)+smoothstep(.62,.90,s)*.07*np*(1.-b*.5));c=mix(c,x,y*g*(1.-.75*umi)*smoothstep(80.,45.,D));}
   else{float s=kjn(vec2((W.x+W.y)*6.,W.z*.7+T*.9));c+=vec3(.85,.92,1.)*smoothstep(.72,.95,s)*.10*(1.-so)*(1.-ha)*smoothstep(22.,6.,D)*g;}}
  else if(f==8){/* 日の当たらない低い所に、しめりけと、苔の色 */float s=1.-kjHi(a),lo=1.-smoothstep(.10,1.5,h),x=abs(dot(P.xy-KJ_p.xy,vec2(KJ_p.w,-KJ_p.z))),q=kjn(W.xy*1.3+W.z*1.7)*.6+kjn(W.xy*4.7-W.z*3.1)*.4,e=smoothstep(.46,.80,q+.26*s-.13*y+.12*smoothstep(.8,2.4,x))*mix(s,1.,.20*smoothstep(.46,.72,q))*lo*(1.-umi)*(1.-so);float z=kjn(vec2(W.x+W.z*.7,W.y-W.z*.4)*34.)*.5+kjn(vec2(W.x+W.z,W.y+W.z)*71.)*.5;c*=1.-.28*s*lo*(1.-so)*g;vec3 k=mix(vec3(.07,.10,.045),vec3(.44,.52,.26),clamp(l*1.35+(z-.5)*.6*smoothstep(12.,2.,D),0.,1.));c=mix(c,k,e*g*.70*smoothstep(26.,6.,D));}
  else if(f==10||f==11){float v=smoothstep(.12,.45,h)*(1.-so)*(f==11?smoothstep(90.,30.,D):smoothstep(40.,10.,D)),q,s;if(f==10){q=fract(h*.17-T*.30+kjn(W.xy*.45)*1.6);s=pow(.5+.5*sin(h*34.-T*26.),3.);float e=exp(-pow((q-.5)*6.,2.));c+=(1.-c*.6)*KI*v*e*(.20+.62*s*smoothstep(26.,7.,D))*(.45+l*1.1)*g;vec2 b=P.xy-KJ_l.xy;float R_=length(b);c+=(1.-c*.6)*KI*y*pow(.5+.5*sin(R_*9.-T*9.),4.)*exp(-R_*.55)*.26*g;}
   else{s=(W.x*.8+W.y*.6)*5.;float z=smoothstep(10.,40.,D);q=mix(kjn(vec2(s*2.2,h*.55+T*.75))*.6+kjn(vec2(s*5.,h*.9+T*1.1))*.4,kjn(vec2(s*.35,h*.13+T*.45))*.6+kjn(vec2(s*.9,h*.22+T*.7))*.4,z);c+=(1.-c*.6)*vec3(1.,.90,.72)*v*smoothstep(.58,.82,q)*.55*(.4+l)*g;float x=smoothstep(.7,.0,h)*(1.-y)*(1.-so)*smoothstep(60.,20.,D);c+=(1.-c)*vec3(1.,.86,.6)*x*.34*g;vec2 b=P.xy-KJ_l.xy;float R_=length(b);c+=(1.-c*.6)*KI*y*pow(.5+.5*sin(R_*8.+T*4.),4.)*exp(-R_*.8)*.24*g;}}
  else if(f==12){/* 風：高さのちがう五つの層を、道なりに流れる線。物の手前だけ */float n=0.;for(int j=0;j<4;j++){if(r.z>.24)break;float e=float(j),z=KJ_g.z+.22+e*e*.16+e*.30;if(abs(r.z)<.004)break;float t=z/r.z;if(t<.7||t>34.)continue;vec2 q=r.xy*t+KJ_e.xy;float u=dot(q,KJ_k),s=dot(q,vec2(KJ_k.y,-KJ_k.x));z+=.16*sin(u*.55+e*2.+s*.7);t=z/r.z;if(t<.7||t>D)continue;q=r.xy*t+KJ_e.xy;u=dot(q,KJ_k);s=dot(q,vec2(KJ_k.y,-KJ_k.x))+.30*sin(u*.32+e*1.7);float la=s*1.5+e*.37,li=floor(la),ra=kjh(vec2(li,e*7.+3.)),x=fract(u*(.07+.05*ra)-T*(.42+.30*ra)+ra),px=max(.035,t*tn.y/res.y*3.2/max(abs(r.z),.06)*.35);n+=smoothstep(px*1.5+.03,0.,abs(fract(la)-.5))*smoothstep(0.,.75,x)*smoothstep(1.,.90,x)*step(.52,ra)*smoothstep(24.,6.,t)*smoothstep(0.,.8,D-t)*smoothstep(1.2,3.2,t);}c+=(1.-c*.75)*vec3(1.,.98,.92)*min(n,1.)*.46*(1.-smoothstep(.07,.24,r.z))*g;}
  else if(f==13){float e=clamp(l*1.9+.10,0.,1.);vec2 sz=vec2(textureSize(DA,0)),un=ua*sz-.5,q0=floor(un+.5);vec3 su=vec3(0.),at=su;float s0=0.,s1=0.;for(int j=0;j<9;j++){vec2 t=q0+vec2(float(j%3)-1.,float(j/3)-1.),of=t-un;float dd=walk<.5?dOf(DA,(t+.5)/sz).x:dist,q=exp(-dot(of,of)*1.5),s=dd-KJ_v.x;s0+=q;if(dd>900.){s1+=q;continue;}float ri=exp(-s*s/.20)*1.2+(s<0.?exp(s*.17)*.62:0.);at+=mix(vec3(.62,.55,.42),vec3(.48,.50,.47),smoothstep(3.,26.,dd))*max(smoothstep(0.,3.,KJ_v.x-min(dd,72.)),KJ_v.y)/(1.+dd*.012)*q;su+=mix(vec3(1.,.83,.55),vec3(.86,.88,.80),smoothstep(3.,26.,dd))*ri*q;if(walk>.5)break;}
   su*=mix(.38,1.,smoothstep(1.,16.,KJ_v.x));vec3 k=(su/s0*e*mix(.50,.74,m)+at/s0*sqrt(l+.004)*.62*m)*(1.-smoothstep(0.,.15,s1/s0)*smoothstep(-.01,.06,a.b-a.r))*(1.-so);c+=(1.-c*mix(.8,0.,m))*k*g;}
  else if(f==14){float t_=smoothstep(.2,.6,y),e=dc>390.?0.:tosen(mix(dc,D,t_))*mix(ho,1.,t_)*(1.-smoothstep(-.075,-.03,r.z));c+=(vec3(1.,.93,.78)-c)*e*.85*g;}}
 c+=(1.-c*.7)*KI*w_*.24*(1.-so);if(KJ_n>2){/* 三つ重ねた時の白とびを、やわらかく抑える */vec3 t=max(c-.74,0.);c-=t*.22;}return c;}
`;

/* ---------- 描く順 ----------
   景色は、いつもの式で一度だけ描く（色＝C0、距離・空・ふち＝M0、地面の分＝C0 の a）。そのあと、感じ方を一人ずつ、小さな式で上から重ねる。
   一人の式は、その子の分だけなので軽く、何人ふえても、描く重さは「いま重ねている人数」だけで決まる。式は裏で組んでおき、できた子から入れる */
const MAEOKI = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;in vec2 v;layout(location=0) out vec4 o;
uniform sampler2D A,DA,C0,M0,C1;uniform mat3 R;uniform vec2 tn,res;uniform float yA,walk,KJ_o;const float PI=3.14159265;
vec2 uvOf(vec3 d,float y){float a=atan(-d.x,d.y)-y;return vec2(fract(.5-a/(2.*PI)),.5-asin(clamp(d.z,-1.,1.))/PI);}
vec2 dOf(sampler2D D,vec2 u){ivec2 s=textureSize(D,0);ivec2 q=ivec2(fract(u.x)*float(s.x),clamp(u.y,0.,.9999)*float(s.y));vec3 c=texelFetch(D,q,0).rgb*255.;float e=(c.r*256.+c.g)/65534.;return vec2(e>1.?4000.:.005*exp(e*11.28978),floor(c.b/16.+.5));}
float zOf(vec4 q){return .005*exp((q.r*256.+q.g)*255./65534.*11.28978);}
`, OWARI = `void main(){vec3 r=normalize(R*vec3(v.x*tn.x,1.,v.y*tn.y));vec2 fc=v*.5+.5,ua=uvOf(r,yA);
#ifdef YURE
 kjYure(r,ua,fc);
#endif
 vec4 q=texelFetch(M0,ivec2(clamp(fc,0.,.99999)*res),0),b=texture(C0,fc);float d=zOf(q);
 vec3 c=kanji(texture(C1,fc).rgb,b.rgb,r,ua,fc,d>390.?4000.:d,q.b,q.a,b.a);o=vec4(c*mix(1.,1.-.13*dot(v,v)*.5,KJ_o),1.);}`;
/* f の子の分だけを残す */
const hitori = (t, f) => t.replace(/f>=9&&f<=11/g, f >= 9 && f <= 11 ? 'true' : 'false').replace(/\bf==(\d+)/g, (m, n) => +n === f ? 'true' : 'false');
export function egaki(gl, VS, COLOR, S) { const P = new Map(), X = gl.getExtension('KHR_parallel_shader_compile'), kotae = COLOR.match(/float tosen[\s\S]*?\n(?=\/\*)/)[0], B = [0, 1, 2].map(() => ({})); let sz = '', ima = null, KS = null, t0 = 0;
  const LK = KLOOK.slice(0, KLOOK.indexOf('vec3 kanLook'));
  function hajimeru(f) { const p = gl.createProgram(), s = []; for (const [t, c] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, MAEOKI.replace('\nprec', `\n#define FX ${f}\n${f === 10 || f === 12 ? '#define YURE\n' : ''}prec`) + kotae + LK + hitori(KGL, f) + OWARI]]) { const x = gl.createShader(t); gl.shaderSource(x, c); gl.compileShader(x); gl.attachShader(p, x); s.push(x); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); P.set(f, ima = { f, p, s, u: {}, ok: 0, t: performance.now() }); }
  function owaru(q) { ima = null; if (!gl.getProgramParameter(q.p, gl.LINK_STATUS)) { q.ok = -1; console.warn(q.f, q.s.map(x => gl.getShaderInfoLog(x)).join('')); return; } q.s.forEach(x => gl.deleteShader(x)); gl.useProgram(q.p);
    for (let i = 0, n = gl.getProgramParameter(q.p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(q.p, i).name; q.u[a.replace('[0]', '')] = gl.getUniformLocation(q.p, a); } for (const [n, i] of [['A', 0], ['DA', 2], ['C0', 1], ['M0', 3], ['C1', 4]]) if (q.u[n]) gl.uniform1i(q.u[n], i);
    gl.bindFramebuffer(gl.FRAMEBUFFER, B[1].f); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, 1, 1); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); q.ok = 1; q.ta = performance.now(); q.ka = q.ta - q.t; }
  function heya(W, H) { if (sz === W + 'x' + H) return; sz = W + 'x' + H; const T = l => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, W, H); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, l], [gl.TEXTURE_MAG_FILTER, l], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
    B.forEach((b, i) => { for (const k of ['c', 'm']) b[k] && gl.deleteTexture(b[k]); b.f ||= gl.createFramebuffer(); b.c = T(gl.LINEAR); gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, b.c, 0); if (!i) { b.m = T(gl.NEAREST); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, b.m, 0); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); } }); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
  const E = { P, ok: f => P.get(f)?.ok > 0, get nokori() { return ima ? 1 : 0; },
    /* 一こまに一つだけ、組み上がりを確かめるか、次を組み始める。L＝いま要る順 */
    kumu(W, H, L) { heya(W, H); if (ima) { if (!X || gl.getProgramParameter(ima.p, X.COMPLETION_STATUS_KHR)) owaru(ima); else return; } if (S.frames < 4) return; const n = performance.now(); let i = 0; for (const f of L) { if (f && !P.has(f)) { if (i >= L.ima && (S.tr || n - t0 < 700)) return; t0 = n; return hajimeru(f); } i++; } },
    /* 景色を、画の外の置き場へ描く用意。感じ方がなければ false（いつもどおり、画面へ） */
    mae(U, ks, W, H) { KS = ks; const on = ks.n > 0; gl.uniform1f(U.KJ_f, on ? 1 : 0); gl.uniform1f(U.KJ_d, ks.inu); if (!on) return false; gl.uniform4f(U.KJ_g, ...ks.g); gl.bindFramebuffer(gl.FRAMEBUFFER, B[0].f); gl.viewport(0, 0, W, H); return true; },
    ato(R, t, W, H, y, walk) { const put = (u, x) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, x); }, n = KS.n; put(1, B[0].c); put(3, B[0].m); let mae = B[0].c;
      for (let j = 0; j < n; j++) { const i = KS.jun[j], q = P.get(KS.f(i)), u = q.u, last = j === n - 1, to = B[1 + j % 2]; put(4, mae); gl.bindFramebuffer(gl.FRAMEBUFFER, last ? null : to.f); gl.useProgram(q.p); gl.uniformMatrix3fv(u.R, false, R); gl.uniform2f(u.tn, t[0], t[1]); gl.uniform2f(u.res, W, H); gl.uniform1f(u.yA, y); gl.uniform1f(u.walk, walk); gl.uniform1f(u.KJ_o, last ? 1 : 0); gl.uniform1i(u.KJ_i, i); KS.set(gl, u); gl.drawArrays(gl.TRIANGLES, 0, 3); mae = to.c; } gl.bindFramebuffer(gl.FRAMEBUFFER, null); } };
  return E; }

/* ---------- 重ね方 ----------
   案内（moto）は、道を歩くほど、足もとから遠くへ、次の子の世界に替わる。足した子（tasu）は、その子のいる所から 1.2 秒で広がり、外すと、そこへ戻る。
   S.kan.saki＝{ k, p:[x,y,z], r, u } … だれかが見つけた物。そのまわり r（m）だけが、その子 k の世界になる（u＝0〜1、無ければ 1。null にすると閉じる）。
   S.kan.toji＝true のあいだは、いつもの景色。false にすると、案内のいる所から、その子の世界がひらく */
const FA = -1.9, FB = 5.3, kagi = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a))), saki = v => v >= 1 ? 99 : FA + (FB - FA) * v, yaku = t => 1 - (1 - t) ** 1.6;
export function kasane(S, { MI, RM, michi, old, eg }) { const dk = f => !eg || eg.ok(FXI[f]);
  S.kan = Object.assign(S.kan || {}, { moto: null, tasu: [], saki: null, toji: false, ...S.kan }); const T = new Map(); let at_ = null, mo_ = { k: null, t: 1 }, H = S.kan.toji ? 0 : 1, wave = -1, nokori = 0, G = null, mae = null;
  const C = new Float32Array(20), Q = new Float32Array(20), V = [0, 0, 0, 0], L_ = [0, 0, 0, 0], g = [0, 0, -1.5, 0], p = [0, 0, 0, 1], e = [0, 0, 0], kz = [0, 1], ks = [0, 1, -1e4]; let n = 0; const JU = [];
  /* 道の区切り：だれの世界が、どこから始まるか。昔の町が出る区切り（fx が mukashi）は、画がある間、次の子の世界と入れ替わるまで続ける */
  const ST = MI && MI.map((s, i) => ({ k: s.k, a: s.fx && s.fx[0] !== 'mukashi' ? s.fx[1] : s.d, r: s.fx?.[3] || 5, mu: s.fx?.[0] === 'mukashi', fx: KAN[s.k]?.fx, h: s.fx?.[0] !== 'mukashi' ? 1 : s.k === 'akari' ? 0 : .3 })); if (ST) ST.forEach((s, i) => { const z = ST[i + 1]; if (z) s.r = Math.min(s.r, (z.a - s.a) * .45); });
  if (ST) ST.forEach((s, i) => { const z = ST[i + 1]; if (s.mu && z && old(MI[i].fx[1], z.a + z.r)) { MI[i].fx[2] = z.a + z.r; MI[i].fx[3] = z.r; } });
  /* その子のいる所。案内の見えている方（画面の中）にいる、近い子を選ぶ。いなければ、案内の足もと */
  const koko = k => { let b = null, m = 14; const x = G ? G[0] - e[0] : 0, y = G ? G[1] - e[1] : 1, l = Math.hypot(x, y) || 1; for (const q of S.mure?.P || []) if ((q.n ?? q.k) === k && q.p) { const a = q.p[0] - e[0], c = q.p[1] - e[1], d = Math.hypot(a, c); if (d < m && d > 1.2 && (a * x + c * y) / d / l > .80) { m = d; b = q.p; } } return b ? [b[0], b[1], b[2] + .15] : G; };
  return S.kb = { get wave() { return wave; }, get hiraki() { return H; }, get akari() { const q = T.get('akari'); return q ? q.t : 0; }, saki: t => saki(yaku(t)), get inu() { for (let i = 0; i < n; i++) if (Q[i * 4] === 2 && Q[i * 4 + 3] === 1) return Q[i * 4 + 1] * Q[i * 4 + 2]; return 0; },
    /* c＝{ d 道の上の m, i 案内の番号, on ひらいているか, E 目の位置, ko 案内の足もと, dir 道の向き, z 目の下の地面, sun 影の向き, umi 海の高さ（目から）, guide, koe 声を鳴らす } */
    step(dt, now, c) {
      const K = S.kan, A = []; e[0] = c.E[0]; e[1] = c.E[1]; e[2] = c.E[2]; G = c.ko ? [c.ko[0], c.ko[1], c.ko[2] + .2] : null; const moto = MI ? MI[c.i].k : c.guide; if (moto && K.moto !== moto) K.moto = moto;
      const ake = c.on && !K.toji; H = Math.max(0, Math.min(1, H + (ake ? H > 0 || dk(KAN[moto]?.fx) ? dt / 1.3 : 0 : -dt / .5))); const me = [0, 0, 0], rel = q => q ? [q[0] - e[0], q[1] - e[1], q[2] - e[2]] : me;
      if (ST && H > 0) { let j = 0; while (j < ST.length - 1 && c.d >= ST[j + 1].a) j++; const s = ST[j], o = ST[j - 1], v = j ? kagi(c.d, s.a, s.a + s.r) : 1; if (H < 1) A.push([s.fx, rel(G), saki(yaku(H)), 1, s.h, 1]); else { if (v < 1 && o) A.push([o.fx, me, saki(v), 1, o.h, -1]); A.push([s.fx, me, saki(v), 1, s.h, 1]); } }
      else if (H > 0 && KAN[mo_.k || moto]) A.push([KAN[mo_.k || moto].fx, H < 1 ? rel(G) : me, saki(yaku(H)), 1, 1, 1]);
      /* 道の区切りがない町：案内が入れ替わったら、1.2 秒で、次の子の世界へ */
      if (!ST && K.moto) { if (mo_.k !== K.moto && (!mo_.k || dk(KAN[K.moto]?.fx))) mo_ = { k: K.moto, o: mo_.k, t: mo_.k ? 0 : 1 }; if (mo_.t < 1 && A.length) { mo_.t = Math.min(1, mo_.t + dt / 1.2); const v = saki(yaku(mo_.t)); A[0][2] = Math.min(A[0][2], v); if (KAN[mo_.o] && H === 1) A.unshift([KAN[mo_.o].fx, me, v, 1, 1, -1]); } }
      if (S.kb.moto) A.splice(0, 9, [KAN[S.kb.moto].fx, me, 99, 1, 1, 1]);   /* 確かめ用：S.kb.moto に子の名を入れると、その子の世界で全体を見る */
      const W = (Array.isArray(K.tasu) ? K.tasu : []).filter(k => KAN[k]).slice(-2), han = new Set(A.filter(q => q[0] && q[5] > 0).map(q => q[0]));
      for (const k of W) if (!T.has(k)) T.set(k, { t: 0, y: 1, c: koko(k) }); for (const [k, q] of T) { const iru = W.includes(k) && ake; if (!iru && q.iru) q.c = koko(k); q.iru = iru; q.t += iru ? dk(KAN[k].fx) ? dt / 1.2 : 0 : -dt / .9; if (q.t <= 0 && !W.includes(k)) { T.delete(k); continue; } q.t = Math.max(0, Math.min(1, q.t)); const f = KAN[k].fx, y = han.has(f) ? 0 : 1; q.y += Math.sign(y - q.y) * Math.min(Math.abs(y - q.y), dt * 3); }
      for (const [k, q] of [...T].slice(-3)) if (q.y > 0 && q.t > 0 && A.length < 4) A.push([KAN[k].fx, q.t < 1 ? rel(q.c) : me, saki(yaku(q.t)), q.y, 0, 1]);
      { const q = K.saki, u = q && KAN[q.k] && q.p && ake ? q.u ?? 1 : 0; if (u) mae = { ...mae, k: q.k, p: q.p, r: q.r || 1.6, v: mae?.k === q.k && mae.p === q.p ? mae.v : 0 }; if (mae) { if (u < mae.v || dk(KAN[mae.k].fx)) mae.v += Math.sign(u - mae.v) * Math.min(Math.abs(u - mae.v), dt / .7); if (mae.v <= 0 && !u) mae = null; else A.push([KAN[mae.k].fx, rel(mae.p), Math.max(.02, mae.r * yaku(mae.v)), 1, 1, 2]); } }
      const B = A.filter(q => q[0] && dk(q[0])).sort((a, b) => FXI[a[0]] - FXI[b[0]]).slice(0, 5); n = B.length; let koe_ = 0; B.forEach((q, i) => { const f = FXI[q[0]]; if (f === 13) koe_ = 1; C.set([...q[1], q[2]], i * 4); Q.set([f, q[3], q[4], q[5]], i * 4); });
      if (koe_) { if (wave < 0) { wave = 0; nokori = 0; c.koe?.(); } wave += dt * 15; if (wave > 72) nokori = 1; if (wave > 110) { wave = 0; c.koe?.(); } } else wave = -1;
      V[0] = wave < 0 ? 0 : wave; V[1] = nokori; V[2] = now / 1000 * (RM ? .12 : 1) % 3600; g[3] = c.d; g[2] = c.z; g[0] = g[1] = 0; p[0] = p[1] = 0; p[2] = -Math.sin(c.dir); p[3] = Math.cos(c.dir);
      const m = michi?.(c.d); if (m) { p[0] = m.p[0] - e[0]; p[1] = m.p[1] - e[1]; const v = michi(c.d + 9), x = v.p[0] - m.p[0], y = v.p[1] - m.p[1], l = Math.hypot(x, y); if (l > 2) { p[2] = x / l; p[3] = y / l; const s = Math.max(-.15, Math.min(.15, (v.z - m.z) / l)); g[0] = p[2] * s; g[1] = p[3] * s; } g[2] = m.z - e[2]; }
      const l = Math.hypot(...c.sun) || 1; ks[0] = c.sun[0] / l; ks[1] = c.sun[1] / l; ks[2] = c.umi ?? -1e4; if (c.kaze) { kz[0] = c.kaze[0]; kz[1] = c.kaze[1]; }
      let a = T.has('akari') ? koko('akari') : G; if (a && a !== G && Math.hypot(a[0] - e[0], a[1] - e[1]) > 9) a = G; if (a && at_) { const q = Math.min(1, dt * 3); a = at_ = at_.map((v, i) => v + (a[i] - v) * (Math.abs(a[i] - v) > 14 ? 1 : q)); } else at_ = a; const f = rel(a || [e[0], e[1] + 2, e[2] - 1]), y = 1 + .05 * Math.sin(now / 170) * Math.sin(now / 410); L_[0] = f[0]; L_[1] = f[1]; L_[2] = f[2] + .16; L_[3] = RM ? 1 : y;
      /* 描く順：地をもつ子（案内）が先、足した子があと。見つけた物は最後 */ JU.length = 0; for (let i = 0; i < n; i++) JU.push(i); JU.sort((a, b) => (Q[a * 4 + 3] === 2) - (Q[b * 4 + 3] === 2) || Q[b * 4 + 2] - Q[a * 4 + 2] || a - b);
      return n; },
    /* これから要る式の番号を、近い順に：いまの子・足した子・見つけた子・道の先の二人・まわりにいる子・残り */
    iru(d) { const o = new Set(), t = k => { const f = FXI[KAN[k]?.fx]; f && o.add(f); }, K = S.kan; if (S.kb.moto) t(S.kb.moto); if (ST) { let j = 0; while (j < ST.length - 1 && d >= ST[j + 1].a) j++; t(ST[j].k); K.tasu?.forEach(t); K.saki && t(K.saki.k); ST[j + 1] && t(ST[j + 1].k); } t(K.moto); K.tasu?.forEach(t); K.saki && t(K.saki.k); o.ima = o.size; if (S.frames > 40) { const L = []; for (const q of S.mure?.P || []) if (q.p) { const m = Math.hypot(q.p[0] - e[0], q.p[1] - e[1]); if (m < 40) L.push([m, q.n ?? q.k]); } L.sort((a, b) => a[0] - b[0]).forEach(q => t(q[1])); if (S.frames > 240) Object.keys(KAN).forEach(t); } return o; },
    get n() { return n; }, get g() { return g; }, jun: JU, f: i => Q[i * 4],
    set(gl, u) { const w = k => u[k] ?? u[k + '[0]']; if (w('KJ_n') != null) gl.uniform1i(w('KJ_n'), n); else if (!w('KJ_q')) return; if (!n) return; gl.uniform4fv(w('KJ_c'), C); gl.uniform4fv(w('KJ_q'), Q); gl.uniform4f(w('KJ_v'), ...V); gl.uniform4f(w('KJ_l'), ...L_); if (!u.KJ_g) return; gl.uniform4f(u.KJ_g, ...g); gl.uniform4f(u.KJ_p, ...p); gl.uniform3f(u.KJ_e, ...e); gl.uniform3f(u.KJ_s, ...ks); gl.uniform2f(u.KJ_k, ...kz); },
    get T() { return T; }, get ima() { return [...Array(n)].map((_, i) => [Q[i * 4], +Q[i * 4 + 1].toFixed(2), Q[i * 4 + 2], +C[i * 4 + 3].toFixed(2)]); } };
}
