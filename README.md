# Torre do Cavaleiro

Plataforma vertical com pulo carregado, em Java 17 e libGDX. São nove fases, uma por tela, de baixo para cima. A cada
três, um chefe guarda o caminho, e quem quer passar resolve um problema de código.

| | | |
|---|---|---|
| ![](arte/fase1.png) 1. Floresta em Ruínas | ![](arte/fase2.png) 2. Estufa Abandonada | ![](arte/fase3.png) 3. Catedral do Dragão |
| ![](arte/fase4.png) 4. Torre do Relógio | ![](arte/fase5.png) 5. Penhascos no Céu | ![](arte/fase6.png) 6. Castelo na Neve |
| ![](arte/fase7.png) 7. Ponte do Crepúsculo | ![](arte/fase8.png) 8. Porto das Nuvens | ![](arte/fase9.png) 9. Castelo do Rei Recursivo |

    git clone https://github.com/madilima/jump-code.git
    cd jump-code
    ./gradlew run     # joga
    ./gradlew test    # testa a física, a torre, os duelos e se as imagens combinam com o jogo

Precisa do Java 17 ou mais novo. No Windows, use `gradlew.bat` no lugar de `./gradlew`.

| Tecla | O que faz |
|---|---|
| Setas ou A e D | andam |
| ESPAÇO | segure para carregar o pulo e solte com a direção apertada |
| M ou TAB | abre e fecha o mapa |
| R, duas vezes | recomeça do zero |
| ESC, duas vezes | fecha o jogo |

## Chefes, mapa e salas secretas

![](arte/chefe.png)

**Chefes.** A Gárgula Nula, a Rainha Deadlock e o Rei Recursivo esperam nas fases 3, 6 e 9. Escolha uma arma, que é a
linguagem do problema: Java, SQL, Python (pandas e numpy) ou R. Um acerto abre o caminho. Cada erro custa uma das três
vidas e mostra a resposta com a explicação. Sem vidas, o cavaleiro é arremessado e precisa subir de novo. Chefe
vencido não volta.

**Mapa.** Mostra a torre inteira, onde você está e que chefes ainda guardam o caminho.

![](arte/mapa.png)

**Salas secretas.** São três, fora do caminho principal. O mapa mostra ao lado de que fase cada uma fica e dá uma pista
da entrada. Cada sala guarda um pergaminho, que vale uma dica contra um chefe: no duelo, aperte TAB.

## Onde mexer

- `src/main/java/torre/Jogador.java`: física. As constantes no topo ajustam o pulo, a gravidade e o quique.
- `src/main/resources/mapas/telaN.txt`: as fases, com 40x30 caracteres. `#` é bloco, `.` é vazio, `P` é o início, `B` é
  a bandeira, `C` é um chefe (de pé na plataforma que ele guarda) e `S` é um pergaminho.
- `src/main/java/torre/Duelo.java`: as regras do encontro com um chefe, como o número de vidas.
- `src/main/java/torre/Chefe.java`: nome, falas e lugar de cada chefe.
- `src/main/java/torre/Cavaleiro.java`: qual desenho do personagem aparece em cada momento.
- `src/main/java/torre/Pintura.java`: como o jogo monta e anima o cenário. Os comentários explicam cada tipo de camada.

**Mais uma fase:** crie `tela10.txt` e mova a bandeira para lá. Enquanto não tiver pintura, ela aparece com blocos
simples. Os testes cobram um chefe a cada três fases e que não dê para passar sem vencê-lo.

**Mais uma sala secreta:** crie `telaN-direita.txt` ou `telaN-esquerda.txt`. A passagem fica onde a coluna da sala que
encosta na fase não tem bloco. A pista do mapa é o campo `pista` do `cena.json` da sala.

## Os problemas dos chefes

Ficam em `src/main/resources/desafios`, um arquivo por linguagem. O primeiro chefe usa os de nível 1; o segundo, os de
nível 2; o terceiro, os de nível 3. Para criar um, copie um que já existe e troque:

- `pergunta`, `dica` e `explicacao`: os textos.
- `codigo`: as linhas do código, com `____` no lugar do que falta. Sem lacuna, a pergunta é o que aparece na tela.
- `respostas`: tudo o que vale como certo. A primeira é a que o jogo mostra depois de um erro. Espaços, aspas e os
  parênteses de uma chamada não fazem diferença, e em SQL as maiúsculas também não.
- `prova`: `saida` é o que o programa completo mostra, e `modelo` é o que falta em volta do código para ele rodar, com
  `@@` no lugar do código.

Depois rode `node desafios/confere.mjs`, que executa cada resposta na linguagem de verdade e compara a saída. Ele usa
`java`, `sqlite3`, `python3` com pandas e `Rscript` com dplyr e ggplot2, e avisa o que pulou por não estar instalado.
O `./gradlew test` confere se o texto cabe na tela.

## A arte

Tudo é desenhado por scripts em `arte`, que precisam do Node, sem instalar mais nada:

| Script | O que grava em `src/main/resources` |
|---|---|
| `faseN.mjs`, `faseN-direita.mjs`, `faseN-esquerda.mjs` | o cenário da fase ou da sala, em `cenario/telaN` |
| `cavaleiro.mjs` | o personagem, com uma linha de quadros para cada ação |
| `chefes.mjs` | os três chefes |
| `icones.mjs` | os ícones e o papel do mapa |
| `fonte.mjs` | as letras |

Rodar `node arte/fase3.mjs`, por exemplo, pinta a fase 3 e grava as imagens e o `cena.json`, que lista as camadas de
trás para a frente e diz o que se mexe. As cores ficam no topo de cada script, e os pincéis que todos usam, em
`arte/pincel.mjs`.

Também dá para editar os PNGs e o `cena.json` à mão, mas aí não rode mais o script correspondente: ele grava por cima.

Os scripts leem o mapa, mas a pintura não muda sozinha. Quem mexer em `telaN.txt` precisa rodar o script da fase, e
mover os objetos que ficaram fora do lugar. O teste avisa quando o mapa e a pintura deixam de combinar.

No script do cavaleiro, o elmo é desenhado com letras em `ELMO` e as poses ficam na tabela `ACOES`. Uma ação nova, ou
com outro número de quadros, precisa entrar também na lista `Acao` de `Cavaleiro.java`.

## O que vem do pixelfx

As cachoeiras das fases 1 e 5 e o esqueleto que articula as poses do cavaleiro são do
[pixelfx](https://github.com/madilima/pixelfx), de licença MIT. A parte usada está em `arte/pixelfx`, sem alterações e
com a licença.
