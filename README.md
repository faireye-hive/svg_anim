# Estúdio de Personagens SVG

Editor local de personagens em SVG, feito com HTML, CSS e JavaScript.

## Abrir o estúdio

Abra [index.html](index.html) no navegador. A versão autossuficiente funciona sem instalação e pode ser hospedada no GitHub Pages.

## Girar e personalizar

Em **Giro do rosto**, arraste de −90° a +90° ou use os atalhos de frente, três-quartos e perfil. O controle **Inclinação** é separado. Em **Personalização**, combine formato do rosto, olhos e cabelo; a pose é preservada quando você troca uma peça.

## Retratos manhua

Em **Retratos manhua**, os atalhos **Chanel manhua** e **Princesa manhua** aplicam um rosto novo e um penteado inspirado nas fichas do projeto, sem mudar o ângulo atual. Você pode trocar as cores e editar as mechas no **Editor de desenho**. Os retratos continuam sendo SVG puro e cobrem de −90° a 90°, sem vista de costas nem inclinação vertical.

## Editor de desenho

No topo do estúdio, abra **Editor de desenho** para editar curvas e pontos por parte do personagem. É possível carregar e ajustar uma imagem de referência, desenhar novas linhas e desfazer alterações. Em **Referências de perfil**, escolha o SVG lateral fornecido ou as vistas de 60° e 90°.

O giro ajusta o volume da nuca, a mandíbula e a posição das feições ao longo do movimento. O olho mais distante é ocultado aos poucos. A vista em perfil mantém como base o contorno da referência fornecida; o lado oposto é espelhado. A técnica é inteiramente vetorial em 2D.

## Código modular

O código-fonte e os testes estão em [modular](modular/README.md). Com Node.js 20 ou superior, execute dentro de `modular`:

```sh
npm test
npm run build:pages
npm run check:pages
```

O comando `build:pages` atualiza tanto `modular/dist/index.html` quanto o `index.html` da raiz (GitHub Pages). `check:pages` verifica que ambos correspondem ao código-fonte. Para gerar só as versões dentro de `modular`, use `npm run build`.
