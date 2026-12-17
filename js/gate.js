(function () {
  const PASS_HASH = "85ebb092230f7d10a8cb9be8674cff78df25539dc858f95458db839c9839e59e";
  const SONG = "song.mp3";

  /* ---------- Music ---------- */
  const audio = new Audio(SONG);
  audio.loop = true;
  audio.volume = 0.6;
  audio.preload = "auto";

  const css = `
  #gate{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;
    padding:20px;text-align:center;font-family:var(--ui,system-ui,sans-serif);
    background:
      radial-gradient(1200px 700px at 8% -10%, #ffd0e0 0%, transparent 60%),
      radial-gradient(1000px 700px at 100% 110%, #fff0a8 0%, transparent 60%),
      linear-gradient(160deg,#ffe4ec 0%,#fff6d6 100%);}
  #gate .g-card{width:min(420px,100%);padding:36px 24px;background:rgba(255,250,240,.8);
    border:2px solid #fff;border-radius:30px;
    box-shadow:0 30px 70px rgba(178,58,104,.18), inset 0 0 0 8px rgba(249,180,203,.25);
    backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);}
  #gate h2{margin:0 0 8px;font-family:var(--display,Georgia,serif);font-style:italic;
    font-size:clamp(28px,8vw,38px);color:#b23a68;}
  #gate p{margin:0 0 18px;font-family:var(--script,cursive);font-size:22px;color:#7a4a5f;}
  #gate input{width:100%;padding:14px;border:2px solid #f9b4cb;border-radius:999px;
    font-size:16px;text-align:center;background:#fff;color:#4a2336;outline:none;}
  #gate input:focus{border-color:#e8628c;}
  #gate button{margin-top:14px;min-height:48px;padding:0 32px;border:0;border-radius:999px;
    color:#fff;font-weight:600;font-size:16px;cursor:pointer;
    background:linear-gradient(135deg,#f27aa3,#e8628c 55%,#f08a5d);
    box-shadow:0 8px 20px rgba(232,98,140,.38);}
  #gate .g-err{min-height:22px;margin-top:12px;font-size:14px;color:#b23a68;}
  #gate.shake .g-card{animation:gshake .4s;}
  @keyframes gshake{0%,100%{transform:none}25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}
  #gate.out{opacity:0;transition:opacity .6s;pointer-events:none;}

  #musicBtn{position:fixed;z-index:5000;
    top:calc(12px + env(safe-area-inset-top,0px));right:70px;
    width:42px;height:42px;display:grid;place-items:center;font-size:20px;padding:0;
    border-radius:50%;border:2px solid #f9b4cb;background:#fff;cursor:pointer;
    box-shadow:0 4px 12px rgba(178,58,104,.12);transition:transform .2s;}
  #musicBtn:hover{transform:scale(1.08);}
  #musicBtn.on{animation:mpulse 1.8s ease-in-out infinite;}
  @keyframes mpulse{0%,100%{box-shadow:0 0 0 0 rgba(232,98,140,.45)}
    50%{box-shadow:0 0 0 10px rgba(232,98,140,0)}}`;

  const style = document.createElement("style");
  style.textContent = css;
  document.documentElement.appendChild(style);

  /* ---------- Passkey gate ---------- */
  const gate = document.createElement("div");
  gate.id = "gate";
  gate.innerHTML = `
    <div class="g-card">
      <h2>For Manasha 💗</h2>
      <p>Passkey kudunga...</p>
      <input id="gPk" type="text" placeholder="Passkey" autocomplete="off"
             autocapitalize="off" autocorrect="off" spellcheck="false">
      <button id="gBtn" type="button">Open 💌</button>
      <div class="g-err" id="gErr"></div>
    </div>`;
  document.documentElement.appendChild(gate);

  /* ---------- Music button ---------- */
  let musicBtn = null;
  function setUI(on) {
    if (!musicBtn) return;
    musicBtn.textContent = on ? "🎵" : "🔇";
    musicBtn.classList.toggle("on", on);
  }
  function makeMusicBtn() {
    musicBtn = document.createElement("button");
    musicBtn.id = "musicBtn";
    musicBtn.type = "button";
    musicBtn.setAttribute("aria-label", "Music on/off");
    musicBtn.textContent = "🔇";
    musicBtn.addEventListener("click", function () {
      if (audio.paused) { audio.play().then(function () { setUI(true); }).catch(function () { setUI(false); }); }
      else { audio.pause(); setUI(false); }
    });
    document.body.appendChild(musicBtn);
    setUI(!audio.paused);
  }
  if (document.body) makeMusicBtn();
  else document.addEventListener("DOMContentLoaded", makeMusicBtn);

  // Pause when the tab/app is hidden, resume when back
  let wasPlaying = false;
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { wasPlaying = !audio.paused; audio.pause(); }
    else if (wasPlaying) { audio.play().catch(function () {}); }
  });

  /* ---------- Passkey check ---------- */
  async function sha(t) {
    const clean = t.toLowerCase().replace(/[^a-z0-9]/g, "");
    const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(clean));
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
  }

  async function check() {
    // Start music right inside the tap so phone browsers allow it
    audio.play().then(function () { setUI(true); }).catch(function () {});
    const v = document.getElementById("gPk").value;
    if (await sha(v) === PASS_HASH) {
      gate.classList.add("out");
      setTimeout(() => gate.remove(), 650);
    } else {
      audio.pause();
      audio.currentTime = 0;
      setUI(false);
      document.getElementById("gErr").textContent = "Thappu passkey 🙈 Try again!";
      gate.classList.remove("shake"); void gate.offsetWidth; gate.classList.add("shake");
    }
  }

  document.getElementById("gBtn").addEventListener("click", check);
  document.getElementById("gPk").addEventListener("keydown", e => { if (e.key === "Enter") check(); });
  setTimeout(() => document.getElementById("gPk").focus(), 100);
})();
