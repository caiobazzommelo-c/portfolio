/* Utilidades de interface e preenchimento do conteúdo a partir de data.js */
(function () {
  "use strict";
  const D = window.PORTFOLIO;

  /**
   * Cria um elemento com classe, texto e filhos (sem innerHTML).
   * @param {string} tag
   * @param {{cls?: string, text?: string, attrs?: Object<string,string>}} [opts]
   * @param {Node[]} [children]
   * @returns {HTMLElement}
   */
  function el(tag, opts = {}, children = []) {
    const node = document.createElement(tag);
    if (opts.cls) node.className = opts.cls;
    if (opts.text != null) node.textContent = opts.text;
    Object.entries(opts.attrs || {}).forEach(([k, v]) => node.setAttribute(k, v));
    children.forEach((c) => node.appendChild(c));
    return node;
  }

  const SVG_NS = "http://www.w3.org/2000/svg";
  const ICONS = {
    github:
      "M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z",
    instagram:
      "M12 2.2c3.2 0 3.58 0 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s0 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58 0-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.2 15.58 2.2 15.2 2.2 12s0-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.2 8.8 2.2 12 2.2Zm0 4.86a4.94 4.94 0 1 0 0 9.88 4.94 4.94 0 0 0 0-9.88Zm0 8.15a3.21 3.21 0 1 1 0-6.42 3.21 3.21 0 0 1 0 6.42Zm5.14-9.5a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3Z",
    tiktok:
      "M16.6 2h-3.3v13.2a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6 0 .9.1V9a6.3 6.3 0 1 0 5.3 6.2V8.6a7.7 7.7 0 0 0 4.4 1.4V6.7A4.4 4.4 0 0 1 16.6 2Z",
    linkedin:
      "M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11H3v-11Zm6.5 0h3.8v1.5h.05c.53-1 1.84-2.05 3.78-2.05 4.04 0 4.78 2.66 4.78 6.12v5.43h-4v-4.8c0-1.15-.02-2.62-1.6-2.62-1.6 0-1.84 1.25-1.84 2.54v4.88h-4v-11Z",
  };

  /* Logos coloridos no estilo oficial de cada rede (desenhos fixos, sem dados do usuário). */
  const LOGOS = {
    github:
      '<rect width="24" height="24" rx="6" fill="#0d1117"/>' +
      '<path transform="translate(3.6 3.6) scale(0.7)" fill="#fff" d="' + ICONS.github + '"/>',
    linkedin:
      '<rect width="24" height="24" rx="5" fill="#0a66c2"/>' +
      '<path transform="translate(2.4 1.6) scale(0.8)" fill="#fff" d="' + ICONS.linkedin + '"/>',
    instagram:
      '<defs><radialGradient id="igGrad" cx="0.3" cy="1.07" r="1.3">' +
      '<stop offset="0" stop-color="#fdf497"/><stop offset="0.08" stop-color="#fdf497"/><stop offset="0.45" stop-color="#fd5949"/>' +
      '<stop offset="0.6" stop-color="#d6249f"/><stop offset="0.9" stop-color="#285aeb"/></radialGradient></defs>' +
      '<rect width="24" height="24" rx="6" fill="url(#igGrad)"/>' +
      '<rect x="5" y="5" width="14" height="14" rx="4.2" fill="none" stroke="#fff" stroke-width="1.8"/>' +
      '<circle cx="12" cy="12" r="3.4" fill="none" stroke="#fff" stroke-width="1.8"/>' +
      '<circle cx="16.3" cy="7.7" r="1.05" fill="#fff"/>',
    tiktok:
      '<rect width="24" height="24" rx="6" fill="#010101"/>' +
      '<g transform="translate(3.3 3.4) scale(0.72)">' +
      '<path transform="translate(-0.9 -0.7)" fill="#25f4ee" d="' + ICONS.tiktok + '"/>' +
      '<path transform="translate(0.9 0.7)" fill="#fe2c55" d="' + ICONS.tiktok + '"/>' +
      '<path fill="#fff" d="' + ICONS.tiktok + '"/></g>',
    whatsapp:
      '<rect width="24" height="24" rx="6" fill="#25d366"/>' +
      // balão: disco branco + pontinha embaixo à esquerda, "furado" por um disco verde (contorno grosso e liso)
      '<circle cx="12" cy="11.6" r="7.4" fill="#fff"/>' +
      '<path fill="#fff" d="M5.9 15.2 4.5 19.7 9 18.4Z"/>' +
      '<circle cx="12" cy="11.6" r="5.9" fill="#25d366"/>' +
      // telefone cheio, com o fone virado como no logo
      '<path fill="#fff" transform="translate(7.55 7.15) scale(0.37)" d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>',
  };

  /** @param {string} tipo @returns {SVGElement} */
  function icon(tipo) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", "logo logo--" + tipo);
    svg.innerHTML = LOGOS[tipo] || LOGOS.github; // conteúdo fixo deste arquivo
    return svg;
  }

  /** @param {string} nome @returns {string} */
  function initials(nome) {
    return nome.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join("");
  }

  /** Caminho do ícone devicon a partir do nome da tecnologia. */
  function techIcon(nome) {
    const t = D.tecnologias.find((x) => x.nome.toLowerCase() === nome.toLowerCase());
    return t ? "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/" + t.icone + ".svg" : "";
  }

  /** Lê "a.b" dentro de um objeto. */
  function pick(obj, path) {
    return path.split(".").reduce((o, k) => (o == null ? o : o[k]), obj);
  }

  function fillBindings() {
    document.querySelectorAll("[data-bind]").forEach((n) => {
      const v = pick(D, n.dataset.bind);
      if (v != null) n.textContent = v;
    });
    document.title = D.nome + " | Portfólio";
    document.getElementById("ano").textContent = String(new Date().getFullYear());
  }

  function fillPhotos() {
    document.querySelectorAll("[data-photo]").forEach((box) => {
      if (!D.foto) { box.replaceChildren(el("span", { cls: "ph-initials", text: initials(D.nome) })); return; }
      const img = el("img", { cls: "ph-img", attrs: { src: D.foto, alt: "Foto de " + D.nome, decoding: "async", draggable: "false" } });
      img.style.objectPosition = D.fotoPosicao || "50% 30%";
      box.replaceChildren(img);
    });
  }

  function fillSocials() {
    document.querySelectorAll('[data-socials="icons"]').forEach((box) => {
      D.redes.forEach((r) => {
        const a = el("a", { cls: "icon-btn", attrs: { href: r.url, target: "_blank", rel: "noopener", "aria-label": r.nome } });
        a.appendChild(icon(r.tipo));
        box.appendChild(a);
      });
    });
    document.querySelectorAll('[data-socials="list"]').forEach((box) => {
      D.redes.forEach((r) => {
        const a = el("a", { cls: "card social spot tilt social--" + r.tipo, attrs: { href: r.url, target: "_blank", rel: "noopener" } });
        a.append(el("span", { cls: "social__icon" }, [icon(r.tipo)]), el("div", {}, [el("b", { text: r.nome }), el("small", { text: r.usuario })]), el("span", { cls: "arrow", text: "↗" }));
        box.appendChild(a);
      });
    });
  }

  function fillAbout() {
    const box = document.getElementById("aboutTxt");
    const btn = box.firstElementChild;
    // Textos do próprio dono do site (data.js); permitem <strong>.
    D.sobre.forEach((html) => {
      const p = document.createElement("p");
      p.innerHTML = html;
      box.insertBefore(p, btn);
    });
  }

  function fillTimeline(id, list) {
    const box = document.getElementById(id);
    if (!box || !list) return; // seção removida da página
    list.forEach((it) => {
      box.appendChild(
        el("div", { cls: "card item spot" }, [
          el("div", { cls: "item__logo", text: it.sigla || initials(it.nome) }),
          el("div", {}, [el("h4", { text: it.nome }), el("p", { text: it.tipo }), el("p", { cls: "period", text: it.periodo })]),
        ])
      );
    });
  }

  function fillStats() {
    const box = document.getElementById("stats");
    if (!box) return; // contadores retirados da página
    const data = [
      ["</>", D.projetos.length, "PROJETOS", "Trabalhos criados"],
      ["CE", D.certificados.length, "CERTIFICADOS", "Habilidades validadas"],
      ["CQ", D.conquistas.length, "CONQUISTAS", "Prêmios recebidos"],
      ["TC", D.tecnologias.length, "TECNOLOGIAS", "Ferramentas que uso"],
    ];
    data.filter(([, n]) => n > 0).slice(0, 3).forEach(([ic, n, label, sub]) => {
      box.appendChild(
        el("div", { cls: "card stat spot reveal" }, [
          el("div", { cls: "stat__top" }, [el("div", { cls: "stat__icon", text: ic }), el("div", { cls: "stat__num", text: "0", attrs: { "data-count": String(n) } })]),
          el("div", { cls: "stat__label", text: label }),
          el("div", { cls: "stat__sub", text: sub }),
        ])
      );
    });
  }

  /** Faixa infinita com as tecnologias (duas cópias para emendar o loop). */
  function fillMarquee() {
    const track = document.getElementById("marquee");
    if (!track) return;
    const group = () => el("div", { cls: "marquee__group" }, D.tecnologias.map((t) =>
      el("span", { cls: "marquee__item" }, [el("img", { attrs: { src: techIcon(t.nome), alt: "", width: "22", height: "22", loading: "lazy" } }), el("span", { text: t.nome })])
    ));
    track.append(group(), group());
  }

  window.UI = { el, icon, initials, techIcon };

  fillBindings();
  fillPhotos();
  fillSocials();
  fillAbout();
  fillTimeline("educacao", D.educacao);
  fillTimeline("experiencia", D.experiencia);
  fillStats();
  fillMarquee();
})();
