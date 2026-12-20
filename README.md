# Estúdio de Personagens SVG

Editor local de personagens em SVG, feito com HTML, CSS e JavaScript.

## Abrir o estúdio

Abra [index.html](index.html) no navegador. A versão autossuficiente funciona sem instalação e pode ser hospedada no GitHub Pages.

## Girar e personalizar

Em **Giro do rosto**, arraste de −90° a +90° ou use os atalhos de frente, três-quartos e perfil. O controle **Inclinação** é separado. Em **Personalização**, combine formato do rosto, olhos e cabelo; a pose é preservada quando você troca uma peça.

## Peças da ficha

Em **Modelos**, cada seletor tem sua própria opção da ficha: contorno de rosto, olhos, boca, nariz, orelhas, sobrancelhas e pescoço. O **Chanel com franja · ficha** fica entre os penteados, com camadas dianteira e traseira. Combine qualquer peça com os modelos anteriores, sem trocar o personagem inteiro. As curvas remasterizadas usam a mesma área de desenho do estúdio e são editáveis em **Editor de desenho**. Os [nove arquivos SVG](modular/assets/ficha/frontal/) mantêm a mesma origem e podem ser abertos separadamente.

As peças da ficha têm arte própria nas vistas **Frente** e **30° E.**. Use o atalho de pose **30° E.** para ver a vista aprovada olhando à esquerda. A vista de 30° usa o [SVG fornecido](modular/assets/ficha/esquerda30/personagem-anime-cabeca-modular.svg) com o traço original preservado. Camadas de preenchimento separadas usam as mesmas cores de cabelo, íris e pele da vista frontal. As peças ficam nos seletores existentes. O arquivo traz o cabelo em uma única camada e deixa o nariz sem traço; essas escolhas são preservadas. Nos outros ângulos, o estúdio usa os modelos existentes sem perder suas escolhas. A vista de 30° não é espelhada, para não inverter a franja; os olhos da ficha agora piscam e movem a íris sem trocar de desenho. Expressões sem desenho próprio ainda usam os movimentos existentes. A visualização anterior em modo de personagem foi removida; ao importar seu JSON antigo, o estúdio seleciona as peças equivalentes.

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
