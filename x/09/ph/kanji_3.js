/* © mitsulab. こびっとの感じ方：表（KAN）と、その画の式（GLSL）と、重ね方。四つの町で共通。
   S.kan = { moto: k, tasu: [k, …] } … moto＝いま一緒に歩いている案内。tasu＝足した子。合わせて三つまで。
   名前・性格・感じ方は、十七人（こびっと図鑑）と、町の道の言葉（place.michi）にそろえる */
export const OTO_NA = { gt: 'ギター', vc: 'チェロ' };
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
  tane: { na: 'タネ', mi: 'いちばん小さい子', kan: '足もとの谷', fx: 'suki', iro: '#e4b43c', hito: '石のすきまが、谷みたい。', mie: '石のすきまが、深い谷みたい。小さなタネほど、芽を出すのに、光がいることが多いんだ。',
    kai: '北ヨーロッパの54種の草で調べると、タネが小さい種ほど、芽を出すのに光を必要とする傾向がありました。小さなタネには、石や土のすきまに光が届くかどうかが大事です。膝より下の、すきまと、そこに届く光を大きく見せています。',
    tane: 'Milberg P, Andersson L, Thompson K 2000, Seed Science Research 10: 99-104' },
  gen: { na: 'ゲン', mi: '大工の子', kan: '重さの通り道', fx: 'omo', iro: '#5f7fae', hito: '屋根の重さは、足もとへ。',
    kai: '木の家では、上からの重さを、柱や梁が受けもちます。屋根の重さは、柱をつたって地面へ届きます。どの柱が何を支えているか、建物の立ち方に気づきます。',
    tane: 'パナソニック 木造軸組の解説（鉛直荷重は柱や梁が負担） https://www2.panasonic.biz/jp/report/house/200906/pdf/125-p22_p23.pdf' },
  ishi: { na: 'イシ', mi: '石の子', kan: '石の長い時間', fx: 'ishi', iro: '#b9bab0', hito: '葉も空もうすれて、石がのこる。',
    kai: '石垣や敷石に使う花崗岩は、地下のマグマが、ゆっくり冷えて固まった石です。葉や雲が動くあいだも、石はそこにあります。町のなかで、長くとどまっている物に気づきます。',
    tane: '産総研 地質標本館 おすすめ標本ストーリー（稲田花崗岩） https://www.gsj.jp/Muse/story/src/story_014.pdf' },
  fushi: { na: 'フシ', mi: '木の節の長老', kan: '木をつたうふるえ', fx: 'furue', iro: '#b07a48', hito: '枝のゆれは、根もとまで来る。',
    kai: '草や木の上でくらす虫には、茎や枝をつたうふるえで、仲間を見つけるものがいます。葉をかむふるえや、風のゆれも、枝から幹へつたわります。立っている物が、どこまでつながっているかに気づきます。',
    tane: 'Čokl A, Virant-Doberlet M 2003, Annual Review of Entomology 48: 29-50／Appel HM, Cocroft RB 2014, Oecologia 175: 1257-1266' },
  kaze: { na: 'フウ', mi: '風の子', kan: '風の流れ', fx: 'kaze', iro: '#9cbdb9', hito: '葉がゆれたら、風の道だよ。',
    kai: '風は見えませんが、動かされた物は見えます。葉と小枝がたえず動いていれば、風力3、秒速およそ4〜5メートルです。どこで風が抜け、どこで止まるか、町の形が風を曲げていることに気づきます。',
    tane: 'US National Weather Service, Beaufort Wind Scale https://www.weather.gov/mfl/beaufort' },
  koke: { na: 'コケ', mi: '苔の子', kan: 'しめりけ', fx: 'koke', iro: '#7e9c6c', hito: '日かげは、しっとり緑だよ。',
    kai: 'コケは乾くと縮んで休み、雨や朝つゆでぬれると、体の表面から水を吸って、もとの姿に戻ります。日の当たらない、水の残る所が居場所です。壁の下や石のすきまの、乾きにくい所に気づきます。',
    tane: '兵庫県立人と自然の博物館 ひとはく新聞 https://www.hitohaku.jp/publication/newspaper/92-1-4.pdf' },
  toki: { na: 'トキ', mi: '時計の子', kan: '時の流れ', fx: 'toki', iro: '#c9a55a', hito: '動かないものだけが、のこる。',
    kai: '東京スカイツリーの展望台に精密な時計を置くと、地上の時計より、一日におよそ10億分の4秒だけ速く進みました。時の進みは、場所でもわずかに違います。流れていく物と、長くとどまる物の差に気づきます。',
    tane: 'Takamoto M et al. 2020, Nature Photonics 14: 411-415' },
  nae: { na: 'ナエ', mi: '若葉の子', kan: '葉がかえす光', fx: 'nae', iro: '#a8ba7e', hito: '葉っぱだけ、明るいでしょ。',
    kai: '葉は、人の目にはほとんど見えない遠赤色の光を、強くはね返します。植物の若い茎は、その光を受けて、かげになる前に背をのばす速さを上げました。町のどこに葉があるかが、ひと目で分かります。',
    tane: 'Ballaré CL, Scopel AL, Sánchez RA 1990, Science 247: 329-332' },
  megane: { na: 'メガネ', mi: '色を見くらべる子', kan: '似た色のちがい', fx: 'iro', iro: '#c99a4a', hito: 'おなじ灰色。ほんとに、おなじ？', mie: '灰色の道が、いろんな色。となりどうしの、ほんの少しのちがいを、広げて見てるんだ。',
    kai: '色を見分ける目の細胞は、人では三種類、多くの鳥では四種類です。野生のハチドリは、人には同じに見える色の違いを見分けました。ここでは、写真の中のわずかな色の差を大きく広げて、同じに見える色の違いを見せています。',
    tane: 'Stoddard MC et al. 2020, PNAS 117: 15112-15122' },
  mimi: { na: 'ミミ', mi: 'ふるえをきく子', kan: '葉のふるえ', fx: 'hafuru', iro: '#e0b98a', hito: '葉っぱがふるえてる。だれか、かじってるな。', mie: '葉っぱに、細かい波が走ってる。虫が葉をかむと、葉がふるえるんだよ。',
    kai: 'シロイヌナズナは、青虫が葉をかむふるえを受けておくと、そのあと食べられた時に、身を守る成分をより多く作りました。風や虫の歌のふるえとは区別していました。葉や小枝を伝わる、目に見えない小さな動きに気づきます。',
    tane: 'Appel HM, Cocroft RB 2014, Oecologia 175: 1257-1266' },
  akari: { na: 'アカリ', mi: '灯りの子', kan: '灯りと昔の町', fx: 'akari', iro: '#f0b45a', hito: '暗いと、色から消えていくよ。',
    kai: '星明かりほどの暗さでは、人は色を見分けられません。夜に飛ぶスズメガの一種は、同じ暗さで色を見分けました。灯りの届く所だけに色が残り、場所によっては、昔の町の景色も現れます。',
    tane: 'Kelber A, Balkenius A, Warrant EJ 2002, Nature 419: 922-925' },
  aoi: { na: '碧', mi: '計算機の子', kan: '距離でできた町', fx: 'kikai', iro: '#8fb0a8', hito: '線から線まで、1メートル。',
    kai: '1メートルは、光が真空を2億9979万2458分の1秒に進む長さと決められています。機械は、その物さしで景色を測ります。手前は1メートルごと、遠くは5メートルごとの線で、町の奥ゆきと坂に気づきます。',
    tane: 'BIPM, SI base unit: metre https://www.bipm.org/en/si-base-units/metre' },
  dote: { na: 'ドテ', mi: '土木の子', kan: '力と勾配', fx: 'dote', iro: '#b9785a', hito: '雨が、わきへ流れる道だよ。', mie: '地面の、かたむきと力が見える。道は、雨がわきへ流れるように、すこしかたむけてつくるんだ。',
    kai: '土木工学。道路は、路面の雨を側溝へ導くために、横へゆるく傾けます。舗装は、上からの力を広げて、下の地盤へ伝えます。地面の高い低いと、立っている物の足もとにかかる力を、画の奥ゆきから見積もって見せています。',
    tane: '国土交通省 道路構造令の解説 https://www.mlit.go.jp/road/sign/pdf/kouzourei_3-6.pdf／宮城県 舗装 https://www.pref.miyagi.jp/documents/11795/07hosou-d.pdf' },
  shigara: { na: 'シガラ', mi: '有機土木の子', kan: '土の中の通り道', fx: 'shigara', iro: '#6f9a93', hito: '土の中にも、水と空気の道がある。', mie: '土の中に、水と空気の道。根っこは、土の中の空気で、息をしてるんだ。',
    kai: '有機土木。根は、土の中の酸素を吸って呼吸します。枝を杭に編んだ柵で、斜面の土をとどめることもあります。木や草のそばほど細かい筋にしました。筋の形は見せ方のために決めたもので、測ったものではありません。',
    tane: '大阪府 植栽基盤 https://www.pref.osaka.lg.jp/o140020/daitoshimachi/green-design/shokusaikiban.html／鳥取県 緑化ガイドライン https://www.pref.tottori.lg.jp/secure/778877/ryokkagaidorain.pdf' },
  noki: { na: 'ノキ', mi: '建築の子', kan: '日ざしと軒', fx: 'noki', iro: '#d8a45c', hito: '冬の日は、低い所まで入ってくるよ。', mie: 'ななめの線が、冬至のお昼の光。日が低いから、光は、軒の下まで入ってくるよ。',
    kai: '建築。深い軒は、壁にかかる雨をへらします。冬至のころは、正午でも太陽の高さは約31度と低く、光は軒の下へも入ります。人のいる場所の、日ざしと、おおいを見ています。',
    tane: '国総研 共同研究の資料 https://www.nilim.go.jp/lab/hcg/nagamoti/dist/pdf/ishikawa.pdf／国立天文台 https://eco.mtk.nao.ac.jp/koyomi/topics/html/topics2005.html' },
  niwa: { na: 'ニワ', mi: '造園の子', kan: '木の先と目の先', fx: 'niwa', iro: '#8faa62', hito: 'みどりは、枝がこれから伸びる先。', mie: '枝が、これから伸びる先まで見える。枝を透かすと、むこうの景色が見えてくるよ。',
    kai: '造園。木がこれから伸びる分と、歩く人の目が向かう先を見ています。枝を透かすと、むこうの景色が見えてきます。伸びる広さと速さは、見せ方のために決めたものです。',
    tane: '日本造園学会（透かし剪定） https://jila-zouen.org/wpdata/wp-content/uploads/2021/04/19.pdf／園路の注視 https://www.jstage.jst.go.jp/article/jila/67/5/67_5_365/_article/-char/en' },
  hata: { na: 'ハタ', mi: '農業の子', kan: '土と日当たり', fx: 'hata', iro: '#a98247', hito: '明るい土は、よく日が当たる所だよ。', mie: '明るい土は、一日によく日が当たる所。日当たりは、育ち方にかかわるんだ。',
    kai: '農業。日射の量は、作物の生長に直接かかわります。土のつぶがくっついてかたまりになると、すきまに水と空気をもてます。明るさは、冬至の9時から15時までに受ける日ざしを、画の奥ゆきから見積もったものです。畝の形は見せ方です。',
    tane: '農研機構の講演資料 https://www.data.jma.go.jp/sat_info/himawari/news/20170722_symposiumreport/siryou/kouen6.pdf／千葉県 土づくり https://www.pref.chiba.lg.jp/annou/documents/tsuchidukurinosusume1907.pdf' },
  inu: { na: 'クン', mi: '匂いをたどる子', kan: '犬の目と鼻', fx: 'inu', iro: '#c98f5a', hito: 'だれか、通ったよ。匂いの線、見える？', mie: '赤と緑が、よく似た色。かわりに、だれがどっちへ行ったか、匂いの帯でわかるよ。',
    kai: '犬の、色を見分ける目の細胞は二種類で、赤と緑は見分けにくい色です。かわりに鼻がよく、足あと五つ分の匂いから、人の進んだ向きを選んだ実験があります。だれがどちらへ行ったかが、地面に残っています。',
    tane: 'Neitz J, Geist T, Jacobs GH 1989, Visual Neuroscience 3: 119-125／Hepper PG, Wells DL 2005, Chemical Senses 30: 291-298' },
  hachi: { na: 'ブン', mi: '花をさがす子', kan: 'ミツバチの色', fx: 'bee', iro: '#e0a92e', hito: '赤が沈んで、空が明るい。', mie: '赤が暗くて、空が明るい。ミツバチは、赤を感じにくくて、紫外線が見えるんだよ。',
    kai: 'ミツバチの、色を見分ける細胞は、紫外線・青・緑の光に強く応え、赤い光は感じにくいことが分かっています。三つの光を、人に見える色へ移しました。人の目に目立つ赤い物が、だれにでも目立つわけではないと気づきます。',
    tane: 'Hempel de Ibarra N, Vorobyev M, Menzel R 2014, J Comp Physiol A 200: 411-433' },
  koumori: { na: 'コウ', mi: '声でさぐる子', kan: '返ってくる声', fx: 'koe', iro: '#8a7a9c', hito: '近いものから、声が返ってくる。', mie: '光の輪が、近い壁から順に返ってくる。声は、近い物ほど、早くもどるんだ。',
    kai: 'コウモリは、自分の声のはね返りで、まわりを知ります。近い物ほど早く、遠い物ほど遅く返ります。つるつるの垂直な面は、声をよそへそらすため、開いた空間とまちがえて、ぶつかることもありました。',
    tane: 'Greif S et al. 2017, Science 357: 1045-1047' },
  kaeru: { na: 'ケロ', mi: '動くものを待つ子', kan: '動くもの', fx: 'ugoku', iro: '#7fa05a', hito: '止まってるものは、見えにくいな。', mie: '町は、ぼんやり。動いているものだけ、くっきり。目の前の小さな動きに、ぱっと気づくんだ。',
    kai: 'ヒキガエルの実験では、動くもののうち、虫のように、動く向きに長いものがよく選ばれました。止まったものは、食べものとして選ばれにくいようです。町の中で、いま動いているものだけを残して見せています。',
    tane: 'Wachowitz S, Ewert JP 1996, Physiology & Behavior 60: 877-887' },
  yuzu: { na: 'ゆー', mi: '声をおぼえる子', kan: '声のいる場所', fx: 'iruka', iro: '#e6a08c', hito: '目をとじても、どこにいるか、わかるよ。', mie: '目をとじた色の中に、声の灯り。かべのむこうの子も、声で、いる場所がわかるよ。',
    kai: 'ネコは、部屋の外で聞こえた飼い主の声が、急に中から聞こえると驚きました。姿が見えなくても、声から居場所を思いえがいているようです。目をとじて、まわりのこびっとのいる所だけを灯しています。',
    tane: 'Takagi S et al. 2021, PLOS ONE 16: e0257611' },
  kinoko: { na: 'キノコ', mi: '雨を待つ子', kan: 'おくれてくる知らせ', fx: 'kin', iro: '#c9927c', hito: '雨のこと、となりに知らせてる。', mie: '土に、ぽつ、ぽつ。雨のあと、となりへ、またとなりへ、少しおくれて知らせがいくよ。',
    kai: 'オオキツネタケでは、雨のあとに電位が動き、となりへ信号が移っているらしい結果が出ています。六本を、一つの場所で見た、一つの観察です。灯る順と糸の形は、見せ方のために決めたもので、この地面を測ったものではありません。',
    tane: 'Fukasawa Y et al. 2023, Fungal Ecology 63: 101229' },
  kame: { na: 'ノコ', mi: '水の音をきく子', kan: '水の中の音', fx: 'minazoko', iro: '#5f8f86', hito: '水の中は、しずかじゃないよ。', mie: '町が、池の底みたい。水の中の音は、遠くからでも、体のそばまでとどくよ。',
    kai: 'アカミミガメの耳を調べると、空気のなかより水のなかの音によく応えました。鼓膜のうしろにある空気の部屋が、水のなかの音でふるえるためのようです。ここでは、町をまるごと水の中に置いて見せています。',
    tane: 'Christensen-Dalsgaard J et al. 2012, Proc R Soc B 279: 2816-2824' },
  gt: { na: OTO_NA.gt, mi: '拍をさがす子', kan: '音と音の間', fx: 'haku', iro: '#d99a52', hito: '足音も、拍になる。', mie: '音が鳴ると、そこから輪がひらいて、六本の弦のどれかがゆれるよ。',
    kai: '音の鳴った時と、次の音までの間を受けとる世界です。拍に合わせて体をゆらすのは、人だけではありません。スノーボールという名のオウムは、曲の速さを変えると、ときどき動きを拍に合わせ直しました。輪の速さと、弦の色は見せ方です。',
    tane: 'Patel AD et al. 2009, Current Biology 19: 827-830' },
  vc: { na: OTO_NA.vc, mi: '残る音を聞く子', kan: '残る響き', fx: 'hibiki', iro: '#c8553d', hito: '音は、すぐには消えないよ。', mie: '鳴ったあとの音が、木や壁に残って、ゆっくり消えていく。',
    kai: '鳴ったあとに残る音を受けとる世界です。人がふだん行く271の場所で響きを測ると、消え方には共通の決まりがありました。耳は、その決まりを手がかりに、元の音と、場所の響きを聞き分けています。ここの残り方は、画の奥ゆきから見積もった値です。',
    tane: 'Traer J, McDermott JH 2016, PNAS 113: E7856-E7865' },
  fumi: { na: 'フミ', mi: '本をひらく子', kan: '本の道、いまの道', fx: 'hon', iro: '#d8c8a4', hito: '墨で刷ると、江戸の本みたい。', mie: '町が、墨で刷った本の絵になるよ。いまも残る物に、うすく色がさす。',
    kai: '江戸の地誌や名所の本に出てくる物と、いまの道を重ねています。色が残るのは、本に出てくる物や、くらべられる物です。大宮なら『江戸名所図会』の並木と鳥居、川越なら札の辻と、大火のあとに増えた蔵。何が残り、何が替わったかに気づきます。',
    tane: '『江戸名所図会』／『新編武蔵風土記稿』（国立国会図書館デジタルコレクション）／『武蔵三芳野名勝図会』（同）／川越市 歴史的風致の資料' },
  katari: { na: 'カタリ', mi: '話をあつめる子', kan: '土地に伝わる話', fx: 'hanashi', iro: '#b56a5a', hito: 'ここに伝わる話が、糸でつながってる。', mie: '物と物が、話の糸でつながってる。ゆれる糸は伝わる話、まっすぐな糸は、ほんとの事。',
    kai: 'この土地に伝わる話と、記録に残る出来事を、物を見て思い出す順に、糸でつなぎました。その物に、もともと話があるわけではありません。大宮なら見沼の竜、渋谷ならハチ公。同じ道でも、知っている話で見え方が替わります。',
    tane: '伊藤龍平 2023, 國學院雑誌 124(3)／松井真姫子 2023, 東アジア文化研究 4（見沼の竜）／川越市 七不思議めぐり／東京大学 上野英三郎とハチ' },
};
/* 前の六つの道具の入り口（?tool=）から、いちばん近い子へ */
export const TOOL_KO = { glasses: 'hachi', see: 'hachi', phones: 'koumori', listen: 'koumori', dial: 'toki', clock: 'toki', lantern: 'akari', record: 'akari', hat: 'inu', words: 'fumi', glove: 'koke', feel: 'koke' };

/* 町の物と、本・話の結びつき（フミ・カタリ）。左は kurashi.js の物の札。[字, 出どころ, 1＝伝わる話・0＝本や記録にある事]。並びは、話の順。
   その物に話があるのでなく、見て思い出すきっかけ。決まった石・灯籠・鳥居・橋に、話は結びつけない（カタリ） */
const TSUNAGI = {
  fumi: { '09': { torii: ['「大門先」の鳥居', '江戸名所図会'], miki: ['本では、松の並木', '江戸名所図会'], 'shiki|jari': ['並木、十八丁', '江戸名所図会'], ishi: ['本では、一町ごとに石標', '江戸名所図会'], ike: ['「みたらし」の池', '江戸名所図会'], hashi: ['「朱塗」の橋', '新編武蔵風土記稿'] },
    '12': { 'shiki|hibi|mizo|man': ['「札の辻」から南の道', '武蔵三芳野名勝図会 1801年'], 'kabekura|kabe|shiro|namako': ['1893年の大火のあとの、蔵', '川越市の資料'], 'noren|endai|hachi|koshi': ['市中でいちばん、にぎわう', '武蔵三芳野名勝図会 南町'], 'nokik|namik|kage': ['多賀町から、時の鐘', '武蔵三芳野名勝図会'] },
    '14': { 'shiki|ten': ['宮益坂は「富士見坂」', '江戸名所図会'], miki: ['絵には「一本松」', '江戸名所図会'], 'jihan|nobori|mise': ['坂に、茶店', '江戸名所図会'], 'man|mizo': ['坂の下の川に「富士見橋」', '江戸名所図会'], 'shima|hibi': ['まっすぐ行けば、大山道', '江戸名所図会'] },
    '58': { 'sanbashi|fune': ['舟着き場の絵', '江戸名所図会にもある'], noren: ['藍の、のれん', '江戸の町の絵にもある'], denchu: ['本には、いない柱', '江戸より、あとの物'], 'umi|suna|nami': ['どの本にも、のっていない', '想像の島'] } },
  katari: { '09': { 'ike|jari|kage': ['沼に、竜がいた', '見沼の話', 1], 'kage|edak|nokik': ['竜が「工事、待って」', '見沼の話', 1], 'ochiba|edak|shiki': ['竜は、蓮のとげが痛い', '見沼の話', 1], 'jari|shiki|edak': ['行き先は、話ごとにちがう', '見沼の話', 1], 'take|ueki|kage|nokik': ['夕ぐれ、笛の人が来た', '見沼の話', 1], 'kanban|hibun|shiki|jari': ['沼の干拓は、1728年', 'ほんとの事', 0] },
    '12': { 'mizo|man': ['井戸から、霧が出た', '川越城の話', 1], 'kage|namik|nokik': ['霧で、城がかくれた', '川越城の話', 1], 'kawara|nokik': ['雁が三度鳴いて、南へ', '初雁の杉の話', 1], 'ita|itahei|hibi': ['夜の城に、馬の音', '川越城の話', 1], 'koshi|noren|namik': ['いくさの屏風が鳴る', '川越城の話', 1], 'kabe|kabekura|namako|shiro': ['大火は、1893年', 'ほんとの事', 0] },
    '14': { 'hashira|ten|hinata': ['ハチは、駅で待った', 'ほんとの事', 0], 'shima|gari': ['先生は、田んぼの水の人', 'ほんとの事', 0], 'miki|ueki|hana': ['焼き鳥がすきだった？', 'ハチの話', 1], 'shiki|hibi': ['道玄という人の坂', '名前の話', 1], 'man|mizo': ['下に、昔の川', 'ほんとの事', 0] },
    '58': { 'fune|sanbashi|kui': ['舟で亀を釣った人', '丹後の浦島子の話', 1], 'umi|nami|suna': ['亀が、女の人に', '日本書紀にある話', 1], 'kusa|edak|miki': ['蝶になった夢', '荘子の話', 1], 'noren|hachi|kage|denchu': ['蝶が、人の夢を見る？', '荘子の話', 1] } } };
