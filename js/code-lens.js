/* Lente de código na foto do Sobre: onde o mouse (ou o dedo) passa, aparece um terminal
   com código rodando por cima da foto. A foto continua a mesma; só a lente mostra o código.
   O canvas só anima enquanto a lente está aberta (economiza bateria e processamento). */
(function () {
  "use strict";
  const box = document.querySelector(".about__photo");
  if (!box) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Linhas que "rodam" no terminal ---------- */
  const CODE = [
    "$ git clone github.com/caiobazzommelo-c/portfolio",
    "$ cd portfolio && code .",
    "const dev = { nome: \"Caio Bazzo Melo\", foco: \"sistemas\" };",
    "import sqlite3",
    "def conectar(caminho=\"loja.db\"):",
    "    return sqlite3.connect(caminho)",
    "SELECT nome, preco FROM produtos WHERE estoque > 0;",
    "// carrega os projetos do portfólio",
    "fetch(\"/api/projetos\").then((r) => r.json())",
    "$ python bot.py --modo producao",
    "[ok] bot conectado ao Telegram",
    "for item in pedidos: total += item.preco * item.qtd",
    "$ npm run build",
    "[ok] build concluído em 1.8s",
    "if (usuario.logado) mostrarPainel(usuario);",
    "class Auditoria6S: pontuacao = calcular(setor)",
    "$ git commit -m \"feat: painel administrativo\"",
    "[main 3f9a2c1] feat: painel administrativo",
    "$ git push origin main",
    "await salvar({ cliente, servico, status: \"pronto\" });",
    "// TODO: aprender algo novo hoje",
    "$ pytest -q",
    "........................ 24 passed",
    "document.querySelector(\"#sobre\").classList.add(\"ativo\");",
    "UPDATE ordens SET status = 'entregue' WHERE id = 42;",
    "$ echo \"bora criar junto\"",
  ];
  const COLORS = { prompt: "#7ee787", ok: "#56d364", comment: "#6e7a8f", text: "#c9d8ff", string: "#ffb86b", key: "#79b8ff" };
  const KEYWORDS = /\b(const|let|def|return|import|for|in|if|class|await|SELECT|FROM|WHERE|UPDATE|SET)\b/g;

  /** Quebra uma linha em pedaços coloridos (comando, comentário, string, palavra-chave). */
  function tokens(line) {
    if (line.startsWith("$")) return [[line, COLORS.prompt]];
    if (line.startsWith("[ok]") || /passed$/.test(line)) return [[line, COLORS.ok]];
    if (line.startsWith("//") || line.startsWith("#")) return [[line, COLORS.comment]];
    const out = [];
    line.split(/("[^"]*"|'[^']*')/).forEach((part) => {
      if (/^["']/.test(part)) { out.push([part, COLORS.string]); return; }
      let last = 0;
      part.replace(KEYWORDS, (m, _k, i) => {
        if (i > last) out.push([part.slice(last, i), COLORS.text]);
        out.push([m, COLORS.key]); last = i + m.length; return m;
      });
      if (last < part.length) out.push([part.slice(last), COLORS.text]);
    });
    return out;
  }

  /* ---------- Terminal desenhado em canvas ---------- */
  const cv = document.createElement("canvas");
  cv.className = "code-lens";
  cv.setAttribute("aria-hidden", "true");
  const hud = document.createElement("div");
  hud.className = "code-hud";
  hud.setAttribute("aria-hidden", "true");
  hud.innerHTML = "<i></i>";
  box.append(cv, hud);
  const ctx = cv.getContext("2d");

  const FONT = 11;            // px
  const LINE_H = 15;          // px
  const TYPE_SPEED = 90;      // caracteres por segundo
  let W = 0, H = 0, dpr = 1;
  let lines = [], typing = 0, typed = 0, next = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = box.clientWidth; H = box.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = "500 " + FONT + "px 'JetBrains Mono', ui-monospace, monospace";
    ctx.textBaseline = "top";
    // começa com a tela cheia de código já escrito
    const rows = Math.ceil(H / LINE_H) + 1;
    lines = [];
    for (let i = 0; i < rows; i++) lines.push(CODE[(next++) % CODE.length]);
    typing = 0; typed = 0;
  }

  function draw(dt) {
    // avança a digitação da última linha; quando termina, a tela sobe uma linha
    typed += TYPE_SPEED * dt;
    const current = CODE[next % CODE.length];
    if (typed >= current.length + 6) { lines.push(current); next++; typed = 0; }
    const rows = Math.ceil(H / LINE_H) + 1;
    if (lines.length > rows) lines.splice(0, lines.length - rows);

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "rgba(3, 7, 14, 0.78)";
    ctx.fillRect(0, 0, W, H);
    const all = lines.concat([current.slice(0, Math.floor(typed))]);
    const startY = H - all.length * LINE_H - 4;
    all.forEach((line, i) => {
      let x = 10;
      const y = startY + i * LINE_H;
      ctx.globalAlpha = 0.35 + 0.65 * (i / all.length); // linhas antigas mais apagadas
      for (const [txt, color] of tokens(line)) {
        ctx.fillStyle = color; ctx.fillText(txt, x, y);
        x += ctx.measureText(txt).width;
      }
      if (i === all.length - 1 && Math.floor(performance.now() / 450) % 2) { // cursor piscando
        ctx.fillStyle = COLORS.prompt; ctx.fillRect(x + 1, y + 1, 6, FONT + 1);
      }
    });
    ctx.globalAlpha = 1;
    // linhas de varredura de monitor
    ctx.fillStyle = "rgba(0, 0, 0, 0.18)";
    for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);
  }

  /* ---------- Lente que segue o mouse / o dedo ---------- */
  const LENS = 0.32;          // raio da lente em relação à largura da foto
  const ease = reduce ? 1 : 0.18;
  let tx = 0.5, ty = 0.4, tr = 0;
  let x = tx, y = ty, r = 0, raf = 0, last = 0, hideTimer = 0;

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    x += (tx - x) * ease; y += (ty - y) * ease; r += (tr - r) * ease;
    box.style.setProperty("--ax", (x * W).toFixed(1) + "px");
    box.style.setProperty("--ay", (y * H).toFixed(1) + "px");
    box.style.setProperty("--ar", (r * W).toFixed(1) + "px");
    hud.style.opacity = Math.min(1, r / LENS);
    if (r > 0.005) draw(dt);
    // continua animando enquanto a lente estiver aberta (o código não para de rodar)
    if (r > 0.005 || tr > 0) raf = requestAnimationFrame(frame);
    else { raf = 0; ctx.clearRect(0, 0, W, H); }
  }
  const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const point = (e) => {
    const b = box.getBoundingClientRect();
    tx = (e.clientX - b.left) / b.width; ty = (e.clientY - b.top) / b.height;
  };
  const open = (e) => { clearTimeout(hideTimer); point(e); if (r < 0.01) { x = tx; y = ty; } tr = LENS; kick(); };
  const close = (delay) => { clearTimeout(hideTimer); hideTimer = setTimeout(() => { tr = 0; kick(); }, delay); };

  // mouse: abre ao entrar, segue o cursor, fecha ao sair
  box.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") open(e); });
  box.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse" || e.pressure > 0) { point(e); kick(); } });
  box.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") close(0); });
  // dedo: abre onde tocar, segue o dedo e some pouco depois de soltar
  box.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") open(e); });
  box.addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") close(1400); });
  box.addEventListener("pointercancel", (e) => { if (e.pointerType !== "mouse") close(1400); });

  // a lente passa sozinha uma vez quando a foto aparece (para mostrar que existe)
  if (!reduce) {
    const io = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      const path = [[0.3, 0.3], [0.62, 0.3], [0.62, 0.6], [0.35, 0.62]];
      x = path[0][0]; y = path[0][1]; tx = x; ty = y; tr = LENS * 0.9; kick();
      path.forEach(([px, py], i) => setTimeout(() => { if (!box.matches(":hover")) { tx = px; ty = py; } }, 400 + i * 700));
      setTimeout(() => { if (!box.matches(":hover")) close(0); }, 400 + path.length * 700 + 300);
    }, { threshold: 0.6 });
    io.observe(box);
  }

  new ResizeObserver(resize).observe(box);
  resize();
})();
