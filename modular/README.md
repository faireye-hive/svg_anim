# Estúdio de Personagens SVG

Editor local em HTML, CSS e JavaScript puro. Não usa serviços externos nem exige instalação para abrir a interface.

## Abrir

- **Versão autossuficiente** — abra `dist/index.html` diretamente no navegador.
- **Versão modular** — abra `index.html`, mantendo a pasta `src` ao lado.

O estado inicial usa cabelo longo `#414b85`, olhos `#555555`, pele `#f7f6f2`, expressão triste e olhos abertos. O botão de restaurar volta a esse estado.

## Controles

Combine formatos de rosto, olhos, penteados e expressões. As cores podem ser ajustadas pela paleta ou pelo código hexadecimal. É possível fechar os olhos, piscar uma vez ou ativar a piscada automática. A piscada temporária não altera o JSON exportado. A piscada automática é uma preferência da interface e não é salva no JSON.

**Exportar SVG** baixa um SVG vetorial independente. **Copiar JSON** copia o estado atual. Se o navegador bloquear a área de transferência, o editor oferece o texto selecionável. **Carregar JSON** restaura uma configuração de arquivo. Os campos ausentes são preenchidos com os valores iniciais. Cores devem ter seis dígitos hexadecimais.

## Personagem modular da ficha

O registro de `src/characters/ficha/catalog.js` compõe o personagem com arquivos individuais em `src/characters/ficha/poses/frontal/`. Cada arquivo contém curvas numeradas por tom para uma parte: cabelo de trás, pescoço, orelhas, rosto, olhos, sobrancelhas, nariz, boca ou cabelo frontal. As peças são editáveis no mesmo editor. A pequena margem de sobreposição usa mesclagem escurecer para não deixar filetes claros nas junções do traço. Não há PNG embutido.

O valor `characterPreset: "ficha-frente"` no JSON isola as edições dessa pose das do clássico. Configurações antigas sem esse campo serão abertas como clássico. A ficha por enquanto tem só 0°; os outros ângulos devem entrar como novos desenhos por peça, não por deformação desta imagem.

## Origem dos desenhos

O contorno do rosto, os traços originais dos olhos abertos, das orelhas, do nariz, das sobrancelhas e da boca triste vieram do SVG fornecido na conversa. O cabelo longo usa as curvas apresentadas na resposta anterior. O histórico não trazia as curvas dos cabelos curto e preso nem das expressões feliz e brava. Essas partes foram desenhadas para esta versão. As camadas de acabamento acrescentam detalhes aos contornos originais.

## Arquitetura

- `src/core.js` valida o estado, registra componentes, ordena as camadas e gera o SVG.
- `src/components/base.js` contém pescoço, orelhas, rosto e nariz.
- `src/components/eyes.js` contém os olhos abertos e fechados.
- `src/components/expression.js` contém sobrancelhas e boca.
- `src/components/hair/` contém a biblioteca de penteados.
- `src/components/finish.js` contém os detalhes de acabamento.
- `src/ui.js` conecta os controles à interface.
- `src/template.html` e `src/style.css` definem a interface.

Todos os componentes usam o mesmo `viewBox="0 0 400 500"`. Para adicionar um componente, registre uma função com `SVGCharacter.register(id, camada, renderer)` antes da inicialização da interface. O renderer recebe o estado validado e retorna apenas marcação SVG local confiável. Novas opções de estado também exigem atualizar a validação e os controles.

## Regerar e testar

Com Node.js 20 ou superior, execute:

```sh
npm test
npm run build:pages
npm run check:pages
```

O build recria `index.html` e `dist/index.html` sem instalar pacotes. A opção `build:pages` atualiza também a página na raiz do repositório. Os testes verificam as combinações, referências do SVG, validação, cores, estado e piscadas. O teste da interface simula o DOM e os eventos. O perfil e as ferramentas de desenho também foram conferidos no navegador.

## Biblioteca de cabelos

21 opções incluindo Hime em degraus, Ondas ao ombro e Sem cabelo, com silhuetas independentes, mechas vetoriais, gradientes e detalhes. Ative o movimento suave no editor para animar as mechas soltas, rabo de cavalo, maria-chiquinha e trança. Penteados curtos ou presos próximos à cabeça têm estrutura estática. O estado hairMotion é salvo no JSON e o SVG exportado contém a animação quando ativada.

## Anatomia facial
O módulo anatomy.js contém 12 formatos de rosto, 9 narizes, 7 estilos de orelha e 9 estilos de sobrancelha incluindo os originais. Há 9 formatos de olhos, entre eles tareme, alongado de raposa, pálpebra pesada e redondo de íris grande. Cada novo rosto possui pescoço e posições faciais compatíveis.

## Bocas e fala

