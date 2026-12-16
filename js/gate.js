(function () {
  const PASS_HASH = "85ebb092230f7d10a8cb9be8674cff78df25539dc858f95458db839c9839e59e";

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
  #gate.out{opacity:0;transition:opacity .6s;pointer-events:none;}`;

  const style = document.createElement("style");
  style.textContent = css;
  document.documentElement.appendChild(style);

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

  async function sha(t) {
    const clean = t.toLowerCase().replace(/[^a-z0-9]/g, "");
    const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(clean));
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
  }

  async function check() {
    const v = document.getElementById("gPk").value;
    if (await sha(v) === PASS_HASH) {
      gate.classList.add("out");
      setTimeout(() => gate.remove(), 650);
    } else {
      document.getElementById("gErr").textContent = "Thappu passkey 🙈 Try again!";
      gate.classList.remove("shake"); void gate.offsetWidth; gate.classList.add("shake");
    }
  }

  document.getElementById("gBtn").addEventListener("click", check);
  document.getElementById("gPk").addEventListener("keydown", e => { if (e.key === "Enter") check(); });
  setTimeout(() => document.getElementById("gPk").focus(), 100);
})();
