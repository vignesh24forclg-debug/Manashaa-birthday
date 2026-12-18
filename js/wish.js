(function () {
  var css = "" +
  ".wish-card{position:relative;display:block;width:min(340px,100%);margin:10px auto 30px;padding:0;" +
  "border:3px solid #fff;border-radius:26px;cursor:pointer;" +
  "background:linear-gradient(145deg,#fff9d6,#ffe566 55%,#ffcf33);" +
  "box-shadow:0 0 0 3px #f27aa3,0 16px 34px rgba(232,98,140,.35),0 0 34px rgba(255,214,60,.9);" +
  "animation:wFloat 3.2s ease-in-out infinite;}" +
  ".w-in{position:relative;display:block;overflow:hidden;border-radius:23px;padding:34px 20px 22px;}" +
  ".w-in::after{content:'';position:absolute;top:0;left:-70%;width:40%;height:100%;" +
  "background:linear-gradient(100deg,transparent,rgba(255,255,255,.75),transparent);transform:skewX(-20deg);" +
  "animation:wShine 3.4s ease-in-out infinite;}" +
  ".w-bow{position:absolute;top:-24px;left:50%;transform:translateX(-50%);font-size:42px;z-index:3;" +
  "filter:drop-shadow(0 4px 6px rgba(178,58,104,.35));animation:wBow 2.4s ease-in-out infinite;}" +
  ".wish-top{display:block;margin-bottom:6px;font-family:var(--script,cursive);font-size:clamp(22px,5.6vw,28px);color:#8a4a00;}" +
  ".wish-name{display:block;font-family:var(--display,Georgia,serif);font-weight:700;" +
  "font-size:clamp(36px,10vw,52px);letter-spacing:.16em;line-height:1.1;padding-left:.16em;" +
  "background:linear-gradient(100deg,#e8628c 5%,#b23a68 50%,#e8628c 95%);background-size:200% 100%;" +
  "-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent;" +
  "animation:wSheen 4s ease-in-out infinite;}" +
  ".w-heart{display:inline-block;letter-spacing:0;margin-left:.1em;-webkit-text-fill-color:initial;" +
  "animation:wBeat 1.3s ease-in-out infinite;}" +
  ".w-tap{display:block;margin-top:12px;font-family:var(--ui,sans-serif);font-size:12px;letter-spacing:.08em;color:#8a4a00;opacity:.75;}" +
  ".wish-spark{position:absolute;font-size:18px;z-index:2;animation:wTwinkle 2.4s ease-in-out infinite;}" +
  ".ws1{top:14px;left:14px}.ws2{top:16px;right:16px;animation-delay:.7s}" +
  ".ws3{bottom:16px;left:18px;animation-delay:1.4s;font-size:15px}.ws4{bottom:14px;right:18px;animation-delay:2s;font-size:15px}" +
  ".w-fly{position:fixed;z-index:99998;pointer-events:none;font-size:26px;animation:wUp 1.8s ease-out forwards;}" +
  "@keyframes wFloat{0%,100%{transform:translateY(0) rotate(-1deg)}50%{transform:translateY(-7px) rotate(1deg)}}" +
  "@keyframes wShine{0%{left:-70%}55%,100%{left:130%}}" +
  "@keyframes wSheen{0%,100%{background-position:0 0}50%{background-position:100% 0}}" +
  "@keyframes wTwinkle{0%,100%{transform:scale(.6);opacity:.4}50%{transform:scale(1.2);opacity:1}}" +
  "@keyframes wBow{0%,100%{transform:translateX(-50%) rotate(-6deg)}50%{transform:translateX(-50%) rotate(6deg) scale(1.08)}}" +
  "@keyframes wBeat{0%,100%{transform:scale(1)}15%{transform:scale(1.25)}30%{transform:scale(1)}45%{transform:scale(1.15)}}" +
  "@keyframes wUp{0%{transform:translateY(0) scale(.6);opacity:1}100%{transform:translateY(-70vh) translateX(var(--dx,0)) scale(1.3);opacity:0}}";

  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  var el = document.querySelector(".wish-card");
  if (!el) return;

  el.innerHTML =
    '<span class="w-bow">🎀</span>' +
    '<span class="w-in">' +
      '<span class="wish-top">Birthday wish from</span>' +
      '<span class="wish-name">V I C K Y<span class="w-heart">💗</span></span>' +
      '<span class="w-tap">tap for a surprise ✨</span>' +
    '</span>' +
    '<span class="wish-spark ws1">✨</span>' +
    '<span class="wish-spark ws2">💛</span>' +
    '<span class="wish-spark ws3">💗</span>' +
    '<span class="wish-spark ws4">✨</span>';

  el.addEventListener("click", function (e) {
    var icons = ["💛", "💗", "✨", "🎉", "🌸"];
    for (var i = 0; i < 14; i++) {
      var s = document.createElement("span");
      s.className = "w-fly";
      s.textContent = icons[i % icons.length];
      s.style.left = (e.clientX - 12 + (Math.random() * 80 - 40)) + "px";
      s.style.top = (e.clientY - 12) + "px";
      s.style.setProperty("--dx", (Math.random() * 120 - 60) + "px");
      s.style.animationDelay = (Math.random() * 0.4) + "s";
      document.body.appendChild(s);
      setTimeout((function (n) { return function () { n.remove(); }; })(s), 2400);
    }
  });
})();
