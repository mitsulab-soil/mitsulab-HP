/* mitsulab: shared identity and presentation settings. Effects remain local to each place. */
export const equipment=Object.freeze([
 ['see','glasses','いきものメガネ',4,.3],
 ['listen','phones','ききみみヘッドホン',4,.5],
 ['clock','dial','ときのダイヤル',3,.4],
 ['record','lantern','じかんランタン',3,.35],
 ['words','hat','なりきりぼうし',4,.2],
 ['feel','glove','さわれるグローブ',4,0]
].map(([id,shape,ja,cut,angle])=>Object.freeze({id,shape,ja,cut,angle,anchor:['glasses','phones','hat'].includes(shape)?'head':'rightHand'})))
export const face=Object.freeze(Object.fromEntries(equipment.map(x=>[x.shape,x.angle])))