14 modelos de boca, incluindo a original. As opções têm formas de lábios próprias e reagem à expressão facial. Nove poses de fala são interpoladas durante a simulação. Selecione um arquivo de áudio local para animar a boca durante a reprodução. O analisador Web Audio estima a abertura a partir da intensidade e do espectro; não realiza reconhecimento fonético nem alinhamento de transcrição. A animação com áudio usa o navegador e o áudio não é incorporado ao SVG. O SVG exporta a configuração estática selecionada.

## Tronco e vestuário
O componente wardrobe.js fornece 8 tipos de corpo, 6 opções de pescoço e 13 peças de roupa além da opção sem roupa. As peças se ajustam à largura dos ombros, base do pescoço e comprimento do tronco. As cores de roupa e detalhes são editáveis. O enquadramento expandido é ativado automaticamente com as novas opções, e o SVG original permanece idêntico quando elas estão desativadas.


## Posicionamento da cabeça

Os controles da área de prévia permitem girar a cabeça de -90° a 90°, selecionar diretamente as vistas frontal, de três quartos e perfil, e inclinar o pescoço até 15° para cada lado. O módulo perspective.js interpola a geometria do rosto e reposiciona os olhos, orelhas, sobrancelhas, nariz e boca. Os cabelos têm silhuetas laterais adaptadas para os ângulos mais fortes. O mecanismo é inteiramente vetorial em duas dimensões; as poses laterais são interpretações ilustradas, com transição entre os desenhos de cabelo frontal e de perfil. Os ângulos são preservados na configuração JSON e na exportação SVG, e arquivos antigos continuam com os ângulos em zero.

### Referências de desenho

- Stan Prokopenko, [How to Draw the Head from Any Angle](https://www.proko.com/course-lesson/how-to-draw-the-head-from-any-angle) e [Side View](https://www.proko.com/course-lesson/how-to-draw-the-head-side-view), construção dos volumes e relações entre sobrancelha, nariz, mandíbula e orelha.
- Reichel_Ilustra, [Learn to Draw Any Face in Profile](https://tips.clip-studio.com/en-us/articles/11972), anatomia simplificada para perfil de mangá, variações de mandíbula e olho lateral.
- SableBagel_, [Drawing Faces in Different Angles](https://tips.clip-studio.com/en-us/articles/7494), redução visual dos traços distantes na vista de três quartos.
- 3D.sk, [referências fotográficas humanas](https://www.3d.sk/page/human-photo-reference), fotografias de múltiplos ângulos para estudo de proporções.

As referências foram usadas como guia de construção. Nenhuma fotografia ou desenho de terceiros é incorporado aos SVGs.


## Editor de desenho

Abra o botão **Editor de desenho** no topo do estúdio. A área separada permite escolher rosto, olhos, sobrancelhas, nariz, boca, orelhas, cabelo, pescoço, ombros e tronco ou roupas.

- Escolha uma imagem local para usar como referência. Ajuste tamanho, posição e visibilidade. É possível ocultar o personagem para traçar sobre a referência.
- Selecione uma linha existente na lista ou clique nela. Arraste os pontos brancos e as alças azuis para ajustar as curvas. Use **Inserir ponto** e **Excluir ponto** para alterar os pontos.
- Em **Desenhar**, clique para criar pontos. Arraste ao criar um ponto para definir uma curva. Clique no primeiro ponto para fechar, ou use **Concluir linha**. Enter conclui e Esc cancela.
- Use o zoom e **Mover tela** para detalhes. **Desfazer** e **Refazer** recuperam as alterações da sessão.
- Os ajustes são associados à parte, ao modelo e ao giro selecionados. O contorno original do pescoço e dos ombros pode ser compartilhado. Novas linhas são adicionadas à parte escolhida.
- As edições entram na prévia e na exportação SVG. **Salvar projeto JSON** guarda as edições e a configuração. Carregue o JSON pelo estúdio para recuperá-las. O navegador tenta guardar um rascunho local, quando permitido. A imagem de referência permanece apenas na sessão e não é incluída no SVG ou no JSON.

Os módulos do editor estão em `src/vector-model.js`, `src/vector-geometry.js`, `src/vector-editor.js` e `src/vector-panel.html`.

## Perfil desenhado pelo usuário

O arquivo `references/perfil-usuario.svg` conserva o desenho fornecido. O contorno do perfil é uma adaptação dessas curvas. O lado oposto é espelhado. O movimento interpola volumes e feições em 2D, sem substituir o desenho inteiro ao passar por 60°.

No **Editor de desenho**, use **Referências de perfil** para carregar seu SVG ou a folha nos ângulos de 60° e 90°. É possível espelhar e ajustar a referência antes de editar as linhas.

Para reconstruir os dados vetoriais a partir do SVG fornecido, execute `node scripts/import-user-profile.cjs` e depois `npm run build`. O importador foi preparado para a estrutura do arquivo fornecido.
