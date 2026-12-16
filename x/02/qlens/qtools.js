/* qtools.js ── 森（sight）を全道具の入口にする「道具の棚」（2026-11-27 本人「道具は sight などの名前・3D で表示・説明」）
   ≡ の中に、道具ごとに［3D の姿・名前・1〜2 行の説明］のカードを並べる。使っているあいだは、画面の左上に名前と小さな 3D を出し続ける。
   3D の姿：models の表の glb（いまは手道具の原型＝_共通3D/p-tools の写し。本番は img/tools3d/ に届いたら表を差し替える）。
   素材は ≡ を開いたとき・道具を選んだときにだけ読む（起動では読まない）。中身のレンズは qlens.js の QLens.use。
   使い方：QTools.mount({ base:'qlens/', drawer:'#qgDrawer', menu:'#qgMenu', models:{ sight:'qlens/p-tools/sight.glb', … }, ctx:function(){...} })
   models に無い道具は、画面の中で組む簡単な形（仮）で出す。 */
(function (g) {
  'use strict';
  /* 2026-12-08 本人：道具は 6 つ（似たものを一つにまとめ、中で切りかえる）。色と方位・季語は非公開 */
  var GROUPS = [
    { title: 'いきものメガネ', items: [
      { id: 'sight', lens: 'forest-hachi', ja: '生き物の目', d: '生き物の目の色の幅で森を見る。選ぶとミツバチの見え方に。歩いて花や葉の違いを探す。根拠：蜂の目は紫外・青・緑の三色型（模式）。' }
    ] },
    { title: 'ききみみヘッドホン', items: [
      { id: 'hear', lens: 'hear-forest', ja: '森の音', d: '人の耳にとどかない声を、時間 10 倍・高さ 1/10 に移して鳴らす（模式）。まず耳だけで、だれの声かを考える。' }
    ] },
    { title: 'ときのダイヤル', items: [
      { id: 'time', lens: 'time-forest', ja: '時間感覚', d: '生き物ごとの 1 秒の刻み方で森を見る。ハエの目では葉や虫の動きがゆっくりに、オサガメの目では速く流れる。根拠：ちらつきが一続きに見えはじめる速さ（CFF）の論文（模式）。' },
      { id: 'koyomi', c: '歴史', lens: 'm-frame', sub: 'koyomi', ja: '暦', a: '同じ森なのに、なぜ今日は、この候なのでしょう。', d: '太陽の位置から、いまの二十四節気・七十二候と太陽の高さを景色に重ねる。根拠：国立天文台の暦。' }
    ] },
    { title: 'じかんランタン', items: [
      { id: 'oldmap', c: '歴史', lens: 'm-frame', sub: 'oldmap', ja: '昔の地図', a: 'この道は、なぜここを通っているのでしょう（森では模式の地図）。', d: '景色を上から見た地図で読みなおす。森では模式の地図。実際の町の道具では、昔の空中写真と土地の高さに切りかえる（国土地理院）。' },
      { id: 'civil', c: 'エンジニアリング', lens: 'm-frame', sub: 'civil', ja: '工学の目', a: '雨の水は、なぜそちらへ流れるのでしょう。', d: '道や庭をつくる人の目に切りかえる。線・傾き・水の流れる向きが浮かび、景色が「つくられたもの」として読める。根拠：道路構造令ほか。' }
    ] },
    { title: 'なりきりぼうし', items: [
      { id: 'language', c: '言語', lens: 'language', ja: 'ことば', a: 'なぜ、この二つは同じ名前でまとまるのでしょう。', d: '言語ごとの名前の切り分け方で景色を見直す。青と緑、蝶と蛾。同じ名前の物が同じ色の輪郭でまとまる。根拠：辞書（大辞泉・Larousse）と論文（PNAS 2007）。' },
      { id: 'role', c: '視点', lens: 'm-frame', sub: 'role', ja: '立場の目', a: 'なぜ、この人の目はそこへ向くのでしょう。', d: '見る人を切りかえる。植木職人・鳥の研究者・子どもで、同じ景色の中の目が向く所が変わる。' }
    ] },
    { title: 'さわれるグローブ', items: [
      { id: 'touch', lens: 'touch-forest', ja: '手ざわり', d: '森の物の手ざわりを指で受けとる。樹皮・苔・石・土・葉を押すと面に寄り、なぞると振動と音が返る。根拠：森の材質の写真の凹凸（模式）。' },
      { id: 'magnet', lens: 'magnet-field', ja: '地磁気', d: '感じない地磁気を景色に重ねる。見ている向きに磁北と線が出る。体ごと向きを変えて確かめる。根拠：国土地理院の磁気図（西へ約 7.5°）。' }
    ] }
  ];
  /* 2026-12-11 HP の道具の場面で選んだ切りかえのまま始める：?lens=<道具>&as=<HP の切りかえ>（&lang=en）。n＝森に同じ切りかえがない所の一言 */
  var AS = {
    sight: ['sight', 'ミツバチの見え方', 'as a honeybee', 'The forest in a honeybee’s colours: UV, blue and green (a model).'], dog: ['sight', '犬の見え方', 'as a dog', 'The forest in a dog’s two-colour sight (a model).'], pit: ['sight', 'マムシの見え方', 'as a pit viper', 'Warm things glow (a model).'], batsee: ['sight', 'コウモリの見え方', 'as a bat', 'The forest by echo (a model).'],
    hear: ['hear', '森の音・高さ 1/10', 'bat calls at 1/10 pitch', 'Bat calls, 10× longer at 1/10 the pitch (a model).'], hear20: ['hear', '森の音・高さ 1/20', 'bat calls at 1/20 pitch', 'Bat calls, 20× longer at 1/20 the pitch (a model).'],
    time: ['time', 'ハエの時間', 'time of a fly', 'The finer frames of a fly’s eye (a model).'], pigeon: ['time', 'ハトの時間', 'time of a pigeon', 'The slightly finer frames of a pigeon’s eye (a model).'], gecko: ['time', 'ヤモリの時間', 'time of a gecko', 'The coarser frames of a gecko’s eye (a model).'],
    koyomi: ['koyomi', '今日の太陽', 'today’s sun', 'Today’s noon height of the sun.'], geshi: ['koyomi', '夏至の太陽', 'midsummer sun', 'The sun at midsummer noon, the highest of the year.', '夏至の正午、太陽は一年でいちばん高くなります。'], toji: ['koyomi', '冬至の太陽', 'midwinter sun', 'The sun at midwinter noon, the lowest of the year.', '冬至の正午、太陽は一年でいちばん低くなります。'],
    oldmap: ['oldmap', '昔の地図', 'old map', 'The view redrawn as a map (a model).'], strata: ['oldmap', '昔の地図', 'old map', 'No cross-section of the soil here, so we start from the old map.', '地層の断面は、森にはありません。近い「昔の地図」から始めます。'], civil: ['civil', '工学の目', 'builder’s eye', 'Which way will the rain run?'],
    language: ['language', 'ことば', 'words', 'Things with the same name share one outline.'], gardener: ['role', '植木職人の目', 'a gardener’s eye', 'Your eye goes to where the branches part.', '庭師に近い「植木職人」の目から。枝の分かれ目に、目が向くかもしれません。'], entom: ['role', '鳥を調べる人の目', 'a bird researcher’s eye', 'No entomologist here, so we start from a bird researcher.', '虫の研究者は、森にはいません。近い「鳥を調べる人」の目から始めます。'], child: ['role', '子どもの目', 'a child’s eye', 'Your eyes drop closer to the ground.', '目の高さが下がると、地面の近くのものが大きくなります。'],
    touch: ['touch', '手ざわり', 'touch', 'Press a ring to come close and feel.'], bark: ['touch', '樹皮の手ざわり', 'bark', 'Press the ring on a trunk to feel the bark.'], moss: ['touch', '苔の手ざわり', 'moss', 'Press the ring at your feet to feel moss and soil.'], magnet: ['magnet', '地磁気', 'magnetic field', 'The Earth’s magnetic field, as lines (a model).']
  };
  var GE = { 'いきものメガネ': 'Creature Glasses', 'ききみみヘッドホン': 'Listening Headphones', 'ときのダイヤル': 'Time Dial', 'じかんランタン': 'Time Lantern', 'なりきりぼうし': 'Be-Someone Hat', 'さわれるグローブ': 'Touch Glove' };
  var asKey = null, asEN = false;
  var ALL = []; GROUPS.forEach(function (G) { G.items.forEach(function (it) { ALL.push(it); }); });
  var O, cur = null, box, badge, THREE = null, loader = null, models = {}, rr = null, live = null;
  var CSS = '.qt-open{display:flex;align-items:center;gap:10px;width:100%;min-height:52px;margin:0 0 12px;padding:6px 14px;box-sizing:border-box;border:1px solid rgba(170,226,236,.4);border-radius:26px;background:rgba(6,34,38,.32);color:#e9f6f5;font:500 14px "Shippori Mincho",serif;text-align:left}.qt-open span{flex:0 0 auto}.qt-open small{opacity:.7;font-size:11px;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    'html body #qgDrawer .qt-open{display:flex!important;grid-column:1/-1!important;flex:0 0 100%!important;width:100%!important;max-width:100%!important;min-width:0!important;overflow:hidden!important;box-sizing:border-box!important}' +
    /* 帯：カメラの撮影モードのような細い一本の帯に、道具の名前が横に並ぶ。画面の下の端（常設の 3 つの上）。景色のまん中はあける */
    '.qs{position:fixed;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 92px);z-index:26;pointer-events:none;opacity:0;transform:translateY(8px);transition:opacity .3s,transform .3s;font-family:"Shippori Mincho","Hiragino Mincho ProN",serif;color:#eef5f2}.qs.on{opacity:1;transform:none}' +
    '.qs-pv{display:flex;align-items:center;justify-content:center;gap:12px;margin:0 auto 10px;padding:8px 12px;max-width:600px;box-sizing:border-box;border-radius:14px;background:none;text-shadow:0 1px 3px rgba(0,0,0,.95),0 0 12px rgba(0,10,14,.85);pointer-events:auto}' +
    '@media (max-width:767px){.qs-pv{margin:0 16px 10px}.qs-pv em{white-space:nowrap}.qs .qs-pv p{display:block;-webkit-line-clamp:unset;font-size:11.5px;line-height:1.5}.qs-pv canvas{width:112px;height:112px;flex:0 0 112px;margin:-48px -22px -14px -18px}.qs-pv .qs-x{margin-left:-6px}.qs-pv .qs-x{width:36px;height:36px;flex:0 0 36px}.qs-pv{gap:10px;padding:8px 10px}}.qs-pv canvas{width:170px;height:170px;flex:0 0 170px;margin:-44px -10px -20px -16px;border-radius:50%;background:radial-gradient(circle at 50% 42%,rgba(220,240,240,.22),rgba(220,240,240,0) 68%)}.qs-pv div{flex:1 1 auto}' +
    '.qs-pv div{min-width:0}.qs-pv em{display:block;font-style:normal;font-size:10px;letter-spacing:.16em;opacity:.6}.qs-pv b{display:block;font:600 19px/1.2 "Cormorant Garamond","Shippori Mincho",serif;letter-spacing:.06em}.qs-pv p{margin:2px 0 0;font-size:12px;line-height:1.5;opacity:.86;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}' +
    '.qs-more{display:inline-block;min-height:32px;margin:2px 0 0;padding:0;border:0;background:none;color:#cfe9ef;font:500 12px "Shippori Mincho",serif;letter-spacing:.06em;cursor:pointer}.qs-more:focus-visible{outline:1px solid rgba(190,236,246,.7)}' +
    '.qs .qs-pv p.qs-m[hidden],.qs-more[hidden]{display:none}.qs .qs-pv p.qs-m{display:block;-webkit-line-clamp:unset;margin:4px 0 0;font-size:12.5px;line-height:1.7;opacity:.92;max-height:min(34vh,220px);overflow-y:auto}' +
    '.qs-bar{position:relative;height:46px;margin:0 auto;max-width:640px;pointer-events:auto;touch-action:pan-y;cursor:grab;background:none;text-shadow:0 1px 3px rgba(0,0,0,.95),0 0 12px rgba(0,10,14,.85);border-top:1px solid rgba(220,240,240,.14);border-bottom:1px solid rgba(220,240,240,.14);-webkit-mask-image:linear-gradient(90deg,transparent,#000 18%,#000 82%,transparent);mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);overflow:hidden}' +
    '.qs-bar:focus{outline:none}.qs-n{position:absolute;left:50%;top:0;height:46px;min-height:46px;line-height:46px;border:0;padding:0 10px;background:none;color:inherit;font:500 17px "Cormorant Garamond","Helvetica Neue",sans-serif;letter-spacing:.08em;text-shadow:0 1px 4px rgba(0,0,0,.75);white-space:nowrap;transform-origin:50% 50%;cursor:pointer}' +
    '.qs-n:not(.cur){color:#f4faf8;text-shadow:0 0 2px #000,0 1px 4px rgba(0,0,0,.95),0 0 10px rgba(0,8,12,.85)}.qs-n.cur{min-height:48px!important}.qs-n:not(.cur){opacity:.6}.qs-n.cur{opacity:1;color:#fff!important;box-shadow:inset 0 -2px 0 #8fe0d6;text-shadow:0 0 2px #000,0 1px 4px rgba(0,0,0,.9),0 0 12px rgba(143,224,214,.45)!important}.qs-ar{display:none!important;position:absolute;bottom:0;width:44px;height:46px;border:0;background:none;color:#eef5f2;font:300 22px/46px serif;opacity:.8;pointer-events:auto;z-index:2}.qs-ar.l{left:0}.qs-ar.r{right:0}.qs-ar[disabled]{opacity:0!important;pointer-events:none}@media (max-width:767px){.qs .qs-ar{display:block!important}}' +
    '.qs-dot{position:absolute;left:50%;bottom:6px;width:4px;height:4px;margin-left:-2px;border-radius:2px;background:#eef5f2;pointer-events:none}' +
    '.qs-sep{position:absolute;top:12px;width:1px;height:22px;background:rgba(243,214,150,.7);pointer-events:none;font-style:normal}.qs-sep b,.qs-sep s{position:absolute;top:-9px;opacity:.9;font:600 11px/1 "Shippori Mincho","Cormorant Garamond",serif;color:rgba(246,222,166,1);text-shadow:0 1px 3px rgba(0,0,0,.7);text-decoration:none}.qs-sep b{right:5px;white-space:nowrap}.qs-sep s{left:5px;white-space:nowrap}' +
    '.qs-x{flex:0 0 44px;width:44px;height:44px;border:1px solid rgba(220,240,240,.25);border-radius:22px;background:rgba(8,16,18,.4);color:inherit;font-size:14px;opacity:.85;pointer-events:auto}' +
    '@media (min-width:768px){.qs{bottom:28px;right:auto;left:50%;width:640px;transform:translate(-50%,8px)}.qs.on{transform:translateX(-50%)}}' +
    '@media (min-width:768px){.qs{left:38%;width:600px}}@media (min-width:1100px){html body .qs .qs-pv{position:relative;left:-150px;max-width:470px}}' +   /* 12-07 夜 PC 1440 で道具の説明が碧の体に重なった → さらに左へ・幅を絞る */   /* 2026-12-02 PC：帯を左へ寄せ、右に立つ碧の裾と重ねない */
    '.qs:not(.has) .qs-dot{visibility:hidden}.qs .qs-x{display:none}' +   /* ✕ は左上の札の一つだけ */
    '@media (max-width:767px){.qs.has.rest .qs-pv{display:none}.qs-ar{display:block}.qs.has.rest .qs-pv canvas{width:96px;height:96px;flex-basis:96px;margin:-40px -8px -12px -10px}}' +
    'body.qd-on .qlm,body.qd-on .qll{bottom:calc(var(--qsb,92px) + var(--qsh,140px) + 8px)!important}' +
    /* PC：使っているあいだは道具の札を小さく（説明を畳み、3D を小さく）して、画面の下を混ませない */
    '@media (min-width:768px){.qs.has.rest .qs-pv{max-width:360px;padding:6px 12px;gap:8px}.qs.has.rest .qs-pv p,.qs.has.rest .qs-pv .qs-more,.qs.has.rest .qs-pv .qs-m{display:none!important}.qs.has.rest .qs-pv canvas{width:84px;height:84px;flex-basis:84px;margin:-26px -4px -10px -8px}}' +
    /* スマホ：はじめの説明の列を広く（3D を少し小さく） */
    '@media (max-width:767px){.qs-pv canvas{width:92px!important;height:92px!important;flex:0 0 92px!important;margin:-36px -14px -10px -14px!important}.qs .qs-pv p{font-size:12px!important;line-height:1.55!important}}' +
    '.qt-badge{position:fixed;left:12px;top:calc(env(safe-area-inset-top,0px) + 42px);z-index:25;display:flex;align-items:center;gap:8px;padding:4px 6px 4px 4px;border:1px solid rgba(170,226,236,.35);border-radius:28px;background:none;color:#e9f6f5;text-shadow:0 1px 3px rgba(0,0,0,.95),0 0 10px rgba(0,8,12,.8);font-family:"Shippori Mincho",serif;opacity:0;transition:opacity .35s;pointer-events:none;cursor:pointer}' +
    '.qt-badge.on{opacity:1;pointer-events:auto}.qt-badge canvas{width:72px;height:72px;margin:-4px 0 -4px -2px}.qt-badge b{font:600 15px/1 "Cormorant Garamond","Shippori Mincho",serif;letter-spacing:.04em}.qt-badge small{display:block;font-size:11px;opacity:.85;margin-top:2px}' +
    'header#top{z-index:27!important}' +   /* 2026-12-02 道具の重ね絵（z 6）の下に左上の名前が沈まないように */
    '.dream-title{color:#f4faf8!important;opacity:1!important;text-shadow:0 0 2px #000,0 1px 3px rgba(0,0,0,.95),0 0 10px rgba(0,8,12,.9)!important}.qfr,.qfr-l{display:none!important}.qs-say{margin:0 auto 6px;padding:0 16px;max-width:600px;box-sizing:border-box;text-align:center;font:600 14.5px/1.55 "Shippori Mincho",serif;color:#ffe2a8;text-shadow:0 0 2px #000,0 1px 4px #000,0 0 14px rgba(0,8,10,.85);text-wrap:balance;word-break:auto-phrase;opacity:0;transition:opacity .15s;pointer-events:none}.qs-say.on{opacity:1}@media (min-width:1180px){.qs{left:50%!important}}.qs.saying .qs-pv{display:none!important}.qs.has.rest .qs-pv{display:none!important}.qs-n small{opacity:.95!important;font:500 13px/1.2 "Helvetica Neue",sans-serif!important;font-style:normal!important;color:#fff;letter-spacing:.04em}@media (max-width:767px){.qs-n small{font-size:12px!important}}@media (max-width:767px){body.qsay .qlm{opacity:0!important;transition:opacity .15s}}.qs-dot{bottom:1px!important;width:3px;height:3px}.qs-sep.sub{background:rgba(243,214,150,.35)}.qs-sep.sub s{opacity:.85;font-size:11px}' +
    '.qs-n{font:600 15px/1.15 "Shippori Mincho",serif!important;letter-spacing:.04em!important;line-height:1.15!important;padding-top:6px!important}.qs-n small{display:block;font:italic 11px/1.2 "Cormorant Garamond",serif;opacity:.7;letter-spacing:.06em}' +
    '@media (max-width:767px){.qt-badge canvas{width:64px;height:64px;margin:-8px -2px -8px -4px}}' +   /* 375px で砂時計などの絵が枠線に重ならないように（2026-12-01） */
    '@keyframes qsHand{0%,100%{box-shadow:0 0 0 0 rgba(159,243,234,0)}50%{box-shadow:0 0 0 6px rgba(159,243,234,.35)}}.qs-hand{animation:qsHand 1.6s ease-in-out infinite;border-radius:24px}@media (prefers-reduced-motion:reduce){.qs-hand{animation:none;outline:1px solid rgba(159,243,234,.7)}}' +
    '.qt-cmp{position:fixed;inset:0;overflow:hidden;z-index:1!important;z-index:24;--p:50%;touch-action:none;cursor:ew-resize}.qt-cmp .qc-l{position:absolute;left:0;top:0;width:100vw;height:100vh;clip-path:inset(0 calc(100% - var(--p)) 0 0)}.qt-cmp img{width:100vw;height:100vh;object-fit:cover;display:block}.qt-cmp .qc-bar{position:absolute;top:0;bottom:0;left:var(--p);width:2px;margin-left:-1px;background:rgba(200,246,240,.9);box-shadow:0 0 8px rgba(0,0,0,.6)}.qt-cmp .qc-bar b{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:44px;height:44px;border-radius:22px;border:1px solid rgba(200,246,240,.9);display:grid;place-items:center;color:#eef;font:400 18px/1 serif;text-shadow:0 1px 3px #000}.qt-cmp span{position:absolute;top:40%;}.qt-cmp span{font:600 14px/1 "Shippori Mincho",serif;color:#f4faf8;text-shadow:0 1px 3px #000,0 0 10px #000}.qt-cmp .qc-a{left:16px}.qt-cmp .qc-b{right:16px}.qt-cmp .qc-x{position:absolute;right:12px;top:calc(env(safe-area-inset-top,0px) + 56px);width:44px;height:44px;border-radius:22px;border:1px solid rgba(200,246,240,.5);background:transparent;color:#fff;font-size:16px;text-shadow:0 1px 3px #000}' +
    '.qt-cmpf{position:fixed;right:12px;top:calc(env(safe-area-inset-top,0px) + 150px);z-index:25;min-width:88px;height:44px;padding:0 14px;border:1px solid rgba(200,246,240,.55);border-radius:22px;background:transparent;color:#f4faf8;font:600 15px/1 "Shippori Mincho",serif;text-shadow:0 1px 3px #000,0 0 10px rgba(0,0,0,.7);cursor:pointer}.qt-cmpf small{font-size:13px}@media (max-width:767px){.qt-cmpf{top:auto;right:auto;left:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 22px)}body:has(.qt-cmpf:not([hidden])) .qs-hito,body:has(.qt-cmpf:not([hidden])) #hitoSel{visibility:hidden}}.qt-cmpf[hidden]{display:none}' +
    '.qs-say .qs-v{position:relative;margin-left:8px;width:auto;min-width:60px;height:30px;padding:0 10px;white-space:nowrap;line-height:1;border:1px solid rgba(200,246,240,.45);border-radius:15px;background:transparent;color:inherit;font-size:13px;vertical-align:middle;cursor:pointer;pointer-events:auto}.qs-say .qs-v::after{content:"";position:absolute;inset:-8px 0}' +
    '.qt-badge.as b{font-size:17px}.qt-badge.as small{font-size:13.5px;opacity:1;margin-top:4px}' +   /* HP から着けて来たときは、何を着けているかを少し大きく */
    '.qt-badge button{width:44px;height:44px;border:0;border-radius:22px;background:transparent;color:inherit;font-size:16px;cursor:pointer}';

  /* ── 3D の姿 ── */
  function three() {
    if (THREE) return Promise.resolve();
    return Promise.all([import('three'), import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')]).then(function (m) { THREE = m[0]; loader = new m[1].GLTFLoader(); loader.setMeshoptDecoder(m[2].MeshoptDecoder); });   // 道具の glb は meshopt で縮めてある
  }
  function fallback(id) {   // 本番の 3D が届くまでの、画面の中で組む簡単な形（仮）
    var G = new THREE.Group(), M = function (c, o) { return new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .55, metalness: .1 }, o || {})); };
    var add = function (geo, m, x, y, z, rx, ry, rz) { var o = new THREE.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); G.add(o); return o; };
    if (id === 'carve') { add(new THREE.CylinderGeometry(.5, .5, .5, 6), M(0xd9c7a1, { flatShading: true })); add(new THREE.TorusGeometry(.62, .03, 6, 36), M(0x9bdcf0), 0, 0, 0, Math.PI / 2); }
    else if (id === 'oldmap') { for (var i = 0; i < 3; i++) add(new THREE.BoxGeometry(.42, .02, .9), M(i % 2 ? 0xd8cba8 : 0xc9b98f), (i - 1) * .4, 0, 0, 0, 0, (i - 1) * .35); }
    else if (id === 'civil') { add(new THREE.BoxGeometry(1.2, .14, .14), M(0x3a4a52)); add(new THREE.CylinderGeometry(.045, .045, .2, 12), M(0x8fd0c0, { transparent: true, opacity: .8 }), 0, .02, 0, 0, 0, Math.PI / 2); }
    else if (id === 'kigo') { add(new THREE.BoxGeometry(.28, 1.1, .02), M(0xe6dcc6)); add(new THREE.TorusGeometry(.04, .01, 6, 16), M(0x864e4c), 0, .5, .02); }
    else if (id === 'koyomi') { add(new THREE.TorusGeometry(.5, .05, 8, 48), M(0xd6c09b)); for (var k = 0; k < 24; k++) { var a = k / 24 * Math.PI * 2; add(new THREE.BoxGeometry(.02, .1, .02), M(0xeef5f2), Math.cos(a) * .5, Math.sin(a) * .5, 0, 0, 0, a); } add(new THREE.SphereGeometry(.07, 12, 8), M(0xf3d696, { emissive: 0x6a5020 }), .5, 0, 0); }
    else if (id === 'role') { add(new THREE.TorusGeometry(.32, .05, 8, 32), M(0x4a5a5e), -.36, 0, 0); add(new THREE.TorusGeometry(.32, .05, 8, 32), M(0x4a5a5e), .36, 0, 0); add(new THREE.CylinderGeometry(.03, .03, .2, 8), M(0x4a5a5e), 0, 0, 0, 0, 0, Math.PI / 2); }
    else if (id === 'time') { add(new THREE.CylinderGeometry(.42, .42, .05, 32), M(0x8a6a3e, { metalness: .6, roughness: .35 }), 0, .55, 0); add(new THREE.CylinderGeometry(.42, .42, .05, 32), M(0x8a6a3e, { metalness: .6, roughness: .35 }), 0, -.55, 0); add(new THREE.ConeGeometry(.34, .5, 32, 1, true), M(0xcfe6ea, { transparent: true, opacity: .35, roughness: .1 }), 0, .27, 0, Math.PI); add(new THREE.ConeGeometry(.34, .5, 32, 1, true), M(0xcfe6ea, { transparent: true, opacity: .35, roughness: .1 }), 0, -.27, 0); add(new THREE.ConeGeometry(.24, .2, 32), M(0xd6c09b, { roughness: .9 }), 0, -.42, 0); for (var p = 0; p < 3; p++) { var q = p / 3 * Math.PI * 2; add(new THREE.CylinderGeometry(.025, .025, 1.1, 8), M(0x6e5534, { metalness: .5 }), Math.cos(q) * .38, 0, Math.sin(q) * .38); } }
    else if (id === 'language') { add(new THREE.TorusGeometry(.4, .045, 8, 40), M(0x9bdcf0), -.2, 0, 0); add(new THREE.TorusGeometry(.4, .045, 8, 40), M(0xf3d696), .2, 0, 0); }
    else { add(new THREE.IcosahedronGeometry(.5, 1), M(0x9bdcf0, { flatShading: true })); }
    return G;
  }
  /* 道具ごとの見せ方：carve は斜め上から、7 色の帯と目盛りの面が見える角度で、明るく（2026-11-28） */
  function view(id, w) {
    if (id === 'carve') {
      var inner = w.children[0]; inner.rotation.x = .32; w.userData.wobble = .55;   /* 正面の 7 色の帯が見える向きのまま、斜め上から少しだけ揺らす */
      w.traverse(function (m) { if (m.isMesh) [].concat(m.material).forEach(function (x) { var n = x.name || ''; if (/smoke|glow/.test(n)) { x.transparent = true; x.opacity = .12; x.transmission = 0; x.depthWrite = false; } else if (/band/.test(n) && x.emissive) { x.emissive.copy(x.color); x.emissiveIntensity = .8; } else if (x.color) { x.color.multiplyScalar(2.2); } }); });   /* 覆いのガラスを薄く、7 色の帯を光らせ、本体を明るく */
    }
    return w;
  }
  function fit(o) { var b = new THREE.Box3().setFromObject(o), s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()), k = 1.32 / Math.max(s.x, s.y, s.z, 1e-3); o.position.sub(c.multiplyScalar(k)); o.scale.multiplyScalar(k); var w = new THREE.Group(); w.add(o); return w; }
  var SHAPE = { sight: 'glasses', hear: 'phones', time: 'dial', koyomi: 'dial', oldmap: 'lantern', civil: 'lantern', language: 'hat', role: 'hat', touch: 'glove', magnet: 'glove' }, envT = null;
  function model(id) {
    if (models[id]) return models[id];
    var sk = SHAPE[id];   /* 2026-12-09 本人「道具のビジュアルの質」：HP と同じ石と光の線の意匠（tool-shapes.js）で組む */
    if (sk) return models[id] = three().then(function () { return import(new URL((O.base || 'qlens/') + (sk === 'lantern' ? 'tool-lantern.js?v=1212' : 'tool-shapes.js?v=1209'), location.href).href); }).then(function (m) { if (!envT) { envT = m.toolEnv(stage().r); stage().sc.environment = envT; } var o = m.makeTool(sk), ln = o.userData.lan || (o.children[0] && o.children[0].userData.lan); if (ln) { ln.flame.emissiveIntensity = 2.6; ln.gl.emissive.set(0xffc27a); ln.gl.emissiveIntensity = .4; } o.rotation.x = sk === 'dial' ? 0 : .18; return fit(o); });
    return models[id] = three().then(function () {
      var u = (O.models || {})[id];   // 置き場は呼ぶ側の表で決める（本番の 3D が届いたら、表の道のりを差し替えるだけ）
      if (!u) return fit(fallback(id));
      return loader.loadAsync(u).then(function (gl) { return view(id, fit(gl.scene)); }, function () { return fit(fallback(id)); });
    });
  }
  function stage() {
    if (rr) return rr;
    var r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(256, 256, false); r.setClearColor(0, 0); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
    var sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .1, 20); cam.position.set(0, .35, 2.7);   // 道具を大きく（2026-11-28 本人） cam.lookAt(0, 0, 0);
    sc.add(new THREE.HemisphereLight(0xf2fafa, 0x6a5a48, 3.2)); var dl = new THREE.DirectionalLight(0xffffff, 3); dl.position.set(2, 3, 2.5); sc.add(dl); var rim = new THREE.DirectionalLight(0xbfe8f4, 2.6); rim.position.set(-2.5, 1.5, -2); sc.add(rim); sc.add(new THREE.AmbientLight(0xffffff, .8));   // 暗い道具も形が分かるように、正面と輪郭に光
    return rr = { r: r, sc: sc, cam: cam };
  }
  function draw(o, cv, ang) {
    var S = stage(); S.sc.add(o); o.rotation.y = o.userData.wobble ? Math.sin(ang) * o.userData.wobble : ang; S.r.render(S.sc, S.cam); S.sc.remove(o);
    var c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(S.r.domElement, 0, 0, cv.width, cv.height);
  }
  /* ── 使っている道具の札（左上・押すと帯がひらく） ── */
  function showBadge(it) {
    cancelAnimationFrame(live); badge.classList.toggle('on', !!it); badge.classList.toggle('as', !!(it && asKey));
    /* 左上の名前を選んだ道具に合わせる（2026-12-01：time のときは Qualia/time） */
    var a = it && asKey && AS[asKey], gn = it ? (asEN && GE[it.g]) || it.g : '', sn = it ? (a ? a[asEN ? 2 : 1] : it.ja) : '';
    var nm = it ? gn : '森'; document.querySelectorAll('.dream-title').forEach(function (e) { e.textContent = nm; }); document.title = it ? (asEN ? gn + ' (' + sn + ') | mitsulab' : gn + '（' + sn + '）｜mitsulab') : nm;
    if (!it) return;
    badge.querySelector('b').firstChild.nodeValue = gn; badge.querySelector('small').textContent = sn;
    var cv = badge.querySelector('canvas'), t0 = performance.now(), last = 0;
    model(it.id).then(function (o) {
      (function spin(t) { if (cur !== it) return; live = requestAnimationFrame(spin); if (t - last < 66) return; last = t; draw(o, cv, (t - t0) / 1600); })(t0);
    });
  }
  /* ── 帯：道具を一つずつ送る。いまの名前は白くはっきり、前後は薄く小さく ── */
  var arrows = {}, dial, bar, pv, xb, its = [], seps = [], pos = 0, target = 0, raf2 = 0, settle = 0, pvSpin = 0;
  function gap() { return innerWidth >= 768 ? 150 : 120; }  /* 12-10 スマホ：札の字（ききみみヘッドホン）が隣と重なった→間を 120 に */
  function layout() {
    var n = ALL.length, G = gap();
    /* 2026-12-02 端の道具を選んでいても帯に空きを作らない：見せる中心（vp）を端から k 個内側に止め、選んだ印だけを動かす */
    var kk = 1, vp = Math.max(Math.min(kk, (n - 1) / 2), Math.min(n - 1 - kk, pos));
    var dotE = bar.querySelector('.qs-dot'); if (dotE) dotE.style.left = 'calc(50% + ' + ((pos - vp) * G) + 'px)';
    its.forEach(function (b, i) {
      var d = i - vp, dv = Math.abs(d), ad = Math.abs(i - pos), op = ad < .5 ? 1 : dv < 1.5 ? .82 : 0;   /* 12-07 未明 採点「選んだ道具との差が弱い」 */   // 端で切れて見える名前は出さない
      b.style.transform = 'translateX(calc(-50% + ' + (d * G) + 'px)) scale(' + (ad < .5 ? 1 : .9) + ')'; b.style.opacity = op; b.style.pointerEvents = op ? 'auto' : 'none';
      b.style.fontWeight = ad < .5 ? 700 : 600; b.classList.toggle('cur', ad < .5);
    });
    if (arrows.l) { arrows.l.disabled = Math.round(pos) <= 0; arrows.r.disabled = Math.round(pos) >= n - 1; }
    seps.forEach(function (m) { m.el.style.left = 'calc(50% + ' + ((m.at - vp) * G) + 'px)'; m.el.style.opacity = Math.abs(m.at - vp) < 3.5 ? 1 : 0; });
    var it = ALL[((Math.round(pos) % n) + n) % n];
    dial.classList.toggle('has', !!cur); dial.classList.toggle('rest', !!cur && cur === it); if (cur === it) requestAnimationFrame(measure);
    if (pv.dataset.id !== it.id) { pv.dataset.id = it.id; pv.querySelector('em').textContent = (it.c ? 'M ' + it.c : 'P ' + it.g) + '　·　' + it.ja + (cur === it ? '　·　使用中' : ''); pv.querySelector('b').textContent = it.g || it.ja; /* 12-15：英語の id でなく、HP の正式な道具名 */ /* 名前は道具の名前だけ（2026-11-28 本人） */ pv.querySelector('p').textContent = it.d; spinPv(it); }
  }
  function spinPv(it) {
    cancelAnimationFrame(pvSpin); var cv = pv.querySelector('canvas'), t0 = performance.now(), last = 0;
    model(it.id).then(function (o) { (function sp(t) { if (pv.dataset.id !== it.id || dial.hidden) return; pvSpin = requestAnimationFrame(sp); if (t - last < 50) return; last = t; draw(o, cv, (t - t0) / 2200); })(t0); }).catch(function (e) { console.warn('qtools', it.id, e); });
  }
  function tick() { var d = target - pos; pos += d * .2; if (Math.abs(d) < .002) pos = target; layout(); raf2 = pos !== target ? requestAnimationFrame(tick) : 0; }
  function go(t, now) {
    target = Math.max(0, Math.min(ALL.length - 1, t)); if (!raf2) raf2 = requestAnimationFrame(tick);
    // 送るだけでは切りかえない。真ん中の名前を押したとき（Enter）だけ決める（2026-11-27 本人）
  }
  function openDial(focus) {
    var i = cur ? ALL.indexOf(cur) : 0; pos = target = i; dial.hidden = false; document.body.classList.add('qd-on'); pv.dataset.id = ''; layout();
    requestAnimationFrame(function () { dial.classList.add('on'); measure(); setTimeout(measure, 400); }); if (focus) bar.focus({ preventScroll: true });   // 起動のときは森を歩く矢印のキーを奪わない
  }
  function measure() { if (!dial || dial.hidden) return; var r = dial.getBoundingClientRect(); document.documentElement.style.setProperty('--qsh', Math.round(r.height) + 'px'); document.documentElement.style.setProperty('--qsb', Math.round(innerHeight - r.bottom) + 'px'); }
  function closeDial() { dial.classList.remove('on'); document.body.classList.remove('qd-on'); setTimeout(function () { if (!dial.classList.contains('on')) { dial.hidden = true; cancelAnimationFrame(pvSpin); } }, 320); }
  function buildDial() {
    dial = document.createElement('div'); dial.className = 'qs'; dial.hidden = true; dial.setAttribute('role', 'dialog'); dial.setAttribute('aria-label', '道具をえらぶ');
    pv = document.createElement('div'); pv.className = 'qs-pv'; pv.setAttribute('aria-live', 'polite'); pv.innerHTML = '<canvas width="256" height="256" aria-hidden="true"></canvas><div><em></em><b></b><p></p></div>'; dial.appendChild(pv);
    bar = document.createElement('div'); bar.className = 'qs-bar'; bar.tabIndex = 0; bar.setAttribute('aria-label', '道具の帯：左右に送って選ぶ'); dial.appendChild(bar);
    var prevG = null;
    ALL.forEach(function (it, i) {
      var gk = it.g;
      if (prevG && prevG !== gk) { var m = document.createElement('i'); m.className = 'qs-sep'; m.innerHTML = ''; bar.appendChild(m); seps.push({ el: m, at: i - .5 }); }
      prevG = gk;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'qs-n'; b.innerHTML = it.ja + '<small>' + it.g + '</small>'; b.setAttribute('aria-label', it.g + '（' + it.ja + '）');
      b.onclick = function () { if (moved) return; if (Math.round(pos) === i) pick(cur === it ? null : it); else { go(i); pick(it); } };   /* 12-07 夜 採点「押しても切りかわらない」→ 一度押せば寄せて選ぶ */   // 2026-12-02 使用中をもう一度押すと元に戻る   // 決めても帯は閉じない（2026-11-28 本人「出したままに」）
      its.push(b); bar.appendChild(b);
    });
    var dot = document.createElement('i'); dot.className = 'qs-dot'; bar.appendChild(dot);
    /* スマホ：帯の両端の矢印（ほかの道具があると分かるように） */
    ['l', 'r'].forEach(function (k) { var a = document.createElement('button'); a.type = 'button'; a.className = 'qs-ar ' + k; a.textContent = k === 'l' ? '‹' : '›'; a.setAttribute('aria-label', k === 'l' ? '前の道具へ' : '次の道具へ'); a.onclick = function () { go(Math.round(target) + (k === 'l' ? -1 : 1)); }; dial.appendChild(a); arrows[k] = a; });
    xb = document.createElement('button'); xb.type = 'button'; xb.className = 'qs-x'; xb.textContent = '✕'; xb.setAttribute('aria-label', '道具をはずす'); xb.onclick = function () { pick(null); }; pv.appendChild(xb);
    document.body.appendChild(dial);
    var dr = null, moved = false;
    bar.addEventListener('pointerdown', function (e) { dr = { x: e.clientX, p: target }; moved = false; });
    addEventListener('pointermove', function (e) { if (!dr) return; var dx = e.clientX - dr.x; if (Math.abs(dx) > 6) moved = true; target = Math.max(-.4, Math.min(ALL.length - .6, dr.p - dx / gap())); if (!raf2) raf2 = requestAnimationFrame(tick); });
    addEventListener('pointerup', function () { if (!dr) return; dr = null; if (moved) go(Math.round(target)); setTimeout(function () { moved = false; }, 0); });
    bar.addEventListener('wheel', function (e) { e.preventDefault(); go(Math.round(target) + (e.deltaY + e.deltaX > 0 ? 1 : -1)); }, { passive: false });
    dial.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { go(Math.round(target) + 1); e.preventDefault(); }
      else if (e.key === 'ArrowLeft') { go(Math.round(target) - 1); e.preventDefault(); }
      else if (e.key === 'Enter' || e.key === ' ') { pick(ALL[Math.round(target)]); e.preventDefault(); }
      else if (e.key === 'Escape') pick(null);
    });
    addEventListener('resize', function () { if (!dial.hidden) { layout(); measure(); } });
  }
  function pick(it) {
    if (pv) { pv.dataset.id = ''; if (it) { target = pos = ALL.indexOf(it); } setTimeout(function () { if (dial && !dial.hidden) { layout(); measure(); } }, 0); }
    if (it && it.sub) g.__qframeSub = it.sub;
    asKey = booting && it && AS[asKey] && AS[asKey][0] === it.id ? asKey : null; if (!asKey) asEN = false; g.__qAs = asKey;   /* 選びなおしたら、HP から持ってきた切りかえは外す */
    try { var u = new URL(location.href); if (!asKey) { u.searchParams.delete('as'); u.searchParams.delete('lang'); } if (it) u.searchParams.set('lens', it.id); else u.searchParams.delete('lens'); history.replaceState(history.state, '', u); g.dispatchEvent(new Event('qtool:change')); } catch (e) { }
    if (it && !cur) snapBefore(); if (!it) cmpClose();
    if (dial) { var se = dial.querySelector('.qs-say'); if (se) { clearTimeout(sayT); se.classList.remove('on'); se.textContent = ''; } }   /* 前の道具の字幕を残さない（12-09 採点） */
    cur = it; QLens.use(it ? it.lens : 'none', O.ctx()).catch(function (e) { console.warn('qtools', e); });
    showBadge(it); aoiSay(it); if (cmpB) cmpB.hidden = !it || it.id === 'sight';   /* sight は自前の人の目／蜂の目の境目があるので出さない */ if (!booting) feel(it); booting = false; var hb = dial && dial.querySelector('.qs-hand'); if (hb) hb.classList.remove('qs-hand');
  }
  /* 2026-12-09 本人 B1・B5：身につけた瞬間に、石が触れ合う小さな音と光が灯る音（自作の合成。押してから鳴る）、スマホは短い振動 */
  var booting = false, ac = null;
  /* 2026-12-09 本人 1：使う前と後を左右に並べてくらべる。道具を身につける直前の景色を一枚とり、左に重ねる。指でなぞると境目が動く */
  var before = null, cmp = null, cmpB = null;
  function snapBefore() { try { var u = g.__um; if (!u || !u.scene) return; u.renderer.render(u.scene, u.camera); before = u.renderer.domElement.toDataURL('image/jpeg', .8); } catch (e) { before = null; } }
  function cmpClose() { if (cmp) { cmp.remove(); cmp = null; } }
  function cmpOpen() {
    if (cmp) { cmpClose(); return; } if (!before) return;
    cmp = document.createElement('div'); cmp.className = 'qt-cmp';
    cmp.innerHTML = '<div class="qc-l"><img alt="使う前の景色"></div><i class="qc-bar"><b>⇆</b></i><span class="qc-a">使う前</span><span class="qc-b">使った後</span><button type="button" class="qc-x" aria-label="くらべるを閉じる">✕</button>';
    cmp.querySelector('img').src = before; document.body.appendChild(cmp);
    var set = function (x) { var p = Math.max(.04, Math.min(.96, x / innerWidth)); cmp.style.setProperty('--p', (p * 100) + '%'); };
    set(innerWidth / 2); var dn = false;
    cmp.addEventListener('pointerdown', function (e) { if (e.target.closest('.qc-x')) return; dn = true; set(e.clientX); try { cmp.setPointerCapture(e.pointerId); } catch (_) { } });
    cmp.addEventListener('pointermove', function (e) { if (dn) set(e.clientX); });
    cmp.addEventListener('pointerup', function () { dn = false; });
    cmp.querySelector('.qc-x').onclick = cmpClose;
  }
  /* 2026-12-09 本人 13：字幕を碧の声でも聴ける（押したときだけ鳴る）。声は data/qvoice.js（VOICEVOX:冥鳴ひまり） */
  var vAudio = null;
  function vbtn(el, t) { if (!(g.QVOICE || {})[t]) return; var b = document.createElement('button'); b.type = 'button'; b.className = 'qs-v'; b.textContent = '♪ 声'; b.setAttribute('aria-label', '碧の声で聴く'); b.onclick = function (e) { e.stopPropagation(); speak(t); }; el.appendChild(b); }
  function speak(t) { var V = g.QVOICE || {}, v = V[t]; if (!v) return false; try { if (vAudio) vAudio.pause(); vAudio = new Audio((O.base || 'qlens/') + '../' + v.f); vAudio.play().catch(function () { }); } catch (e) { } return true; }
  function feel(it) {
    try { if (navigator.vibrate) navigator.vibrate(it ? [12, 40, 8] : 10); } catch (e) { }
    try {
      ac = ac || new (g.AudioContext || g.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      var t = ac.currentTime, out = ac.createGain(); out.gain.value = .22; out.connect(ac.destination);
      [[0, 2350, .05], [.055, 1780, .04]].forEach(function (k) {   /* 石と石が触れる：短いノイズを帯域で絞る */
        var n = ac.createBuffer(1, ac.sampleRate * .06 | 0, ac.sampleRate), d = n.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 6);
        var src = ac.createBufferSource(), bp = ac.createBiquadFilter(), gn = ac.createGain(); src.buffer = n; bp.type = 'bandpass'; bp.frequency.value = k[1]; bp.Q.value = 6; gn.gain.value = 1.4;
        src.connect(bp); bp.connect(gn); gn.connect(out); src.start(t + k[0]);
      });
      if (it) [[1318.5, .12], [1975.5, .2]].forEach(function (k) {   /* 光が灯る：澄んだ二音がゆっくり消える */
        var o = ac.createOscillator(), gn = ac.createGain(); o.type = 'sine'; o.frequency.value = k[0]; gn.gain.setValueAtTime(0, t + k[1]); gn.gain.linearRampToValueAtTime(.16, t + k[1] + .02); gn.gain.exponentialRampToValueAtTime(.0005, t + k[1] + 1.1);
        o.connect(gn); gn.connect(out); o.start(t + k[1]); o.stop(t + k[1] + 1.2);
      });
    } catch (e) { }
  }
  /* 2026-12-02 押したら、何が変わったかを碧が一言（帯の上の札に 3 秒） */
  var sayT = 0;
  function aoiSay(it) { var A = it && asKey && AS[asKey]; if (!dial || (it && !it.a && !asEN)) return;   /* P の道具は道具自身の説明の一言（ctx.say）に任せる */ var el = dial.querySelector('.qs-say'); if (!el) { el = document.createElement('p'); el.className = 'qs-say'; el.setAttribute('aria-live', 'polite'); dial.insertBefore(el, bar); } clearTimeout(sayT); el.textContent = it ? A && asEN ? A[3] : (it.c ? it.c + '・' : '') + (A ? A[1] : it.ja) + ' ── ' + ((A && A[4]) || it.a || 'に切りかえました。') : '元の景色に戻りました。'; vbtn(el, el.textContent); el.classList.add('on'); dial.classList.add('saying'); document.body.classList.add('qsay'); sayT = setTimeout(function () { el.classList.remove('on'); dial.classList.remove('saying'); document.body.classList.remove('qsay'); }, Math.max(4500, 1500 + el.textContent.length * 160)); }
  function closeDrawer() { var m = document.querySelector(O.menu); if (m && m.getAttribute('aria-expanded') === 'true') m.click(); }

  function mount(o) {
    O = o; QLens.setBase(o.base); if (!QLens.list.some(function (x) { return x.id === 'hear-forest'; })) QLens.list.push({ id: 'hear-forest', name: '森の音', tool: 'hearing' });   /* 12-16 森だけ：だれの声かを考えてから、コウモリの目録（hear-bat）へ渡す */
    GROUPS.forEach(function (G) { G.items.forEach(function (it) { it.g = G.title; }); });
    var st = document.createElement('style'); /* 12-09 スマホ：碧の字幕が上の題と重なる→字幕の間は題を消し、字幕と札の列は上の体の札の下へ（道具の札は隠す）。帯の端の札が切れる→帯の端の見切りを浅く */ var CSS3 = '@media (max-width:767px){html body:has(#guide.talking) .qt-badge.as.on{visibility:visible!important}html body:has(.qt-badge.as.on) #guide{top:calc(max(8px,env(safe-area-inset-top)) + 104px)!important}}' + '@media (min-width:768px){html body:has(.qt-badge) #habitats{margin-top:14px!important}}@media (max-width:767px){html body #guide{top:calc(max(8px,env(safe-area-inset-top)) + 46px)!important;width:calc(100vw - 76px)!important;max-width:calc(100vw - 76px)!important;left:8px!important;transform:none!important;z-index:40!important}html body #guide #say{pointer-events:none!important;font-size:12px!important;letter-spacing:0!important;white-space:normal!important;text-wrap:balance;word-break:auto-phrase}html body:has(#guide.talking) .qt-badge{visibility:hidden!important}html body:has(.qt-badge) #habitats{margin-top:8px!important}html body:has(.qt-badge) #where{display:none!important}html body #guide{pointer-events:none!important}html body #guide #acts button{pointer-events:auto!important}html body #acts.qt-rest{opacity:0!important;visibility:hidden!important;transition:opacity .6s,visibility 0s .6s}html body:has(.qt-badge) #top .dream-title,html body:has(#guide.talking) #top .dream-title,html body:has(#say:not(:empty)) #top .dream-title{visibility:hidden!important}.qs-bar{-webkit-mask-image:linear-gradient(90deg,transparent,#000 4%,#000 96%,transparent)!important;mask-image:linear-gradient(90deg,transparent,#000 4%,#000 96%,transparent)!important}html body .qs .qs-ar{display:none!important}}'; st.textContent = CSS + CSS3; /* 12-09 スマホ：話し終えて 5 秒たったら「もう一度・次」の列を引っ込める（下の道具の札の × を押せるように）。話しはじめるとまた出る */ (function () { var q0 = 0; setInterval(function () { var a = document.getElementById('acts'), g = document.getElementById('guide'); if (!a || !g) return; var sy = document.getElementById('say'); if (sy && /^となりは案内の碧/.test(sy.textContent) && document.querySelector('.qt-badge')) { sy.textContent = ''; } var qb = document.querySelector('.qt-badge'), qbt = qb ? qb.textContent : ''; if (qbt !== window.__qtB) { window.__qtB = qbt; if (qbt && sy && !document.querySelector('#guide.talking')) sy.textContent = ''; }   /* 道具をひらいたら、はじめの案内の一文は役目を終えるので消す（題や札と重ねない） */ var talk = g.classList.contains('talking'); if (talk || innerWidth > 767 || !a.querySelector('button')) { q0 = 0; a.classList.remove('qt-rest'); return; } if (!q0) q0 = Date.now(); if (Date.now() - q0 > 5000) a.classList.add('qt-rest'); }, 250); })(); document.head.appendChild(st);
    box = document.createElement('button'); box.type = 'button'; box.className = 'qt-open';
    box.innerHTML = '<span>道具をえらぶ</span><small>いきものメガネ・ききみみヘッドホン ほか</small>';
    box.onclick = function () { closeDrawer(); setTimeout(function () { openDial(true); }, 200); };
    badge = document.createElement('div'); badge.className = 'qt-badge'; badge.setAttribute('role', 'status');
    badge.innerHTML = '<canvas width="152" height="152" aria-hidden="true"></canvas><div><b>&nbsp;</b><small></small></div><button type="button" class="qt-off" aria-label="道具をはずす">✕</button>';
    badge.querySelector('.qt-off').onclick = function (e) { e.stopPropagation(); pick(null); };
    badge.onclick = function () { openDial(true); };
    document.body.appendChild(badge);
    cmpB = document.createElement('button'); cmpB.type = 'button'; cmpB.className = 'qt-cmpf'; cmpB.hidden = true; cmpB.innerHTML = '⇆ <small>前と後</small>'; cmpB.setAttribute('aria-label', '使う前と後をくらべる'); cmpB.onclick = cmpOpen; document.body.appendChild(cmpB);
    buildDial();
    function put() { var d = document.querySelector(o.drawer); if (d && !d.contains(box)) d.insertBefore(box, d.firstChild); }
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest(o.menu)) { put(); setTimeout(put, 0); setTimeout(put, 120); } }, true);
    /* ?lens=sight など：その道具を選んだ状態で始める */
    var q = (new URLSearchParams(location.search)).get('lens') || '';
    q = q.replace(/^m-(carve|oldmap|civil|kigo|koyomi|role)$/, '$1'); if (q === 'hear-bat') q = 'hear'; if (q === 'frame' || q === 'm-frame' || q === 'meaning' || q === 'carve' || q === 'kigo' || q === 'm-carve' || q === 'm-kigo') q = 'oldmap';
    asKey = (new URLSearchParams(location.search)).get('as'); if (!AS.hasOwnProperty(asKey || '')) asKey = null; if (asKey) { q = AS[asKey][0]; asEN = /[?&]lang=en\b/.test(location.search); }
    var it = ALL.filter(function (x) { return x.id === q || (x.lens === q && !x.sub) || 'm-' + x.id === q || (q === 'touch-ground' && x.id === 'touch'); })[0];
    /* 2026-11-30 起動 2 秒：?lens= の道具の部品は、森が組み上がるのを待たずに先に読みはじめる（森と並べて読む） */
    if (it && it.sub) g.__qframeSub = it.sub; if (it) { try { QLens.preload(it.lens).catch(function () { }); } catch (e) { }
      if (it.lens === 'm-frame') ['m/mcam.js?v=5'].concat(/^(oldmap|civil)$/.test(g.__qframeSub || '') ? [] : ['m/' + (g.__qframeSub || 'carve') + '.js?v=13']).forEach(function (p) { var l = document.createElement('link'); l.rel = 'preload'; l.as = 'script'; l.href = new URL(o.base + p, document.baseURI).href; document.head.appendChild(l); }); }
    /* 2026-12-02 道具の説明の一言（ctx.say）を帯の上の碧の一言の行に出す（それまで受け手がなく出ていなかった） */
    if (!g.__muToast) g.__muToast = function (t) { if (!dial || (asEN && cur)) return; var el = dial.querySelector('.qs-say'); if (!el) { el = document.createElement('p'); el.className = 'qs-say'; el.setAttribute('aria-live', 'polite'); dial.insertBefore(el, bar); } clearTimeout(sayT); el.textContent = '碧 ── ' + t; vbtn(el, t); el.classList.add('on'); sayT = setTimeout(function () { el.classList.remove('on'); }, Math.max(7000, 2500 + t.length * 200)); };
    /* 12-15 下の並びで目を替えたら、手渡しの一言（ミツバチの案内）を、いま選んだ目の一言に替える */
    g.addEventListener('um:lens', function (e) { if (!dial || cur || e.detail === 'hito') return; var h = dial.querySelector('.qs-hand'); if (h) h.classList.remove('qs-hand'); var el = dial.querySelector('.qs-say'); if (el) { clearTimeout(sayT); el.classList.remove('on'); el.textContent = ''; } handed = true; var l = ((g.SCRIPT || {}).lens || []).filter(function (x) { return x.id === e.detail; })[0]; if (l && l.lines) g.__muToast && g.__muToast(l.lines[0]); });
    var handed = false, n = 0; (function w() { var u = g.__um; if (!u || !u.renderer || !u.camera || !g.__muBoot) { if (n++ < 1300) setTimeout(w, 30); return; } if (it) { booting = true; pick(it); } openDial(false);
      /* 2026-12-09 本人 B6：最初の 10 秒＝碧が いきものメガネ を手渡す。帯をその道具に合わせ、押す所を光らせ、碧が一言 */
      if (!it && !/[?&]eye=(?!hito\b)\w/.test(location.search)) setTimeout(function () { if (cur || handed) return; var k = ALL.findIndex(function (x) { return x.id === 'sight'; }); go(k); var b = its[k]; if (b) b.classList.add('qs-hand'); var t = 'はい、いきものメガネ。押してかけると、ミツバチの目で森が見えます。'; g.__muToast && g.__muToast(t); clearTimeout(sayT); var el = dial.querySelector('.qs-say'); if (el) { el.classList.add('on'); dial.classList.add('saying'); sayT = setTimeout(function () { if (!cur) return; }, 0); } }, 900); if (innerWidth < 768 && u.me && u.me.pitch > -.2) u.me.pitch = -.24; })();   /* スマホは目線を少し下げ、碧が帯と札の上に見えるように */   // 帯は出したまま（2026-11-28 本人）
  }
  g.QTools = { mount: mount, groups: GROUPS, open: function () { openDial(true); }, close: function () { closeDial(); }, pick: function (id) { if (id === 'frame' || id === 'meaning' || id === 'm-frame' || id === 'carve' || id === 'kigo') id = 'oldmap'; pick(ALL.filter(function (x) { return x.id === id; })[0] || null); }, current: function () { return cur && cur.id; } };
})(window);
