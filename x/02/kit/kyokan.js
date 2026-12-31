/* 2026-12-13 共感覚（kyokan）：なぞる指の下に見えている色を、音と振動でも受けとる。
   明るさ→音の高さ（明るいほど高い。明るさと音の高さの対応は多くの人に共通する対応として知られる：Marks 1974 ほか）、
   色の鮮やかさ→音の明るさ（倍音の多さ）、明暗の境目→短い振動（振動できる端末だけ）。
   見え方（いきものの目）を切りかえると、同じ場所でも聞こえ方が変わる＝その目にだけ見える模様を耳と指でもたどれる。
   描いた直後に指の下の 1 点だけを読むので重くない。音は押しているあいだだけ。 */
(function(){
  var st=document.getElementById("stage");if(!st)return;
  var AC=null,osc=null,osc2=null,g=null,flt=null,down=false,px=-1,py=-1,want=false,lastL=-1,lastVib=0,shown=false,stopT=0;
  var buf=new Uint8Array(4);
  function audio(){
    if(AC)return;var C=window.AudioContext||window.webkitAudioContext;if(!C)return;
    AC=new C();g=AC.createGain();g.gain.value=0;flt=AC.createBiquadFilter();flt.type="lowpass";flt.frequency.value=900;flt.Q.value=.7;
    osc=AC.createOscillator();osc.type="sine";osc2=AC.createOscillator();osc2.type="sawtooth";
    var g2=AC.createGain();g2.gain.value=.18;osc.connect(g);osc2.connect(g2);g2.connect(flt);flt.connect(g);g.connect(AC.destination);
    osc.start();osc2.start();
  }
  function hint(){
    if(shown)return;shown=true;
    var en=document.documentElement.lang==="en";
    var p=document.createElement("p");p.id="kyokanHint";p.setAttribute("aria-live","polite");
    p.textContent=en?"Trace: the brightness under your finger becomes pitch.":"なぞると、指の下の明るさが音の高さに。";
    p.style.cssText="position:fixed;left:50%;top:64px;transform:translateX(-50%);margin:0;font:600 13px/1.5 'Shippori Mincho',serif;color:#fffdf4;text-shadow:0 1px 3px rgba(0,0,0,.85),0 0 10px rgba(0,0,0,.6);pointer-events:none;z-index:30;opacity:0;transition:opacity .25s;white-space:nowrap";
    var kb=document.getElementById("kbOpen"),kr=kb&&kb.getBoundingClientRect();if(kr&&kr.width&&innerWidth<700)p.style.top=Math.max(64,Math.round(kr.bottom+10))+"px";   // 「一本の木を、四つの目で」の下へ
    document.body.appendChild(p);requestAnimationFrame(function(){p.style.opacity="1"});
    setTimeout(function(){p.style.opacity="0";setTimeout(function(){p.remove()},400)},3200);
  }
  function at(e){var r=st.getBoundingClientRect();px=(e.clientX-r.left)/r.width;py=(e.clientY-r.top)/r.height;want=true;}
  st.addEventListener("pointerdown",function(e){if(e.button>0)return;audio();if(AC&&AC.state!=="running")AC.resume();down=true;at(e);hint();},{passive:true});
  st.addEventListener("pointermove",function(e){if(down)at(e);},{passive:true});
  function up(){down=false;want=false;lastL=-1;if(g){var t=AC.currentTime;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.05);}}
  addEventListener("pointerup",up,{passive:true});addEventListener("pointercancel",up,{passive:true});addEventListener("blur",up);
  document.addEventListener("visibilitychange",function(){if(document.hidden)up();});
  function sample(){
    if(!want||!down||!g)return;want=false;
    var um=window.__um;if(!um||!um.renderer)return;
    var gl=um.renderer.getContext(),W=gl.drawingBufferWidth,H=gl.drawingBufferHeight;
    var x=Math.max(0,Math.min(W-1,Math.round(px*W))),y=Math.max(0,Math.min(H-1,Math.round((1-py)*H)));
    try{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(x,y,1,1,gl.RGBA,gl.UNSIGNED_BYTE,buf);}catch(_){return;}
    var r=buf[0]/255,gg=buf[1]/255,b=buf[2]/255,mx=Math.max(r,gg,b),mn=Math.min(r,gg,b);
    var L=.2126*r+.7152*gg+.0722*b,S=mx>0?(mx-mn)/mx:0,t=AC.currentTime;
    var f=196*Math.pow(2,L*2.5);              // 暗い＝ソ（196 Hz）から、明るい＝およそ 2 オクターブ半上まで
    osc.frequency.setTargetAtTime(f,t,.025);osc2.frequency.setTargetAtTime(f,t,.025);
    flt.frequency.setTargetAtTime(500+S*2600,t,.04);
    g.gain.setTargetAtTime(.05+.03*S,t,.03);
    if(lastL>=0&&Math.abs(L-lastL)>.22&&navigator.vibrate&&performance.now()-lastVib>70){navigator.vibrate(10);lastVib=performance.now();}
    lastL=L;
  }
  window.__kyokan=function(){return {f:osc?osc.frequency.value:0,L:lastL,t:performance.now()}};
  (function hook(n){   // 森を描いた直後に 1 点だけ読む（描画の呼び出しを包む）
    var um=window.__um;
    if(um&&um.renderer&&!um.renderer.__kyo){var R=um.renderer,o=R.render;R.render=function(sc,cam){var v=o.call(R,sc,cam);if(cam===um.camera)sample();return v;};R.__kyo=1;return;}
    if(n<300)setTimeout(function(){hook(n+1)},100);
  })(0);
})();
