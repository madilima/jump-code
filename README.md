# Torre do Cavaleiro

Protótipo de plataforma vertical com pulo carregado, em Java 17 e libGDX. São seis fases, uma por tela, de baixo
para cima:

| | |
|---|---|
| ![](arte/fase1.png) 1. Floresta em ruínas | ![](arte/fase2.png) 2. Estufa abandonada |
| ![](arte/fase3.png) 3. Catedral do dragão | ![](arte/fase4.png) 4. Torre do relógio |
| ![](arte/fase5.png) 5. Penhascos no céu | ![](arte/fase6.png) 6. Castelo na neve |

    git clone https://github.com/madilima/jump-code.git
    cd jump-code
    ./gradlew run     # joga
    ./gradlew test    # testa a física, se a torre pode ser vencida e se as imagens combinam com o jogo

Precisa do Java 17 ou mais novo. No Windows, use `gradlew.bat` no lugar de `./gradlew`.

Controles: setas ou A/D andam, segurar e soltar ESPAÇO pula, R reinicia, ESC sai.

## Onde mexer

- `src/main/java/torre/Jogador.java`: física. As constantes no topo ajustam o pulo, a gravidade e o quique.
- `src/main/resources/mapas/telaN.txt`: as telas, de baixo para cima, com 40x30 caracteres.
  `#` é bloco, `.` é vazio, `P` é o início e `B` é a bandeira. Para criar mais uma, adicione `tela7.txt`
  e mova a bandeira para lá. Enquanto não tiver pintura, ela aparece com blocos simples.
- `src/main/java/torre/Cavaleiro.java`: qual desenho do personagem aparece em cada momento.
- `src/main/java/torre/Pintura.java`: como o jogo monta e anima o cenário de uma fase. Os comentários explicam cada
  tipo de camada.

## A arte das fases

Cada fase tem um script, de `arte/fase1.mjs` a `arte/fase6.mjs`. Rodar `node arte/fase3.mjs`, por exemplo, pinta a
fase 3 e grava em `src/main/resources/cenario/tela3` as imagens e o `cena.json`, que lista as camadas de trás para a
frente e diz o que se mexe. Precisa do Node, sem instalar mais nada. As cores ficam no topo de cada script, e os
pincéis que todos usam, em `arte/pincel.mjs`.

Também dá para editar os PNGs e o `cena.json` à mão, mas aí não rode mais o script daquela fase: ele grava por cima.

Os scripts leem o mapa, mas a pintura não muda sozinha. Quem mexer em `telaN.txt` precisa rodar o script da fase, e
mover os objetos que ficaram fora do lugar. O teste avisa quando o mapa e a pintura deixam de combinar.

## O personagem

`node arte/cavaleiro.mjs` desenha o cavaleiro e grava `src/main/resources/personagem/cavaleiro.png`, com uma
linha de quadros para cada ação. No script, as cores ficam no topo, o elmo é desenhado com letras em `ELMO` e as
poses ficam na tabela `ACOES`. Aqui também vale escolher: ou o script, ou a edição do PNG à mão.

Uma ação nova, ou com outro número de quadros, precisa entrar também na lista `Acao` de `Cavaleiro.java`. O teste
avisa quando a imagem e a lista não batem.

## O que vem do pixelfx

As cachoeiras das fases 1 e 5 e o esqueleto que articula as poses do cavaleiro são do
[pixelfx](https://github.com/madilima/pixelfx), de licença MIT. A parte usada está em `arte/pixelfx`, sem alterações e
com a licença.
