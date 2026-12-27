/* こびっとの、つづきの一言：前に使った道具で気づいたことを、次の道具の子が受けて話す。
   覚えるのは「どの道具から来たか」だけ。このタブを閉じると消える。外へは送らない。© mitsulab */
(function () {
  var L = {
    mimi: { megane: '目をとじたら、\nだれがいる？', yubi: 'さわれない音が、\nここにいる。', jikan: 'むかしの写真に、\n音はなかった。', kita: '耳にも、\n届かない音。' },
    yubi: { megane: '色のつぎは、でこぼこ。', mimi: '音も、ふるえなんだ。', jikan: 'この木、空から見えたかな。', kita: '北がわは、しめってるかな。' },
    kita: { megane: '目では、北がわからない。', mimi: '北は、聞こえない。', yubi: '指では、北がわからない。', jikan: 'ここでは、北はどっち？' },
    jikan: { megane: '空から、花は見える？', mimi: '写真は、しずかだ。', yubi: '空から見ると、木は点。', kita: 'こんどは、上が北。' }
  };
  /* いまの道具の名を渡すと、つづきの一言（なければ空）を返す */
  window.kobitTugi = function (ima) {
    var m = '', t = Date.now(); try { var a = (sessionStorage.getItem('kobitMae') || '').split(' '); if (t - a[1] < 24e5) m = a[0]; sessionStorage.setItem('kobitMae', ima + ' ' + t); } catch (e) { }
    if (/\/x\/02\//.test(document.referrer)) m = 'megane';
    return m !== ima && L[ima] && L[ima][m] || '';
  };
})();
