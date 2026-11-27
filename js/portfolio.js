/* Abas do portfólio e página de detalhe do projeto (rota #/projeto/<slug>) */
(function () {
  "use strict";
  const D = window.PORTFOLIO;
  const { el, techIcon } = window.UI;
  const panel = document.getElementById("tabPanel");
  const tabsBox = document.getElementById("tabs");
  const pill = document.getElementById("tabsPill");

  /** Duas letras do título, ignorando palavras curtas ("de", "no"...). */
  function monogram(title) {
    const words = title.split(/\s+/).filter((w) => w.length > 2);
    return (words.length ? words : [title]).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
  }

  /** Imagem do projeto ou uma "tela" desenhada na cor do projeto. */
  function projectVisual(p) {
    if (p.imagem && p.logo) {
      // logo do projeto centralizado sobre um fundo na cor do projeto
      const box = el("div", { cls: "logo-stage" }, [
        el("img", { attrs: { src: p.imagem, alt: "Logo do projeto " + p.titulo, loading: "lazy", draggable: "false" } }),
      ]);
      box.style.setProperty("--c", p.cor || "#3b82f6");
      return box;
    }
    if (p.imagem) return el("img", { attrs: { src: p.imagem, alt: "Tela do projeto " + p.titulo, loading: "lazy" } });
    const mock = el("div", { cls: "mock" }, [
      el("div", { cls: "mock__bar" }, [el("i"), el("i"), el("i"), el("span", { text: p.slug + ".app" })]),
      el("div", { cls: "mock__body" }, [
        el("div", { cls: "mock__mono", text: monogram(p.titulo) }),
        el("b", { text: p.titulo }),
        el("div", { cls: "mock__lines" }, [el("i"), el("i"), el("i")]),
      ]),
    ]);
    mock.style.setProperty("--c", p.cor || "#3b82f6");
    return mock;
  }

  function techChips(list, max) {
    const shown = list.slice(0, max);
    const chips = shown.map((n) => el("span", { cls: "mini-chip", text: n }));
    if (list.length > max) chips.push(el("span", { cls: "mini-chip", text: "+" + (list.length - max) }));
    return el("div", { cls: "mini-chips" }, chips);
  }

  function renderProjetos() {
    // 4 projetos ficam melhores em 2 colunas do que em 3 + 1
    const two = D.projetos.length % 3 !== 0 && D.projetos.length % 2 === 0;
    return el("div", { cls: "grid-3" + (two ? " grid-2" : "") }, D.projetos.map((p) => {
      const card = el("article", { cls: "card project spot tilt" }, [
        el("div", { cls: "project__img" }, [projectVisual(p), el("span", { cls: "project__cat", text: p.categoria || "Projeto" })]),
        el("h3", { text: p.titulo }),
        el("p", { text: p.resumo }),
        techChips(p.tecnologias, 3),
        el("a", { cls: "btn btn--sm project__btn", text: "Detalhes →", attrs: { href: "#/projeto/" + encodeURIComponent(p.slug), "aria-label": "Detalhes de " + p.titulo } }),
      ]);
      card.style.setProperty("--c", p.cor || "#3b82f6");
      return card;
    }));
  }

  /** Cartão de certificado: só dados públicos (sem PDF, que traz CPF). */
  function certCard(c) {
    const meta = [c.horas ? c.horas + " h" : "", c.data || ""].filter(Boolean).join(" · ");
    const foot = el("div", { cls: "cert2__foot" }, [el("span", { cls: "cert2__meta", text: meta })]);
    const thumb = c.imagem
      ? el("button", { cls: "cert2__thumb", attrs: { type: "button", "aria-label": "Ampliar certificado " + c.titulo } }, [
          el("img", { attrs: { src: c.imagem, alt: "Certificado " + c.titulo, loading: "lazy", draggable: "false" } }),
          el("span", { cls: "cert2__zoom", text: "⤢ Ampliar" }),
        ])
      : null;
    if (thumb) thumb.addEventListener("click", () => openLightbox(c));
    return el("article", { cls: "card cert2 spot" }, (thumb ? [thumb] : []).concat([
      el("div", { cls: "cert2__top" }, [
        el("span", { cls: "cert2__type", text: c.tipo || "Certificado" }),
      ]),
      el("h3", { cls: "cert2__title", text: c.titulo }),
      el("p", { cls: "cert2__issuer", text: c.emissor }),
      foot,
    ]));
  }

  /* ---------- Ampliar certificado ---------- */
  let lastFocus = null;
  const lightbox = el("div", { cls: "lightbox", attrs: { role: "dialog", "aria-modal": "true", "aria-label": "Certificado ampliado", hidden: "" } }, [
    el("button", { cls: "lightbox__close", text: "×", attrs: { type: "button", "aria-label": "Fechar" } }),
    el("figure", { cls: "lightbox__fig" }, [el("img", { attrs: { alt: "", draggable: "false" } }), el("figcaption")]),
  ]);
  document.body.appendChild(lightbox);
  const lbImg = lightbox.querySelector("img");
  const lbCap = lightbox.querySelector("figcaption");

  function openLightbox(c) {
    lastFocus = document.activeElement;
    lbImg.src = c.imagem;
    lbImg.alt = "Certificado " + c.titulo;
    lbCap.textContent = c.titulo + " · " + c.emissor;
    lightbox.hidden = false;
    requestAnimationFrame(() => lightbox.classList.add("is-open"));
    document.body.style.overflow = "hidden";
    lightbox.querySelector(".lightbox__close").focus();
  }
  function closeLightbox() {
    lightbox.classList.remove("is-open");
    document.body.style.overflow = "";
    setTimeout(() => { lightbox.hidden = true; }, 250);
    if (lastFocus) lastFocus.focus();
  }
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox || e.target.classList.contains("lightbox__close")) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !lightbox.hidden) closeLightbox();
  });

  function renderCertificados() {
    return el("div", { cls: "grid-3" }, D.certificados.map(certCard));
  }

  function renderConquistas() {
    return el("div", { cls: "grid-3" }, D.conquistas.map((a) =>
      el("div", { cls: "card achv spot" }, [
        el("div", { cls: "achv__icon", text: "★" }),
        el("div", {}, [el("b", { text: a.titulo }), el("p", { cls: "muted small", text: a.descricao })]),
      ])
    ));
  }

  function renderTecnologias() {
    return el("div", { cls: "techs" }, D.tecnologias.map((t) =>
      el("div", { cls: "card tech spot" }, [
        el("img", { attrs: { src: techIcon(t.nome), alt: "", loading: "lazy", width: "40", height: "40" } }),
        el("span", { text: t.nome }),
      ])
    ));
  }

  const TABS = {
    projetos: { render: renderProjetos, list: D.projetos },
    certificados: { render: renderCertificados, list: D.certificados },
    conquistas: { render: renderConquistas, list: D.conquistas },
    tecnologias: { render: renderTecnologias, list: D.tecnologias },
  };

  // contador discreto ao lado de cada aba
  tabsBox.querySelectorAll(".tab").forEach((t) => {
    const n = TABS[t.dataset.tab].list.length;
    if (n) t.appendChild(el("sup", { cls: "tab__count", text: String(n).padStart(2, "0") }));
  });

  // esconde abas sem conteúdo
  const tabs = Array.from(tabsBox.querySelectorAll(".tab")).filter((t) => {
    const keep = TABS[t.dataset.tab].list.length > 0;
    if (!keep) t.remove();
    return keep;
  });

  function movePill(tab) {
    pill.style.width = tab.offsetWidth + "px";
    pill.style.transform = "translateX(" + tab.offsetLeft + "px)";
  }

  function showTab(name) {
    tabs.forEach((t) => {
      const on = t.dataset.tab === name;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", String(on));
      if (on) movePill(t);
    });
    panel.replaceChildren(TABS[name].render());
    document.dispatchEvent(new CustomEvent("panel:render", { detail: panel }));
  }

  tabs.forEach((t) => t.addEventListener("click", () => showTab(t.dataset.tab)));
  window.addEventListener("resize", () => {
    const active = tabs.find((t) => t.classList.contains("is-active"));
    if (active) movePill(active);
  });
  // a fonte muda a largura das abas: reposiciona o indicador quando ela carregar
  document.fonts.ready.then(() => {
    const active = tabs.find((t) => t.classList.contains("is-active"));
    if (active) movePill(active);
  });
  showTab("projetos");

  /* ---------- Detalhe do projeto ---------- */
  const site = document.getElementById("site");
  const detail = document.getElementById("detalhe");

  function renderDetail(p) {
    const chips = p.tecnologias.map((n) => {
      const src = techIcon(n);
      return el("span", { cls: "chip" }, (src ? [el("img", { attrs: { src, alt: "" } })] : []).concat([el("span", { text: n })]));
    });
    const left = el("div", { cls: "detail__info" }, [
      el("span", { cls: "project__cat project__cat--static", text: p.categoria || "Projeto" }),
      el("h1", { text: p.titulo }),
      el("p", { cls: "detail__desc", text: p.descricao }),
      el("h3", { cls: "sub-title mt", text: "</> Tecnologias usadas" }),
      el("div", { cls: "chips" }, chips),
    ]);
    if (p.link) left.appendChild(el("a", { cls: "btn btn--primary mt", text: "Ver no GitHub ↗", attrs: { href: p.link, target: "_blank", rel: "noopener" } }));

    const visual = el("div", { cls: "detail__img tilt" }, [projectVisual(p)]);
    detail.replaceChildren(
      el("div", { cls: "container" }, [
        el("div", { cls: "crumbs" }, [
          el("a", { cls: "btn btn--ghost btn--sm", text: "← Voltar", attrs: { href: "#portfolio" } }),
          el("span", { text: "Projetos ›" }),
          el("b", { text: p.titulo }),
        ]),
        el("div", { cls: "detail__grid" }, [left, visual]),
      ])
    );
    document.dispatchEvent(new CustomEvent("panel:render", { detail: detail }));
  }

  function route() {
    const m = location.hash.match(/^#\/projeto\/(.+)$/);
    const p = m && D.projetos.find((x) => x.slug === decodeURIComponent(m[1]));
    if (p) {
      renderDetail(p);
      site.hidden = true; detail.hidden = false;
      window.scrollTo(0, 0);
      return;
    }
    if (!detail.hidden) {
      detail.hidden = true; site.hidden = false;
      const target = document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView();
      const active = tabs.find((t) => t.classList.contains("is-active"));
      if (active) movePill(active);
    }
  }
  window.addEventListener("hashchange", route);
  route();
})();
