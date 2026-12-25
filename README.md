# Torre do Cavaleiro

Plataforma vertical com pulo carregado, em Java 17 e libGDX. São dois mundos de dez fases, uma por tela, de baixo para
cima. Chefes guardam o caminho, e quem quer passar resolve um problema de código.

## Mundo 1

| | | |
|---|---|---|
| ![](arte/fase1-1.png) 1-1. Floresta em Ruínas | ![](arte/fase1-2.png) 1-2. Estufa Abandonada | ![](arte/fase1-3.png) 1-3. Catedral do Dragão |
| ![](arte/fase1-4.png) 1-4. Torre do Relógio | ![](arte/fase1-5.png) 1-5. Penhascos no Céu | ![](arte/fase1-6.png) 1-6. Castelo na Neve |
| ![](arte/fase1-7.png) 1-7. Ponte do Crepúsculo | ![](arte/fase1-8.png) 1-8. Porto das Nuvens | ![](arte/fase1-9.png) 1-9. Castelo do Rei Recursivo |
| ![](arte/fase1-10.png) 1-10. Ninho da Hidra |  |  |

## Mundo 2

| | | |
|---|---|---|
| ![](arte/fase2-1.png) 2-1. Floresta Rubra | ![](arte/fase2-2.png) 2-2. Bosque do Vulto | ![](arte/fase2-3.png) 2-3. Mata em Brasas |
| ![](arte/fase2-4.png) 2-4. Pântano das Ruínas | ![](arte/fase2-5.png) 2-5. Cemitério na Névoa | ![](arte/fase2-6.png) 2-6. Castelo das Lanternas |
| ![](arte/fase2-7.png) 2-7. Vila dos Telhados | ![](arte/fase2-8.png) 2-8. Colina dos Corvos | ![](arte/fase2-9.png) 2-9. Farol da Lua |
| ![](arte/fase2-10.png) 2-10. Observatório das Estrelas |  |  |

## Como jogar

    git clone https://github.com/madilima/jump-code.git
    cd jump-code
    ./gradlew run                 # joga
    ./gradlew run --args="2-1"    # começa por uma fase, com os chefes de antes já vencidos
    ./gradlew test                # testa a física, os mapas, os duelos e se as imagens combinam com o jogo

Precisa do Java 17 ou mais novo. No Windows, use `gradlew.bat` no lugar de `./gradlew`.

| Tecla | O que faz |
|---|---|
| Setas ou A e D | andam |
| ESPAÇO | segure para carregar o pulo e solte com a direção apertada |
| M ou TAB | abre e fecha o mapa |
| R, duas vezes | recomeça do zero |
| ESC, duas vezes | fecha o jogo |

No ar não há controle, e quem cai só para quando bate em alguma coisa, mesmo que seja várias fases abaixo.

## Chefes, mapa e salas secretas

| ![](arte/chefe.png) | ![](arte/duelo.png) |
|---|---|

**Chefes.** Há um a cada três fases, e mais um guardando o portal no alto do mundo 1.

| Fase | Chefe | Os problemas são sobre |
|---|---|---|
| 1-3 | Gárgula Nula | o básico e os valores vazios |
| 1-6 | Rainha Deadlock | grupos, junções e filtros |
| 1-9 | Rei Recursivo | recursão e contas acumuladas |
| 1-10 | Hidra do Legado | código antigo e dados sujos |
| 2-3 | Aranha Assíncrona | esperas e séries no tempo |
| 2-6 | Raposa Regex | textos e padrões |
| 2-9 | Kraken Concorrente | cadeados, disputas e empates |

Escolha uma arma, que é a linguagem do problema: Java, SQL, Python (pandas e numpy) ou R. Um acerto vence o chefe, menos
a hidra: ela tem três cabeças, e cada uma só cai com uma arma diferente. Cada erro custa uma das três vidas e mostra a
resposta com a explicação. Sem vidas, o cavaleiro é arremessado e precisa subir de novo. Chefe vencido não volta.

**Portal.** Vencida a hidra, o portal atrás dela se abre e leva à fase 2-1. A bandeira fica no alto do mundo 2.

**Mapa.** Tem uma página para cada mundo e mostra as fases, onde você está e que chefes ainda guardam o caminho. As
setas para cima e para baixo percorrem a torre, e as dos lados viram a página depois que você passa pelo portal.

