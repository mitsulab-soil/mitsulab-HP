# 胡蝶島（こちょうじま／Kochojima Island）の書き出し

Unity・Unreal ほかの 3D 環境へ移すためのファイル。単位はメートル、Y が上。x＝東、z＝南（北が −z）。原点は島の中央の見当。

| ファイル | 中身 |
|---|---|
| `kochojima_height_513.png` | 地形の heightmap。16bit グレー、513×513 px、1 px＝0.25 m、範囲 x・z とも −64〜+64 m |
| `kochojima_height_513.r16` | 同じ値の RAW（16bit little-endian、行＝z の北から南、列＝x の西から東） |
| `kochojima_height.json` | 高さの換算（値 0＝height_min_m、65535＝height_max_m）、海面の高さ |
| `kochojima_objects.glb` | 建物・木・岩などの形（glTF 2.0、PBR、meshopt 圧縮）。地形と水面は含まない |
| `../layout.json` | 配置：道（縦断勾配 9%、特例 12% 以内。地形はこの道に沿って切り盛り済み）・川・湖岸・葦の点。川の河床と滝・落差工は terrain.js の bedInfo()・FALLS。島の名前と読み |

## Unity
1. Terrain を作り、Import Raw で `kochojima_height_513.r16` を読む（Depth 16 bit、Byte Order Windows＝little-endian、Width/Height 513、Flip Vertically を確かめる）。
2. Terrain Size を X 128 × Z 128、Height を `height_max_m − height_min_m`（約 34.8 m）にし、Terrain の位置を (−64, height_min_m, −64) に置く。
3. z が南向きなので、Unity（z が北）では Z を反転する（Terrain は Flip、glb は Scale Z = −1 か、親の回転 180°）。
4. 海面は y＝`sea_level_m` に水の板を置く。
5. glb は meshopt の展開に対応した importer（glTFast など）で読む。

## Unreal
1. Landscape の Import from File で PNG を読む（513 は Unreal の推奨の大きさの一つ）。
2. Scale：X・Y＝25（cm/px）、Z＝（height_max − height_min）× 100 / 512 ≒ 7.66。
3. glb は Interchange の glTF で読む（meshopt は対応版で）。

## Web の島との関係
いまの Web の島（mitsulab.jp/x/58 の z2）は、地形を `z2/terrain.js` で計算し、道・川・湖岸は `layout.json` を読む。ここの heightmap と glb は、同じ式から書き出した写し。地形を heightmap から読む形への切りかえは次の段で行う。

© mitsulab. 素材は商用可のものだけ。
