# Portfólio · Caio Bazzo Melo

Site pessoal de portfólio: projetos, certificados, tecnologias e contato.
Feito em HTML, CSS e JavaScript puros, sem frameworks e sem etapa de build.

## Destaques

- Crachá pendurado em um cordão com física (dá para puxar, arremessar e virar com dois cliques).
- Menu em vidro líquido que refrata o conteúdo que passa por baixo (Chrome e Edge).
- Lente de terminal na foto do "Sobre": código rodando onde o mouse ou o dedo passa.
- Céu estrelado em canvas com constelações perto do cursor e nebulosas animadas.
- Detalhes escondidos para quem explora (aperte `?` para uma dica).
- Respeita "reduzir movimento" do sistema e funciona no celular.

## Como rodar no computador

Qualquer servidor estático serve. Com Python:

```bash
python -m http.server 8000
```

Depois abra `http://localhost:8000`.

## Onde mudar o conteúdo

Todos os textos, links, projetos e certificados ficam em `js/data.js`.

## Estrutura

```
index.html        página única
css/              estilos (style → sections → motion → refine)
js/data.js        conteúdo do site
js/ui.js          textos, fotos, redes e faixa de tecnologias
js/effects.js     carregamento, estrelas, digitação, revelação ao rolar
js/badge.js       física do crachá
js/code-lens.js   lente de terminal na foto
js/glass.js       vidro líquido do menu
js/portfolio.js   abas e página de detalhe dos projetos
js/motion.js      animações de interface e gota do menu
js/easter.js      detalhes escondidos
img/              foto, logos dos projetos e certificados
```
