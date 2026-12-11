/* Crachá pendurado em um cordão com física (Verlet).
   Arraste para puxar e arremessar; dois cliques (ou dois toques) viram o crachá. */
(function () {
  "use strict";
  const hero = document.getElementById("home");
  const slot = document.getElementById("badgeSlot");
  const badge = document.getElementById("badge");
  const flip = document.getElementById("badgeFlip");
  const band = document.getElementById("ropeBand");
  const edge = document.getElementById("ropeEdge");
  const pathDef = document.getElementById("ropePath");
  const ropeText = document.getElementById("ropeText");
  const core = document.getElementById("ropeCore");
  const sheen = document.getElementById("ropeSheen");
  const shadow = document.getElementById("badgeShadow");
  // só estas peças usam a luz (--sx): mudar a variável nelas evita recalcular o crachá inteiro a cada quadro
  const lit = Array.from(badge.querySelectorAll(".badge__shine, .badge__sleeve"));
  let lastLight = "";
  if (!hero || !slot || !badge) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const D = window.PORTFOLIO || {};

  const POINTS = 20;          // elos do cordão
  const GRAVITY = 1500;       // px/s²
  const CARD_WEIGHT = 3.2;    // o crachá pesa mais que o cordão
  const DAMPING = reduce ? 0.9 : 0.985;
  const ITERATIONS = 14;      // rigidez do cordão
  const STRETCH_MAX = 1.45;   // quanto dá para esticar puxando
  const TAP_MS = 320;         // intervalo do toque duplo
  const WIND = reduce ? 0 : 26;   // brisa leve (px/s²) para o crachá nunca ficar parado
  const BLOW_RADIUS = 180;        // o mouse passando rápido perto do crachá "sopra"
  const BLOW_FORCE = 0.035;
  const MAX_BLOW = 30;            // limite do "sopro" por movimento do mouse (px)
  const MAX_THROW = 6;            // velocidade máxima ao soltar (px por passo de física)
  const MAX_DRAG_STEP = 14;       // o crachá segue o dedo/mouse sem teletransportar

  let pts = [];
  let ropeLen = 260;
  let seg = ropeLen / (POINTS - 1);
  let anchor = { x: 0, y: -40 };
  let dragging = false, target = null, grabOff = { x: 0, y: 0 };
  let cardAngle = 0, angVel = 0, flipped = false, running = false, visible = true;
  let lastTap = 0, downAt = null;
  let simTime = 0, tiltX = 0;
  const cursor = { x: -1e4, y: -1e4, vx: 0, vy: 0 };

  ropeText.textContent = (" " + (D.marca || "PORTFOLIO").toUpperCase() + "  ·  ").repeat(6);

  function heroBox() { return hero.getBoundingClientRect(); }

  /** Calcula âncora e comprimento a partir do espaço reservado no layout. */
  let heroW = 0, heroH = 0, badgeW = 232, lastD = "";
  function measure() {
    const h = heroBox(), s = slot.getBoundingClientRect();
    heroW = h.width; heroH = h.height; badgeW = badge.offsetWidth || badgeW;
    const old = { ...anchor };
    anchor = { x: s.left - h.left + s.width / 2, y: -40 };
    ropeLen = Math.max(170, Math.min(440, s.top - h.top + s.height * 0.08 + 40));
    seg = ropeLen / (POINTS - 1);
    return { dx: anchor.x - old.x, dy: anchor.y - old.y };
  }

  function init() {
    measure();
    pts = [];
    for (let i = 0; i < POINTS; i++) {
      const t = i / (POINTS - 1);
      // entrada: o cordão começa puxado para o lado e cai balançando
      const x = reduce ? anchor.x : anchor.x + Math.sin(t * Math.PI / 2) * ropeLen * 0.85;
      const y = reduce ? anchor.y + t * ropeLen : anchor.y + t * ropeLen * 0.45;
      pts.push({ x, y, px: x, py: y });
    }
  }

  function step(dt) {
    const last = POINTS - 1;
    simTime += dt;
    // brisa: duas ondas lentas somadas, mais forte na ponta do cordão
    const wind = WIND * (Math.sin(simTime * 0.7) + 0.45 * Math.sin(simTime * 1.9 + 1.3));
    for (let i = 1; i < POINTS; i++) {
      const p = pts[i];
      if (dragging && i === last) continue;
      const vx = (p.x - p.px) * DAMPING, vy = (p.y - p.py) * DAMPING;
      p.px = p.x; p.py = p.y;
      const g = GRAVITY * (i === last ? CARD_WEIGHT : 1);
      p.x += vx + wind * (i / last) * dt * dt; p.y += vy + g * dt * dt;
    }
    // sopro do mouse: empurra a ponta na direção em que o cursor passou
    if (!dragging && WIND) {
      const l = pts[last], d = Math.hypot(cursor.x - l.x, cursor.y - l.y);
      if (d < BLOW_RADIUS) {
        const f = (1 - d / BLOW_RADIUS) * BLOW_FORCE;
        l.x += cursor.vx * f; l.y += cursor.vy * f * 0.5;
      }
      cursor.vx *= 0.8; cursor.vy *= 0.8;
    }
    if (dragging && target) {
      // elástico: além do limite, o crachá resiste
      let tx = target.x, ty = target.y;
      const dx = tx - anchor.x, dy = ty - anchor.y, d = Math.hypot(dx, dy), max = ropeLen * STRETCH_MAX;
      if (d > max) { const k = max / d; tx = anchor.x + dx * k; ty = anchor.y + dy * k; }
      const p = pts[last];
      // acompanha o ponteiro com passos limitados (movimento contínuo, sem saltos)
      const sx = tx - p.x, sy = ty - p.y, sd = Math.hypot(sx, sy);
      if (sd > MAX_DRAG_STEP) { tx = p.x + (sx / sd) * MAX_DRAG_STEP; ty = p.y + (sy / sd) * MAX_DRAG_STEP; }
      p.px = p.x; p.py = p.y; p.x = tx; p.y = ty;
    }
    pts[0].x = anchor.x; pts[0].y = anchor.y;
    for (let k = 0; k < ITERATIONS; k++) {
      for (let i = 0; i < last; i++) {
        const a = pts[i], b = pts[i + 1];
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.0001;
        const diff = (d - seg) / d;
        const aFixed = i === 0, bFixed = dragging && i + 1 === last;
        if (aFixed && bFixed) continue;
        const wa = aFixed ? 0 : bFixed ? 1 : 0.5, wb = bFixed ? 0 : aFixed ? 1 : 0.5;
        a.x += dx * diff * wa; a.y += dy * diff * wa;
        b.x -= dx * diff * wb; b.y -= dy * diff * wb;
      }
      pts[0].x = anchor.x; pts[0].y = anchor.y;
    }
    // não deixa o crachá sair da área do topo
    const W = heroW, H = heroH;
    for (let i = 1; i < POINTS; i++) {
      const p = pts[i];
      p.x = Math.max(20, Math.min(W - 20, p.x));
      p.y = Math.min(H - 40, p.y);
    }
  }

  function ropePathD() {
    let d = "M" + pts[0].x.toFixed(1) + " " + pts[0].y.toFixed(1);
    for (let i = 1; i < POINTS - 1; i++) {
      const mx = (pts[i].x + pts[i + 1].x) / 2, my = (pts[i].y + pts[i + 1].y) / 2;
      d += " Q" + pts[i].x.toFixed(1) + " " + pts[i].y.toFixed(1) + " " + mx.toFixed(1) + " " + my.toFixed(1);
    }
    const l = pts[POINTS - 1];
    return d + " L" + l.x.toFixed(1) + " " + l.y.toFixed(1);
  }

  function render() {
    // só reescreve o cordão quando ele de fato mudou de forma
    const d = ropePathD();
    if (d !== lastD) { lastD = d; for (const el of [band, edge, core, sheen, pathDef]) if (el) el.setAttribute("d", d); }
    const l = pts[POINTS - 1], b = pts[POINTS - 3];
    const ropeAngle = (-Math.atan2(l.x - b.x, l.y - b.y) * 180) / Math.PI;
    // o crachá segue o cordão com um pouco de atraso (inércia)
    angVel = angVel * 0.82 + (ropeAngle - cardAngle) * 0.14;
    cardAngle += angVel;
    const vx = l.x - l.px, vy = l.y - l.py;
    const spin = Math.max(-55, Math.min(55, vx * 2.2));
    // inclina para frente/trás conforme sobe e desce (suavizado)
    tiltX += (Math.max(-25, Math.min(25, -vy * 1.6)) - tiltX) * 0.2;
    const bx = l.x - badgeW / 2, by = l.y - 6;
    badge.style.transform = "translate(" + bx.toFixed(1) + "px," + by.toFixed(1) + "px) rotate(" + cardAngle.toFixed(2) + "deg)";
    flip.style.transform = "rotateX(" + tiltX.toFixed(1) + "deg) rotateY(" + ((flipped ? 180 : 0) + spin).toFixed(1) + "deg)";
    const light = 50 + spin * 1.4 + cardAngle;
    const lightPct = light.toFixed(0) + "%";
    if (lightPct !== lastLight) { lastLight = lightPct; for (const n of lit) n.style.setProperty("--sx", lightPct); }
    if (shadow) {
      // a sombra fica atrás e abaixo, mais longe e difusa quando o crachá se afasta do centro
      const off = 26 + Math.abs(cardAngle) * 0.6;
      shadow.style.transform = "translate(" + (bx + 18 + cardAngle * 0.8).toFixed(1) + "px," + (by + off).toFixed(1) + "px) rotate(" + (cardAngle * 0.9).toFixed(2) + "deg) scaleX(" + Math.max(0.15, Math.cos((spin * Math.PI) / 180)).toFixed(3) + ")";
    }
  }

  let prevT = 0, acc = 0;
  const FIXED = 1 / 120;
  function loop(t) {
    if (!running) return;
    const dt = Math.min((t - prevT) / 1000 || FIXED, 0.05);
    prevT = t;
    if (visible) {
      acc += dt;
      while (acc >= FIXED) { step(FIXED); acc -= FIXED; }
      render();
    }
    requestAnimationFrame(loop);
  }

  /* ---------- Interação ---------- */
  function toHero(e) {
    const h = heroBox();
    return { x: e.clientX - h.left, y: e.clientY - h.top };
  }
  badge.addEventListener("dragstart", (e) => e.preventDefault());
  hero.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const p = toHero(e);
    const clamp = (v) => Math.max(-MAX_BLOW, Math.min(MAX_BLOW, v));
    if (cursor.x > -1e3) { cursor.vx = clamp(p.x - cursor.x); cursor.vy = clamp(p.y - cursor.y); }
    cursor.x = p.x; cursor.y = p.y;
  }, { passive: true });
  badge.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    badge.setPointerCapture(e.pointerId);
    const p = toHero(e), l = pts[POINTS - 1];
    grabOff = { x: p.x - l.x, y: p.y - l.y };
    target = { x: l.x, y: l.y };
    dragging = true; downAt = { ...p, t: performance.now() };
    badge.classList.add("is-drag");
    document.body.classList.add("is-grabbing");
  });
  badge.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const p = toHero(e);
    target = { x: p.x - grabOff.x, y: p.y - grabOff.y };
  });
  function release(e) {
    if (!dragging) return;
    dragging = false; target = null;
    // arremesso com força limitada: solta com vontade, mas sem voar para fora da tela
    const l = pts[POINTS - 1], vx = l.x - l.px, vy = l.y - l.py, v = Math.hypot(vx, vy);
    if (v > MAX_THROW) { const k = MAX_THROW / v; l.px = l.x - vx * k; l.py = l.y - vy * k; }
    badge.classList.remove("is-drag");
    document.body.classList.remove("is-grabbing");
    // toque/clique rápido sem arrastar: conta para o toque duplo
    const p = toHero(e);
    const still = downAt && Math.hypot(p.x - downAt.x, p.y - downAt.y) < 6 && performance.now() - downAt.t < 250;
    if (still) {
      const now = performance.now();
      if (now - lastTap < TAP_MS) { flipped = !flipped; badge.classList.toggle("is-flipped", flipped); lastTap = 0; }
      else lastTap = now;
    }
  }
  badge.addEventListener("pointerup", release);
  badge.addEventListener("pointercancel", release);

  window.addEventListener("resize", () => {
    const { dx, dy } = measure();
    pts.forEach((p) => { p.x += dx; p.y += dy; p.px += dx; p.py += dy; });
  });

  new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; }).observe(hero);

  // um "QR" decorativo no verso (não codifica nada)
  const qr = document.getElementById("badgeQr");
  if (qr) {
    let seed = 7;
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 81; i++) {
      const cell = document.createElement("i");
      const r = Math.floor(i / 9), c = i % 9;
      const corner = (r < 3 && c < 3) || (r < 3 && c > 5) || (r > 5 && c < 3);
      if (corner ? !(r % 2 === 1 && c % 2 === 1 && (r === 1 || r === 7) && (c === 1 || c === 7)) : rnd() > 0.5) cell.className = "on";
      qr.appendChild(cell);
    }
  }

  init();
  render();
  function start() { if (running) return; running = true; prevT = performance.now(); requestAnimationFrame(loop); }
  document.addEventListener("site:ready", () => { measure(); start(); });
  // se a tela de carregamento já terminou antes deste script
  if (!document.body.classList.contains("is-loading")) start();
})();
