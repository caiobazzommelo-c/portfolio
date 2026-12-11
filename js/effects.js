/* Efeitos: carregamento, céu estrelado, digitação, revelação ao rolar, menu ativo, contadores */
(function () {
  "use strict";
  const D = window.PORTFOLIO;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Sempre abrir no início ----------
     Um link copiado com "#portfolio" (ou a aba reaberta no celular) fazia o site
     abrir no meio da página. Aqui o endereço é limpo e a página começa no topo. */
  const SECTIONS = /^(home|sobre|portfolio|contato)$/;
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  if (location.hash === "" || location.hash === "#" || SECTIONS.test(location.hash.slice(1))) {
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    window.scrollTo(0, 0);
  }
  // links do menu rolam até a seção sem colocar "#secao" no endereço
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href").slice(1);
    const detail = document.getElementById("detalhe");
    if (!SECTIONS.test(id) || (detail && !detail.hidden)) return; // na página de projeto, o "Voltar" usa a rota normal
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  });

  /* ---------- Tela de carregamento ---------- */
  const LOADER_MIN_MS = 1000;
  const LOADER_MAX_MS = 2800;
  function runLoader() {
    const num = document.getElementById("loaderNum");
    const bar = document.getElementById("loaderBar");
    const start = performance.now();
    let pageReady = document.readyState === "complete";
    window.addEventListener("load", () => { pageReady = true; });
    // não prende o visitante se ícones externos demorarem
    setTimeout(() => { pageReady = true; }, LOADER_MAX_MS);

    let done = false;
    function finish() {
      if (done) return;
      done = true;
      num.textContent = "100";
      bar.style.transform = "scaleX(1)";
      document.getElementById("loader").classList.add("is-done");
      document.body.classList.remove("is-loading");
      document.dispatchEvent(new Event("site:ready"));
    }

    function tick(now) {
      if (done) return;
      const t = Math.min((now - start) / LOADER_MIN_MS, 1);
      // segura em 90% até a página terminar de carregar
      const pct = Math.round((pageReady ? t : Math.min(t, 0.9)) * 100);
      num.textContent = String(pct);
      bar.style.transform = "scaleX(" + pct / 100 + ")";
      if (pct < 100) return requestAnimationFrame(tick);
      finish();
    }
    requestAnimationFrame(tick);
    // garantia: abas em segundo plano pausam requestAnimationFrame
    setTimeout(finish, LOADER_MAX_MS + LOADER_MIN_MS);
  }

  /* ---------- Céu estrelado com estrelas cadentes ---------- */
  function runStars() {
    const cv = document.getElementById("stars");
    const ctx = cv.getContext("2d");
    const STAR_DENSITY = 1 / 4600; // estrelas por pixel²
    const LINK_RADIUS = 170;       // raio em volta do cursor onde surgem as constelações
    const LINK_DIST = 95;          // distância máxima entre duas estrelas ligadas
    const near = [];               // posições (x, y) das estrelas perto do cursor neste quadro
    let w = 0, h = 0, stars = [], meteors = [];
    let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2, mox = 0, moy = 0;
    let hasMouse = false; // constelações só com mouse (no celular não há cursor parado)
    // posição da rolagem guardada no evento de rolagem: ler window.scrollY dentro do desenho
    // obrigaria o navegador a recalcular o layout da página a cada quadro
    let scrollPos = window.scrollY;
    window.addEventListener("scroll", () => { scrollPos = window.scrollY; }, { passive: true });
    window.addEventListener("pointermove", (e) => { mouseX = e.clientX; mouseY = e.clientY; hasMouse = e.pointerType === "mouse"; }, { passive: true });
    // segredo: "velocidade de dobra" (disparado pelo easter.js)
    const WARP_MS = 2400;
    let warpStart = -1e9;
    if (!reduce) document.addEventListener("stars:warp", () => { warpStart = performance.now(); });
    // 1,5x é nítido para pontinhos de luz e desenha ~44% menos pixels que 2x em telas retina
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const ALPHA_LEVELS = 8;        // degraus de brilho usados para agrupar as estrelas
    const buckets = Array.from({ length: ALPHA_LEVELS * 2 }, () => []); // brancas + azuladas

    function resize() {
      w = window.innerWidth; h = window.innerHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = Array.from({ length: Math.round(w * h * STAR_DENSITY) }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        r: Math.random() * 1.2 + 0.2, a: Math.random(), s: Math.random() * 0.015 + 0.003,
        depth: Math.random() * 0.4 + 0.1, blue: Math.random() < 0.25,
      }));
    }

    function spawnMeteor() {
      meteors.push({ x: Math.random() * w * 0.9 + w * 0.1, y: Math.random() * h * 0.4, len: 120 + Math.random() * 120, life: 1, v: 9 + Math.random() * 5 });
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      const scroll = scrollPos;
      // paralaxe suave com o mouse
      mox += ((mouseX - w / 2) - mox) * 0.04;
      moy += ((mouseY - h / 2) - moy) * 0.04;
      const wt = (performance.now() - warpStart) / WARP_MS;
      const warp = wt >= 0 && wt < 1 ? Math.sin(Math.PI * wt) : 0;
      const cx = w / 2, cy = h / 2;
      near.length = 0;
      // as estrelas são agrupadas por cor e brilho: cada grupo vira um único desenho
      // (cerca de 16 pinturas por quadro em vez de uma por estrela)
      for (const b of buckets) b.length = 0;
      for (const s of stars) {
        s.a += s.s; const alpha = 0.35 + Math.abs(Math.sin(s.a)) * 0.65;
        const x = (((s.x - mox * s.depth * 0.05) % w) + w) % w;
        const y = (((s.y - scroll * s.depth - moy * s.depth * 0.05) % h) + h) % h;
        if (warp > 0.01) {
          const dx = x - cx, dy = y - cy;
          s.x += dx * 0.05 * warp; s.y += dy * 0.05 * warp;
          ctx.globalAlpha = alpha; ctx.strokeStyle = s.blue ? "#bcd4ff" : "#fff"; ctx.lineWidth = s.r * 1.4;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - dx * 0.22 * warp, y - dy * 0.22 * warp); ctx.stroke();
          continue;
        }
        const level = Math.min(ALPHA_LEVELS - 1, Math.floor(((alpha - 0.35) / 0.65) * ALPHA_LEVELS));
        buckets[(s.blue ? ALPHA_LEVELS : 0) + level].push(x, y, s.r);
        if (hasMouse && Math.abs(x - mouseX) < LINK_RADIUS && Math.abs(y - mouseY) < LINK_RADIUS) near.push(x, y);
      }
      for (let i = 0; i < buckets.length; i++) {
        const b = buckets[i];
        if (!b.length) continue;
        ctx.globalAlpha = 0.35 + (((i % ALPHA_LEVELS) + 0.5) / ALPHA_LEVELS) * 0.65;
        ctx.fillStyle = i >= ALPHA_LEVELS ? "#bcd4ff" : "#fff";
        ctx.beginPath();
        for (let j = 0; j < b.length; j += 3) {
          const x = b[j], y = b[j + 1], r = b[j + 2];
          // estrelas minúsculas viram um quadradinho; as maiores, um círculo
          if (r < 0.8) ctx.rect(x - r, y - r, r * 2, r * 2);
          else { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2); }
        }
        ctx.fill();
      }
      // constelação: liga as estrelas próximas do cursor
      if (near.length > 2 && warp < 0.01) {
        ctx.lineWidth = 0.6; ctx.strokeStyle = "#9fc0ff";
        for (let i = 0; i < near.length; i += 2) {
          const dm = Math.hypot(near[i] - mouseX, near[i + 1] - mouseY);
          if (dm > LINK_RADIUS) continue;
          for (let j = i + 2; j < near.length; j += 2) {
            const d = Math.hypot(near[i] - near[j], near[i + 1] - near[j + 1]);
            if (d > LINK_DIST) continue;
            ctx.globalAlpha = (1 - d / LINK_DIST) * (1 - dm / LINK_RADIUS) * 0.55;
            ctx.beginPath(); ctx.moveTo(near[i], near[i + 1]); ctx.lineTo(near[j], near[j + 1]); ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
      meteors = meteors.filter((m) => m.life > 0);
      for (const m of meteors) {
        m.x -= m.v; m.y += m.v * 0.6; m.life -= 0.014;
        const g = ctx.createLinearGradient(m.x, m.y, m.x + m.len, m.y - m.len * 0.6);
        g.addColorStop(0, "rgba(255,255,255," + m.life + ")");
        g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.strokeStyle = g; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x + m.len, m.y - m.len * 0.6); ctx.stroke();
      }
      if (reduce) return; // movimento reduzido: céu parado
      if (Math.random() < 0.006) spawnMeteor();
      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener("resize", () => { resize(); if (reduce) draw(); });
    requestAnimationFrame(draw);
  }

  /* ---------- Texto digitando ---------- */
  function runTyped() {
    const out = document.getElementById("typed");
    const words = D.papeis;
    if (reduce) { out.textContent = words[0]; return; }
    let i = 0, len = 0, deleting = false;
    function step() {
      const word = words[i % words.length];
      len += deleting ? -1 : 1;
      out.textContent = word.slice(0, len);
      let delay = deleting ? 40 : 85;
      if (!deleting && len === word.length) { deleting = true; delay = 1600; }
      else if (deleting && len === 0) { deleting = false; i++; delay = 350; }
      setTimeout(step, delay);
    }
    step();
  }

  /* ---------- Contador animado ---------- */
  function countUp(node) {
    const target = Number(node.dataset.count) || 0;
    if (reduce || target === 0) { node.textContent = String(target); return; }
    const DURATION = 1200, t0 = performance.now();
    (function f(now) {
      const p = Math.min((now - t0) / DURATION, 1);
      node.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(f);
    })(t0);
  }

  /* ---------- Revelação ao rolar ---------- */
  function observeReveal(root) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        e.target.querySelectorAll("[data-count]").forEach(countUp);
        io.unobserve(e.target);
      });
    }, { threshold: 0.15 });
    (root || document).querySelectorAll(".reveal, .reveal-title, .split, .stagger").forEach((n) => io.observe(n));
  }

  /* ---------- Menu: link ativo conforme a seção visível ---------- */
  function runNavSpy() {
    const links = document.querySelectorAll(".nav__link, .dots a");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((l) => l.classList.toggle("is-active", l.dataset.sec === e.target.id));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main > section").forEach((s) => io.observe(s));
  }

  window.Effects = { observeReveal };

  runLoader();
  runStars();
  runNavSpy();
  document.addEventListener("site:ready", () => { runTyped(); observeReveal(); });
})();
