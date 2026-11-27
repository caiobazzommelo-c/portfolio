/* Detalhes escondidos (easter eggs): pequenas surpresas para quem explora o site. */
(function () {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  const WORD = "caio";
  const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*<>/";
  const TOTAL_EGGS = 4;
  const found = new Set();

  /* ---------- Aviso discreto ---------- */
  let toastEl = null, toastTimer = 0;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 2800);
  }

  function egg(id, msg) {
    if (!found.has(id)) { found.add(id); toast("✦ Segredo " + found.size + "/" + TOTAL_EGGS + " · " + msg); }
    else toast(msg);
  }

  function warp() { document.dispatchEvent(new Event("stars:warp")); }

  /* ---------- 1. Sequência de teclas e palavra escondida ---------- */
  let keys = [], typed = "";
  document.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    keys = keys.concat(e.key.length === 1 ? e.key.toLowerCase() : e.key).slice(-KONAMI.length);
    if (KONAMI.every((k, i) => keys[i] === k)) { warp(); egg("konami", "Velocidade de dobra ativada."); keys = []; }
    if (e.key.length === 1) {
      typed = (typed + e.key.toLowerCase()).slice(-WORD.length);
      if (typed === WORD) { warp(); egg("word", "Olá! Você digitou meu nome."); typed = ""; }
    }
    if (e.key === "?") toast("Dica: tente ↑ ↑ ↓ ↓ ← → ← → B A");
  });

  /* ---------- 2. Cinco cliques no >_ do rodapé ---------- */
  const brand = document.querySelector(".footer__brand");
  let clicks = 0, clickTimer = 0;
  if (brand) {
    brand.style.cursor = "pointer";
    brand.addEventListener("click", () => {
      clicks++;
      clearTimeout(clickTimer);
      clickTimer = setTimeout(() => { clicks = 0; }, 1200);
      if (clicks >= 5) { clicks = 0; warp(); egg("brand", "sudo make portfolio --awesome"); }
    });
  }

  /* ---------- 3. Verso do crachá ---------- */
  const badge = document.getElementById("badge");
  if (badge) {
    new MutationObserver(() => {
      if (badge.classList.contains("is-flipped")) egg("badge", "Você virou o crachá.");
    }).observe(badge, { attributes: true, attributeFilter: ["class"] });
  }

  /* ---------- Título da aba quando a pessoa sai ---------- */
  const originalTitle = document.title;
  document.addEventListener("visibilitychange", () => {
    document.title = document.hidden ? "← Volta aqui · " + ((window.PORTFOLIO || {}).primeiroNome || "") : originalTitle;
  });

  if (reduce) return; // o que vem abaixo é só movimento

  /* ---------- Anel no ponto do clique ---------- */
  document.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || (badge && badge.contains(e.target))) return;
    const r = document.createElement("span");
    r.className = "click-ring";
    r.style.left = e.clientX + "px"; r.style.top = e.clientY + "px";
    document.body.appendChild(r);
    r.addEventListener("animationend", () => r.remove());
  });

  /* ---------- Onda nas letras do nome ---------- */
  const nameEl = document.querySelector(".about__hi h3 [data-bind='nome']");
  if (nameEl) {
    const text = nameEl.textContent;
    nameEl.setAttribute("aria-label", text);
    nameEl.textContent = "";
    const chars = Array.from(text).map((ch) => {
      const s = document.createElement("span");
      s.className = "wave-char"; s.setAttribute("aria-hidden", "true");
      s.textContent = ch === " " ? " " : ch;
      nameEl.appendChild(s);
      return s;
    });
    nameEl.addEventListener("mouseenter", () => {
      chars.forEach((c, i) => setTimeout(() => {
        c.style.transform = "translateY(-0.18em)";
        setTimeout(() => { c.style.transform = ""; }, 220);
      }, i * 28));
    });
  }

  /* ---------- Títulos que se "decodificam" ao passar o mouse ---------- */
  const FRAMES = 14, FRAME_MS = 40;
  document.querySelectorAll(".sec-title").forEach((h) => {
    const label = h.getAttribute("aria-label") || h.textContent;
    let busy = false;
    h.addEventListener("mouseenter", () => {
      const chars = h.querySelectorAll(".char");
      if (busy || !chars.length) return;
      busy = true;
      let frame = 0;
      const timer = setInterval(() => {
        chars.forEach((c, i) => {
          const real = label[i] || "";
          if (real === " ") return;
          const settled = frame >= Math.round((i / chars.length) * FRAMES);
          c.textContent = settled ? real : SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        });
        if (++frame > FRAMES) {
          clearInterval(timer);
          chars.forEach((c, i) => { c.textContent = label[i] === " " ? " " : label[i]; });
          busy = false;
        }
      }, FRAME_MS);
    });
  });
})();