/* ---------- 画の式 ----------
   一つの感じ方を、二つに分けて描く。「地」＝その子に届かない物がしずまる分（案内だけ）、「もの」＝その子が受けとる物（案内も、足した子も）。
   だから、いくつ重ねても地は一つで濁らず、受けとる物だけが上に足される。使わない式は計算しない。
   距離・高さ・地面・葉・空・日かげは、地点の画と距離の画から読む。色や光は、人に見える形への置きかえ */
export const FXI = { bee: 1, inu: 2, nae: 3, kage: 4, akari: 5, toki: 6, mizu: 7, koke: 8, ato: 9, furue: 10, omo: 11, kaze: 12, koe: 13, kikai: 14, ishi: 15, dote: 16, shigara: 17, noki: 18, niwa: 19, hata: 20, suki: 21, iro: 22, hafuru: 23, ugoku: 24, iruka: 25, kin: 26, minazoko: 27, hon: 28, hanashi: 29, haku: 30, hibiki: 31 };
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
 else if(f==13){float s=D-KJ_v.x;if(s<-12.||KJ_v.y>.5)s=mod(s+12.,24.)-12.;c=mix(c,vec3(.05,.055,.055)+l*vec3(.52,.52,.47),h)+vec3(1.,.83,.55)*(exp(-s*s/.20)*1.1+(s<0.?exp(s*.17)*.55:0.))*mix(.38,1.,smoothstep(1.,16.,KJ_v.x))*clamp(l*1.5+.05,0.,1.)*w*mix(.45,1.,KJ_q[i].z);}
 else if(f==14)c=mix(c,kikai(a,.55*exp(-pow((fract(D*16.)-.5)/.13,2.)),0.),w*mix(.35,1.,KJ_q[i].z));
 else if(f>=9&&f<=11||f==16)c=mix(c,mix(vec3(l),a,.6)*.88,h);else if(f==17)c=mix(c,mix(vec3(l),a,.8)*vec3(.80,.77,.68),h);else if(f==18)c=mix(c,a*vec3(1.04,.97,.88),h);else if(f==20)c=mix(c,a*vec3(1.05,.98,.86),h);
 else if(f==21)c=mix(c,a*vec3(1.06,1.02,.90),h);else if(f==22)c=mix(c,vec3(l)+(a-l)*1.7,h);else if(f==23)c=mix(c,mix(vec3(l),a,.6)*vec3(.92,.88,.78),h);else if(f==24)c=mix(c,(vec3(l)+(a-l)*1.25)*1.12,h);
 else if(f==25)c=mix(c,vec3(.50,.27,.22)*(.45+l*.9)+vec3(.30,.20,.12)*l,h*.8);else if(f==26)c=mix(c,mix(vec3(l),a,.55)*vec3(.80,.72,.82),h);else if(f==27)c=mix(c,mix(a*vec3(.62,.96,.90),vec3(.16,.40,.40),1.-exp(-D*.055)),h);
 else if(f==30||f==31)c=mix(c,mix(vec3(l),a,.74)*.92,h);
 else if(f==28)c=mix(c,mix(a,vec3(.80,.745,.635)*(.42+.62*smoothstep(.05,.5,l)),smoothstep(7.,15.,D)),h);}return c;}
`;
/* 景色の式。FS の main の前に入れる（A・DA・uvOf・dOf・zOf・smp・haha 以外の名は kj で始まる） */
const KGL = `
uniform vec4 KJ_g,KJ_p,KJ_m[12],KJ_a[48];uniform int KJ_i,KJ_mn,KJ_an;uniform vec3 KJ_e,KJ_s;uniform vec2 KJ_k;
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
  else if(f==27){o+=w*vec2(sin(r.z*31.+KJ_v.z*1.3+r.x*7.),cos(r.x*27.-KJ_v.z*1.1+r.y*9.))*.0040*smoothstep(.6,4.,d);}
  else if(f==23){float n=max(kjha(kjO(ua,fc,vec2(0.))),kjha(kjO(ua,fc,vec2(.005,0.))));vec2 q=floor(vec2(W.x+W.y*.7,W.z)*3.);float t=KJ_v.z*(9.+7.*kjh(q))+kjh(q+4.)*6.;o+=w*n*smoothstep(.1,.5,h)*vec2(sin(t),cos(t*1.3))*.0017*min(1.,6./d);}
  else{float p=fract(h*.17-KJ_v.z*.30+kjn(W.xy*.45)*1.6),n=0.;for(int j=0;j<4;j++){float t=float(j)*1.57+.4;n+=kjha(kjO(ua,fc,vec2(cos(t),sin(t))*.012));}w*=1.-smoothstep(.10,.40,n*.25);o.x+=w*smoothstep(.1,.5,h)*exp(-pow((p-.5)*6.,2.))*sin(h*19.-KJ_v.z*17.)*.0052*min(1.,5./d);}}
 ua+=vec2(o.x,-o.y)*vec2(.5,1.)/PI;fc+=o*.5/tn;}
/* 大きくぼかした色（e＝ぼかしの段）。間を飛ばした読みで、線が二重に見えないように */
vec3 kjB(vec2 ua,vec2 fc,vec2 o,float e){return walk<.5?textureLod(A,ua+vec2(o.x,-o.y)*vec2(.5,1.)/PI,e).rgb:texture(A,fc+o*.5/tn).rgb;}
/* 視線 r と、二点を結ぶ線との近さ（x＝見かけのずれ、y＝線の上の所、z＝目からの距離） */
vec3 kjSen(vec3 r,vec3 a,vec3 b){vec3 d=b-a;float q=dot(r,d),e=dot(r,a),s=clamp((q*e-dot(d,a))/max(dot(d,d)-q*q,1e-4),0.,1.);vec3 p=a+d*s;float t=dot(p,r);return t<.4?vec3(9.,s,t):vec3(length(p-r*t)/t,s,t);}
/* 日なたの分：明るさと、赤みから */
float kjHi(vec3 a){return smoothstep(.0,1.,(kjL(a)-.38)*3.2+(a.r-a.b)*2.0+.5);}
/* 連れて歩く世界の広さ。広さは子ごと（KJ_w＝伸びる向き xy・伸び・前へのずれ）。円にしない：明るい石はのび、暗いすきまはのこり、むらに沿ってにじむ */
uniform vec4 KJ_w[2];float kL=.4,kF=.42;
float kjTsure(int i,vec3 P){vec4 c=KJ_c[i],w=KJ_w[i];vec3 v=P-c.xyz;float s=dot(v.xy,w.xy)-w.w*c.w;v.xy-=w.xy*(dot(v.xy,w.xy)-s/w.z);float q=length(v*vec3(1.,1.,.8))/max(c.w,.05);if(q>1.45)return 0.;vec3 W=P+KJ_e;vec2 u=W.xy+W.z*vec2(.7,-.6);float n=(kjn(u*1.15)-.5)*.72+(kjn(u*3.7+7.)-.5)*.42+(kjn(u*13.+3.)-.5)*.26+(clamp(kL,.05,.85)-kF)*1.05;return smoothstep(.0,.85,1.-q+n*1.2*smoothstep(.10,.75,q))*smoothstep(1.42,1.02,q);}
/* いっしょの子がいる所：KJ_b[0]＝シガラ（40 では）か、描いている子の足もと、w＝二人以上の分 0〜1。KJ_b[1]＝クン */
uniform vec4 KJ_b[2];
/* シガラの足もとから、近い方の道のわきへのびる、土の見える所。ふちは、むらに沿ってにじむ */
float kjWaki(vec3 P,vec3 W){vec2 pe=vec2(KJ_p.w,-KJ_p.z),f=KJ_b[0].xy,v=P.xy-f;float s=dot(f-KJ_p.xy,pe)<0.?-1.:1.,u=dot(v,pe)*s,w=abs(dot(v,KJ_p.zw)),n=(kjn(W.xy*.9+40.)-.5)*1.5+(kjn(W.xy*3.1)-.5)*.7+(kjn(W.xy*11.)-.5)*.3;u=max(-u,max(u-7.5,0.));float R_=.75+.22*clamp(dot(v,pe)*s,0.,7.);return smoothstep(1.35,.45,length(vec2(u*1.2,w))/R_-n*.55);}
/* ならした奥ゆき（x＝m、y＝空の分）。木の枝や葉のまわりで、升目の境を出さないため */
vec2 kjNara(vec3 r,vec2 ua,float d){if(walk>.5){/* 歩いている間：描いた景色の奥ゆき（M0）から。深さの画の一ます分の幅でならす */vec2 fc=(gl_FragCoord.xy)/res,st=vec2(.00307)*.5/tn,z0=vec2(textureSize(M0,0));float s0=0.,s1=0.,z=0.;for(int j=0;j<25;j++){vec2 o=vec2(float(j%5)-2.,float(j/5)-2.)*1.7;float q=exp(-dot(o,o)*.16),e=zOf(texelFetch(M0,ivec2(clamp(fc+o*st,0.,.99999)*z0),0));s0+=q;if(e>390.){s1+=q;continue;}z+=log(max(e,.3))*q;}return vec2(s0-s1>1e-4?exp(z/(s0-s1)):90.,s1/s0);}vec2 sz=vec2(textureSize(DA,0)),un=ua*sz-.5,q0=floor(un);float s0=0.,s1=0.,z=0.;for(int j=0;j<16;j++){vec2 t=q0+vec2(float(j%4)-1.,float(j/4)-1.),o=t-un;float q=exp(-dot(o,o)*.85),e=dOf(DA,(t+.5)/sz).x;s0+=q;if(e>900.){s1+=q;continue;}z+=log(max(e,.3))*q;}return vec2(s0-s1>1e-4?exp(z/(s0-s1)):90.,s1/s0);}
/* 景色の画を、見こみの大きさ w（およその角度）でならして拾う */
vec3 kjM(vec2 fc,vec2 o,float w){return textureLod(C0,fc+o*.5/tn,log2(max(w*float(textureSize(C0,0).y)/(2.*tn.y),1.))).rgb;}
/* まわりの明るさ（目地と質感を、残すために） */
float kjMa(vec2 ua,vec2 fc,float D){float o=clamp(.040/D,.0035,.020),q=0.;for(int j=0;j<6;j++){float t=float(j)*1.047+.3;q+=kjL(kjO(ua,fc,vec2(cos(t),sin(t))*o*(j%2==0?1.:1.9)));}return q/6.;}
/* 風にのって渡る小さな物（落ち葉・綿毛）。zz＝いちばん低い高さと段の幅、su＝まばらさ、rr＝大きさ m、wa＝1 綿毛。x＝濃さ、y＝色のちがい */
vec2 kjMau(vec3 r,float dist,vec2 zz,float su,float rr,float wa){vec2 o=vec2(0.);vec3 e1=normalize(vec3(r.y,-r.x,0.));for(int e=0;e<5;e++){float z_=KJ_g.z+zz.x+zz.y*float(e),t=z_/r.z;if(abs(r.z)<.003||t<.8||t>20.)continue;vec2 q=r.xy*t+KJ_e.xy,ve=KJ_k*KJ_v.z*(.50+.13*float(e));float s0=dot(q,vec2(KJ_k.y,-KJ_k.x));q-=ve;vec2 g=q*.80+float(e)*3.3,i_=floor(g);float ra=kjh(i_+float(e)*5.);if(ra<su)continue;vec2 c_=(i_+.32+.36*vec2(kjh(i_+5.),kjh(i_+9.))-float(e)*3.3)/.80+ve-KJ_e.xy;vec3 C=vec3(c_,z_+.05*sin(KJ_v.z*2.1+ra*40.));float a=dot(C,r);if(a>dist||a<.8)continue;vec3 v=C-r*a;float k=KJ_v.z*(1.3+ra*2.)+ra*30.,x=dot(v,e1),y=v.z,px=a*tn.y/res.y;vec2 u=wa>.5?vec2(x,y)/rr:vec2(x*cos(k)+y*sin(k),y*cos(k)-x*sin(k))/vec2(rr,rr*(.30+.34*abs(sin(k*1.7))));float L=length(u),m=smoothstep(1.+px/rr*2.,.55-px/rr*.5,L);if(wa>.5)m=max(m*.55,smoothstep(.35,.15,length(u+vec2(0.,1.5))));o=vec2(max(o.x,m*smoothstep(20.,9.,a)),m>.1?ra:o.y);}return o;}
/* 地面を分け合う時の、それぞれの居場所（0〜1）。水＝くぼみ、苔とキノコ＝日かげ、土木＝道のまん中、土の中の道＝道のわき、畑の土＝日なた、タネ＝足もと */
float kjKubo(vec2 q){return kjn(q*.78+11.)*.58+kjn(q*2.0+7.)*.42+(kjn(q*6.3)-.5)*.05+(kjn(q*19.)-.5)*.03;}
float kjSu(int s,vec3 P,vec3 W,float hi){vec2 o=P.xy-KJ_p.xy;float x=abs(o.x*KJ_p.w-o.y*KJ_p.z)+(kjn(W.xy*.6+40.)-.5)*1.6;
 if(s==7)return smoothstep(.47,.62,kjKubo(W.xy));if(s==17)return .10+.85*kjWaki(P,W);if(s==16)return .70-.38*smoothstep(.8,3.4,x);
 if(s==20)return .24+.46*hi;if(s==21)return .78*exp(-length(P)*.16);if(s==26)return .58-.34*hi;if(s==8)return .62-.44*hi;return -1.;}
