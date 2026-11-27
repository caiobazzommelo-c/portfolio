/*
 * ============================================================
 *  EDITE AQUI: todo o conteúdo do portfólio fica neste arquivo.
 *  Imagens: coloque na pasta img/ e escreva o caminho,
 *  por exemplo  imagem: "img/projetos/meu-projeto.png".  Com "" o site
 *  desenha uma tela de exemplo na cor do projeto.
 *  Listas vazias ([]) escondem a aba e o contador correspondentes.
 * ============================================================
 */
window.PORTFOLIO = {
  nome: "Caio Bazzo Melo",
  primeiroNome: "Caio",
  marca: "CaioBazzo.dev",
  cargo: "Desenvolvedor de Sistemas",
  foto: "img/caio.jpg",
  fotoPosicao: "50% 22%", // qual parte da foto aparece no recorte

  papeis: [
    "Desenvolvedor Web",
    "Sistemas com Python e Node.js",
    "Automação e bots com Python",
  ],

  bio:
    "Estudante do curso Técnico em Desenvolvimento de Sistemas do SENAI, com participação " +
    "no Mundo SENAI. Desenvolvo sites e sistemas pensando em quem vai usar: interfaces " +
    "claras, código organizado e tudo funcionando de ponta a ponta.",

  sobre: [
    "Sou <strong>Desenvolvedor de Sistemas</strong> em formação pelo curso Técnico em " +
      "Desenvolvimento de Sistemas do SENAI, com foco em <strong>desenvolvimento web full stack</strong>, " +
      "<strong>banco de dados</strong> e <strong>automação de processos</strong>. Atuo do levantamento " +
      "de requisitos à entrega, aplicando boas práticas de código, versionamento com Git e atenção à " +
      "segurança e à <strong>LGPD</strong>.",
    "Tenho experiência prática com <strong>projeto para cliente real</strong>, <strong>trabalho em " +
      "equipe</strong> e desenvolvimento de bots em Python, além de formação complementar em " +
      "<strong>Inteligência Artificial</strong> e participação no Grand Prix SENAI de Inovação. Sou " +
      "proativo, aprendo rápido e busco uma oportunidade de <strong>estágio ou vaga júnior</strong> " +
      "para gerar resultado e crescer na área de tecnologia.",
  ],

  cracha: {
    titulo: "DEVELOPER",
    etiqueta: "DEV",
    lateral: "DESENV. DE SISTEMAS",
  },

  redes: [
    { tipo: "github", nome: "GitHub", usuario: "caiobazzommelo-c", url: "https://github.com/caiobazzommelo-c" },
    { tipo: "linkedin", nome: "LinkedIn", usuario: "Caio Bazzo", url: "https://www.linkedin.com/in/caio-bazzo-954aa1419/" },
    { tipo: "instagram", nome: "Instagram", usuario: "@caiobazzen", url: "https://www.instagram.com/caiobazzen/" },
    { tipo: "tiktok", nome: "TikTok", usuario: "@bazzen.cain", url: "https://www.tiktok.com/@bazzen.cain" },
  ],

  // Seções de formação e experiência foram retiradas da página.
  educacao: [],
  experiencia: [],

  // cor: tom usado na tela de exemplo do projeto
  projetos: [
    {
      slug: "site-loja-celulares",
      titulo: "Site Prime Cell",
      resumo: "Site-vitrine com painel administrativo para uma loja de celulares.",
      descricao:
        "Site feito para um cliente real: vitrine de produtos e serviços, com painel para " +
        "a própria loja atualizar o conteúdo.",
      tecnologias: ["Python", "SQLite", "HTML5", "CSS3", "JavaScript"],
      categoria: "Cliente real", cor: "#84cc16", imagem: "img/projetos/primecell.png", logo: true, link: "",
    },
    {
      slug: "sistema-6s",
      titulo: "Sistema 6S",
      resumo: "Sistema web para gestão da metodologia 6S, feito em equipe.",
      descricao:
        "Sistema web local para acompanhar a metodologia 6S, desenvolvido em equipe no curso técnico do SENAI.",
      tecnologias: ["Python", "SQLite", "HTML5", "CSS3"],
      categoria: "Equipe SENAI", cor: "#1d4ed8", imagem: "img/projetos/sistema-6s.png", logo: true, link: "",
    },
    {
      slug: "bot-telegram",
      titulo: "Bot de Tarefas no Telegram",
      resumo: "Bot que organiza tarefas e envia lembretes pelo chat.",
      descricao:
        "Bot de Telegram para criar, listar e concluir tarefas pelo chat, com lembretes agendados e testes automatizados.",
      tecnologias: ["Python", "SQLite"],
      categoria: "Código aberto", cor: "#0ea5e9", imagem: "",
      link: "https://github.com/caiobazzommelo-c/bot-telegram",
    },
  ],

  // Imagens geradas a partir dos PDFs com CPF e data de nascimento cobertos.
  certificados: [
    { titulo: "Grand Prix SENAI de Inovação", imagem: "img/certs/grand-prix.png", emissor: "SENAI", tipo: "Participação", horas: 20, data: "Abr 2026",
      link: "https://grandprix.decocms.com/certificate/2a6213c7-8130-4519-ba50-53a953515044" },
    { titulo: "IA na Prática: Ferramentas de IA e sua Utilização Prática", imagem: "img/certs/ia-ferramentas.jpg", emissor: "SENAI/SC · LAB 365", tipo: "Curso", horas: 15, data: "Ago 2026", link: "" },
    { titulo: "IA na Prática: Aplicabilidades Éticas e Responsáveis", imagem: "img/certs/ia-etica.jpg", emissor: "SENAI/SC · LAB 365", tipo: "Curso", horas: 8, data: "Ago 2026", link: "" },
    { titulo: "IA para Vendas", imagem: "img/certs/ia-vendas.jpg", emissor: "Programa SCTEC", tipo: "Curso", horas: 2, data: "Ago 2026", link: "" },
    { titulo: "IA para Educação", imagem: "img/certs/ia-educacao.jpg", emissor: "Programa SCTEC", tipo: "Curso", horas: 2, data: "Ago 2026", link: "" },
    { titulo: "IA para Recursos Humanos", imagem: "img/certs/ia-rh.jpg", emissor: "Programa SCTEC", tipo: "Curso", horas: 2, data: "Ago 2026", link: "" },
  ],
  conquistas: [],     // ex.: { titulo: "Prêmio X", descricao: "2026" }

  // Ícones: nome no repositório devicon (https://devicon.dev)
  tecnologias: [
    { nome: "HTML5", icone: "html5/html5-original" },
    { nome: "CSS3", icone: "css3/css3-original" },
    { nome: "JavaScript", icone: "javascript/javascript-original" },
    { nome: "Node.js", icone: "nodejs/nodejs-original" },
    { nome: "Python", icone: "python/python-original" },
    { nome: "SQLite", icone: "sqlite/sqlite-original" },
    { nome: "C++", icone: "cplusplus/cplusplus-original" },
    { nome: "Git", icone: "git/git-original" },
    { nome: "GitHub", icone: "github/github-original" },
  ],
};
