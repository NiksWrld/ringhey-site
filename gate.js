const PASS_HASH = "6d8809e7ace9428470e84c5c8d3f5deb465349f1d9ba32fe66e8ce0a7eb0f6ee";
const STORAGE_KEY = "ringhey-site-unlocked";
const AGENT_SRC = "/agent.js?v=gate1";

async function sha256hex(value) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

function loadAgent() {
  if (document.querySelector("script[data-ringhey-agent]")) return;
  if (!document.getElementById("call-widget") && !document.querySelector("[data-vapi-start]")) return;
  const s = document.createElement("script");
  s.type = "module";
  s.src = AGENT_SRC;
  s.dataset.ringheyAgent = "1";
  document.body.appendChild(s);
}

function showSite() {
  document.documentElement.classList.add("unlocked");
  const gate = document.getElementById("site-gate");
  if (gate) gate.setAttribute("hidden", "");
  loadAgent();
}

function ensureGate() {
  let gate = document.getElementById("site-gate");
  if (gate) return gate;
  gate = document.createElement("div");
  gate.id = "site-gate";
  gate.innerHTML = `
    <div class="site-gate-card">
      <picture class="site-gate-logo">
        <source type="image/webp" srcset="/assets/ringhey-logo.webp">
        <img src="/assets/ringhey-logo.png" srcset="/assets/ringhey-logo.png 1x, /assets/ringhey-logo@2x.png 2x" alt="Ringhey" width="150" height="40">
      </picture>
      <h1>This site is password protected</h1>
      <p>Enter the password to continue.</p>
      <form id="site-gate-form" autocomplete="on">
        <label for="site-gate-password">Password</label>
        <input id="site-gate-password" name="password" type="password" autocomplete="current-password" required>
        <p id="site-gate-error" hidden role="alert">That password isn’t right. Please try again.</p>
        <button type="submit">Continue</button>
      </form>
    </div>
  `;
  document.body.prepend(gate);
  return gate;
}

let unlocked = false;
try {
  unlocked = sessionStorage.getItem(STORAGE_KEY) === "1";
} catch (_) {}

if (unlocked) {
  showSite();
} else {
  const gate = ensureGate();
  const form = gate.querySelector("#site-gate-form");
  const input = gate.querySelector("#site-gate-password");
  const err = gate.querySelector("#site-gate-error");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const hex = await sha256hex(input.value);
    if (hex !== PASS_HASH) {
      err.hidden = false;
      input.select();
      input.focus();
      return;
    }
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch (_) {}
    err.hidden = true;
    showSite();
  });
  requestAnimationFrame(() => input.focus());
}
