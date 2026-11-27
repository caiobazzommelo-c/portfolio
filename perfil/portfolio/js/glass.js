/* Vidro líquido (estilo Apple) no menu: as bordas da pílula refratam o que passa por baixo.
   Técnica: um mapa de deslocamento gerado em canvas + feDisplacementMap em backdrop-filter.
   Só o Chromium aplica filtros SVG no backdrop-filter; nos outros navegadores fica o desfoque do CSS. */
(function () {
  "use strict";
  const nav = document.getElementById("nav");
  if (!nav) return;

  const supportsSvgBackdrop = !!navigator.userAgentData; // Chrome, Edge, Opera, Brave
  if (!supportsSvgBackdrop) return;

  const BEZEL = 20;        // largura (px) da borda que curva a luz
  const STRENGTH = 20;     // deslocamento máximo (px) na borda
  const NS = "http://www.w3.org/2000/svg";

  // Um passe só de refração (leve para rolar a 60 fps) + um toque de desfoque para suavizar.
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.style.position = "absolute";
  svg.innerHTML =
    '<filter id="lgFilter" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">' +
      '<feImage id="lgMap" result="map" preserveAspectRatio="none"/>' +
      '<feGaussianBlur in="SourceGraphic" stdDeviation="0.6" result="soft"/>' +
      '<feDisplacementMap in="soft" in2="map" scale="' + STRENGTH * 2 + '" xChannelSelector="R" yChannelSelector="G"/>' +
    "</filter>";
  document.body.appendChild(svg);

  const filter = svg.querySelector("#lgFilter");
  const feImage = svg.querySelector("#lgMap");

  /** Mapa de deslocamento de um retângulo arredondado: neutro no meio, forte na borda. */
  function buildMap(w, h, radius) {
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    const ctx = cv.getContext("2d");
    const img = ctx.createImageData(w, h);
    const data = img.data;
    const r = Math.min(radius, w / 2, h / 2);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        // distância até a borda do retângulo arredondado e a direção para fora
        const cx = Math.min(Math.max(x + 0.5, r), w - r), cy = Math.min(Math.max(y + 0.5, r), h - r);
        let nx = x + 0.5 - cx, ny = y + 0.5 - cy;
        const len = Math.hypot(nx, ny);
        let dist;
        if (len > 0) { dist = r - len; nx /= len; ny /= len; }
        else {
          // trecho reto: a borda mais próxima define a direção
          const dl = x + 0.5, dr = w - x - 0.5, dt = y + 0.5, db = h - y - 0.5;
          dist = Math.min(dl, dr, dt, db);
          nx = dist === dl ? -1 : dist === dr ? 1 : 0;
          ny = nx !== 0 ? 0 : dist === dt ? -1 : 1;
        }
        const t = Math.max(0, 1 - dist / BEZEL);
        const mag = 1 - Math.sqrt(1 - t * t); // perfil de lente convexa: suave no meio, forte na borda
        const i = (y * w + x) * 4;
        data[i] = 128 - nx * mag * 127;
        data[i + 1] = 128 - ny * mag * 127;
        data[i + 2] = 128;
        data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return cv.toDataURL();
  }

  let lastKey = "";
  function update() {
    const w = Math.round(nav.offsetWidth), h = Math.round(nav.offsetHeight);
    if (!w || !h) return;
    const radius = parseFloat(getComputedStyle(nav).borderTopLeftRadius) || h / 2;
    const key = w + "x" + h + "r" + radius;
    if (key === lastKey) return;
    lastKey = key;
    for (const [k, v] of [["x", 0], ["y", 0], ["width", w], ["height", h]]) {
      filter.setAttribute(k, v);
      feImage.setAttribute(k, v);
    }
    feImage.setAttribute("href", buildMap(w, h, radius));
    document.documentElement.classList.add("lg");
  }

  new ResizeObserver(update).observe(nav);
  update();
})();
