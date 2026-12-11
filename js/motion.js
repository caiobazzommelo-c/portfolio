/* Microinterações: progresso de rolagem, menu, brilho do cursor, inclinação 3D,
   holofote nos cartões, botões magnéticos, títulos letra a letra e cascata. */
(function () {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const TILT_MAX = 8;        // graus
  const MAGNET_PULL = 0.28;  // fração da distância que o botão acompanha
  const GLOW_EASE = 0.12;    // suavidade do brilho seguindo o cursor

  /* ---------- Títulos letra a letra ---------- */
  document.querySelectorAll(".split").forEach((h) => {
    const text = h.textContent;
    h.setAttribute("aria-label", text);
    h.textContent = "";
    Array.from(text).forEach((ch, i) => {
      const s = document.createElement("span");
      s.className = "char";
      s.setAttribute("aria-hidden", "true");
      s.style.setProperty("--i", String(i));
      s.textContent = ch === " " ? " " : ch;
      h.appendChild(s);
    });
  });

  /* ---------- Cascata: índice para cada filho ---------- */
  function indexChildren(box) {
    Array.from(box.children).forEach((c, i) => c.style.setProperty("--i", String(i)));
  }
  document.querySelectorAll(".stagger, .stats").forEach(indexChildren);

  function popGrids(root) {
    root.querySelectorAll(".grid-3, .techs").forEach((g) => {
      indexChildren(g);
      g.classList.add("pop");
    });
  }
  document.addEventListener("panel:render", (e) => popGrids(e.detail));
  popGrids(document.getElementById("tabPanel")); // a primeira aba já foi desenhada

  /* ---------- Barra de progresso + menu compacto ---------- */
  const bar = document.getElementById("progress");
  const nav = document.getElementById("nav");
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0) + ")";
      nav.classList.toggle("is-scrolled", window.scrollY > 40);
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Gota de vidro do menu (física de mola) ----------
     Vai até o item ativo ou o item sob o mouse; estica na direção do movimento,
     passa um pouco do ponto e assenta, como uma gota de líquido. */
  const navPill = document.getElementById("navPill");
  const SPRING = 420, FRICTION = 26;   // rigidez e amortecimento da mola
  const pill = { x: 0, w: 0, vx: 0, vw: 0, tx: 0, tw: 0, raf: 0, last: 0, ready: false };
  let hovered = null;

  function pillTarget() {
    const a = hovered || nav.querySelector(".nav__link.is-active");
    if (!a) return;
    pill.tx = a.offsetLeft; pill.tw = a.offsetWidth;
    if (!pill.ready || reduce) { pill.x = pill.tx; pill.w = pill.tw; pill.vx = pill.vw = 0; pill.ready = true; drawPill(); return; }
    if (!pill.raf) { pill.last = performance.now(); pill.raf = requestAnimationFrame(pillFrame); }
  }
  function drawPill() {
    const stretch = Math.min(0.28, Math.abs(pill.vx) / 2600);   // estica com a velocidade
    navPill.style.width = pill.w.toFixed(2) + "px";
    navPill.style.transform = "translateX(" + pill.x.toFixed(2) + "px) scale(" + (1 + stretch).toFixed(3) + "," + (1 - stretch * 0.55).toFixed(3) + ")";
  }
  function pillFrame(now) {
    const dt = Math.min(0.032, (now - pill.last) / 1000); pill.last = now;
    const ax = SPRING * (pill.tx - pill.x) - FRICTION * pill.vx;
    const aw = SPRING * (pill.tw - pill.w) - FRICTION * pill.vw;
    pill.vx += ax * dt; pill.vw += aw * dt;
    pill.x += pill.vx * dt; pill.w += pill.vw * dt;
    drawPill();
    const moving = Math.abs(pill.tx - pill.x) + Math.abs(pill.tw - pill.w) + Math.abs(pill.vx) + Math.abs(pill.vw) > 0.3;
    if (moving) pill.raf = requestAnimationFrame(pillFrame);
    else { pill.raf = 0; pill.x = pill.tx; pill.w = pill.tw; pill.vx = pill.vw = 0; drawPill(); }
  }
  nav.querySelectorAll(".nav__link").forEach((a) => {
    a.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { hovered = a; pillTarget(); } });
  });
  nav.addEventListener("pointerleave", () => { hovered = null; pillTarget(); });
  new MutationObserver(pillTarget).observe(nav, { subtree: true, attributes: true, attributeFilter: ["class"] });
  window.addEventListener("resize", () => { pill.ready = false; pillTarget(); });
  document.fonts.ready.then(() => { pill.ready = false; pillTarget(); });
  pillTarget();

  if (!reduce) {
    /* ---------- Texto do "Sobre": separa em palavras para aparecerem uma a uma ---------- */
    const aboutTxt = document.getElementById("aboutTxt");
    if (aboutTxt) {
      let i = 0;
      const walker = document.createTreeWalker(aboutTxt, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach((node) => {
        const frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const w = document.createElement("span");
          w.className = "w"; w.textContent = part; w.style.setProperty("--i", i++);
          frag.appendChild(w);
        });
        node.replaceWith(frag);
      });
    }

    /* ---------- Topo: o texto sobe e esmaece conforme a página rola ---------- */
    const heroText = document.querySelector(".hero__text");
    const heroEl = heroText && heroText.closest(".hero");
    let heroTick = false, heroY = 0;
    window.addEventListener("scroll", () => {
      if (!heroEl) return;
      heroY = window.scrollY; // lido aqui, no evento, e não dentro do quadro de animação
      if (heroTick) return;
      heroTick = true;
      requestAnimationFrame(() => {
        const p = Math.min(1, Math.max(0, heroY / (window.innerHeight * 0.9)));
        heroEl.style.setProperty("--hero-p", p.toFixed(3)); // o texto e a seta de rolar herdam
        heroTick = false;
      });
    }, { passive: true });
  }

  const heroSection = document.querySelector(".hero");
  if (heroSection) {
    new IntersectionObserver((entries) => {
      heroSection.classList.toggle("is-off", !entries[0].isIntersecting);
    }).observe(heroSection);
  }

  if (reduce || !finePointer) return; // o resto depende de mouse e de movimento

  /* ---------- Brilho que segue o cursor ---------- */
  const glow = document.getElementById("cursorGlow");
  let gx = window.innerWidth / 2, gy = window.innerHeight / 2, tx = gx, ty = gy;
  let glowRaf = 0;
  function follow() {
    gx += (tx - gx) * GLOW_EASE; gy += (ty - gy) * GLOW_EASE;
    glow.style.transform = "translate(" + gx.toFixed(1) + "px," + gy.toFixed(1) + "px)";
    // parado: o laço dorme até o mouse mexer de novo
    glowRaf = Math.abs(tx - gx) + Math.abs(ty - gy) > 0.5 ? requestAnimationFrame(follow) : 0;
  }
  window.addEventListener("pointermove", (e) => {
    tx = e.clientX; ty = e.clientY; glow.classList.add("is-on");
    if (!glowRaf) glowRaf = requestAnimationFrame(follow);
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => glow.classList.remove("is-on"));
  follow();

  /* ---------- Holofote e inclinação 3D (delegado) ---------- */
  let tilted = null;
  function resetTilt(node) {
    if (!node) return;
    node.style.transform = "";
    node.classList.remove("is-tilting");
  }
  document.addEventListener("pointermove", (e) => {
    const target = e.target instanceof Element ? e.target : null;
    const spot = target && target.closest(".spot");
    if (spot) {
      const r = spot.getBoundingClientRect();
      spot.style.setProperty("--mx", e.clientX - r.left + "px");
      spot.style.setProperty("--my", e.clientY - r.top + "px");
    }
    const t = target && target.closest(".tilt");
    if (t !== tilted) { resetTilt(tilted); tilted = t; }
    if (!t) return;
    const r = t.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    t.classList.add("is-tilting");
    t.style.transform = "perspective(900px) rotateX(" + (-py * TILT_MAX).toFixed(2) + "deg) rotateY(" + (px * TILT_MAX).toFixed(2) + "deg) translateY(-4px)";
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { resetTilt(tilted); tilted = null; });

  /* ---------- Botões magnéticos ---------- */
  document.querySelectorAll(".magnetic").forEach((b) => {
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * MAGNET_PULL;
      const dy = (e.clientY - (r.top + r.height / 2)) * MAGNET_PULL;
      b.style.transform = "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px)";
    });
    b.addEventListener("pointerleave", () => { b.style.transform = ""; });
  });
})();
