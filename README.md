# Estúdio de Personagens SVG

Editor local de personagens em SVG, feito com HTML, CSS e JavaScript.

## Abrir o estúdio

Abra [index.html](index.html) no navegador. A versão autossuficiente funciona sem instalação e pode ser hospedada no GitHub Pages.

## Editor de desenho

No topo do estúdio, abra **Editor de desenho** para editar curvas e pontos por parte do personagem. É possível carregar e ajustar uma imagem de referência, desenhar novas linhas e desfazer alterações. Em **Referências de perfil**, escolha o SVG lateral fornecido ou as vistas de 60° e 90°.

O perfil usa as curvas do desenho fornecido em 90°. O lado oposto é espelhado e os ângulos intermediários são interpolados em 2D.

## Código modular

O código-fonte e os testes estão em [modular](modular/README.md). Com Node.js 20 ou superior, execute dentro de `modular`:

```sh
npm test
npm run build
```

A versão autossuficiente gerada fica em `modular/dist/index.html`. Para atualizar também a página inicial após uma alteração, copie esse arquivo para `index.html` na raiz.
