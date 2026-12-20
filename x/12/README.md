# Qualia/川越

mitsulab の作品《Qualia/川越》です。Qualium は、ひとつの場所に Qualia の層（sight・sound・touch・sho など）が重なる場で、氷川に続く二つめの場所です。

本川越駅から大正浪漫夢通り・一番街・時の鐘・札の辻・菓子屋横丁まで、およそ 1.65 km の道を、実寸の 3D の中で歩きます。蔵造りの町に、Qualia/sight・touch・sound・nature・culture の五つの層（sound に書の Qualia/sho、culture に歴史を含む）を重ねます。碧（あおい）がそばで、近くの記録を出典つきで話します。

公開先：<https://mitsulab-soil.github.io/aoi-walk-kawagoe/> ／ <https://mitsulab.jp/x/12/>

## 歩き方

- **はじめ**：川越の町を上空から眺め、始める地点（本川越駅・大正浪漫夢通り・仲町交差点・時の鐘・札の辻・菓子屋横丁ほか）を選んで「ここから歩く」。
- **歩く**：地面に触れるとそこへ歩きます。ドラッグで見回し、PC は W／↑ でも前へ。「歩きつづける」で道に沿って進みます。
- **飛ぶ**：上の「飛ぶ」。上へ・下へ、「地上へ降りる」で通りに戻ります。
- **層**：左の一覧で、層ごとに重ねる／外すを切り替えます（はじめは全部重ねています）。光る札に触れると開き、碧がその場所の記録を話します。
- **Qualia/sight**：イソヒヨドリ・ハクセキレイの身体に入り、いまいる所を、その鳥の高さと目の手がかりで見ます。動くのは見る人の操作だけです。
- 位置情報は使いません。外へ送るものはありません。

## 模式であること

- 通りの店蔵・町家と時の鐘の 3D は、川越の蔵造りの一般の形から mitsulab が組んだ型（模式）です。どの建物が蔵造りかを一棟ずつ写したものではありません。店名・看板・家紋・人は作っていません。私有の建物は、公道から見える外観の型だけです。
- 建物の高さは OpenStreetMap に記録がないため、面積から決めた模式です。
- 時の鐘の音は、記録にもとづいて組み立てた音（③ 再現音）で、録音ではありません。
- 六つの道具（2026-12-20）：ききみみヘッドホンは、時の鐘までの距離と、音が届くまでの時間（音の速さ およそ秒速 340 m）を示します。ときのダイヤルは、今日の太陽の道すじ（kit/sunpos.js の近似式）を空に置き、鐘の鳴る時刻（午前 6 時・正午・午後 3 時・午後 6 時。川越市 文化財保護課「時の鐘」）に印を付けます。じかんランタンは、足もとの標高と低い方（国土地理院 DEM5A の 25 m 格子を補間）を示します。さわれるグローブは、蔵の型の面（黒漆喰・漆喰・なまこ壁・瓦・木・石）と時の鐘にだけ名を出します。面の見分けは 3D の材質からで、振動と模様は模式です。

## 出典とライセンス

- 記録の典拠：川越市 文化財保護課「時の鐘」・文化庁「保存地区の概要 川越市川越」・川越市「伝建地区の概要」「歴史的風致維持向上計画」「景観計画」・川越氷川神社 公式「神社紹介」・文化遺産オンライン。数値と事実を出典つきで話しています（図や表は写していません）。URL は画面の「出典と確かさ」に。
- 鳥の形と色の確かめ：日本語版 Wikipedia「イソヒヨドリ」「ハクセキレイ」（CC BY-SA 4.0）。鳥の錐体：Hart 2001。生きものの記録の数：[iNaturalist](https://www.inaturalist.org/) の投稿者のみなさん。
- 地形：国土地理院 標高タイル（DEM5A）・全国最新写真（シームレス）を mitsulab が加工して作成（[地理院タイル一覧](https://maps.gsi.go.jp/development/ichiran.html)）
- 道・建物の平面・川：© [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors（ODbL）
- 質感：[Poly Haven](https://polyhaven.com/)（White Plaster 02・Dark Wooden Planks・Black Painted Planks・Granite Tile・Japanese Cedar Planks・Asphalt 04・Concrete Pavement・空 Kloofendal 48d Partly Cloudy (Pure Sky)）・[ambientCG](https://ambientcg.com/)（Metal058B）、いずれも CC0。瓦の質感は mitsulab の自作。
- イソヒヨドリ・ハクセキレイの 3D：mitsulab の自作
- 書：上原光瑛（© mitsulab）
- 3D の表示：[three.js](https://threejs.org/)（MIT）・[@pixiv/three-vrm](https://github.com/pixiv/three-vrm)（MIT）
- 碧の 3D：© mitsulab（VRoid Studio で作成した VRM・`web/aoi.vrm`）。この作品の中で碧を表示するためだけに置いています。VRM の利用条件は「アバターとして使えるのは作者のみ・再配布不可・改変不可」です。ファイルを取り出して、ほかで使ったり配ったりしないでください。
- 碧の声：VOICEVOX:冥鳴ひまり（[VOICEVOX](https://voicevox.hiroshiba.jp/)・[冥鳴ひまりの利用規約](https://www.meimeihimari.com/terms-of-use)）。前もって一行ずつ作った音（`web/voice/`）を鳴らしています。

## 著作権 ／ Copyright

© 2026 mitsulab. All rights reserved. この作品の文章・画像・音声・3D・プログラムの著作権は、別に示した他者の素材を除き mitsulab にあります。無断の複製・転載・改変と、AI の学習・生成への利用はお断りします（テキスト・データマイニングの権利を留保します）。 [利用規約](https://mitsulab.jp/terms/#ai)

© 2026 mitsulab. All rights reserved. Copyright in the text, images, audio, 3D and software of this work belongs to mitsulab, except third-party materials credited separately. Copying, reposting or modifying them without permission, and using them for AI training or generation, are not permitted. Text and data mining rights are reserved. [Terms](https://mitsulab.jp/terms/#ai-en)

他者の素材（ODbL・CC0・CC BY-SA・VOICEVOX など）は、それぞれの条件に従います。