![](arte/mapa.png)

**Salas secretas.** São três em cada mundo, fora do caminho principal. O mapa mostra ao lado de que fase cada uma fica e
dá uma pista da entrada. Cada sala guarda um pergaminho, que vale uma dica contra um chefe: no duelo, aperte TAB.

## Onde mexer

- `src/main/java/torre/Jogador.java`: física. As constantes no topo ajustam o pulo, a gravidade, o quique e quanto do
  corpo precisa estar em cima de um bloco para o cavaleiro não escorregar da quina.
- `src/main/resources/mapas`: as fases, com 40x30 caracteres. `1-3.txt` é a terceira do mundo 1. `#` é bloco, `.` é
  vazio, `P` é o início, `B` é a bandeira, `O` é o portal, `C` é um chefe (de pé na plataforma que ele guarda) e `S` é
  um pergaminho.
- `src/main/java/torre/Duelo.java`: as regras do encontro com um chefe, como o número de vidas.
- `src/main/java/torre/Chefe.java`: nome, falas, lugar e quantos acertos derrubam cada chefe.
- `src/main/java/torre/Cavaleiro.java`: qual desenho do personagem aparece em cada momento.
- `src/main/java/torre/Pintura.java`: como o jogo monta e anima o cenário. Os comentários explicam cada tipo de camada.

**Mais uma fase:** crie `2-11.txt` e mova a bandeira para lá. Enquanto não tiver pintura, ela aparece com blocos
simples. Os testes cobram um chefe a cada três fases e que não dê para passar sem vencê-lo.

**Mais uma sala secreta:** crie `2-4-direita.txt` ou `2-4-esquerda.txt`, por exemplo. A passagem fica onde a coluna da
sala que encosta na fase não tem bloco. A pista do mapa é o campo `pista` do `cena.json` da sala.

**Mais um mundo:** crie as fases a partir de `3-1.txt` e, na última do mundo 2, troque a bandeira por um portal e ponha
um chefe.

**Mais um chefe:** acrescente-o em `Chefe.java`, na ordem em que aparece, e escreva os problemas do nível dele. O número
de níveis fica em `Desafios.java`.

## Os problemas dos chefes

Ficam em `src/main/resources/desafios`, um arquivo por linguagem. O primeiro chefe usa os de nível 1, o segundo, os de
nível 2, e assim até o sétimo. São três por nível em cada linguagem. Para criar um, copie um que já existe e troque:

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
| `fase1-3.mjs`, `fase2-5-direita.mjs` e os outros `fase` | o cenário da fase ou da sala, em `cenario/1-3`, por exemplo |
| `cavaleiro.mjs` | o personagem, com uma linha de quadros para cada ação |
| `chefes.mjs` e `chefes-mundo2.mjs` | os chefes de cada mundo |
| `icones.mjs` | os ícones, o papel do mapa de cada mundo e o portal |
| `fonte.mjs` | as letras |

Rodar `node arte/fase1-3.mjs`, por exemplo, pinta a fase 1-3 e grava as imagens e o `cena.json`, que lista as camadas de
trás para a frente e diz o que se mexe. As cores ficam no topo de cada script. Os pincéis que todos usam ficam em
`pincel.mjs`; os das árvores do mundo 2, em `mata.mjs`; e os dos chefes, em `escultura.mjs`.

Também dá para editar os PNGs e o `cena.json` à mão, mas aí não rode mais o script correspondente: ele grava por cima.

Os scripts leem o mapa, mas a pintura não muda sozinha. Quem mexer no `.txt` de uma fase precisa rodar o script dela, e
mover os objetos que ficaram fora do lugar. O teste avisa quando o mapa e a pintura deixam de combinar.

No script do cavaleiro, o elmo é desenhado com letras em `ELMO` e as poses ficam na tabela `ACOES`. Uma ação nova, ou
com outro número de quadros, precisa entrar também na lista `Acao` de `Cavaleiro.java`.

## O que vem do pixelfx

As cachoeiras das fases 1-1 e 1-5 e o esqueleto que articula as poses do cavaleiro são do
[pixelfx](https://github.com/madilima/pixelfx), de licença MIT. A parte usada está em `arte/pixelfx`, sem alterações e
com a licença.