/* i の子の、地面の分け前 */
float kjWake(int i,vec3 P,vec3 W,float hi){float me=0.,su=0.,k_=0.;for(int j=0;j<KJ_n;j++){float s=kjSu(int(KJ_q[j].x),P,W,hi);if(s<0.||KJ_q[j].w>1.5)continue;float w=kjW(j,length(P-KJ_c[j].xyz))*KJ_q[j].y*exp(s*9.);su+=w;if(w>.0)k_+=kjW(j,length(P-KJ_c[j].xyz))*KJ_q[j].y;if(j==i)me=w;}/* 二人からは、だれの物でもない、素の地面も残す */su+=exp(9.*.31)*clamp(k_-1.,0.,1.);return me>0.?me/su:1.;}
uniform vec2 KJ_ku[6];uniform int KJ_kn;
/* 鳴った物：KJ_h＝所 x,y・たった秒、KJ_hh＝所 z・弦・強さ・だれ（0 町 1 ギター 2 チェロ）。KJ_st＝弦のゆれ・位相・はじいた所、KJ_u＝弓の進み・向き・消える速さ */
uniform vec4 KJ_h[14],KJ_hh[14],KJ_st[6],KJ_u;uniform int KJ_hn;
/* その子の世界の重み。見つけた物のまわりでは、その子の世界が先 */
float kjG(int i,vec3 P,float sa){if(FX==40)return 1.;if(KJ_q[i].w>2.5)return kjTsure(i,P)*KJ_q[i].y*(FX==99?smoothstep(.05,.5,kjTsure(1,P)*KJ_q[1].y):1.);return kjW(i,length(P-KJ_c[i].xyz))*KJ_q[i].y*(KJ_q[i].w<1.5?1.-sa:1.);}
/* 細い筋：むらの、ちょうど真ん中の値の所。太さがそろうように、変わり方で割る */
float kjSuji(vec2 q,float w){float n=kjn(q),x=kjn(q+vec2(.06,0.))-n,z=kjn(q+vec2(0.,.06))-n,d=abs(n-.5)/(length(vec2(x,z))/.06+.25);return smoothstep(w*2.2,w*.5,d);}
/* 目から見た点 v の所に、何か立っているか（距離の画から） */
float kjTatsu(vec3 v){float L=length(v),s=L-kjD(v/L);return smoothstep(-.25,.30,s)*smoothstep(1.9,.9,s);}
vec3 kanji(vec3 c,vec3 a,vec3 r,vec2 ua,vec2 fc,float dc,float so,float ho,float kjy_){
 float dist=dc,D=min(dc,90.),l=kjL(a),ha=kjha(a);kL=l;so*=1.-ha;{float u_=smoothstep(.52,.70,l)*smoothstep(.10,.22,r.z);so=max(so,smoothstep(mix(.02,.0,u_),mix(.19,.07,u_),a.b-a.r)*smoothstep(-.01,mix(.05,.012,u_),a.b-a.g)*smoothstep(.30,.44,l)*smoothstep(-.02,.05,r.z)*(1.-kjy_));}float T=KJ_v.z,sa=0.,w_=0.;vec3 P=r*D,W=P+KJ_e;const vec3 KI=vec3(1.,.86,.60);
 float h=P.z-KJ_g.z-dot(P.xy,KJ_g.xy),y=kjy_*(1.-so);
 /* 地面の模様は、距離の画の粗さが出ないように、平らな地面との交わりで描く */
 if(y>.01){float t=KJ_g.z/min(r.z-dot(KJ_g.xy,r.xy),-.004);if(t<90.&&abs(t-D)<.45*D){P=r*t;W=P+KJ_e;D=t;}}
 float umi=1.-smoothstep(.02,.14+.01*D,P.z-KJ_s.z);for(int i=0;i<KJ_n;i++)if(KJ_q[i].w>1.5&&KJ_q[i].w<2.5)sa=max(sa,kjW(i,length(P-KJ_c[i].xyz))*KJ_q[i].y);
 /* 広がっていく先は、うすい光の波。どの子を足しても、押した所から世界が替わるのが分かる */
 if(FX!=40){int i=KJ_i;float t=KJ_q[i].w,e=KJ_c[i].w,b=0.,q=length(P-KJ_c[i].xyz);if(t==1.&&e<50.&&KJ_q[i].z<.2){float x=(e-log(clamp(q,.3,90.)))*2.4;b=exp(-x*x)*smoothstep(-2.6,-.8,e)*(1.-smoothstep(3.,4.3,e));}else if(t>1.5&&t<2.5){float x=(q-e*.80)/(e*.16+.02);b=exp(-x*x)*.55;}w_+=b*KJ_q[i].y;}
 /* 地 */
 {int i=KJ_i,f=FX;float g=FX==40||FX==99?0.:kjG(i,P,sa)*KJ_q[i].z;vec3 k=a;
  if(f==1)k=kjBee(a,so,ha);
  else if(f==2)k=kjInu(a);
  else if(f==3)k=mix(mix(vec3(l),a,.34)*vec3(.84,.77,.78),mix(vec3(l),a,.4)*vec3(.70,.66,.73),so);
  else if(f==4){float s=kjHi(a);k=mix(mix(vec3(l),a,.55)*vec3(.58,.66,.90),a*vec3(1.05,.995,.90)+vec3(.02,.015,.0),s);k=mix(k,a*vec3(.86,.93,1.02),so);}
  else if(f==5)k=mix(kjKure(a),mix(vec3(l),a,.5)*vec3(.56,.55,.64),so);
  else if(f==6)k=mix(vec3(l),a,.72)*mix(vec3(.91,.97,1.05),vec3(1.11,.985,.85),.5+.5*sin(T*.55+dot(r.xy,KJ_k)*1.6));
  else if(f==7)k=mix(mix(vec3(l),a,.80)*vec3(.93,.97,1.02)*(1.+.42*exp(-l*5.))+vec3(.026,.030,.034),vec3(.70,.755,.80),.20*smoothstep(14.,90.,D)*(1.-so));
  else if(f==8)k=mix(mix(mix(vec3(l),a,.40)*vec3(.62,.80,.52),mix(vec3(l),a,.22)*vec3(1.03,1.02,.97)+vec3(.045),kjHi(a)),mix(vec3(l),a,.34)*vec3(.92,.97,.92),so);
  else if(f==9)k=mix(vec3(l),a,.42)*vec3(.80,.715,.60);
  else if(f==11)k=mix(vec3(l),a,.30)*vec3(.62,.735,.90);
  else if(f==10)k=mix(vec3(l),a,.36)*vec3(.80,.625,.47);
  else if(f==12)k=mix(vec3(l),a,.70)*vec3(.80,.83,.86);
  else if(f==15)k=mix(vec3(l),a,.62)*vec3(1.,.985,.95)*.94;
  else if(f==13)k=vec3(.045,.053,.058)+l*vec3(.30,.33,.335);
  else if(f==14)k=mix(a,vec3(l)*vec3(.94,1.,1.02),.5)*mix(.66,.92,so);
  else if(f==16)k=mix(vec3(l),a,.22)*mix(vec3(.90,.89,.86),vec3(.80,.84,.88),so);
  else if(f==17)k=mix(mix(vec3(l),a,.74)*vec3(.86,.83,.72),mix(vec3(l),a,.6)*vec3(.88,.90,.88),so);
  else if(f==18)k=mix(mix(vec3(l),a,.62)*vec3(.70,.75,.86),a*vec3(.92,.95,1.),so);
  else if(f==19)k=mix(vec3(l)*vec3(1.02,.965,.86)+vec3(.045,.038,.024),a,ha*.9*(1.-so));
  else if(f==21){float q=max(smoothstep(.2,1.3,h),smoothstep(3.5,16.,D));vec3 s=vec3(0.);for(int j=0;j<10;j++)s+=kjB(ua,fc,vec2(cos(float(j)*2.4),sin(float(j)*2.4))*.0085*sqrt(float(j)+.5),3.2);s*=.1;k=mix(a,mix(vec3(kjL(s)),s,.45)*vec3(.62,.59,.52)+vec3(.335,.325,.285),max(q,so));}
  else if(f==22){/* 色の差は、ならした色と、まわりの色との差から読む（一点の色だと、粒が出る）。明るさは元の画のまま */vec3 s=vec3(0.),z=vec3(0.);for(int j=0;j<6;j++){float t=float(j)*1.047+.3;s+=kjO(ua,fc,vec2(cos(t),sin(t))*(j%2==0?.0060:.0125));vec3 v=kjO(ua,fc,vec2(cos(t+.5),sin(t+.5))*(j%2==0?.075:.15));z+=(v-kjL(v))/(kjL(v)+.10);}s/=6.;z/=6.;float q=kjL(s);vec3 d=(s-q)/(q+.10)-z*.82;d*=9.*smoothstep(.022,.085,length(d));d/=1.+length(d)*1.15;d-=kjL(d);k=clamp(vec3(.13+l*.90)*(1.+d*mix(.84,.24,so)),0.,1.2);}
  else if(f==23)k=mix(vec3(l),a,.40)*mix(vec3(.80,.75,.66),vec3(.80,.80,.75),so)+vec3(.02,.018,.012);
  else if(f==24){vec3 s=vec3(0.);for(int j=0;j<8;j++)s+=kjB(ua,fc,vec2(cos(float(j)*2.4),sin(float(j)*2.4))*.0070*sqrt(float(j)+.5),3.);s/=8.;float q=kjL(s);k=mix(vec3(q),s,.28)*.42+vec3(.330,.350,.300);}
  else if(f==25){float q=0.;for(int j=0;j<12;j++)q+=kjL(kjB(ua,fc,vec2(cos(float(j)*2.4),sin(float(j)*2.4))*.0130*sqrt(float(j)+.5),4.2));q/=12.;k=mix(vec3(.46,.262,.225),vec3(.86,.60,.485),smoothstep(.02,.85,q))*(.97+.03*sin(T*.7));}
  if(f==22&&KJ_q[i].w>2.5)k=mix(a,k,.42);
  if(f==25&&KJ_q[i].w>2.5)k=mix(k,a*vec3(1.12,.80,.70),.62)*(.80+.45*l);
  if(f==26)k=mix(mix(vec3(l),a,.40)*vec3(.66,.60,.68),mix(vec3(l),a,.35)*vec3(.80,.76,.82),so);
  else if(f==27){vec3 s=vec3(.60,1.02,.93);float q=1.-exp(-min(dc,70.)*.050);k=mix((mix(vec3(l),a,.62)*s)*1.02,mix(vec3(.105,.315,.325),vec3(.30,.62,.60),smoothstep(-.10,.45,r.z)),max(q,so));}
  else if(f==30)k=mix(mix(vec3(l),a,.58)*vec3(.86,.85,.86),mix(vec3(l),a,.86)*.95,max(so,smoothstep(.0,.10,a.b-a.r)*(1.-y)));else if(f==31)k=mix(mix(vec3(l),a,mix(.50,.95,smoothstep(.10,.30,a.r-a.g)*smoothstep(.0,.05,a.r-a.b)))*vec3(.74,.70,.72),mix(vec3(l),a,.86)*.94,max(so,smoothstep(.0,.10,a.b-a.r)*(1.-y)));
  else if(f==28)k=a;
  else if(f==29)k=mix(vec3(l),a,.86)*mix(vec3(.93,.87,.82),vec3(.95,.90,.89),so)*.93;
  else if(f==20)k=mix(mix(vec3(l),a,.45)*vec3(.80,.78,.74),a*vec3(1.02,.98,.92),so);
  c=mix(c,k,g);}
 /* もの */
 {int i=KJ_i,f=FX;float g=kjG(i,P,sa),m=KJ_q[i].z;if(FX==7||FX==8||FX==16||FX==17||FX==20||FX==21||FX==26)if(KJ_n>1&&y>.01&&KJ_q[i].w<1.5)g*=mix(1.,kjWake(i,P,W,kjHi(a)),y);
  if(f==1){if(m<.99){float rd=smoothstep(.05,.20,a.r-max(a.g*1.08,a.b));c=mix(c,mix(c*vec3(.22,.26,.36),mix(c,c*vec3(.78,.72,1.18)+vec3(.03,.0,.10),so),so),g*(1.-m)*max(max(rd,so*.55),0.));c*=mix(vec3(1.),vec3(1.20,.90,.66),ha*(1.-so)*g*(1.-m));}}
  else if(f==2||f==9){/* 地面に残った跡。道の向きに沿って続く帯 */
   vec2 q=P.xy-KJ_p.xy;float z=dot(q,KJ_p.zw),x=q.x*KJ_p.w-q.y*KJ_p.z,b=0.;float Z=z+KJ_g.w;x+=.16*sin(Z*.7);
   if(y>.01){if(f==2){for(int j=0;j<3;j++){float e=float(j),v=x-(e-1.)*.62-.20*sin(Z*.45+e*2.1);b+=exp(-v*v*(5.+3.*e))*smoothstep(.30,.80,kjn(vec2(x*3.+e*7.,Z*1.3-T*(.30+.12*e)))*.65+kjn(vec2(x*8.,Z*3.4-T*.7+e*3.))*.35);}
     c+=(1.-c*.7)*vec3(1.,.66,.20)*b*y*g*mix(mix(.30*smoothstep(1.2,4.5,D),.72,m),.34*exp(-dot(P.xy-KJ_b[1].xy,P.xy-KJ_b[1].xy)*.35),KJ_b[0].w)*smoothstep(26.,5.,D);}
    else{for(int j=0;j<4;j++){float e=float(j),v=x-(e-1.5)*.42-.55*sin(Z*.13+e*1.9)*smoothstep(0.,8.,abs(z));float f_=fract(Z*1.55+e*.37),s_=v-(fract(floor(Z*1.55+e*.37)*.5)>.2?.07:-.07);b+=exp(-v*v*14.)*.34+exp(-s_*s_*420.-(f_-.5)*(f_-.5)*26.)*.62*smoothstep(12.,4.,D)*(.35+.65*smoothstep(.45,.75,kjn(vec2(e*9.,Z*.35-T*.9))));}b=min(b+exp(-x*x*.9)*.22,1.);b*=.92*smoothstep(48.,8.,D);
     /* 近くの子たちが、いま歩いてきた跡（mure_3.js?v=1230k の位置の記録） */float e=0.;for(int j=0;j<47;j++){if(j+1>=KJ_an)break;vec4 q0=KJ_a[j],q1=KJ_a[j+1];if(q0.w!=q1.w)continue;vec2 u=q1.xy-q0.xy,z=P.xy-q0.xy;float t=clamp(dot(z,u)/max(dot(u,u),1e-4),0.,1.),L=length(z-u*t);e=max(e,exp(-L*L*42.)*mix(q0.z,q1.z,t));}
     c*=1.-.16*(1.-m)*y*g*(1.-min(b,1.));c+=(1.-c*.72)*vec3(1.,.86,.60)*min(b*.80+e*1.05,1.15)*y*g;}}}
  else if(f==3){float k=0.;for(int j=0;j<6;j++){float t=float(j)*1.047+.4;k+=kjha(kjO(ua,fc,vec2(cos(t),sin(t))*.020));}k/=6.;k*=smoothstep(.22,.60,k)*(1.-.7*y);float e=ha*(1.-so)*(1.-.35*y);c=mix(c,vec3(1.,.84,.79)*(.30+l*1.45),e*g*.92);c+=(1.-c*.6)*vec3(.80,.24,.26)*k*(1.-e*.6)*(1.-so*.5)*.34*(.85+.15*sin(T*1.1+W.x))*g;}
  else if(f==4){/* 日なたには光がたまり、影の向きに沿って流れる */float s=kjHi(a)*(1.-so),x=dot(W.xy,vec2(KJ_s.y,-KJ_s.x)),z=dot(W.xy,KJ_s.xy);float n=kjn(vec2(x*7.,z*.55-T*.35))*.6+kjn(vec2(x*19.,z*1.1-T*.5))*.4;c=mix(c,c*mix(vec3(.55,.64,.92),vec3(1.05,1.01,.93),s),g*(1.-m)*(1.-so)*.9);c+=vec3(1.,.80,.44)*s*(y*smoothstep(.48,.80,n)*.26*smoothstep(44.,8.,D)+.05)*(KJ_q[i].w>2.5?.30:mix(.55,1.,m)*mix(1.,.30,KJ_b[0].w))*g;if(KJ_b[0].w>0.&&KJ_q[i].w<2.5)c=mix(c,min(c,a*1.12+.02),KJ_b[0].w*(1.-so));c=mix(c,min(c,min(a*1.34+.04,.90+.10*a)),1.-so);}
  else if(f==5){vec3 e=KJ_l.xyz-P;float d=dot(e,e),E=KJ_l.w/(d+.40),q=acos(clamp(dot(r,normalize(KJ_l.xyz)),-1.,1.));c*=1.-vec3(.30,.27,.16)*g*(1.-m)*(1.-.6*so);c=mix(c,a*vec3(1.26,.95,.60)*mix(1.12,1.,m),(1.-exp(-E*2.4))*(1.-so)*g*mix(.9,1.,m));c+=vec3(1.,.70,.38)*(.20*exp(-q*q/.0030)+.05/(1.+q*q*160.))*KJ_l.w*step(length(KJ_l.xyz)*.9,dist+.6)*g;}
  else if(f==6){/* 長く見つづけた時の景色：葉と雲は流れ、石と建物は残る。雲の影が、はやく渡る */float hs=0.;if(y<.99){vec3 s=vec3(0.);for(int j=0;j<7;j++)s+=kjO(ua,fc,vec2(cos(float(j)*2.4),sin(float(j)*2.4))*.0040*sqrt(float(j)));s/=7.;/* 葉かどうかは、ならした色で決める（一点の色だと、画の升目が出る） */hs=kjha(s)*(1.-y);c=mix(c,mix(s,mix(vec3(kjL(s)),s,.72)*mix(vec3(.91,.97,1.05),vec3(1.11,.985,.85),.5+.5*sin(T*.55+dot(r.xy,KJ_k)*1.6)),m),hs*g);}
   /* 雲の影は、向きと平らな地面だけで決める（距離の画を使うと、葉の一枚ごとに飛んで升目が出る）。遠くと空は、向きだけの大きな明暗へつなぐ */float E=min(KJ_g.z/min(r.z-dot(KJ_g.xy,r.xy),-.004),60.);vec2 V=KJ_e.xy+r.xy*E;float k=kjn(V*.10+KJ_k*-T*.62)*.7+kjn(V*.27-KJ_k*T*1.1)*.3;c*=mix(1.,mix(.52,1.14,smoothstep(.38,.58,k)),g*.85*smoothstep(38.,10.,E));k=kjn(vec2(dot(r.xy,vec2(.8,.6)),r.z*1.3+dot(r.xy,vec2(-.5,.7))*.5)*1.7-T*vec2(.16,.03));c*=mix(1.,mix(.76,1.08,smoothstep(.25,.75,k)),g*smoothstep(10.,38.,E));}
  else if(f==15){/* 石の時間：葉も空も、またたく間に過ぎる淡いもの。動かない石と地面だけが、目地や粒までくっきり残る */
   float hi_=max(a.r,max(a.g,a.b)),st=(1.-ha)*(1.-so)*smoothstep(.42,.16,(hi_-min(a.r,min(a.g,a.b)))/(hi_+.06));vec3 v=vec3(0.);for(int j=0;j<6;j++){float t=float(j)*1.047;v+=kjO(ua,fc,vec2(cos(t),sin(t))*.0075);}v/=6.;
   float n=kjn(vec2(W.x+W.y*.6,W.z*5.+W.x*.3)*1.7)*.6+kjn(vec2(W.x-W.y,W.y+W.z*2.)*4.3)*.4;vec3 k=c*(1.+clamp((l-kjL(v))*3.2,-.22,.20))*mix(vec3(.95,.97,1.),vec3(1.08,1.01,.91),smoothstep(.30,.70,n));c=mix(c,k,st*g*smoothstep(60.,14.,D)*mix(.85,1.,m));
   float u=.5+.5*sin(T*.9+kjn(W.xy*.3)*6.);c=mix(c,vec3(l*.55+.36)*vec3(1.,.985,.95),max(ha*(1.-so),0.)*g*(.50+.25*u));}
  else if(f==7){/* 地面の水：ぬれた面と水たまりに空と町が映り、低いほうへ流れる */
   if(y>.01){vec2 q=W.xy;float n=kjn(q*.50)*.62+kjn(q*1.6+7.)*.38,b=max(mix(smoothstep(.45,.55,n),smoothstep(.545,.60,kjKubo(q)),KJ_b[0].w),umi),e=0.;vec2 o=vec2(0.);for(int j=0;j<2;j++){vec2 gg=q*(2.6+float(j)*1.3)+float(j)*3.7,cc=floor(gg);float ra=kjh(cc+float(j)*17.),t=fract(T*(.40+.2*ra)+ra);vec2 v=fract(gg)-vec2(.3+.4*kjh(cc+5.),.3+.4*kjh(cc+9.));float L=length(v),x=exp(-pow((L-t*.42)*22.,2.))*(1.-t)*(1.-t)*step(.62,ra);e+=x;o+=v/(L+1e-3)*x;}
    float np=smoothstep(30.,5.,D);vec3 nn=normalize(vec3((o*.10+(vec2(kjn(q*7.+T*.7),kjn(q*7.-T*.6+5.))-.5)*mix(.13,.035,b))*np,1.)),v=reflect(r,nn);v.z=abs(v.z)+.01;v=normalize(v);float t=clamp(kjD(v)-D,.4,60.);vec4 u=kjM(normalize(P+v*t),mix(3.5,1.,b));float fr=mix(.16,.92,pow(1.-clamp(-r.z,0.,1.),2.6))*mix(.45,1.,b);
    vec2 lo=P.xy-KJ_p.xy,q2=vec2(abs(lo.x*KJ_p.w-lo.y*KJ_p.z),dot(lo,KJ_p.zw)+KJ_g.w),fl=normalize(vec2(.022,-dot(KJ_g.xy,KJ_p.zw)));float ax=dot(q2,vec2(fl.y,-fl.x)),az=dot(q2,fl),s=kjn(vec2(ax*9.,az*.9-T*1.1))*.6+kjn(vec2(ax*21.,az*1.6-T*1.7))*.4;
    vec3 x=mix(c,c*mix(.84,.66,b),1.);x=mix(x,u.rgb*vec3(.90,.95,1.),fr*u.a);x+=vec3(.92,.96,1.)*(e*.16*smoothstep(12.,3.,D)+smoothstep(.62,.90,s)*.07*np*(1.-b*.5));c=mix(c,x,y*g*(1.-.75*umi)*smoothstep(80.,45.,D)*mix(1.,mix(.05,.88,b),KJ_b[0].w));}
   else{float s=kjn(vec2((W.x+W.y)*6.,W.z*.7+T*.9));c+=vec3(.85,.92,1.)*smoothstep(.72,.95,s)*.10*(1.-so)*(1.-ha)*smoothstep(22.,6.,D)*g;}}
  else if(f==8){/* 日の当たらない低い所に、しめりけと、苔の色 */float s=1.-kjHi(a),lo=1.-smoothstep(.10,1.5,h),x=abs(dot(P.xy-KJ_p.xy,vec2(KJ_p.w,-KJ_p.z))),q=kjn(W.xy*1.3+W.z*1.7)*.6+kjn(W.xy*4.7-W.z*3.1)*.4,e=smoothstep(.46,.80,q+.26*s-.13*y+.12*smoothstep(.8,2.4,x))*mix(s,1.,.20*smoothstep(.46,.72,q))*lo*(1.-umi)*(1.-so);float z=kjn(vec2(W.x+W.z*.7,W.y-W.z*.4)*34.)*.5+kjn(vec2(W.x+W.z,W.y+W.z)*71.)*.5;c*=1.-.28*s*lo*(1.-so)*g;vec3 k=mix(vec3(.07,.10,.045),vec3(.44,.52,.26),clamp(l*1.35+(z-.5)*.6*smoothstep(12.,2.,D),0.,1.));c=mix(c,k,e*g*.70*smoothstep(26.,6.,D));}
  else if(f==10||f==11){float hq=0.,hz=0.;for(int j=0;j<6;j++){float t=float(j)*1.047+.2;vec2 o_=vec2(cos(t),sin(t))*.012;hq+=kjha(kjO(ua,fc,o_));hz+=smoothstep(.08,.30,abs(log(zOf(texelFetch(M0,ivec2(clamp(fc+o_/tn*.5,0.,.99999)*vec2(textureSize(M0,0))),0))/max(D,.05))));}hq=max(hq,6.*smoothstep(.52,.95,hz/6.));float v=(1.-.88*smoothstep(.10,.45,hq/6.))*smoothstep(.12,.45,h)*(1.-so)*(f==11?smoothstep(90.,30.,D):smoothstep(40.,10.,D)),q,s;if(f==10){q=fract(h*.17-T*.30+kjn(W.xy*.45)*1.6);s=pow(.5+.5*sin(h*19.-T*17.),2.);float e=exp(-pow((q-.5)*4.2,2.));c*=1.-.16*(1.-m)*v*g;c+=(1.-c*.6)*KI*v*e*(.24+.86*s*smoothstep(40.,9.,D))*(.55+l*1.1)*g;vec2 b=P.xy-KJ_l.xy;float R_=length(b);c+=(1.-c*.6)*KI*y*pow(.5+.5*sin(R_*9.-T*9.),4.)*exp(-R_*.30)*.50*g;}
   else{s=(W.x*.8+W.y*.6)*5.;float z=smoothstep(10.,40.,D);q=mix(kjn(vec2(s*2.2,h*.55+T*.75))*.6+kjn(vec2(s*5.,h*.9+T*1.1))*.4,kjn(vec2(s*.35,h*.13+T*.45))*.6+kjn(vec2(s*.9,h*.22+T*.7))*.4,z);c+=(1.-c*.6)*vec3(1.,.90,.72)*v*smoothstep(.46,.86,q)*mix(.34,.92,exp(-max(h,0.)*.28))*(.5+l)*g;c*=1.-.14*(1.-m)*v*g;float x=smoothstep(.7,.0,h)*(1.-y)*(1.-so)*smoothstep(60.,20.,D);c+=(1.-c)*vec3(1.,.86,.6)*x*.75*g;vec2 b=P.xy-KJ_l.xy;float R_=length(b);c+=(1.-c*.6)*KI*y*(exp(-R_*R_*7.)*.62+exp(-R_*1.5)*.30)*g;}}
  else if(f==12){/* 風：高さのちがう五つの層を、道なりに流れる線。物の手前だけ */float n=0.;for(int j=0;j<4;j++){if(r.z>.24)break;float e=float(j),z=KJ_g.z+.22+e*e*.16+e*.30;if(abs(r.z)<.004)break;float t=z/r.z;if(t<.7||t>34.)continue;vec2 q=r.xy*t+KJ_e.xy;float u=dot(q,KJ_k),s=dot(q,vec2(KJ_k.y,-KJ_k.x));z+=.16*sin(u*.55+e*2.+s*.7);t=z/r.z;if(t<.7||t>D)continue;q=r.xy*t+KJ_e.xy;u=dot(q,KJ_k);s=dot(q,vec2(KJ_k.y,-KJ_k.x))+.30*sin(u*.32+e*1.7);float la=s*1.5+e*.37,li=floor(la),ra=kjh(vec2(li,e*7.+3.)),x=fract(u*(.07+.05*ra)-T*(.42+.30*ra)+ra),px=max(.035,t*tn.y/res.y*3.2/max(abs(r.z),.06)*.35);n+=smoothstep(px*1.5+.03,0.,abs(fract(la)-.5))*smoothstep(0.,.75,x)*smoothstep(1.,.90,x)*step(.52,ra)*smoothstep(24.,6.,t)*smoothstep(0.,.8,D-t)*smoothstep(1.2,3.2,t);}c+=(1.-c*.75)*vec3(1.,.98,.92)*min(n,1.)*.46*(1.-smoothstep(.07,.24,r.z))*mix(1.,.55*smoothstep(-.02,.05,r.z),KJ_b[0].w)*g;{vec2 b_=kjMau(r,dist,vec2(.03,.20),mix(.66,.56,KJ_b[0].w),.030,0.);c=mix(c,mix(vec3(.46,.27,.12),vec3(.68,.50,.21),fract(b_.y*7.))*(.50+.65*smoothstep(.1,.6,l)),min(b_.x,1.)*.95*g);}}
  else if(f==13){float e=clamp(l*1.9+.10,0.,1.);vec2 sz=vec2(textureSize(DA,0)),un=ua*sz-.5,q0=floor(un+.5);vec3 su=vec3(0.),at=su;float s0=0.,s1=0.;for(int j=0;j<9;j++){vec2 t=q0+vec2(float(j%3)-1.,float(j/3)-1.),of=t-un;float dd=walk<.5?dOf(DA,(t+.5)/sz).x:dist,q=exp(-dot(of,of)*1.5),s=dd-KJ_v.x;s0+=q;if(dd>900.){s1+=q;continue;}if(s<-12.||KJ_v.y>.5)s=mod(s+12.,24.)-12.;float ri=exp(-s*s/.20)*1.2+(s<0.?exp(s*.17)*.62:0.);at+=mix(vec3(.62,.55,.42),vec3(.48,.50,.47),smoothstep(3.,26.,dd))*max(smoothstep(0.,3.,KJ_v.x-min(dd,72.)),KJ_v.y)/(1.+dd*.012)*q;su+=mix(vec3(1.,.83,.55),vec3(.86,.88,.80),smoothstep(3.,26.,dd))*ri*q;if(walk>.5)break;}
   su*=mix(.38,1.,smoothstep(1.,16.,KJ_v.x));vec3 k=(su/s0*e*mix(.50,.74,m)+at/s0*sqrt(l+.004)*.62*m)*(1.-smoothstep(0.,.15,s1/s0)*smoothstep(-.01,.06,a.b-a.r))*(1.-so);c+=(1.-c*mix(.8,0.,m))*k*g;}
  else if(f==14){float t_=smoothstep(.2,.6,y),e=dc>390.?0.:tosen(mix(dc,D,t_))*mix(ho,1.,t_)*(1.-smoothstep(-.075,-.03,r.z));c+=(vec3(1.,.93,.78)-c)*e*.85*g;}
  /* ---- 工学の五人。おなじ場所の、まず見る物。色と動きは、見せ方のために決めた値 ---- */
  else if(f==16){/* 土木工学：地面にかかる力（立っている物の足もとほど強い）と、数センチの高い低い、下り坂の向き。力の広がりは、距離の画から「そばに何か立っているか」を読み、離れるほど弱める（強さの値は見せ方） */
   if(y>.01){float p=0.;for(int j=0;j<14;j++){float t=float(j)*2.39996,q=.22+.19*float(j);p+=kjTatsu(P+vec3(cos(t)*q,sin(t)*q,.75))/(1.+q*.9);}p=1.-exp(-p*.62);
    float z_=(r.z*min(dc,90.)-KJ_g.z-dot(P.xy,KJ_g.xy))*smoothstep(16.,5.,D);vec3 k=vec3(.60,.565,.50)*(.30+l*1.25);k=mix(k,k*vec3(.74,.90,1.10),smoothstep(-.004,-.05,z_));k=mix(k,k*vec3(1.10,1.02,.86),smoothstep(.004,.05,z_));
    float b=.5+.5*cos(p*17.-T*.8);k=mix(k,mix(vec3(.66,.45,.30),vec3(.62,.25,.14),smoothstep(.35,.85,p))*(.36+l*1.05),smoothstep(.04,.62,p)*.84);k+=vec3(1.,.74,.48)*b*b*b*smoothstep(.08,.30,p)*.11*smoothstep(26.,8.,D);
    float s_=length(KJ_g.xy);if(s_>.004){vec2 n=KJ_g.xy/s_;float u=dot(W.xy,n),v=dot(W.xy,vec2(n.y,-n.x))*2.2,i_=floor(v),x=fract(u*.55+T*.16+kjh(vec2(i_,3.)));k+=(1.-k)*vec3(.96,.97,1.)*smoothstep(.10,.03,abs(fract(v)-.5))*smoothstep(0.,.45,x)*smoothstep(.62,.50,x)*smoothstep(.004,.03,s_)*.42*smoothstep(18.,5.,D)*(1.-p);}
    c=mix(c,k,y*g*(1.-umi)*smoothstep(75.,35.,D)*mix(.80,1.,m));}}
  else if(f==17){float fu=KJ_b[0].w;/* 有機土木：土の中の、水と空気の通り道を、地面の上の筋で。木や草のそばほど、こまかい。筋の形は見せ方（測った物ではない）で、濃さは、そばに緑があるかを画から読む */
   if(y>.01){float n=0.;for(int j=0;j<6;j++){float t=float(j)*2.39996,q=.5+.42*float(j);vec3 v=P+vec3(cos(t)*q,sin(t)*q,.5);n+=kjha(kjM(normalize(v),2.).rgb)*(1.-smoothstep(.0,3.5,abs(kjD(normalize(v))-length(v))));}n=smoothstep(.2,3.2,n);
    vec2 q=W.xy*.55;q+=(vec2(kjn(q*1.7+3.),kjn(q*1.7+19.))-.5)*.9+(vec2(kjn(q*4.9+5.),kjn(q*4.9+23.))-.5)*.22;float v1=kjSuji(q,.020),v2=kjSuji(q*2.1+7.,.026),v3=kjSuji(q*4.6+13.,.040)*smoothstep(13.,4.,D);
    float e1=kjn(q*.8+31.),pu=.5+.5*sin(dot(q,vec2(3.1,2.3))+e1*7.-T*1.5);v2*=smoothstep(.56,.30,e1-.30*n);v3*=smoothstep(.62,.85,e1+.45*n);vec3 k=mix(vec3(.165,.125,.088),vec3(.60,.49,.355),clamp(l*1.25,0.,1.))*(.88+.24*kjn(W.xy*9.))*(1.+(kjn(W.xy*31.)-.5)*.42*smoothstep(11.,2.,D)+(kjn(W.xy*83.)-.5)*.34*smoothstep(5.,1.5,D));k*=mix(1.,.72,kjSuji(q,.085));
    k=mix(k,mix(vec3(.30,.47,.47)*(.50+.62*pu),vec3(.115,.090,.066)*(1.+.7*pu),fu)*(.42+l*.85),v1*mix(.88,.60,fu));k=mix(k,vec3(.90,.80,.60)*(.60+.40*(1.-pu))*(.5+l),max(v2,v3*.75)*(.34+.46*n));if(fu>.0){float ma=kjMa(ua,fc,D);k=mix(k,k*clamp(l/(ma+.01),.35,1.7)*1.22+vec3(.030,.022,.012),fu);}c=mix(c,k,y*g*(1.-umi)*smoothstep(48.,14.,D)*mix(mix(.82,1.,m),.72*kjWaki(P,W),fu));}
   else c*=mix(vec3(1.),vec3(1.10,1.12,.92),ha*(1.-so)*g);}
  else if(f==18){/* 建築：人のいる場所の、日ざしと、おおい。線の傾きは、冬至の正午の日の高さ（北緯35.8度で約31度）。上に軒や枝があるかは、距離の画から読む */
   float o=0.;if(D<45.&&so<.5)for(int j=0;j<6;j++){float z=1.5+.75*float(j);vec3 v=P+vec3(0.,0.,z-max(h,0.)*.6);float L=length(v),q=kjD(v/L);o+=smoothstep(2.6,.6,L-q)*smoothstep(-.9,-.2,L-q)*step(.4,z-max(h,0.)*.6);}o=smoothstep(.4,2.6,o)*smoothstep(3.6,2.4,h)*(1.-so)*(1.-ha*.7);
   float s=kjHi(a)*(1.-so);c=mix(c,a*vec3(1.16,1.02,.78)+vec3(.05,.03,0.),s*(1.-o)*.70*g);c=mix(c,mix(vec3(l),a,.75)*vec3(1.30,.92,.62)+vec3(.075,.040,.012),o*.80*g*smoothstep(45.,20.,D));
   if(dc<60.){vec3 q=r*dc+KJ_e;float u=(q.z*.860+q.y*-.511)*1.35-T*.05,w=max(fwidth(u),.012),e=smoothstep(w*1.6+.030,.012,abs(fract(u)-.5));c+=(1.-c*.6)*vec3(1.,.86,.52)*e*ho*(1.-o)*(1.-ha)*(1.-so)*(.16+.50*s)*(1.-smoothstep(.0,.5,y))*smoothstep(.5,.2,w)*smoothstep(45.,12.,D)*g;}}
  else if(f==19){/* 造園：木がこれから伸びる分と、歩く人の目が向かう先。伸びる広さと速さは、見せ方のために決めた値 */
   float k=0.,k2=0.;for(int j=0;j<8;j++){float t=float(j)*.7854+.2;vec2 v=vec2(cos(t),sin(t));k+=kjha(kjO(ua,fc,v*.030));k2+=kjha(kjO(ua,fc,v*.075));}k/=8.;k2/=8.;
   float gr=.5+.5*sin(T*.42-1.2),hs=smoothstep(.35,.8,max(ha,k)),e=max(smoothstep(.16,.42,k),smoothstep(.10,.40,k2)*gr)*(1.-hs)*(1.-y);vec2 q=vec2(atan(r.x,r.y)*26.,r.z*30.);q+=(vec2(kjn(q*.7),kjn(q*.7+9.))-.5)*2.2;float b=smoothstep(.80,.97,1.-abs(kjn(q)*2.-1.))*.8+smoothstep(.80,.97,1.-abs(kjn(q*2.4+5.)*2.-1.))*.5;
   /* 手前は濃く、奥ほど淡く：見え隠れする奥ゆき */float oku=smoothstep(1.6,4.3,log(max(D,1.)))*(1.-smoothstep(.03,.22,max(k,k2))*(1.-y))*(1.-so);c=mix(c,vec3(.86,.815,.71),oku*.46*g);c*=1.-.20*(1.-smoothstep(1.4,2.8,log(max(D,1.))))*(1.-y)*(1.-hs)*g;
   c=mix(c,c*vec3(.90,1.10,.76)+vec3(.0,.035,.0),hs*(1.-y)*g*.8);c=mix(c,mix(c,vec3(.55,.74,.38),.40)+vec3(.30,.36,.16)*b*.55,e*g*.85);
   float v=acos(clamp(dot(normalize(vec3(r.xy,r.z*1.25)),vec3(KJ_p.zw,0.)),-1.,1.));c*=mix(1.,.74,smoothstep(.22,.85,v)*g*(1.-.55*so));c+=(1.-c*.75)*vec3(1.,.91,.70)*exp(-v*v*22.)*.36*g*(1.-.4*so);
   float z=dot(P.xy-KJ_p.xy,KJ_p.zw)+KJ_g.w,x=abs(dot(P.xy-KJ_p.xy,vec2(KJ_p.w,-KJ_p.z)));c+=(1.-c)*vec3(1.,.93,.76)*y*exp(-x*x*.55)*(.10+.22*pow(.5+.5*sin(z*.9-T*1.3),3.))*smoothstep(40.,6.,D)*g;}
  else if(f==20){/* 農業：地面が一日に受ける日ざしの合計（冬至の9時から15時まで、1時間半ごとの五回。北緯35.8度。さえぎる物は距離の画から読む）と、土。畝の形は見せ方 */
   if(y>.01){float s=0.;for(int j=0;j<5;j++){vec3 d=j==0?vec3(.649,-.702,.293):j==1?vec3(.351,-.818,.455):j==2?vec3(0.,-.860,.511):j==3?vec3(-.351,-.818,.455):vec3(-.649,-.702,.293);float k=1.;for(int i=0;i<4;i++){float t=1.2+2.0*float(i)*(1.+.40*float(i));vec3 v=P+d*t+vec3(0.,0.,.05);float L=length(v),q=kjD(v/L);k*=1.-.85*smoothstep(-.1,1.5,L-q)*smoothstep(10.,5.,L-q);}s+=k*d.z;}s/=2.007;s=mix(s,kjHi(a),.22);
    float u=W.x*1.35+.10*kjn(W.xy*1.1),f_=fract(u),ri=.5+.5*cos(f_*6.2832),sl=sin(f_*6.2832),fa=smoothstep(26.,9.,D),n=kjn(W.xy*7.)*.6+kjn(W.xy*19.)*.4;vec3 k=mix(vec3(.180,.158,.165),vec3(.585,.470,.330),smoothstep(.05,.98,s));k*=(.62+.55*l+.30*(n-.5)*smoothstep(16.,4.,D));k*=1.+fa*(.30*(ri-.5)+.22*sl*KJ_s.x);k+=vec3(1.,.70,.32)*smoothstep(.55,1.,s)*.075*(.75+.25*sin(T*.5));
    c=mix(c,k,y*g*(1.-umi)*smoothstep(70.,30.,D)*mix(.82,1.,m));}
   else c*=mix(vec3(1.),vec3(1.16,1.06,.72),ha*(1.-so)*g);}
  /* ---- 二回目の九人 ---- */
  else if(f==21){/* タネ：いちばん低い目の高さ。足もとのすきまが谷になり、光のとどく所に、芽の色が灯る。深さは、画の暗い所を大きく見せたもの */
   float lo=(1.-smoothstep(.15,.9,h))*(1.-so)*smoothstep(26.,5.,D),z=mix(1.5,.5,smoothstep(1.5,9.,D)),va=0.,q=0.;/* すきま＝両がわが明るく、まん中が暗い所。影の境は、すきまに数えない */
   for(int j=0;j<4;j++){float t=float(j)*.7854+.1;vec2 o=vec2(cos(t),sin(t));float a0=kjL(kjO(ua,fc,o*.0065*z)),a1=kjL(kjO(ua,fc,-o*.0065*z)),b0=kjL(kjO(ua,fc,o*.0150*z)),b1=kjL(kjO(ua,fc,-o*.0150*z));va=max(va,max(min(a0,a1),min(b0,b1)*.97));q+=a0+a1+b0+b1;}q*=.0625;
   float ga=(va-l)/(va+.06),fu=smoothstep(.07,.30,ga),d=clamp((l-q)/(q+.08),-.30,.24);vec3 k=c*(1.+d*1.7);k=mix(k,k*vec3(.34,.33,.26),fu*.80);k+=vec3(.15,.115,.05)*smoothstep(.02,.22,d)*(.3+l);
   float me=smoothstep(.30,.62,kjn(W.xy*1.7+3.)*.7+kjn(W.xy*7.)*.3)*mix(.45,1.,smoothstep(.15,.55,q));k=mix(k,vec3(.45,.60,.22)*(.40+.80*q)*(.85+.15*sin(T*1.1+kjn(W.xy)*9.)),smoothstep(.04,.18,ga)*me*.76);k*=vec3(1.06,1.0,.88);c=mix(c,k,lo*g);}
  else if(f==22){if(m<.99){vec3 s=vec3(0.),z=vec3(0.);for(int j=0;j<6;j++){float t=float(j)*1.047+.3;s+=kjO(ua,fc,vec2(cos(t),sin(t))*(j%2==0?.0060:.0125));vec3 v=kjO(ua,fc,vec2(cos(t+.5),sin(t+.5))*(j%2==0?.075:.15));z+=(v-kjL(v))/(kjL(v)+.10);}s/=6.;z/=6.;float q=kjL(s);vec3 d=(s-q)/(q+.10)-z*.82;d*=9.*smoothstep(.022,.085,length(d));d/=1.+length(d)*1.15;d-=kjL(d);c=mix(c,c*(1.+d*mix(.84,.35,so)*mix(1.,.45,KJ_b[0].w*y)),g*(1.-m)*.75);}}
  else if(f==23){/* 葉と小枝だけに、こまかい波が走る。ところどころから、輪になって広がる */
   float hs=0.;for(int j=0;j<5;j++){float t=float(j)*1.257;hs+=kjha(kjO(ua,fc,vec2(cos(t),sin(t))*.006));}hs=smoothstep(.12,.7,max(hs/5.,ha*.8))*(1.-so)*(1.-.75*y);vec2 q=vec2(W.x*.8+W.y*.6,W.z)*.62;float b=0.;for(int j=0;j<2;j++){vec2 u=q*(1.+.7*float(j))+float(j)*5.3,i_=floor(u);float ra=kjh(i_+float(j)*9.),t=fract(T*(.22+.14*ra)+ra);vec2 v=fract(u)-vec2(.3+.4*kjh(i_+3.),.3+.4*kjh(i_+8.));float L=length(v);b+=pow(.5+.5*sin(L*62.-T*15.),2.)*exp(-pow((L-t*.62)*6.5,2.))*(1.-t)*1.5;}
   c*=1.-.15*(1.-m)*(1.-hs)*(1.-so)*g;c=mix(c,mix(c,a*vec3(1.08,1.08,.88)+vec3(.03,.03,.015),.70),hs*g);c+=(1.-c*.6)*vec3(1.,.86,.52)*min(b,1.2)*hs*.86*g;
   /* 葉の無い所では、物のふち（小枝・布・軒の端）を、同じ波がつたう */vec3 Wm=r*min(kjNara(r,ua,dist).x,90.)+KJ_e;float px=.0040,ed=length(vec2(kjL(kjO(ua,fc,vec2(px,0.)))-kjL(kjO(ua,fc,vec2(-px,0.))),kjL(kjO(ua,fc,vec2(0.,px)))-kjL(kjO(ua,fc,vec2(0.,-px))))),s=(.35+.65*pow(.5+.5*sin((Wm.x+Wm.y)*7.+Wm.z*9.-T*8.),3.))*smoothstep(.38,.66,kjn(vec2(Wm.x+Wm.y,Wm.z)*.55-T*.16))*(1.-.85*smoothstep(.16,.42,ed));c+=(1.-c*.6)*vec3(1.,.84,.55)*smoothstep(.05,.22,ed)*(1.-so)*(1.-y)*(1.-hs)*smoothstep(.2,.8,h)*s*.95*mix(1.,.6,walk)*mix(.75,1.,smoothstep(60.,14.,D))*g;}
  else if(f==24){/* 動くもの：動いている子の足もとと、風にゆれる葉だけ、色がもどる */float b=0.,e=0.;for(int j=0;j<12;j++){if(j>=KJ_mn)break;vec4 q=KJ_m[j];vec3 v=P-q.xyz;float L=length(v*vec3(1.,1.,.8));b=max(b,q.w*smoothstep(1.15,.22,L));vec2 u=P.xy-q.xy;float x=length(u);e+=q.w*exp(-pow((x-.42-.55*fract(T*.9+float(j)*.37))*9.,2.))*(1.-fract(T*.9+float(j)*.37))*y;}
   float hs=0.;for(int j=0;j<6;j++){float t=float(j)*1.047;hs+=kjha(kjO(ua,fc,vec2(cos(t),sin(t))*.009));}float n=smoothstep(.15,.6,hs/6.)*(1.-so*.6)*smoothstep(.56,.80,kjn(vec2(dot(W.xy,KJ_k)*.35-T*.9,W.z*.5)));vec3 k=(vec3(l)+(a-l)*1.35)*1.10;c=mix(c,k,max(b,n*.75)*g);c+=(1.-c)*vec3(1.,.96,.70)*min(e,1.)*.55*g;}
  else if(f==25){/* 目をとじた色の中の、声の灯り。壁のむこうの子も、手前の物を通して灯る */
   if(m<.99)c=mix(c,c*vec3(.92,.74,.68),g*(1.-m)*.7);for(int j=0;j<12;j++){if(j>=KJ_mn)break;vec4 q=KJ_m[j];vec3 v=q.xyz+vec3(0.,0.,.16);float L=length(v),x=acos(clamp(dot(r,v/L),-1.,1.))*max(L,1.2);if(x>3.||L>30.)continue;float p_=fract(T*.34+float(j)*.291),z=smoothstep(30.,16.,L);float b=exp(-x*x*3.4)*(.45+.75*q.w)+exp(-x*x*22.)*.55*q.w,w=exp(-pow((x-.35-p_*1.9)*(6.-3.*p_),2.))*(1.-p_)*(1.-p_)*q.w*.55;c+=(1.-c*.72)*mix(vec3(1.,.90,.66),vec3(1.,.82,.70),fract(float(j)*.381))*(b*.50+w*.8)*z*g;}c=min(c,vec3(1.,.93,.80));}
  else if(f==26){/* キノコ：しめった土に、点が、となりへ、またとなりへと、おくれて灯る。糸と点の並びは、見せ方のために決めた形 */
   if(y>.01&&D<60.){vec2 u=W.xy*.92,i_=floor(u);float b=0.,s_=0.,z=smoothstep(26.,5.,D),px=max(.012,D*tn.y/res.y*1.5);float wa=T*.55;vec3 k=mix(vec3(.135,.105,.125),vec3(.50,.415,.42),clamp(l*1.2,0.,1.))*(.86+.28*kjn(W.xy*8.));
    for(int j=0;j<9;j++){vec2 o=vec2(float(j%3)-1.,float(j/3)-1.),q=i_+o;vec2 a_=q+vec2(.2+.6*kjh(q),.2+.6*kjh(q+7.));float ki=dot(q,vec2(.23,.31))+kjh(q+2.)*.9,t=fract((wa-ki)*.20),on=smoothstep(0.,.035,t)*exp(-t*5.5);float L=length(u-a_);b+=(exp(-L*L*190.)*1.15+exp(-L*L*17.)*.34)*(.13+on);
     for(int n=0;n<2;n++){vec2 q2=q+(n==0?vec2(1.,0.):vec2(0.,1.));if(kjh(q*1.7+float(n)*3.)<.30)continue;vec2 b_=q2+vec2(.2+.6*kjh(q2),.2+.6*kjh(q2+7.)),d=b_-a_;float x=clamp(dot(u-a_,d)/dot(d,d),0.,1.);vec2 v=a_+d*x+vec2(-d.y,d.x)*.13*sin(x*6.28+kjh(q+float(n))*6.)-u;float e=smoothstep(px*2.+.022,px*.4,length(v)),g_=exp(-pow((x-t*7.)*4.,2.))*step(t,.2);s_+=e*(.20+1.1*g_);}}
    {float fu=KJ_b[0].w;s_*=mix(1.,.60*smoothstep(.50,.64,kjn(W.xy*1.1+5.)),fu);k=mix(k,k*clamp(l/(kjMa(ua,fc,D)+.01),.5,1.6)*1.25,fu);}k+=(1.-k)*(vec3(1.,.86,.76)*min(b,1.3)*z+vec3(.93,.80,.84)*min(s_,1.2)*.62*z);c=mix(c,k,y*g*(1.-umi)*smoothstep(60.,24.,D)*mix(.85,1.,m)*mix(1.,.58,KJ_b[0].w));}
   else c*=1.-.10*g*(1.-so);}
  else if(f==27){/* 水の底：ゆらぐ光の網が、上を向いた面に落ちる。低い音の波が、遠くから、ゆっくり体のそばまで来る */
   if(m<.99)c=mix(c,c*vec3(.66,.98,.93),g*(1.-m)*.8);vec2 q=W.xy*1.15+W.z*.55;vec2 w=vec2(kjn(q*.8+T*.30),kjn(q*.8-T*.26+9.))*1.5;float n=abs(kjn(q+w)-.5),n2=abs(kjn(q*1.9-w+4.)-.5),b=pow(1.-min(n*3.2,1.),5.)+.6*pow(1.-min(n2*3.2,1.),5.);c+=vec3(.62,1.,.86)*b*(y*.27+.10*(1.-y))*(1.-so)*(.35+l)*exp(-D*.06)*g;
   float p=fract(log(max(D,.8))*.62+T*.13),e=exp(-pow((p-.5)*7.,2.))*(.6+.4*kjn(r.xy*3.+T*.2));c+=(1.-c)*vec3(.50,.86,.80)*e*(1.-so)*.15*smoothstep(1.,5.,D)*g;c+=(1.-c)*vec3(.72,1.,.92)*smoothstep(.0,.55,r.z)*smoothstep(.2,1.,kjn(vec2(atan(r.x,r.y)*5.+r.z*1.2+T*.10,r.z*.5-T*.04))*.6+kjn(vec2(atan(r.x,r.y)*13.+r.z*2.6-T*.07,3.))*.4)*.20*g;}
  else if(f==40){/* 二人そろった時だけ見える物。何がどこにあるかは、画の明暗・くぼみのむら・風の向きから決め、形と速さは見せ方 */
   float mi=kjSu(7,P,W,0.),np=smoothstep(26.,4.,D),hi=kjHi(a);
   for(int j=0;j<6;j++){if(j>=KJ_kn)break;int u=int(KJ_ku[j].x);float v=KJ_ku[j].y,ki=fract(KJ_ku[j].x)/.9;if(v<.004)continue;vec3 c_0=c;
    if(u==1){/* 雨×土の中の道：たまった水が、土の道へしみていく。くぼみのふちから、外へ */
     if(y>.01){float ma=kjMa(ua,fc,D),me=smoothstep(.03,.22,(ma-l)/(ma+.05)),wk=kjWaki(P,W),b=smoothstep(.30,.55,mi)*(1.-smoothstep(.72,.98,mi)),e=max(b*.8,wk*.75)*smoothstep(.02,.30,wk+mi*.25);float su=.30+.70*smoothstep(.35,.85,kjn(W.xy*1.6-vec2(T*.10,T*.07)));vec3 so_=kjM(normalize(reflect(r,vec3(0.,0.,1.))),4.).rgb;
      c*=1.-.20*e*(1.-me)*v;c=mix(c,so_*1.05+.03,me*e*su*.80*np*v);float gl=pow(kjn(W.xy*23.+T*.35)*kjn(W.xy*31.-T*.28),3.);c+=(1.-c)*vec3(.95,.98,1.)*gl*e*me*3.*np*v;}}
    else if(u==2){/* 雨×風：水たまりの上を、風のさざ波が走る */
     if(y>.01){float a_=dot(W.xy,KJ_k),s=dot(W.xy,vec2(KJ_k.y,-KJ_k.x)),b=smoothstep(.55,.92,mi),pa=smoothstep(.42,.68,kjn(vec2(s*.55,a_*.38-T*.62))),h_=smoothstep(.56,.80,kjn(vec2(a_*14.-T*4.2+kjn(W.xy*2.6)*2.6,s*3.4)))*.62+smoothstep(.58,.82,kjn(vec2(a_*29.-T*6.6+kjn(W.xy*4.3+5.)*2.,s*7.6)))*.55*smoothstep(12.,4.,D);
      c+=(1.-c*.75)*vec3(.90,.95,1.)*(h_*.42-.04)*pa*b*y*v*np;}}
    else if(u==3){/* 風×匂い：地面の匂いの帯から、匂いが風下へ、ちぎれながら流れる */
     float n=0.;vec2 f=KJ_b[1].xy;for(int e=0;e<4;e++){float z_=.07+.10*float(e),t=(KJ_g.z+z_)/min(r.z-dot(KJ_g.xy,r.xy),-.004);if(r.z>-.004||t>30.||t>dist+.12*D)continue;vec2 q=r.xy*t,o=q-f;float d=dot(o,KJ_k)-float(e)*.35;if(d<-.1||d>8.)continue;float s=dot(o,vec2(KJ_k.y,-KJ_k.x))-(.30*sin(d*1.05-T*.8)+.13*sin(d*2.7-T*1.5+float(e)))*smoothstep(0.,2.5,d),si=.040+.055*d,x=s/si;if(abs(x)>3.)continue;
      float w=kjn(vec2(x*1.5+float(e)*7.,d*.75-T*.85))*.6+kjn(vec2(x*3.7+float(e)*3.,d*1.9-T*1.6))*.4;n+=smoothstep(.40,.66,w)*exp(-x*x*.55)*smoothstep(-.1,.25,d)*exp(-d*.22)*mix(1.,.62,smoothstep(.3,.9,kjSu(7,r*t,vec3(q+KJ_e.xy,0.),0.)));}
     c=mix(c,c*vec3(1.02,.93,.76)+vec3(.20,.140,.060),min(n*.62,.56)*v);}
    else if(u==4){/* 雨×匂い：雨つぶが土をたたくと、小さなつぶが、ふわっと上がる */
     float n=0.;for(int e=0;e<3;e++){float z_=.04+.10*float(e),t=(KJ_g.z+z_)/min(r.z-dot(KJ_g.xy,r.xy),-.004);if(r.z>-.004||t>14.||t>dist+.10*D)continue;vec2 q=(r.xy*t+KJ_e.xy)*1.7,i_=floor(q);float ra=kjh(i_+11.);if(ra<.50)continue;float p=fract(T*.55+ra*9.),x=length(fract(q)-vec2(.3+.4*kjh(i_+5.),.3+.4*kjh(i_+9.)))/1.7,h_=p*.30,rr=.035+.11*p;n+=exp(-x*x/(rr*rr))*exp(-pow((h_-z_)*11.,2.))*(1.-p)*(1.-smoothstep(.45,.9,kjSu(7,r.xyz*t,vec3(r.xy*t+KJ_e.xy,0.),0.)))*smoothstep(14.,5.,t);}
     c+=(1.-c*.7)*vec3(1.,.84,.58)*min(n,1.)*.62*v;}
    else if(u==5){/* 雨×苔：ぬれた苔が、もとの緑に戻る。日かげの低い所から、緑が広がっていく */
     float s=(1.-hi)*(1.-smoothstep(.2,1.7,h))*(1.-so),q=kjn(W.xy*1.3+W.z*1.7)*.6+kjn(W.xy*4.7-W.z*3.1)*.4,e=smoothstep(.40,.62,q+.18*sin(T*.5+W.x*.4))*s;c=mix(c,(vec3(.10,.19,.045)+vec3(.42,.72,.20)*l)*1.12,e*.62*v*smoothstep(24.,6.,D));c+=vec3(.9,1.,.7)*step(.985,kjh(floor(W.xy*26.+W.z*17.)))*e*np*.30*v*(.5+.5*sin(T*2.+W.x*9.));}
    else if(u==6){/* 日なた×タネ：日の届いたすきまだけに、芽が立つ */
     float n=0.;if(r.z<-.004&&D<9.){vec2 i_=floor(W.xy*3.1);for(int e=0;e<9;e++){vec2 q=i_+vec2(float(e%3)-1.,float(e/3)-1.);if(kjh(q+21.)<.55)continue;vec2 b=(q+vec2(.2+.6*kjh(q),.2+.6*kjh(q+7.)))/3.1-KJ_e.xy;vec3 g0=vec3(b,KJ_g.z+dot(b,KJ_g.xy));vec4 su=kjM(normalize(g0),1.);float on=smoothstep(.35,.75,kjHi(su.rgb))*su.a,z_=(.05+.05*kjh(q+3.))*on*(.92+.08*sin(T*1.3+kjh(q)*6.));if(z_<.01)continue;vec3 to=g0+vec3(0.,0.,z_),x=kjSen(r,g0,to);float L=length(g0),d1=length(r*dot(to,r)-to-vec3(KJ_p.w,-KJ_p.z,0.)*.016),d2=length(r*dot(to,r)-to+vec3(KJ_p.w,-KJ_p.z,0.)*.016);n=max(n,max(smoothstep(.007,.003,x.x*L),max(smoothstep(.019,.012,d1),smoothstep(.019,.012,d2))));}}
     c=mix(c,vec3(.44,.60,.22)*(.62+.45*l),n*v);}
    else if(u==7){/* 風×タネ：綿毛のタネが、風にのって渡る */
     vec2 b=kjMau(r,dist,vec2(.35,.34),.62,.020,1.);c=mix(c,vec3(1.,.99,.95),min(b.x,1.)*.92*v);}
    else if(u==8||u==9){/* 大工×土木：柱の足もとの重さが、地面の中で広がる。土木×建築：軒からの雨だれが、低いほうへ集まる */
     if(y>.01){float p=0.;for(int e=0;e<10;e++){float t=float(e)*2.39996,q=.25+.26*float(e);p+=kjTatsu(P+vec3(cos(t)*q,sin(t)*q,.75))/(1.+q*.9);}p=1.-exp(-p*.75);
      if(u==8){float b=pow(.5+.5*cos(p*11.+T*1.7),2.);c+=(1.-c*.7)*vec3(1.,.74,.42)*b*smoothstep(.04,.60,p)*.34*v*y*smoothstep(34.,9.,D);}
      else{float e=smoothstep(.05,.16,p)*smoothstep(.40,.24,p);vec2 n=normalize(KJ_g.xy+vec2(KJ_p.w,-KJ_p.z)*.02),q=W.xy;float a_=dot(q,n),s=dot(q,vec2(n.y,-n.x)),t=smoothstep(.16,.05,abs(fract(s*2.3+.25*sin(a_*1.7))-.5))*smoothstep(.45,.95,fract(a_*.5+T*.42+kjh(vec2(floor(s*2.3),2.))));vec2 g_=q*8.3,i_=floor(g_);float ph=fract(T*1.1+kjh(i_)*7.),L=length(fract(g_)-.3-.4*vec2(kjh(i_+3.),kjh(i_+6.)))+step(kjh(i_+13.),.45);c+=(1.-c*.7)*vec3(.86,.93,1.)*(exp(-pow((L-ph*.45)*16.,2.))*(1.-ph)*e*.45*np+t*.16*np*smoothstep(.02,.2,p)*(1.-smoothstep(.5,.8,p)))*v*y;}}}
    else if(u==10){/* キノコ×造園：根の先の土の中で、二つの菌の糸の房が、ふれ合うくらい。木から木へは、つながない */
     if(y>.01){float n=0.;for(int e=0;e<6;e++){float t=float(e)*2.39996,q=.7+.6*float(e);vec3 s=P+vec3(cos(t)*q,sin(t)*q,.9);n+=kjTatsu(s);}n=smoothstep(.1,1.6,n);vec2 q=W.xy*1.15;q+=(vec2(kjn(q*2.1+3.),kjn(q*2.1+19.))-.5)*.6;float A=smoothstep(.50,.64,kjn(W.xy*.95+11.)),B=smoothstep(.50,.64,kjn(W.xy*.95+57.)),t=max(kjSuji(q*1.6,.034)*A,kjSuji(q*2.6+4.,.036)*B),h_=A*B*(.5+.5*sin(T*1.3+kjn(W.xy)*9.));c+=(1.-c*.6)*mix(vec3(.93,.86,.74),vec3(.98,.93,.72),h_)*t*(.34+.75*h_)*mix(.45,1.,smoothstep(.02,.35,n))*np*y*v*1.7;}}
    else if(u==11){/* ミツバチ×色くらべ：人には目立つ赤が、ミツバチには暗い。同じ物を、二つの目で、かわるがわる */
     float rd=smoothstep(.05,.20,a.r-max(a.g*1.08,a.b))*(1.-so),w=smoothstep(-.18,.18,sin(dot(W,vec3(.55,.55,.9))*1.5-T*.75));c=mix(c,mix(kjBee(a,0.,0.)*vec3(.62,.62,.85),a*vec3(1.30,.95,.86)+vec3(.05,.0,.0),w),rd*.92*v);}
    else if(u==13){/* 土の中の道×風：森の上を風が通ると、空気がゆっくり押し引きされ、土のすきまから息が出入りする。息の間は見せ方 */
     float lu=.5+.5*sin(T*.62+kjn(W.xy*.22)*5.),n=0.;for(int e=0;e<5;e++){float z_=.03+.065*float(e),t=(KJ_g.z+z_)/min(r.z-dot(KJ_g.xy,r.xy),-.004);if(r.z>-.004||t>18.||t>dist+.15*D)continue;vec3 p=r*t;vec2 q=p.xy+KJ_e.xy;float w=kjWaki(p,vec3(q,0.)),k=kjn(q*2.6+vec2(0.,float(e)*.8-T*.30))*.6+kjn(q*7.3-vec2(T*.12,float(e)*1.3-T*.42))*.4;n+=w*smoothstep(.44,.72,k)*exp(-pow((z_-.30*lu)*8.,2.))*smoothstep(18.,6.,t);}
     c+=(1.-c)*(1.-.5*l)*vec3(1.,.94,.84)*min(n*.62,.52)*v;if(y>.01){float w=kjWaki(P,W),su=smoothstep(.52,.66,kjn(W.xy*4.2)*.6+kjn(W.xy*11.)*.4);c+=(1.-c)*(1.-l)*vec3(.20,.15,.09)*su*w*lu*np*v;}}
    else if(u==14){/* 土の中の道×匂い：掘りたての土は、匂いが強い。掘った所から、土の匂いが低く広がる。色は見せ方 */
     vec2 f=KJ_b[0].xy;if(y>.01){vec2 o=P.xy-f;float L=length(o)+(kjn(W.xy*3.1)-.5)*.30+(kjn(W.xy*9.)-.5)*.12,m_=smoothstep(.62,.42,L),k=kjn(W.xy*27.)*.6+kjn(W.xy*61.)*.4;c=mix(c,vec3(.235,.180,.135)*(.45+1.1*k)*(.55+.9*smoothstep(.05,.6,l)),m_*.60*v);}
     float n=0.;for(int e=0;e<5;e++){float z_=.05+.11*float(e),t=(KJ_g.z+z_)/min(r.z-dot(KJ_g.xy,r.xy),-.004);if(r.z>-.004||t>24.||t>dist+.15*D)continue;vec2 q=r.xy*t,o=q-f;float d=length(o),k=kjn(vec2(atan(o.x,o.y)*2.2+float(e)*3.,d*1.5-T*.55))*.55+kjn((q+KJ_e.xy)*3.4+vec2(float(e)*2.,-T*.35))*.45;n+=smoothstep(.40,.70,k)*exp(-d*d*.55/(1.+float(e)*.5))*(1.-.13*float(e));}
     c=mix(c,c*vec3(1.01,.94,.82)+vec3(.17,.120,.055)*(1.-.6*l),min(n*.34,.50)*v);}
    else if(u==12){/* 声×動く物：動いた物が立てた水の輪に、声の波が当たって、灯る */
     if(y>.01){float n=0.;for(int e=0;e<8;e++){if(e>=KJ_mn)break;vec4 q=KJ_m[e];float x=length(P.xy-q.xy);if(x>2.6)continue;n+=(.62+.5*q.w)*pow(.5+.5*sin(x*15.-T*5.),4.)*exp(-x*.85)*smoothstep(2.6,1.6,x);}float f_=mod(D-KJ_v.x+12.,24.)-12.,s=.55+exp(-f_*f_*.30)*1.8+(f_<0.?exp(f_*.20)*.6:0.);c+=(1.-c*.6)*vec3(1.,.90,.66)*min(n*s,1.4)*.62*y*v;}}
    c=clamp(c_0+(c-c_0)*mix(.75,1.5,ki),0.,1.);}}
  else if(f==99){/* 二人の世界が重なった所にだけ見える、物と物のつながり。線の並びは見せ方。物の場所は、町にある物 */
   float b=0.,gl=0.;for(int j=0;j<7;j++){if(j>=KJ_mn)break;vec4 p0=KJ_m[j];float d0=length(P-p0.xyz);gl+=exp(-d0*d0*9.)*p0.w;for(int n=j+1;n<7;n++){if(n>=KJ_mn)break;vec4 p1=KJ_m[n];float L=length(p1.xyz-p0.xyz);if(L>2.6)continue;/* 地面と物の上をはう、細い線 */vec3 d=p1.xyz-p0.xyz;float s=clamp(dot(P-p0.xyz,d)/max(dot(d,d),1e-3),0.,1.);vec3 z=p0.xyz+d*s;z.xy+=vec2(-d.y,d.x)/max(L,.1)*(kjn(vec2(s*3.+float(j)*7.,float(n)*3.+T*.12))-.5)*.5*sin(s*3.14);z.z=mix(P.z,z.z,.35);float x=length(P-z),px=D*tn.y/res.y*1.6,pu=exp(-pow((fract(T*.35+float(j)*.37+float(n)*.21)*1.3-.15-s)*6.,2.));b+=(smoothstep(.020+px*1.3,.005,x)*(.75+.9*pu)+exp(-x*x*110.)*(.02+.10*pu))*smoothstep(2.6,1.8,L)*p0.w*p1.w;}}
   c+=(1.-c*.6)*vec3(1.,.93,.72)*(min(b,1.4)*.34+gl*.22*(.3+l))*(1.-so)*g;}
  else if(f==30){/* 拍：鳴った所から輪がひらく。道の上を先へのびる六本の弦が、鳴った高さの所でゆれる */
   vec3 P0=P;vec2 so_=kjNara(r,ua,dist);if(y<.01)P=r*min(so_.x,90.);vec3 u=vec3(0.);for(int j=0;j<14;j++){if(j>=KJ_hn)break;float s=KJ_h[j].z,v=KJ_hh[j].z;if(s>3.6)continue;vec3 p=vec3(KJ_h[j].xy,KJ_hh[j].x);float q=length(P-p),R_=s*3.4,wd=.045+.035*s+.004*D,x=q-R_;if(abs(x)>1.2&&q>1.4)continue;float b=exp(-x*x/(wd*wd))+.40*exp(-pow((x+.26+.1*s)/(wd*1.25),2.));b*=exp(-s*1.15)*smoothstep(0.,.05,s)*smoothstep(.30,.72,kjn((P.xy-p.xy)/max(q,.3)*2.1+vec2(float(j)*3.7,s*.35))*.75+kjn(W.xy*3.+W.z*3.)*.35)*1.25;b+=exp(-q*q*5.)*exp(-s*4.5)*.8;u+=mix(vec3(1.,.55,.22),vec3(1.,.95,.82),KJ_hh[j].y*.2)*b*v;}
   c+=(1.-c*.72)*min(u,vec3(1.2))*mix(.22*(1.-.8*ha)*(1.-so_.y)*(1.-so),1.,y)*smoothstep(46.,14.,length(P))*.95*g;P=P0;
   for(int j=0;j<6;j++){vec4 s=KJ_st[j];vec2 pe=vec2(KJ_p.w,-KJ_p.z);float o=(float(j)-2.5)*.46;vec3 a_=vec3(KJ_p.xy+pe*o+KJ_p.zw*1.6,KJ_g.z+2.75),b_=vec3(KJ_p.xy+pe*o+KJ_p.zw*44.,KJ_g.z+2.75+dot(KJ_g.xy,KJ_p.zw)*42.);vec3 e=kjSen(r,a_,b_);if(e.x>.05)continue;float m_=1.6+e.y*42.4-s.z,A_=s.x*exp(-pow(m_/(2.6+s.w*13.),2.));vec3 z=a_+(b_-a_)*e.y+vec3(0.,0.,A_*.085*s.y);float t=dot(z,r),x=length(z-r*t)/max(t,.4),px=tn.y/res.y*2.,w=(.0046-.0004*float(j))/max(e.z,1.)+px*.55+A_*.0035/max(e.z,1.);
    c+=(1.-c*.6)*mix(vec3(1.,.62,.30),vec3(1.,.96,.86),float(j)*.2)*smoothstep(w*1.5,w*.45,x)*(.12+.46*A_)*smoothstep(2.6,7.5,e.z)*smoothstep(-.3,.5,dist+.4-e.z)*smoothstep(40.,12.,e.z)*g;}}
  else if(f==31){/* 響き：鳴った音が面に届くと、そこに残り、だんだん消える。残る長さは、まわりの面までの遠さから。長い弓の線が、面と面のあいだを行き来する */
   vec3 P0=P;vec2 so_=kjNara(r,ua,dist);float y0=y;P=r*min(so_.x,90.);y=1.-smoothstep(.03,.30,h+P.z-P0.z);vec3 Wn=P+KJ_e;float sk=(1.-y)*max(so_.y*.85,max(so,smoothstep(-.03,.07,a.b-a.r)*smoothstep(.0,.25,so_.y+.06)));
   float S_=0.,S2=0.;for(int j=0;j<14;j++){if(j>=KJ_hn)break;vec3 p=vec3(KJ_h[j].xy,KJ_hh[j].x);float q=length(P-p)+(kjn(P.xy*.9+P.z+float(j)*2.7)-.5)*1.7*smoothstep(0.,2.,length(P-p)),t=KJ_h[j].z-q/13.;if(t<0.)continue;float v=KJ_hh[j].z*(KJ_hh[j].w>1.5?2.1:.30)/(1.+q*.045);S_+=v*smoothstep(0.,mix(.7,.45,y),t)*exp(-t*KJ_u.z*1.7);S2+=v*exp(-pow(t*4.2-1.1,2.))*y;}
   float ne=kjn(Wn.xy*1.7+Wn.z*vec2(1.3,-1.1))*.6+kjn(Wn.xy*4.+Wn.z*vec2(3.,-2.))*.4,su=(1.-.5*y)*(1.-sk)*(.07+1.5*pow(l,.72))*(.55+.9*ne)*smoothstep(52.,10.,length(P));
   c+=(1.-c*.75)*(mix(vec3(.62,.19,.13),vec3(1.,.60,.34),clamp(S_*.9,0.,1.))*min(S_,1.25)*.62+vec3(1.,.80,.56)*min(S2,1.)*.34)*mix(1.,.68,walk*(1.-y))*mix(vec3(1.),clamp(a/(l+.03),0.,2.2),.62*(1.-y))*su*g;P=P0;y=y0;
   float n=0.,hd=KJ_u.y>0.?KJ_u.x:1.-KJ_u.x;for(int j=0;j<11;j+=2){if(j+1>=KJ_mn)break;vec3 a_=KJ_m[j].xyz,b_=KJ_m[j+1].xyz,e=kjSen(r,a_,b_);if(e.x>.06)continue;float dl=(e.y-hd)*KJ_u.y,px=tn.y/res.y*2.,x=length(a_+(b_-a_)*e.y+vec3(0.,0.,-.34*sin(e.y*3.14159)+.012*sin(T*31.+e.y*40.)*exp(-dl*dl*30.))-r*e.z)/max(e.z,.5),w=.0034/max(e.z,1.)+px*.5;n+=(smoothstep(w*1.6,w*.4,x)*(.05+.80*(dl<0.?exp(dl*3.2):exp(-dl*dl*160.)))+exp(-x*x*2600.)*.10*exp(-dl*dl*20.))*smoothstep(-.3,.5,dist+.5-e.z)*smoothstep(34.,9.,e.z);}
   c+=(1.-c*.6)*vec3(1.,.78,.54)*min(n,1.)*.9*g;}
  else if(f==28||f==29){/* フミとカタリ：町の、どの物に、どの本・どの話が結びつくか */
   float b=0.;for(int j=0;j<12;j++){if(j>=KJ_mn)break;vec4 q=KJ_m[j];vec3 v=(P-q.xyz)*vec3(1.,1.,.62);b=max(b,abs(q.w)*smoothstep(1.9,.55,length(v)));}b*=1.-so;
   if(f==28){vec3 s1=vec3(0.),sm=vec3(0.),s2=vec3(0.);vec2 gr=vec2(0.);float hs=0.,ri=0.,fu;vec2 nz_=kjNara(r,ua,dist);vec3 Wf=r*min(nz_.x,90.)+KJ_e;float te_=max(nz_.x*.055,.12);/* ふでの調子の大きさは、遠さの段ごと。段の境は、まぜる */float e2=log2(te_),e0=floor(e2),ef=smoothstep(.2,.8,e2-e0);vec2 wa=Wf.xy+Wf.z*vec2(.8,-.7);float nf=mix(kjn(wa*exp2(-e0)*.62),kjn(wa*exp2(-e0-1.)*.62),ef),nk=mix(kjn(wa*exp2(-e0)*3.1+7.),kjn(wa*exp2(-e0-1.)*3.1+7.),ef);fu=.0016+.0020*nf;s1=kjM(fc,vec2(0.),.0022)*4.;
    for(int j=0;j<8;j++){float t=float(j)*.785;vec2 o=vec2(cos(t),sin(t));vec3 v=kjM(fc,o*fu*(j%2==0?.6:1.),.0026);s1+=v;gr+=o*kjL(v);}for(int j=0;j<7;j++){float t=float(j)*.898+.3;vec3 v=kjM(fc,vec2(cos(t),sin(t))*.0075,.0075);sm+=v;hs+=max(kjha(v),smoothstep(.13,.06,kjL(v))*.45*smoothstep(.9,1.05,v.g/(v.r+.01)));}
    for(int j=0;j<10;j++){float t=float(j)*2.4;vec3 v=kjM(fc,vec2(cos(t),sin(t))*.0075*sqrt(float(j)+1.),.013);s2+=v;hs+=kjha(v)*.7;}
    float q1=kjL(s1)/12.,qm=kjL(sm)/7.,q2=kjL(s2)/10.;hs=max(smoothstep(.14,.42,hs/14.),smoothstep(.27,.15,q2)*smoothstep(1.2,3.,h)*.85)*(1.-y)*(1.-so);/* 物のふち：明るさの変わり目を、太い細いのある線で */ri=smoothstep(.060,.21,length(gr)*.25/(q2+.10))*smoothstep(1.35,.75,q1/(q2+.02));
    /* 細い枝や木組み：まわりより暗い所を、ひと筆で */float su=smoothstep(.06,.24,(q2-q1)/(q2+.07))*(1.-.92*hs)*mix(1.,.42,y),ha_=smoothstep(.02,.22,(q2-qm)/(q2+.06))*hs,sk=max(so,smoothstep(120.,300.,dist));
    float su_=1.-(1.-su*.90)*(1.-ri*(1.-.95*hs)*(1.-y)*.92)*(1.-ha_*.58);su_*=.86+.14*smoothstep(.22,.55,nk);
    /* 紙・うす墨・中墨。空の上は、ひと刷毛のぼかし */float t=mix(1.,.87,smoothstep(.44,.30,qm));t*=mix(1.,.80,smoothstep(.27,.15,qm));t*=mix(1.,.70,smoothstep(.14,.05,qm));t=mix(t,1.,sk*.9);t*=1.-.30*smoothstep(.22,.62,r.z)*sk;
    float ka=1.+.05*(kjn(r.xz*vec2(38.,210.)+r.y*30.)-.5)+.045*(kjn(vec2(r.x*230.+r.y*170.,r.z*46.))-.5)+.05*(kjn(r.xz*9.+r.y*5.)-.5);vec3 k=vec3(.905,.862,.760)*t*ka;k=mix(k,vec3(.125,.112,.105),su_);
    /* 朱：いまもある、赤くぬられた物だけ */vec3 v_=(s1/12.+a)*.5;float sy=smoothstep(.07,.17,v_.r-v_.g)*smoothstep(1.50,2.05,v_.r/(v_.g+.02))*smoothstep(2.0,1.4,v_.g/(v_.b+.02))*smoothstep(3.,6.,D)*(1.-y);k=mix(k,vec3(.80,.265,.150)*(.62+.55*smoothstep(.05,.45,q1))*ka*(1.-su_*.15),sy*.96);
    /* 本に出てくる物には、いまの色を、うすくさす */k=mix(k,k*(.55+.75*(a/(l+.05))*vec3(1.,.98,.94)*.62),b*.55*(1.-sy)*(1.-su_));
    /* 紙が、足もとからひらく。ひらく先は、手漉きの紙の耳のように毛羽立つ */float pa=g,wk=KJ_q[KJ_i].w;if(wk<1.5&&KJ_c[KJ_i].w<50.){/* 先の形は、奥ゆきの粗さが出ないよう、見ている向きだけから決める：地面を先へのび、地平から上へめくれる */
     float tv=clamp(KJ_g.z/min(r.z-dot(KJ_g.xy,r.xy),-.004),.3,30.),vs=log(clamp(length(r*tv-KJ_c[KJ_i].xyz),.3,30.))+max(r.z,0.)*2.4,x=KJ_c[KJ_i].w-vs+(kjn(r.xz*vec2(17.,13.)+r.y*9.)-.5)*.34+(kjn(r.xz*vec2(71.,60.)+r.y*40.)-.5)*.11,q_=KJ_q[KJ_i].y;pa=smoothstep(-.035,.035,x);float ed=smoothstep(-.42,-.02,x)*(1.-pa),li=smoothstep(.16,.0,abs(x-.05));if(wk<0.){pa=1.-pa;ed=0.;}pa*=q_;k+=li*.05;c*=1.-.40*ed*ed*q_;}c=mix(c,k,pa*mix(.60,1.,m));}
   else{c=mix(c,a*vec3(1.16,1.03,.84)+vec3(.05,.028,.008),b*g*.9);float tr=0.,tj=0.;for(int j=0;j<11;j++){if(j+1>=KJ_mn)break;vec4 p0=KJ_m[j],p1=KJ_m[j+1];float w=min(abs(p0.w),abs(p1.w)),ha_=min(p0.w,p1.w);vec3 a_=p0.xyz+vec3(0.,0.,.25),b_=p1.xyz+vec3(0.,0.,.25),c_=(a_+b_)*.5+vec3(0.,0.,.5+.17*length(b_-a_));
     /* 伝わる話（w が負）は、ゆれる糸。本当の事は、まっすぐ */if(ha_<0.)c_+=vec3(sin(T*.8+float(j)*2.),cos(T*.7+float(j)*1.3),sin(T*1.1+float(j)))*.16;/* 糸から遠い所は、数えない */vec3 s0=(a_+b_)*.25+c_*.5;float R0=max(length(a_-s0),length(b_-s0))+.12,q0=dot(s0,r);if(w<.01||q0<-R0||length(s0-r*q0)>R0+.05*q0)continue;vec3 e=vec3(9.),x0=a_;for(int n=1;n<11;n++){float t=float(n)*.1;vec3 x1=mix(mix(a_,c_,t),mix(c_,b_,t),t),e0=kjSen(r,x0,x1);if(e0.x<e.x)e=vec3(e0.x,t-.1+.1*e0.y,e0.z);x0=x1;}
     float px=tn.y/res.y*2.,v=smoothstep(px*2.0+.0008,px*.4,e.x),gl=exp(-e.x*e.x*9000.)*.16,z=smoothstep(-.4,.2,dist+.5-e.z)*.75+.25,pu=exp(-pow((fract(T*.16-float(j)*.21)-e.y)*7.,2.));float q=(v*(.62+.75*pu)+gl*(.4+pu))*w*z;if(ha_<0.)tj+=q;else tr+=q;}
    c+=(1.-c*.7)*(vec3(1.,.72,.40)*min(tj,1.3)+vec3(1.,.97,.90)*min(tr,1.3))*g;for(int j=0;j<12;j++){if(j>=KJ_mn)break;vec4 q=KJ_m[j];vec3 v=q.xyz+vec3(0.,0.,.25);float L=length(v),x=acos(clamp(dot(r,v/L),-1.,1.));c+=(1.-c*.7)*(q.w<0.?vec3(1.,.72,.40):vec3(1.,.97,.90))*(exp(-x*x*9000.)*.95+exp(-x*x*700.)*.20)*abs(q.w)*g;}}}}
 c+=(1.-c*.7)*KI*w_*.24*(1.-so);if(FX==40){/* 重ねた時の白とびを、色あいを変えずに抑える */float t=max(c.r,max(c.g,c.b));c*=1.-max(t-.82,0.)/max(t,.01)*.35*smoothstep(.06,-.10,r.z);/* 地面の側だけ。式は地平の少し上で切って描くので、そこまでに消して、空に段を出さない */}return c;}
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
 vec4 q=texelFetch(M0,ivec2(clamp(fc,0.,.99999)*vec2(textureSize(M0,0))),0),b=texture(C0,fc);float d=zOf(q);
 vec3 c=kanji(texture(C1,fc).rgb,b.rgb,r,ua,fc,d>390.?4000.:d,q.b,q.a,b.a);float al=1.;
 if(KJ_q[0].w>2.5){vec3 P=r*min(d,90.);kL=kjL(b.rgb);if(b.a>.01){float t=KJ_g.z/min(r.z-dot(KJ_g.xy,r.xy),-.004);if(t<90.&&abs(t-d)<.45*d)P=r*t;}al=kjTsure(0,P)*KJ_q[0].y;if(FX==99)al*=smoothstep(.05,.5,kjTsure(1,P)*KJ_q[1].y);else al*=1.;al=smoothstep(0.,.55,al)*KJ_c[2].x*mix(1.,.5,FX==99?0.:smoothstep(.2,.9,kjTsure(1,P)*KJ_q[1].y));if(al<.004)discard;}
 o=vec4(c*mix(1.,1.-.13*dot(v,v)*.5,KJ_o),1.)*al;}`;
/* f の子の分だけを残す */
const hitori = (t, f) => t.replace(/f>=9&&f<=11/g, f >= 9 && f <= 11 ? 'true' : 'false').replace(/\bf==(\d+)/g, (m, n) => +n === f ? 'true' : 'false');
/* 二人そろった時だけ見える物。na＝見える物の名、hito＝二人が見つけて言う、ひとこと */
export const KUMI = {
  'ame+shigara': { u: 1, na: '土へしみる水', hito: ['水が、土の道に入ってく！', '根っこのほうへ、行くんだよ。'], kai: '森の土は、雨をいったんしみこませてから、ゆっくり流します。土のうすい裸の山では、雨はすぐに流れ出ます。', tane: '林野庁 水源涵養機能の資料 https://www.rinya.maff.go.jp/j/suigen/suigen/attach/pdf/260311-2.pdf' },
  'ame+kaze': { u: 2, na: '風のさざ波', hito: ['水に、風のかたちが出た！', 'いま、ここを通ったよ。'], kai: '風が弱いうちは、水の面に、うろこのようなさざ波が立ちます。水は、風の強さを見る目じるしになります。', tane: 'US National Weather Service, Beaufort Wind Scale https://www.weather.gov/mfl/beaufort' },
  'kaze+inu': { u: 3, na: '風下へ流れる匂い', hito: ['匂いが、ちぎれて流れてく。', '風下にいると、先にわかるね。'], kai: '匂いは、風にのって下手へ流れます。一様にうすまるのでなく、濃い所と、ない所に、ちぎれながら運ばれます。', tane: 'Murlis J, Elkinton JS, Cardé RT 1992, Annual Review of Entomology 37: 505-532' },
  'ame+inu': { u: 4, na: '雨の匂いのもと', hito: ['ぽつん、で、土の匂い！', '小さなつぶが、上がったよ。'], kai: '雨つぶが土に落ちると、中に小さな泡ができ、はじけて、目に見えないほどの細かいつぶが空気へ飛び出します。土にあった物が、こうして空気に混じります。', tane: 'Joung YS, Buie CR 2015, Nature Communications 6: 6083' },
  'ame+koke': { u: 5, na: '目をさます苔', hito: ['ぬれたら、緑になった！', 'ねてただけだよ。'], kai: '乾いて縮んでいたコケは、ぬれると、体の表面から水を吸って、もとの姿に戻ります。', tane: '兵庫県立人と自然の博物館 ひとはく新聞 https://www.hitohaku.jp/publication/newspaper/92-1-4.pdf' },
  'konomi+tane': { u: 6, na: '日なたの芽', hito: ['光が来た所だけ、芽が出てる。', '影の形、そのままだね。'], kai: 'タネが小さい種ほど、芽を出すのに光を必要とする傾向がありました。日の届くすきまは、小さなタネの出番です。芽の並びは見せ方です。', tane: 'Milberg P, Andersson L, Thompson K 2000, Seed Science Research 10: 99-104' },
  'kaze+tane': { u: 7, na: '風にのるタネ', hito: ['飛んだ、飛んだ！', 'ゆっくり落ちるから、遠くへ行けるよ。'], kai: 'タンポポの綿毛の上には、空気の輪のうずが、離れたままとどまります。そのおかげで、タネはゆっくり落ち、風に運ばれます。', tane: 'Cummins C et al. 2018, Nature 562: 414-418' },
  'gen+dote': { u: 8, na: '地面へひろがる重さ', hito: ['柱の重さ、地面で広がってる。', 'だから、一か所に集まらないんだ。'], kai: '柱は、屋根の重さを足もとへ届けます。地面にかかった力は、下へ行くほど広がって、弱くなります。輪の形と速さは見せ方です。', tane: '宮城県 舗装 https://www.pref.miyagi.jp/documents/11795/07hosou-d.pdf／パナソニック 木造軸組の解説 https://www2.panasonic.biz/jp/report/house/200906/pdf/125-p22_p23.pdf' },
  'dote+noki': { u: 9, na: '雨だれの行き先', hito: ['軒のしずくが、ならんで落ちた。', 'そこから、低いほうへ流すんだ。'], kai: '軒から落ちる雨の真下を、雨落ちといいます。溝や砂利で受けて、水を外へ導くことがあります。', tane: 'JAANUS 雨落 https://aisf.or.jp/~jaanus/deta/a/amaochi.htm' },
  'kinoko+niwa': { u: 10, na: '根の先で出会う糸', hito: ['あの木と、この木、出会ってるかも。', '土の下の、菌の糸でね。'], kai: 'スイスの森では、高いトウヒが取りこんだ炭素が、となりのブナやマツの根にも届いていました。菌の糸が仲立ちをした可能性があります。ただ、野外の証拠はまだ足りない、という総説もあります。この地面を測ったものではありません。', tane: 'Klein T, Siegwolf RTW, Körner C 2016, Science 352: 342-344／Karst J, Jones MD, Hoeksema JD 2023, Nature Ecology & Evolution 7: 501-511' },
  'shigara+kaze': { u: 13, na: '息をする土', hito: ['風が来ると、土が息をするよ。', '森の上を、いま通ったからね。'], kai: '松の森で、木の上を強い風が吹くと、地面の空気がわずかに押し引きされ、浅い土の中の空気の行き来が、最大で三割ほど早まりました。息の見え方と間は、見せ方です。', tane: 'Laemmel T et al. 2019, Agricultural and Forest Meteorology 265: 424-434' },
  'shigara+inu': { u: 14, na: '掘りたての匂い', hito: ['ほると、土の匂いが強くなる。', 'ほんとだ。ここから、ぶわって！'], kai: '土を少しくずしただけで、土の匂いのもと（ゲオスミンなど）の出る量が、はっきり増えました。掘った時の、あの匂いです。色は見せ方です。', tane: 'Busby RR et al. 2023, Environmental Chemistry 20: 226-234' },
  'hachi+megane': { u: 11, na: '二つの目の赤', hito: ['この赤、暗く見えるよ。', 'え、わたしには、いちばん目立つのに。'], kai: 'ミツバチは、赤い光を感じにくい目をしています。人にいちばん目立つ赤が、ミツバチには暗く見えます。同じ物を、二つの目で、かわるがわる見せています。', tane: 'Hempel de Ibarra N, Vorobyev M, Menzel R 2014, J Comp Physiol A 200: 411-433' },
  'koumori+kaeru': { u: 12, na: '声で見つける水の輪', hito: ['輪っかが、声に返ってきた。', '動くと、水もしゃべるんだね。'], kai: 'カエルが鳴くと、水に輪が広がります。カエルを食べるコウモリは、その輪を声で感じとり、輪のある方をよくねらいました。', tane: 'Halfwerk W et al. 2014, Science 343: 413-416' },
};
export function egaki(gl, VS, COLOR, S) { const P = new Map(), X = gl.getExtension('KHR_parallel_shader_compile'), kotae = COLOR.match(/float tosen[\s\S]*?\n(?=\/\*)/)[0], B = [0, 1, 2].map(() => ({})); const H2 = [0, 1].map(() => ({})); let hz = '', sl = 0, tm = 0, tk = 0, AW = null, sz = '', I = [], KS = null, t0 = 0;
  const LK = KLOOK.slice(0, KLOOK.indexOf('vec3 kanLook'));
  function hajimeru(f) { const p = gl.createProgram(), s = []; for (const [t, c] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, MAEOKI.replace('\nprec', `\n#define FX ${f}\n${f === 10 || f === 12 || f === 23 || f === 27 ? '#define YURE\n' : ''}prec`) + kotae + LK + hitori(KGL, f) + OWARI]]) { const x = gl.createShader(t); gl.shaderSource(x, c); gl.compileShader(x); gl.attachShader(p, x); s.push(x); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); const q = { f, p, s, u: {}, ok: 0, t: performance.now() }; P.set(f, q); I.push(q); }
  function owaru(q) { I.splice(I.indexOf(q), 1); if (!gl.getProgramParameter(q.p, gl.LINK_STATUS)) { q.ok = -1; console.warn(q.f, q.s.map(x => gl.getShaderInfoLog(x)).join('')); return; } q.s.forEach(x => gl.deleteShader(x)); gl.useProgram(q.p);
    for (let i = 0, n = gl.getProgramParameter(q.p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(q.p, i).name; q.u[a.replace('[0]', '')] = gl.getUniformLocation(q.p, a); } for (const [n, i] of [['A', 0], ['DA', 2], ['C0', 1], ['M0', 3], ['C1', 4]]) if (q.u[n]) gl.uniform1i(q.u[n], i);
    gl.bindFramebuffer(gl.FRAMEBUFFER, B[1].f); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, 1, 1); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); q.ok = 1; q.ta = performance.now(); q.ka = q.ta - q.t; }
  function heya(W, H) { if (sz === W + 'x' + H) return; sz = W + 'x' + H; const T = l => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, t); const lv = l === gl.LINEAR ? Math.min(6, 1 + Math.floor(Math.log2(Math.max(W, H)))) : 1; gl.texStorage2D(gl.TEXTURE_2D, lv, gl.RGBA8, W, H); for (const [k, v] of [[gl.TEXTURE_MAX_LEVEL, 0], [gl.TEXTURE_MIN_FILTER, lv > 1 ? gl.LINEAR_MIPMAP_LINEAR : l], [gl.TEXTURE_MAG_FILTER, l], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
    B.forEach((b, i) => { for (const k of ['c', 'm']) b[k] && gl.deleteTexture(b[k]); b.f ||= gl.createFramebuffer(); b.c = T(gl.LINEAR); gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, b.c, 0); if (!i) { b.m = T(gl.NEAREST); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, b.m, 0); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); } }); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
  let UT = null; function utsushi(o) { if (!UT) { const p = gl.createProgram(); for (const [t, c] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D C;uniform float k;void main(){o=vec4(texture(C,v*.5+.5).rgb*(1.-.065*dot(v,v)*k),1.);}`]]) { const x = gl.createShader(t); gl.shaderSource(x, c); gl.compileShader(x); gl.attachShader(p, x); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); gl.useProgram(p); gl.uniform1i(gl.getUniformLocation(p, 'C'), 4); UT = { p, k: gl.getUniformLocation(p, 'k') }; } gl.useProgram(UT.p); gl.uniform1f(UT.k, o); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  function heya2(w, h) { if (hz === w + 'x' + h) return; hz = w + 'x' + h; for (const b of H2) { b.c && gl.deleteTexture(b.c); b.c = gl.createTexture(); b.f ||= gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, b.c); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, b.c, 0); } }
  let AS = 0; function awaseJ() { if (!AW) { const p = gl.createProgram(); for (const [t, c] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, `#version 300 es
precision highp float;precision highp int;in vec2 v;out vec4 o;uniform highp sampler2D C0,M0,C;
float z(vec2 u){vec2 q=texelFetch(M0,ivec2(clamp(u,0.,.99999)*vec2(textureSize(M0,0))),0).rg;return (q.r*256.+q.g)*255./65534.*11.29;}
void main(){vec2 u=v*.5+.5,s=vec2(textureSize(C,0)),q=u*s-.5,i=floor(q),f=q-i;vec4 a=texture(C0,u);float d=z(u),W=0.;vec3 k=vec3(0.);
for(int j=0;j<4;j++){vec2 e=vec2(j&1,j>>1),p=(clamp(i+e,vec2(0.),s-1.)+.5)/s;vec2 b=mix(1.-f,f,e);float w=(b.x*b.y+.002)/(1.+pow(abs(z(p)-d)*9.,2.));k+=(texture(C,p).rgb-texture(C0,p).rgb)*w;W+=w;}
o=vec4(clamp(a.rgb+k/W,0.,1.)*(1.-.065*dot(v,v)),1.);}`]]) { const x = gl.createShader(t); gl.shaderSource(x, c); gl.compileShader(x); gl.attachShader(p, x); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); AW = p; } }
  function awase() { awaseJ(); gl.useProgram(AW); if (!AS) { AS = 1; for (const [n, i] of [['C0', 1], ['M0', 3], ['C', 4]]) gl.uniform1i(gl.getUniformLocation(AW, n), i); } gl.drawArrays(gl.TRIANGLES, 0, 3); }
  /* だれかに触れた最初の一こまで要る物（半分の細かさの置き場と、合わせる式）を、押す前に、二回に分けて済ませる。二回目は、何も残さない一点だけを描く */
  let mz = 0; function maeni(W, H) { if (!mz && S.frames >= 100) { mz = 1; heya2(Math.ceil(W / 2), Math.ceil(H / 2)); awaseJ(); } else if (mz === 1 && S.frames >= 150 && !S.tr) { mz = 2; if (AS) return; gl.bindFramebuffer(gl.FRAMEBUFFER, B[1].f); gl.enable(gl.BLEND); gl.blendFunc(gl.ZERO, gl.ONE); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, 1, 1); awase(); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); } }
  /* 球（目から見た位置 v・半径 r）が入る、画面の四角。[x0, y0, x1, y1] 0〜1 */
  const shikaku = (R, t, v, r) => { const p = [0, 3, 6].map(i => R[i] * v[0] + R[i + 1] * v[1] + R[i + 2] * v[2]), o = []; for (const [i, j] of [[0, 0], [2, 1]]) { const d = Math.hypot(p[i], p[1]), a = Math.atan2(p[i], p[1]), b = r >= d * .98 ? 1.6 : Math.asin(r / d), f = x => x > 1.45 ? 9 : x < -1.45 ? -9 : Math.tan(x) / t[j]; o[j] = Math.max(0, f(a - b) * .5 + .5); o[j + 2] = Math.min(1, f(a + b) * .5 + .5); } return o[2] - o[0] > .004 && o[3] - o[1] > .004 ? o : null; };
  const SORA = new Set([5, 7, 11]), SHITA = new Set([2, 9, 16, 26]);   /* 地面にしか出ない子（地を持たない時） */
  const E = { P, ok: f => P.get(f)?.ok > 0, get nokori() { return I.length; },
    /* 一こまに一つだけ、組み上がりを確かめるか、次を組み始める。L＝いま要る順 */
    kumu(W, H, L) { heya(W, H); const q = I.find(q => !X || gl.getProgramParameter(q.p, X.COMPLETION_STATUS_KHR)); if (q) owaru(q); else maeni(W, H); if (S.frames < 4 || I.length > 1) return; const n = performance.now(); let i = 0; for (const f of L) { if (f && !P.has(f)) { if (i >= L.ima && (I.length || S.tr || n - t0 < (P.size < 9 ? 300 : 700))) return; t0 = n; return hajimeru(f); } i++; } },
    /* 景色を、画の外の置き場へ描く用意。感じ方がなければ false（いつもどおり、画面へ） */
    mae(U, ks, W, H) { KS = ks; const on = ks.n > 0 || ks.tsure?.length > 0; gl.uniform1f(U.KJ_f, on ? 1 : 0); gl.uniform1f(U.KJ_d, ks.inu); if (!on) return false; gl.uniform4f(U.KJ_g, ...ks.g); gl.bindFramebuffer(gl.FRAMEBUFFER, B[0].f); gl.viewport(0, 0, W, H); return true; },
    ato(R, t, W0, H0, y, walk) { const nw = performance.now(), dm = nw - tm; tm = nw; if (I.length) tk = nw; if (dm < 250 && nw - tk > 350) sl = dm > 26 ? sl + dm : Math.max(0, sl - dm * .6); if (sl > 1200) E.jido = true; const hn = !!KS.tsure && (S.kb?.han ?? !!E.jido), B_ = hn ? H2 : [B[1], B[2]]; let W = W0, H = H0; E.han = hn; if (hn) { W = Math.ceil(W0 / 2); H = Math.ceil(H0 / 2); heya2(W, H); gl.viewport(0, 0, W, H); } gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const put = (u, x) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, x); }, n = KS.jun.length; put(1, B[0].c); put(3, B[0].m); let mae = B[0].c;
      for (let j = 0; j < n; j++) { const i = KS.jun[j], q = P.get(KS.f(i)), u = q.u, to = B_[j % 2]; let y1 = H; if ((q.f === 40 ? !KS.kumi?.some(k => SORA.has(k.u)) : KS.ji && SHITA.has(q.f) && !KS.ji(i)) && R[8] > .2) { y1 = Math.max(0, Math.min(H, Math.ceil(((.07 - R[5] + Math.abs(R[2]) * t[0]) / (R[8] * t[1]) * .5 + .5) * H))); if (y1 < H) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, mae === B[0].c ? B[0].f : B_[(j + 1) % 2].f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, to.f); { const f = mae === B[0].c && hn ? 2 : 1; gl.blitFramebuffer(0, y1 * f, Math.min(W * f, W0), Math.min(H * f, H0), 0, y1, W, H, gl.COLOR_BUFFER_BIT, f > 1 ? gl.LINEAR : gl.NEAREST); } } } put(4, mae); gl.bindFramebuffer(gl.FRAMEBUFFER, to.f); gl.useProgram(q.p); gl.uniformMatrix3fv(u.R, false, R); gl.uniform2f(u.tn, t[0], t[1]); gl.uniform2f(u.res, W, H); gl.uniform1f(u.yA, y); gl.uniform1f(u.walk, walk); gl.uniform1f(u.KJ_o, 0); gl.uniform1i(u.KJ_i, i); KS.set(gl, u, KS.f(i)); const nm = q.f === 28; if (nm) { put(1, B[0].c); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, 5); gl.generateMipmap(gl.TEXTURE_2D); } if (y1 < H) { gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, W, y1); } gl.drawArrays(gl.TRIANGLES, 0, 3); if (nm) { put(1, B[0].c); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, 0); } if (y1 < H) gl.disable(gl.SCISSOR_TEST); mae = to.c; }
      /* 連れて歩く世界：いまの景色の写しに、一人ずつ、そのまわりだけを重ねる */
      if (KS.tsure?.length) { const to = B_[n % 2]; put(4, mae); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, to.f); utsushi(0); gl.enable(gl.BLEND); gl.enable(gl.SCISSOR_TEST); let px = 0;
        for (const q of KS.tsure) { const g = P.get(q.f); if (!(g?.ok > 0)) continue; const z = shikaku(R, t, q.v, q.r * 1.45 * q.w[2] + q.r * Math.abs(q.w[3])); if (!z) continue; const u = g.u, x0 = z[0] * W | 0, y0 = z[1] * H | 0, x1 = Math.ceil(z[2] * W), y1 = Math.ceil(z[3] * H); px += (x1 - x0) * (y1 - y0); gl.scissor(x0, y0, x1 - x0, y1 - y0); gl.useProgram(g.p); gl.uniformMatrix3fv(u.R, false, R); gl.uniform2f(u.tn, t[0], t[1]); gl.uniform2f(u.res, W, H); gl.uniform1f(u.yA, y); gl.uniform1f(u.walk, walk); gl.uniform1f(u.KJ_o, 0); gl.uniform1i(u.KJ_i, 0); KS.set(gl, u, q.f, q); gl.drawArrays(gl.TRIANGLES, 0, 3); }
        E.menseki = px / W / H; gl.disable(gl.SCISSOR_TEST); mae = to.c; }
      gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); put(4, mae); if (hn) { gl.viewport(0, 0, W0, H0); awase(); } else utsushi(1); KS.fuda(R, t); } };
  return E; }

/* ---------- 重ね方 ----------
   案内（moto）は、道を歩くほど、足もとから遠くへ、次の子の世界に替わる。足した子（tasu）は、その子のいる所から 1.2 秒で広がり、外すと、そこへ戻る。
   S.kan.saki＝{ k, p:[x,y,z], r, u } … だれかが見つけた物。そのまわり r（m）だけが、その子 k の世界になる（u＝0〜1、無ければ 1。null にすると閉じる）。
   S.kan.toji＝true のあいだは、いつもの景色。false にすると、案内のいる所から、その子の世界がひらく */
const FA = -1.9, FB = 5.3, kagi = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a))), saki = v => v >= 1 ? 99 : FA + (FB - FA) * v, yaku = t => 1 - (1 - t) ** 1.6;
export const NOKO = { ame: 'mizo ike man', konomi: 'hinata kage edak', tsugi: 'shiki jari hibi', tane: 'ochiba ishi jari', gen: 'hashira miki kabe', ishi: 'ishi shiki', fushi: 'miki hashira ita', kaze: 'edak noren nobori', koke: 'koke kage ishi', toki: 'edak ochiba', nae: 'edak ueki kusa', megane: 'shiki kabe', mimi: 'edak ueki kusa', akari: 'noren kanban jihan', aoi: 'hashira miki kabe', inu: 'shiki jari', hachi: 'hana ueki kusa', koumori: 'kabe miki', kaeru: 'ochiba kusa', yuzu: 'kage nokik', kinoko: 'ochiba kusa miki', kame: 'ike mizo umi', gt: 'shiki jari hashira', vc: 'kabe kabekura miki', fumi: 'torii miki shiki', katari: 'miki kage koshi', dote: 'mizo shiki man', shigara: 'miki kusa ueki', noki: 'nokik hashira', niwa: 'miki edak ueki', hata: 'jari hinata kusa' };
export function kasane(S, { MI, RM, michi, old, eg }) { const dk = f => !eg || eg.ok(FXI[f]);
  S.kan = Object.assign(S.kan || {}, { moto: null, tasu: [], saki: null, toji: false, ...S.kan }); const T = new Map(); const HA = new Map(), KU = [], BASHO = { 7: 1, 8: 1, 16: 1, 17: 1, 20: 1, 21: 1, 26: 1, 2: 3, 9: 3, 12: 4, 13: 4, 29: 4, 30: 4, 31: 4 }, CHI = [0, 1, .62, .46, .36]; let hm = null, at_ = null, mo_ = { k: null, t: 1 }, H = S.kan.toji ? 0 : 1, wave = -1, nokori = 0, G = null, mae = null;
  const C = new Float32Array(20), Q = new Float32Array(20), V = [0, 0, 0, 0], L_ = [0, 0, 0, 0], g = [0, 0, -1.5, 0], p = [0, 0, 0, 1], e = [0, 0, 0], kz = [0, 1], ks = [0, 1, -1e4]; let n = 0; const JU = [];
  /* 道の区切り：だれの世界が、どこから始まるか。昔の町が出る区切り（fx が mukashi）は、画がある間、次の子の世界と入れ替わるまで続ける */
  const ST = MI && MI.map((s, i) => ({ k: s.k, a: s.fx && s.fx[0] !== 'mukashi' ? s.fx[1] : s.d, r: s.fx?.[3] || 5, mu: s.fx?.[0] === 'mukashi', fx: KAN[s.k]?.fx, h: s.fx?.[0] !== 'mukashi' ? 1 : s.k === 'akari' ? 0 : .3 })); if (ST) ST.forEach((s, i) => { const z = ST[i + 1]; if (z) s.r = Math.min(s.r, (z.a - s.a) * .45); });
  if (ST) ST.forEach((s, i) => { const z = ST[i + 1]; if (s.mu && z && old(MI[i].fx[1], z.a + z.r)) { MI[i].fx[2] = z.a + z.r; MI[i].fx[3] = z.r; } });
  /* その子のいる所。案内の見えている方（画面の中）にいる、近い子を選ぶ。いなければ、案内の足もと */
  const koko = k => { let b = null, m = 14; const x = G ? G[0] - e[0] : 0, y = G ? G[1] - e[1] : 1, l = Math.hypot(x, y) || 1; for (const q of S.mure?.P || []) if ((q.n ?? q.k) === k && q.p) { const a = q.p[0] - e[0], c = q.p[1] - e[1], d = Math.hypot(a, c); if (d < m && d > 1.2 && (a * x + c * y) / d / l > .80) { m = d; b = q.p; } } return b ? [b[0], b[1], b[2] + .15] : G; };
  /* まわりの子の位置（ケロ＝動いているほど強く、ゆー＝声）と、話の物（フミ・カタリ）。目から見た位置。出入りは、ゆっくり */
  const MT = new Float32Array(48), KO = new Map(), MN = { 28: new Map(), 29: new Map() }, no = globalThis.location?.pathname.match(/\/x\/(\d+)\//)?.[1]; let tn_ = 0;
  function narabe(f) { const L = []; if (f < 28) { const t = V[2]; for (const q of S.mure?.P || []) if (q.p) { const x = q.p[0] - e[0], y = q.p[1] - e[1], d = Math.hypot(x, y), o = KO.get(q) || KO.set(q, { x: q.p[0], y: q.p[1], v: 0, t }).get(q), dt = t - o.t; if (dt > .04) { const v = Math.hypot(q.p[0] - o.x, q.p[1] - o.y) / dt; o.v += ((v > .06 ? 1 : 0) - o.v) * Math.min(1, dt * 3); o.x = q.p[0]; o.y = q.p[1]; o.t = t; } if (d < 30) L.push([d, x, y, q.p[2] - e[2] + .12, f === 24 ? o.v : .55 + .45 * Math.sin(t * 1.7 + (q.no ?? 0) * 2.4)]); } L.sort((a, b) => a[0] - b[0]); if (L.length > 11) L[11][4] *= .5; }
    else { for (const o of MN[f].values()) if (o.v > .01) L.push([o.j, o.p[0] - e[0], o.p[1] - e[1], o.p[2] - e[2], o.v * (o.a[2] ? -1 : 1)]); L.sort((a, b) => a[0] - b[0]); }
    const m = Math.min(12, L.length); for (let i = 0; i < m; i++) MT.set(L[i].slice(1), i * 4); return m; }
  /* 歩いた跡：近い子から八人、35cm 歩くごとに一つ、六つまで。古いほど薄い。w は、だれの跡か */
  const AT = new Float32Array(192), AS = new Map(); function ashi() { const t = V[2], L = []; for (const q of S.mure?.P || []) if (q.p) { const d = Math.hypot(q.p[0] - e[0], q.p[1] - e[1]); if (d < 26) L.push([d, q]); } L.sort((a, b) => a[0] - b[0]); let n = 0, i = 0; for (const [, q] of L.slice(0, 16)) { let r = AS.get(q); if (!r) AS.set(q, r = []); const z = r[r.length - 1]; if (!z || Math.hypot(z[0] - q.p[0], z[1] - q.p[1]) > .35) { if (z && Math.hypot(z[0] - q.p[0], z[1] - q.p[1]) > 1.5) r.length = 0; r.push([q.p[0], q.p[1], t]); if (r.length > 6) r.shift(); } if (r.length < 2 || i > 7) continue; i++; r.forEach((p, j) => { if (n < 48) AT.set([p[0] - e[0], p[1] - e[1], Math.max(0, 1 - Math.abs(t - p[2]) / 24) * (.35 + .65 * (j + 1) / r.length), i], n++ * 4); }); } return n; }
  /* 連れて歩く世界。HIRO＝その子の世界の広さ m（半径）・伸び・どちらへ（m＝道の向き・k＝風上・a＝体の向き・''＝まわり）・前へのずれ。感じ方の届きやすさの見立てで、測った値ではない */
  const HIRO = { ame: [2.3, 1.3, 'm', .1], konomi: [1.9, 1.2, '', 0], tsugi: [1.7, 1.9, 'm', 0], tane: [1.25, 1, '', 0], gen: [1.8, 1, '', 0], ishi: [1.6, 1.2, 'm', 0], fushi: [2.2, 1, '', 0], kaze: [2.1, 1.8, 'k', .3], koke: [1.6, 1, '', 0], toki: [2, 1, '', 0], nae: [2.2, 1, '', 0], megane: [2.1, 1, '', 0], mimi: [2, 1, '', 0], akari: [1.7, 1, '', 0], aoi: [2.8, 1.3, 'a', .35], inu: [1.7, 2.1, 'k', .5], hachi: [2.1, 1, '', 0], koumori: [2.4, 1.6, 'a', .5], kaeru: [1.7, 1.3, 'a', .4], yuzu: [2.3, 1, '', 0], kinoko: [1.7, 1, '', 0], kame: [1.9, 1, '', 0], gt: [2, 1, '', 0], vc: [2.4, 1, '', 0], fumi: [2.1, 1.2, 'm', 0], katari: [2.2, 1, '', 0], dote: [2, 1.3, 'm', 0], shigara: [1.8, 1, '', 0], noki: [2.1, 1, '', 0], niwa: [2.1, 1.4, 'm', .4], hata: [2, 1.2, '', 0] };
  /* もどる時に残す物の札 */
  function nokosu(k) { const ts = (NOKO[k] || '').split(' '), f0 = -Math.sin(S.yaw), f1 = Math.cos(S.yaw); let b = null, m = 11; for (const q of S.kurashi?.M || []) { const x = q.p[0] - e[0], y = q.p[1] - e[1], d = Math.hypot(x, y), i = ts.findIndex(z => q.t.includes(z)); if (i < 0 || d < 2 || x * f0 + y * f1 < d * .8) continue; const v = Math.abs(d - 4.5) + i * .8; if (v < m) { m = v; b = q; } } if (b) { TL.set('nokori', { k, p: [...b.p], r: .95, v: 0, iru: 1, made: V[2] + 16 }); S.kan.nokori = { k, p: [...b.p], na: b.na, at: performance.now() }; } }
  const TS = [], TL = new Map(), TN = innerWidth < 700 ? 4 : 5; let tsT = 0, TJ = null;
  /* 近くから選ぶ：画面の中・手前すぎない・おなじ世界を二つ出さない・ほどよく離れる（いま出ている子を先に） */
  function tsureru(dt, on, ni) { const K = S.kan, t = V[2]; TS.length = 0; if (K.tsure === false || on <= 0) { S.kan.kasanari = S.kan.fumi = null; for (const [id, o] of TL) { if (!o.made) o.v = Math.max(0, o.v - dt / .5); if (!o.v && !o.made) TL.delete(id); } return; } const f0 = -Math.sin(S.yaw), f1 = Math.cos(S.yaw), han = new Set(); for (let i = 0; i < n; i++) if (Q[i * 4 + 3] !== 2) han.add(Q[i * 4]);
    if ((tsT -= dt) < 0) { tsT = .4; const L = []; if (G && !ni && K.moto && KAN[K.moto]) L.push([-1, 'moto', K.moto, null]); for (const q of S.mure?.P || []) if (q.p) { const x = q.p[0] - e[0], y = q.p[1] - e[1], d = Math.hypot(x, y), a = x * f0 + y * f1, k = q.n ?? q.k; if (!KAN[k] || d < 1.2 || d > 13 || a < d * .55 || !dk(KAN[k].fx)) continue; L.push([d * (TL.get(q.id)?.iru ? .55 : 1) + Math.abs(-x * f1 + y * f0) * .15, q.id, k, q]); } L.sort((a, b) => a[0] - b[0]);
      const E_ = [], ks_ = new Set(); for (const [, id, k, q] of L) { if (E_.length >= (ni > 3 ? 0 : Math.max(1, TN - ni * 1.3 | 0))) break; const fi = FXI[KAN[k].fx]; if (ks_.has(k) || han.has(fi) || !dk(KAN[k].fx)) continue; const p = q ? q.p : G; if (E_.filter(z => Math.hypot(z[1][0] - p[0], z[1][1] - p[1]) < 1.6).length > 1) continue; ks_.add(k); E_.push([id, p]); const o = TL.get(id); if (!o || o.k !== k) TL.set(id, { k, q, v: 0, iru: 1, a: 0 }); } for (const [id, o] of TL) o.iru = E_.some(z => z[0] === id) ? 1 : 0; }
    /* もどったあと、その子が気づいていた物が一つ、残って見える */
    NV = Math.max(0, Math.min(1, NV + (ni ? dt : -dt) / .8)); for (const [id, o] of TL) { if (o.made) o.iru = t < o.made ? 1 : 0; o.v = Math.max(0, Math.min(1, o.v + (o.iru && !han.has(FXI[KAN[o.k].fx]) ? dt / 1.1 : -dt / .7))); if (!o.v && !o.iru) { TL.delete(id); continue; } if (!o.v) continue; const p = o.p || (o.q ? o.q.p : G); if (!p) continue; const h = HIRO[o.k] || [1.9, 1, '', 0], s = h[2], a = o.q ? o.q.yaw ?? o.q.muki : null; let x = p_[0], y = p_[1]; if (s === 'k') { x = -kz[0]; y = -kz[1]; } else if (s === 'a' && typeof a === 'number') { x = Math.sin(a); y = -Math.cos(a); } const l = Math.hypot(x, y) || 1, w = yaku(o.v) * (.97 + .03 * Math.sin(t * .9 + p[0])), r = (o.r || h[0]) * w * (1 - .54 * NV); TS.push({ id, k: o.k, f: FXI[KAN[o.k].fx], v: [p[0] - e[0], p[1] - e[1], (o.q ? p[2] - e[2] : p[2] - e[2] - .1) + .1], r, w: [x / l, y / l, o.p ? 1 : h[1], o.p ? 0 : h[3]], y: Math.min(1, o.v * 2.2) * on }); }
    /* 遠い子から描く。重なっている相手（いちばん深い一人）を持たせ、重なった所のつながりを、あとから一つだけ描く */
    TS.sort((a, b) => Math.hypot(...b.v) - Math.hypot(...a.v)); let bs = 0, bp = null; TS.forEach((q, i) => { let m = 0; TS.forEach((z, j) => { if (i === j) return; const d = Math.hypot(q.v[0] - z.v[0], q.v[1] - z.v[1]), o = q.r + z.r - d; if (o > m) { m = o; if (j < i) q.a = z; } if (o > bs && Math.hypot(...q.v) < 11) { bs = o; bp = [q, z]; } }); });
    { let b = null, m = .85; for (const q of TS) if (q.id !== 'moto' && q.id !== 'nokori') { const d = Math.hypot(q.v[0], q.v[1]) / q.r; if (d < m) { m = d; b = q; } } S.kan.fumi = b ? { id: b.id, k: b.k } : null; }
    S.kan.kasanari = bp && bs > .5 && !ni ? { a: bp[0].id, b: bp[1].id, ka: bp[0].k, kb: bp[1].k, fukasa: bs, p: [0, 1, 2].map(i => (bp[0].v[i] * bp[1].r + bp[1].v[i] * bp[0].r) / (bp[0].r + bp[1].r) + e[i]) } : null;
    if (bp && bs > .5 && !ni) { const [q, z] = bp; TS.push({ k: null, f: 99, v: q.v, r: q.r, w: q.w, y: Math.min(q.y, 1), a: z }); } }
  const p_ = p.subarray ? p.subarray(2) : { get 0() { return p[2]; }, get 1() { return p[3]; } };
  function tsunagi() { const c = S.kan.kasanari; if (!c) return 0; const L = []; for (const q of S.kurashi?.M || []) { const d = Math.hypot(q.p[0] - c.p[0], q.p[1] - c.p[1]); if (d < 3) L.push([d, q.p]); } L.sort((a, b) => a[0] - b[0]); let m = 0; for (const q of TS) if (q.id === c.a || q.id === c.b) MT.set([q.v[0], q.v[1], q.v[2] - .05, .8], m++ * 4); const h = L.slice(0, 5); for (const [, q] of h) MT.set([q[0] - e[0], q[1] - e[1], Math.min(q[2] - e[2], g[2] + 1.2), 1], m++ * 4); return m; }
  const AK = new Map(); let FU = 0, NV = 0, NI = 0, NT = 0; const HNA = () => { for (const o of S.mure?.issho?.() || []) if (o.k === 'inu') { const q = S.mure.P?.find(z => z.id === o.id), y = q?.yotei; if (q?.mk?.act === 'kagu' && q.mk.tuita || y?.act === 'kagu' && (y.tuita || y.d == null)) return true; } return false; }; function ASHI(k) { let q = null; for (const o of S.mure?.issho?.() || []) if (o.k === k && o.x != null) { const P = o.id === 'moto' ? G : S.mure.P.find(z => z.id === o.id)?.p; if (P && Math.hypot(P[0] - e[0], P[1] - e[1]) < 8) q = P; } q ||= k === S.kan.moto ? G : (koko(k) !== G && koko(k)) || null; if (q && Math.hypot(q[0] - e[0], q[1] - e[1]) > 9) q = null; /* 画の外や、手前すぎる時は、見える所まで寄せる */ const s = k === 'inu' ? -.7 : 1.1, t = q ? [q[0], q[1]] : [e[0] + p[2] * 4.5 + p[3] * s, e[1] + p[3] * 4.5 - p[2] * s]; { const f0 = -Math.sin(S.yaw), f1 = Math.cos(S.yaw), x = t[0] - e[0], y = t[1] - e[1], a = Math.max(k === 'inu' ? 3.4 : 2.6, x * f0 + y * f1), m = a * (innerWidth < innerHeight ? .24 : .55), b = Math.max(-m, Math.min(m, x * f1 - y * f0)); t[0] = e[0] + f0 * a + f1 * b; t[1] = e[1] + f1 * a - f0 * b; } let a = AK.get(k); if (!a || Math.hypot(a[0] - t[0], a[1] - t[1]) > 9) AK.set(k, a = t); a[0] += (t[0] - a[0]) * .04; a[1] += (t[1] - a[1]) * .04; return [a[0] - e[0], a[1] - e[1], g[2], FU]; }
  /* 話の物を選ぶ：同じ札の中で、案内の前にいちばん近い一つ。替わる時は、消えてから次が出る */
  function erabu(f, dt, on) { const M = MN[f], T_ = TSUNAGI[f === 28 ? 'fumi' : 'katari'][no]; if (!T_) return; if (on && (tn_ -= dt) < 0 || on && !M.size) { tn_ = .5; const dx = p[2], dy = p[3]; const tk = []; Object.keys(T_).forEach((t, j) => { let b = null, m = 46; const o = M.get(t), ts = t.split('|'); for (const q of S.kurashi?.M || []) { const i_ = ts.findIndex(x => q.t.includes(x)); if (i_ < 0 || tk.some(z => Math.hypot(z[0] - q.p[0], z[1] - q.p[1]) < 2.2)) continue; const x = q.p[0] - e[0], y = q.p[1] - e[1], d = Math.hypot(x, y); if (d < 1.6 || x * dx + y * dy < d * .15) continue; const v = d * (1 + i_ * .35) - (o?.p === q.p ? 2.5 : 0); if (v < m) { m = v; b = q; } } if (b) tk.push(b.p); if (!o) { b && M.set(t, { j, a: T_[t], p: b.p, v: 0, iru: 1 }); } else if (!b) o.iru = 0; else if (o.p !== b.p) { if (o.v < .02) { o.p = b.p; o.iru = 1; } else o.iru = 0; } else o.iru = 1; }); }
    for (const o of M.values()) o.v = Math.max(0, Math.min(1, o.v + (on && o.iru ? dt / .8 : -dt / .5))); }
  /* 物のそばの、短い字と、出どころ。景色の上に直接。こびっとの言葉（.koe）や道具の札と重なる時は、出さない */
  let JI = [], jt = 0; function fuda(R_, t) { const L = []; for (const f of [28, 29]) { let w = 0; for (let i = 0; i < n; i++) if (Q[i * 4] === f && Q[i * 4 + 3] !== 2) w = Math.max(w, Q[i * 4 + 1] * Math.max(0, Math.min(1, (C[i * 4 + 3] - .5) / 2))); if (w > .02) for (const o of MN[f].values()) if (o.v > .02) L.push([o, w]); } if (!L.length && !JI.length) return; const D = document, X = innerWidth, Y = innerHeight, sp = X < 700, P = [];
    for (const [o, w] of L) { const x = o.p[0] - e[0], y = o.p[1] - e[1], z = o.p[2] - e[2] + .25, a = R_[0] * x + R_[1] * y + R_[2] * z, b = R_[3] * x + R_[4] * y + R_[5] * z, c = R_[6] * x + R_[7] * y + R_[8] * z; if (b < 1) continue; const u = (a / b / t[0] * .5 + .5) * X, v = (.5 - c / b / t[1] * .5) * Y; if (u < 24 || u > X - 24 || v < Y * .16 || v > Y * (sp ? .70 : .74)) continue; P.push([b - (o.el ? 3 : 0), o, u, v, w]); }
    P.sort((a, b) => a[0] - b[0]); const M = new Set(), H = []; jt = (jt + 1) % 12; if (!jt || !fuda.H) fuda.H = [...D.querySelectorAll('#fr:not([hidden]),#hint:not(.off),.fu.koe,.fu.koto,[data-yoke],.kz.on p,#dogu.hira .kai,.kasa.on>*')].filter(q => !q.classList.contains('kj-ji')).map(q => q.getBoundingClientRect()).filter(q => q.width).concat(globalThis.__ph?.toi ? (r => ({ left: 0, top: r.top - 6, right: X, bottom: r.top + 112 }))(D.querySelector('#say').getBoundingClientRect()) : []);   /* 道の終わりでは、これから問いが出る所を、先にあけておく */
    for (const [, o, u, v, w] of P) { if (M.size >= (sp ? 3 : 4)) break; const q = o.el, bw = q?.w_ || 150, bh = q?.h_ || 40, hi = (sp ? 26 : 34) + (o.j % 3) * (sp ? 20 : 24), x = Math.max(10, Math.min(X - bw - 10, u + 7 + bw > X - 10 ? u - bw - 7 : u + 7)), y = v - hi - bh + 14, h = [x - 6, y - 4, x + bw + 6, y + bh + 4]; if (y < Y * .10 || H.concat(fuda.H.map(q => [q.left, q.top, q.right, q.bottom])).some(q => q[0] < h[2] && q[2] > h[0] && q[1] < h[3] && q[3] > h[1])) continue; H.push(h); M.add(o); if (!q) { const b = o.el = D.createElement('div'); b.className = 'kj-ji'; b.setAttribute('aria-hidden', 'true'); b.innerHTML = '<i></i><b></b><small></small>'; b.children[1].textContent = o.a[0]; b.children[2].textContent = o.a[1]; D.body.append(b); JI.push(o); b.w_ = b.offsetWidth; b.h_ = b.offsetHeight; b.o_ = 0; if (!fuda.s) { fuda.s = 1; const s = D.createElement('style'); s.textContent = `.kj-ji{position:fixed;left:0;top:0;z-index:3;pointer-events:none;color:#fbf6ea;font-weight:400;white-space:nowrap;opacity:0;text-shadow:0 0 2px rgba(20,14,8,.95),0 0 5px rgba(20,14,8,.85),0 1px 10px rgba(20,14,8,.8),0 0 22px rgba(20,14,8,.55);will-change:transform,opacity}.kj-ji b{display:block;font:500 15px/1.5 inherit;font-size:15px;font-weight:500;letter-spacing:.05em}.kj-ji small{display:block;font-size:12px;line-height:1.4;letter-spacing:.06em;opacity:.92}.kj-ji i{position:absolute;width:1px;background:linear-gradient(rgba(251,246,234,.9),rgba(251,246,234,.25))}@media(min-width:700px){.kj-ji b{font-size:17px}.kj-ji small{font-size:13px}}`; D.head.append(s); } } const b = o.el; b.o_ += (w * o.v - b.o_) * .16; b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; b.style.opacity = b.o_.toFixed(3); const s = b.children[0].style; s.left = (u - x).toFixed(1) + 'px'; s.top = '4px'; s.height = Math.max(0, v - y - 4).toFixed(1) + 'px'; }
    JI = JI.filter(o => { if (M.has(o)) return true; const b = o.el; b.o_ -= .07; if (b.o_ <= 0) { b.remove(); o.el = null; return false; } b.style.opacity = b.o_.toFixed(3); return true; }); }
  let OY = 0; const OW = new Map(), OF = Object.fromEntries(Object.entries(FXI).map(([k, f]) => [f, k]));
  function oto(dt) { if (!OY) { if (S.frames > 30 && S.mure?.P?.some(q => (q.n ?? q.k) === 'gt')) { OY = 1; import(import.meta.url.replace(/\/kanji(\w*)\.js/, '/onga$1.js')).then(m => S.onga = m.onga(S), () => {}); } return; } if (!S.onga) return; OW.clear(); for (let i = 0; i < n; i++) if (Q[i * 4 + 3] > 0) OW.set(Q[i * 4], Q[i * 4 + 1] * Math.max(0, Math.min(1, (C[i * 4 + 3] - .3) / 2))); for (const q of TS) if (q.f === 30 || q.f === 31) OW.set(q.f, Math.max(OW.get(q.f) || 0, .5 * q.y)); S.onga.step(dt, OW, OF, e, p, g); }
  return S.kb = { get hanima() { return !!eg?.han; }, get wave() { return wave; }, get hiraki() { return H; }, get akari() { const q = HA.get('akari') || T.get('akari'); return q ? q.t : 0; }, saki: t => saki(yaku(t)), get inu() { for (let i = 0; i < n; i++) if (Q[i * 4] === 2 && Q[i * 4 + 3] === 1) return Q[i * 4 + 1] * Q[i * 4 + 2]; return 0; },
    /* c＝{ d 道の上の m, i 案内の番号, on ひらいているか, E 目の位置, ko 案内の足もと, dir 道の向き, z 目の下の地面, sun 影の向き, umi 海の高さ（目から）, guide, koe 声を鳴らす } */
    step(dt, now, c) {
      const K = S.kan, A = []; e[0] = c.E[0]; e[1] = c.E[1]; e[2] = c.E[2]; G = c.ko ? [c.ko[0], c.ko[1], c.ko[2] + .2] : null; const moto = MI ? MI[c.i].k : c.guide; if (moto && K.moto !== moto) K.moto = moto;
      const ake = c.on && !K.toji; H = Math.max(0, Math.min(1, H + (ake ? H > 0 || dk(KAN[moto]?.fx) ? dt / 1.3 : 0 : -dt / .5))); const me = [0, 0, 0], rel = q => q ? [q[0] - e[0], q[1] - e[1], q[2] - e[2]] : me;
      if (ST && H > 0) { let j = 0; while (j < ST.length - 1 && c.d >= ST[j + 1].a) j++; const s = ST[j], o = ST[j - 1], v = j ? kagi(c.d, s.a, s.a + s.r) : 1; if (H < 1) A.push([s.fx, rel(G), saki(yaku(H)), 1, s.h, 1]); else { if (v < 1 && o) A.push([o.fx, me, saki(v), 1, o.h, -1]); A.push([s.fx, me, saki(v), 1, s.h, 1]); } }
      else if (H > 0 && KAN[mo_.k || moto]) A.push([KAN[mo_.k || moto].fx, H < 1 ? rel(G) : me, saki(yaku(H)), 1, 1, 1]);
      /* 道の区切りがない町：案内が入れ替わったら、1.2 秒で、次の子の世界へ */
      if (!ST && K.moto) { if (mo_.k !== K.moto && (!mo_.k || dk(KAN[K.moto]?.fx))) mo_ = { k: K.moto, o: mo_.k, t: mo_.k ? 0 : 1 }; if (mo_.t < 1 && A.length) { mo_.t = Math.min(1, mo_.t + dt / 1.2); const v = saki(yaku(mo_.t)); A[0][2] = Math.min(A[0][2], v); if (KAN[mo_.o] && H === 1) A.unshift([KAN[mo_.o].fx, me, v, 1, 1, -1]); } }
      if (S.kb.moto) A.splice(0, 9, [KAN[S.kb.moto].fx, me, 99, 1, 1, 1]);   /* 確かめ用：S.kb.moto に子の名を入れると、その子の世界で全体を見る */
      /* いっしょに歩く子（S.kan.issho＝名の並び。先に来た子が先。四人まで）。触れた子のいる所から 0.6 秒で広がり、別れると、その子の所へ、ゆっくり戻る。undefined のあいだは、これまでどおり */
      const IS = Array.isArray(K.issho) ? K.issho.filter(k => KAN[k]).slice(-4) : null; KU.length = 0;
      if (IS) { A.length = 0; for (const k of IS) if (!HA.has(k)) HA.set(k, { t: 0, y: 0, z: 0, c: (k === K.moto && G) || koko(k) || G });
        for (const [k, q] of HA) { const j = IS.indexOf(k), iru = j >= 0 && ake; if (!iru) q.c = (k === K.moto && G) || koko(k) || q.c; q.t = Math.max(0, Math.min(1, q.t + (iru ? dk(KAN[k].fx) ? dt / .6 : 0 : -dt / 1.1))); if (!q.t && !iru && j < 0) { HA.delete(k); continue; } const z = iru && !j ? CHI[IS.length] : 0; q.z += Math.sign(z - q.z) * Math.min(Math.abs(z - q.z), dt / (q.t < 1 && !j ? .01 : .9)); }
        for (const [k, q] of HA) if (q.t > 0) A.push([KAN[k].fx, q.t < 1 ? rel(q.c) : me, saki(yaku(q.t)), Math.min(1, q.t * 5), q.z, 1]);
        for (const [n, u] of Object.entries(KUMI)) { const [a, b] = n.split('+'), x = HA.get(a), y = HA.get(b); if (!x || !y) continue; const v = kagi(Math.min(x.t, y.t), .75, 1); u.v = Math.max(0, Math.min(1, (u.v || 0) + (v ? dt / 1.4 : -dt / .4))); if (u.v > 0 && KU.length < 6) KU.push({ id: n, a, b, u: u.u, v: u.v * v }); } }
      { const q = HA.get('inu'), iru = q && IS?.includes('inu') && IS.length > 1; NT = iru ? NT + dt : 0; const to = iru && (NT < 4.5 || S.kb.hana || HNA()) ? 1 : 0; NI += Math.sign(to - NI) * Math.min(Math.abs(to - NI), dt / (to > NI ? .35 : 1.6)); } for (const u of Object.values(KUMI)) u.kt = u.v > .3 ? (u.kt || 0) + dt : 0;
      K.kumi = KU; FU = Math.max(0, Math.min(1, FU + (IS && IS.length > 1 ? dt / .9 : -dt / .9)));
      const W = IS ? [] : (Array.isArray(K.tasu) ? K.tasu : []).filter(k => KAN[k]).slice(-2), han = new Set(A.filter(q => q[0] && q[5] > 0).map(q => q[0]));
      for (const k of W) if (!T.has(k)) T.set(k, { t: 0, y: 1, c: koko(k) }); for (const [k, q] of T) { const iru = W.includes(k) && ake; if (!iru && q.iru) q.c = koko(k); q.iru = iru; q.t += iru ? dk(KAN[k].fx) ? dt / 1.2 : 0 : -dt / .9; if (q.t <= 0 && !W.includes(k)) { T.delete(k); continue; } q.t = Math.max(0, Math.min(1, q.t)); const f = KAN[k].fx, y = han.has(f) ? 0 : 1; q.y += Math.sign(y - q.y) * Math.min(Math.abs(y - q.y), dt * 3); }
      for (const [k, q] of [...T].slice(-3)) if (q.y > 0 && q.t > 0 && A.length < 4) A.push([KAN[k].fx, q.t < 1 ? rel(q.c) : me, saki(yaku(q.t)), q.y, 0, 1]);
      { const q = K.saki, u = q && KAN[q.k] && q.p && ake ? q.u ?? 1 : 0; if (u) mae = { ...mae, k: q.k, p: q.p, r: q.r || 1.6, v: mae?.k === q.k && mae.p === q.p ? mae.v : 0 }; if (mae) { if (u < mae.v || dk(KAN[mae.k].fx)) mae.v += Math.sign(u - mae.v) * Math.min(Math.abs(u - mae.v), dt / .7); if (mae.v <= 0 && !u) mae = null; else A.push([KAN[mae.k].fx, rel(mae.p), Math.max(.02, mae.r * yaku(mae.v)), 1, 1, 2]); } }
      const B = A.filter(q => q[0] && dk(q[0])).sort((a, b) => FXI[a[0]] - FXI[b[0]]).slice(0, 5); n = B.length; let koe_ = 0; { const h = new Set(B.map(q => FXI[q[0]])); for (const f of [28, 29]) if (h.has(f) || MN[f].size) erabu(f, dt, h.has(f)); } B.forEach((q, i) => { const f = FXI[q[0]]; if (f === 13) koe_ = 1; C.set([...q[1], q[2]], i * 4); Q.set([f, q[3], q[4], q[5]], i * 4); });
      if (koe_) { if (wave < 0) { wave = 0; nokori = 0; c.koe?.(); } wave += dt * 15; if (wave > 72) nokori = 1; if (wave > 110) { wave = 0; c.koe?.(); } } else wave = -1;
      V[0] = wave < 0 ? 0 : wave; V[1] = nokori; V[2] = now / 1000 * (RM ? .12 : 1) % 3600; g[3] = c.d; g[2] = c.z; g[0] = g[1] = 0; p[0] = p[1] = 0; p[2] = -Math.sin(c.dir); p[3] = Math.cos(c.dir);
      const m = michi?.(c.d); if (m) { p[0] = m.p[0] - e[0]; p[1] = m.p[1] - e[1]; const v = michi(c.d + 9), x = v.p[0] - m.p[0], y = v.p[1] - m.p[1], l = Math.hypot(x, y); if (l > 2) { p[2] = x / l; p[3] = y / l; const s = Math.max(-.15, Math.min(.15, (v.z - m.z) / l)); g[0] = p[2] * s; g[1] = p[3] * s; } g[2] = m.z - e[2]; }
      const l = Math.hypot(...c.sun) || 1; ks[0] = c.sun[0] / l; ks[1] = c.sun[1] / l; ks[2] = c.umi ?? -1e4; if (c.kaze) { kz[0] = c.kaze[0]; kz[1] = c.kaze[1]; }
      let a = (T.has('akari') || HA.has('akari')) && S.kan.moto !== 'akari' && koko('akari') || G; if (a && a !== G && Math.hypot(a[0] - e[0], a[1] - e[1]) > 9) a = G; if (a && at_) { const q = Math.min(1, dt * 3); a = at_ = at_.map((v, i) => v + (a[i] - v) * (Math.abs(a[i] - v) > 14 ? 1 : q)); } else at_ = a; const f = rel(a || [e[0], e[1] + 2, e[2] - 1]), y = 1 + .05 * Math.sin(now / 170) * Math.sin(now / 410); L_[0] = f[0]; L_[1] = f[1]; L_[2] = f[2] + .16; L_[3] = RM ? 1 : y;
      tsureru(dt, c.on && IS && !K.toji ? 1 : 0, IS ? IS.length : 0);
      oto(dt);
      /* 描く順：地をもつ子（案内）が先、足した子があと。見つけた物は最後 */ JU.length = 0; for (let i = 0; i < n; i++) JU.push(i); JU.sort((a, b) => (Q[a * 4 + 3] === 2) - (Q[b * 4 + 3] === 2) || Q[b * 4 + 2] - Q[a * 4 + 2] || (BASHO[Q[a * 4]] || 2) - (BASHO[Q[b * 4]] || 2) || a - b); if ((KU.length || HA.has('inu') && FU > 0) && (!eg || eg.ok(40))) JU.push(5);
      return n; },
    /* これから要る式の番号を、近い順に：いまの子・足した子・見つけた子・道の先の二人・まわりにいる子・残り */
    iru(d) { const o = new Set(), t = k => { const f = FXI[KAN[k]?.fx]; f && o.add(f); }, K = S.kan; if (S.kb.moto) t(S.kb.moto); if (ST) { let j = 0; while (j < ST.length - 1 && d >= ST[j + 1].a) j++; t(ST[j].k); K.tasu?.forEach(t); K.saki && t(K.saki.k); ST[j + 1] && t(ST[j + 1].k); } t(K.moto); K.tasu?.forEach(t); K.saki && t(K.saki.k); K.issho?.forEach(t); K.mise?.forEach(t); o.ima = o.size; if (S.kan.issho) o.add(40); if (S.kan.kasanari) o.add(99); if (S.frames > 40) { const L = []; for (const q of S.mure?.P || []) if (q.p) { const m = Math.hypot(q.p[0] - e[0], q.p[1] - e[1]); if (m < 40) L.push([m * ((q.p[0] - e[0]) * -Math.sin(S.yaw) + (q.p[1] - e[1]) * Math.cos(S.yaw) > m * .5 ? 1 : 2.5), q.n ?? q.k]); } L.sort((a, b) => a[0] - b[0]).forEach(q => t(q[1])); if (S.frames > 240) Object.keys(KAN).forEach(t); } return o; },
    get n() { return n; }, get g() { return g; }, tsure: TS, jun: JU, f: i => i === 5 ? 40 : Q[i * 4], ji: i => i < 5 && Q[i * 4 + 2] > .003, get kumi() { return KU; }, ashi: k => ASHI(k), get kz() { return kz; },
    set(gl, u, f, ts) { if (ts) { const a = ts.a; gl.uniform1i(u.KJ_n, 1); gl.uniform4fv(u.KJ_c, [...ts.v, ts.r, ...(a ? [...a.v, a.r] : [0, 0, 0, 0]), .90 - .38 * NV, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]); gl.uniform4fv(u.KJ_q, [f, ts.y, 1, 3, a?.f || 0, a ? a.y : 0, 1, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]); u.KJ_w && gl.uniform4fv(u.KJ_w, [...ts.w, ...(a ? a.w : [1, 0, 1, 0])]); }
      const w = k => u[k] ?? u[k + '[0]']; if (!ts) { if (w('KJ_n') != null) gl.uniform1i(w('KJ_n'), n); else if (!w('KJ_q')) return; if (!n) return; gl.uniform4fv(w('KJ_c'), C); gl.uniform4fv(w('KJ_q'), Q); } gl.uniform4f(w('KJ_v'), ...V); gl.uniform4f(w('KJ_l'), ...L_); if (!u.KJ_g) return; gl.uniform4f(u.KJ_g, ...g); gl.uniform4f(u.KJ_p, ...p); gl.uniform3f(u.KJ_e, ...e); gl.uniform3f(u.KJ_s, ...ks); gl.uniform2f(u.KJ_k, ...kz); if (u.KJ_mn) { gl.uniform1i(u.KJ_mn, f === 99 ? tsunagi() : f === 31 ? S.onga?.sen(MT, e) || 0 : narabe(f === 40 ? 24 : f)); gl.uniform4fv(u.KJ_m, MT); } if (u.KJ_b) gl.uniform4fv(u.KJ_b, f === 40 ? ASHI('shigara').concat(ASHI('inu')) : ASHI(f === 17 || f === 7 || KU.some(q => q.u === 1) ? 'shigara' : 'inu').concat(ASHI('inu'))); if (u.KJ_hn) S.onga ? S.onga.set(gl, u, e, p) : gl.uniform1i(u.KJ_hn, 0); if (u.KJ_ku) { gl.uniform1i(u.KJ_kn, KU.length); const z = new Float32Array(12); const L = KU.slice(0, 6), D = HA.get('inu'); if (L.length < 6 && D && FU > 0 && !L.some(q => q.u === 3)) L.push({ u: 3, v: .7 * FU * Math.min(1, D.t * 1.2) }); gl.uniform1i(u.KJ_kn, L.length); L.forEach((q, i) => { const o = KUMI[q.id], n = q.u === 3 ? NI : o ? 1 - kagi(o.kt || 0, 3.2, 5.4) : 0; z[i * 2] = q.u + .9 * n; z[i * 2 + 1] = q.v; }); gl.uniform2fv(u.KJ_ku, z); } if (u.KJ_an) { gl.uniform1i(u.KJ_an, ashi()); gl.uniform4fv(u.KJ_a, AT); } }, fuda,
    get T() { return T; }, get ima() { return [...Array(n)].map((_, i) => [Q[i * 4], +Q[i * 4 + 1].toFixed(2), Q[i * 4 + 2], +C[i * 4 + 3].toFixed(2)]); } };
}
