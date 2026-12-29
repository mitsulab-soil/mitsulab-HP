/* © mitsulab. 内部モデル。ひとりずつが、自分のモデルから世界を生み出す。
   P 気づく・M 意味をつける・R つなげる・E まわりのもの から、Q が世界を組み立てる。
   ba には、位置・光・ふるえ・匂いなどの量だけがある。どの子の世界も、ba の写しではない。
   研究で分かっている数と、見せ方のためにこちらで決めた数は、コードの中で分けて書く。出典は、下の「もとにした論文」に出る */
export class Model {
  constructor(ba) {
    this.ba = ba;
    ba.umareru(this);   // new されたら、足もとから世界がはじまる
  }
  // ひとつの場所で、世界がどう組み上がるか。景色も言葉も、この順で決まる
  sekai(ba) {
    const p = this.P(ba);
    const m = this.M(ba, p);
    const r = this.R(ba, p, m);
    const e = this.E(ba, p, m, r);
    return { p, m, r, e, q: this.Q(p, m, r, e) };
  }
}
