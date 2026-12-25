# Torre do Cavaleiro

Plataforma vertical com pulo carregado, em Java 17 e libGDX. São três mundos de dez fases, uma por tela, de baixo
para cima. Inimigos rondam as plataformas, e chefes guardam o caminho: quem quer passar resolve um problema de código.
A partir do mundo 2, um gatinho ou um cachorro sobe junto.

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

## Mundo 3

| | | |
|---|---|---|
| ![](arte/fase3-1.png) 3-1. Gruta dos Cristais | ![](arte/fase3-2.png) 3-2. Aqueduto dos Afogados | ![](arte/fase3-3.png) 3-3. Trono da Sombra |
| ![](arte/fase3-4.png) 3-4. Vale dos Cogumelos | ![](arte/fase3-5.png) 3-5. Mata Carmesim | ![](arte/fase3-6.png) 3-6. Campo dos Lírios |
| ![](arte/fase3-7.png) 3-7. Lago dos Balões | ![](arte/fase3-8.png) 3-8. Ilhas Suspensas | ![](arte/fase3-9.png) 3-9. Redemoinho de Estrelas |
| ![](arte/fase3-10.png) 3-10. Onde o Sol Gira |  |  |

## Como jogar

    git clone https://github.com/madilima/jump-code.git
    cd jump-code
    ./gradlew run                 # joga
    ./gradlew run --args="2-1"    # começa por uma fase, com os chefes de antes já vencidos
    ./gradlew test                # testa a física, a luta, os mapas, os duelos e se as imagens combinam com o jogo

Precisa do Java 17 ou mais novo. No Windows, use `gradlew.bat` no lugar de `./gradlew`.

| Tecla | O que faz |
|---|---|
| Setas ou A e D | andam |
| ESPAÇO | segure para carregar o pulo e solte com a direção apertada |
| J ou X | usa a espada |
| K ou C | solta o poder que está na mão |
| L ou V | troca de poder; os números de 1 a 4 escolhem um |
| T | troca de companheiro, a partir do mundo 2 |
| M ou TAB | abre e fecha o mapa |
| R, duas vezes | recomeça do zero |
| ESC, duas vezes | fecha o jogo |

No ar não há controle, e quem cai só para quando bate em alguma coisa, mesmo que seja várias fases abaixo.

## Inimigos, espada e poderes

| ![](arte/espada.png) | ![](arte/poder.png) |
|---|---|

**Inimigos.** Quem encosta em um leva um tranco: perde a carga do pulo e vai para trás, o que pode custar uma queda. Cada
um ronda o seu pedaço da fase e nunca sai dele. Os vencidos voltam depois de um tempo, mas só quando você está em outra
fase. As cores mudam de mundo para mundo, e eles ficam um pouco mais rápidos.

| Letra no mapa | Inimigo | Golpes | O que faz |
|---|---|---|---|
| `g` | Gosma | 1 | pula de um lado para o outro da plataforma |
| `r` | Rã | 1 | salta na direção de quem chega perto |
| `c` | Cobra | 2 | corre atrás de quem pisa na plataforma dela |
| `m` | Morcego | 1 | voa de um lado para o outro |
| `f` | Fantasma | 2 | segue você devagar e atravessa paredes |
| `o` | Olho | 2 | flutua sempre na sua altura |
| `v` | Caveira | 2 | voa em ondas |
| `a` | Água-viva | 2 | sobe e desce |
| `b` | Boitatá | 1 | gira em círculos |

**Espada.** Funciona no chão e no ar. No chão, o cavaleiro para enquanto golpeia; no ar, o pulo não muda. Não dá para
golpear carregando um pulo.

**Poderes.** Cada um dos quatro primeiros chefes guarda um. Eles gastam energia, que aparece no placar: são 3 no começo, e
cada chefe seguinte dá mais 1. Vencer um inimigo devolve 1, e vencer um chefe enche tudo.

| Poder | Chefe que o guarda | Energia | O que faz |
|---|---|---|---|
| Fogo | Gárgula Nula | 1 | uma bola de fogo que tira 2 do primeiro inimigo |
| Gelo | Rainha Deadlock | 1 | uma lança que atravessa os inimigos, tira 1 e os congela; congelado, um golpe vale por dois |
| Raio | Rei Recursivo | 2 | cai nos três inimigos mais próximos da tela e tira 2 de cada um |
| Escudo | Hidra do Legado | 2 | por 6 segundos não há tranco, e quem encosta em você se machuca |

## Companheiro

| ![](arte/escolha.png) | ![](arte/companheiro.png) |
|---|---|

Na chegada ao mundo 2, escolha quem vai com você: Bit, o gatinho, ou Byte, o cachorro. Ele anda ao seu lado, corre até o
lugar de onde você saltou e repete o seu pulo. Quem cai, cai junto. Ele se assusta com os chefes, comemora os acertos e
dorme quando você fica parado.

É só companhia: nenhum inimigo o acerta, e ele não muda nada na subida.

## Chefes, mapa e salas secretas

| ![](arte/chefe.png) | ![](arte/duelo.png) |
|---|---|

**Chefes.** Há um a cada três fases, e mais um guardando cada portal, no alto dos mundos 1 e 2.

| Fase | Chefe | Os problemas são sobre |
|---|---|---|
| 1-3 | Gárgula Nula | o básico e os valores vazios |
| 1-6 | Rainha Deadlock | grupos, junções e filtros |
| 1-9 | Rei Recursivo | recursão e contas acumuladas |
| 1-10 | Hidra do Legado | código antigo e dados sujos |
| 2-3 | Aranha Assíncrona | esperas e séries no tempo |
| 2-6 | Raposa Regex | textos e padrões |
| 2-9 | Kraken Concorrente | cadeados, disputas e empates |
| 2-10 | Colosso Overflow | limites, divisões e arredondamento |
| 3-3 | Sombra do Escopo | nomes, cópias e referências |
| 3-6 | Gato de Schrödinger | sorteios, chances e amostras |
| 3-9 | Ouroboros Big O | laços, crescimento e velocidade |

Escolha uma arma, que é a linguagem do problema: Java, SQL, Python (pandas e numpy) ou R. Um acerto vence o chefe, menos
os dois que guardam um portal: a hidra e o colosso só caem com três golpes, cada um com uma arma diferente. Cada erro
custa uma das três vidas e mostra a resposta com a explicação. Sem vidas, o cavaleiro é arremessado e precisa subir de
novo. Chefe vencido não volta.

**Portal.** Vencida a hidra, o portal atrás dela se abre e leva à fase 2-1. O que o colosso guarda leva à 3-1. A bandeira
fica no alto do mundo 3.

**Mapa.** Tem uma página para cada mundo e mostra as fases, onde você está e que chefes ainda guardam o caminho. As
setas para cima e para baixo percorrem a torre, e as dos lados viram a página dos mundos em que você já esteve.

![](arte/mapa.png)

**Salas secretas.** São três em cada mundo, fora do caminho principal. O mapa mostra ao lado de que fase cada uma fica e
dá uma pista da entrada. Cada sala guarda um pergaminho, que vale uma dica contra um chefe: no duelo, aperte TAB.

## Onde mexer

- `src/main/java/torre/Jogador.java`: física. As constantes no topo ajustam o pulo, a gravidade, o quique e quanto do
  corpo precisa estar em cima de um bloco para o cavaleiro não escorregar da quina.
- `src/main/resources/mapas`: as fases, com 40x30 caracteres. `1-3.txt` é a terceira do mundo 1. `#` é bloco, `.` é
  vazio, `P` é o início, `B` é a bandeira, `O` é o portal, `C` é um chefe (de pé na plataforma que ele guarda) e `S` é
  um pergaminho. As letras minúsculas são os inimigos da tabela acima.
- `src/main/java/torre/Combate.java`: a espada, os poderes, o tranco e a energia. O alcance e as durações ficam no topo.
- `src/main/java/torre/Inimigo.java`: como cada inimigo se mexe e até onde vai. A letra e a vida ficam em `Especie.java`.
- `src/main/java/torre/Companheiro.java`: como o companheiro segue o jogador. As distâncias e os tempos ficam no topo. Os
  nomes ficam em `Bicho.java`.
- `src/main/java/torre/Duelo.java`: as regras do encontro com um chefe, como o número de vidas.
- `src/main/java/torre/Chefe.java`: nome, falas, lugar e quantos acertos derrubam cada chefe.
- `src/main/java/torre/Cavaleiro.java`: qual desenho do personagem aparece em cada momento.
- `src/main/java/torre/Pintura.java`: como o jogo monta e anima o cenário. Os comentários explicam cada tipo de camada.

**Mais uma fase:** crie `3-11.txt` e mova a bandeira para lá. Enquanto não tiver pintura, ela aparece com blocos
simples. Os testes cobram um chefe a cada três fases e que não dê para passar sem vencê-lo.

**Mais um inimigo:** escreva a letra dele no mapa da fase, em cima de uma plataforma se ele anda, ou no meio do caminho se
ele voa. Os testes levam trancos em todo lugar que ele alcança e avisam se alguém pode ficar preso, se um tranco faz
pular um chefe ou se ele chega perto demais do começo e do fim do mundo.

**Mais um companheiro:** desenhe-o em `arte/companheiros.mjs`, acrescente-o em `Bicho.java` e abra espaço para ele em
`TelaDaEscolha.java`, que hoje mostra dois lado a lado.

**Mais uma sala secreta:** crie `2-4-direita.txt` ou `2-4-esquerda.txt`, por exemplo. A passagem fica onde a coluna da
sala que encosta na fase não tem bloco. A pista do mapa é o campo `pista` do `cena.json` da sala.

**Mais um mundo:** crie as fases a partir de `4-1.txt` e, na última do mundo 3, troque a bandeira por um portal e ponha
um chefe. O papel do mapa é pintado em `arte/icones.mjs`, e as cores do texto ficam no topo de `MapaDaTorre.java`.

**Mais um chefe:** acrescente-o em `Chefe.java`, na ordem em que aparece, e escreva os problemas do nível dele. O número
de níveis fica em `Desafios.java`.

## Os problemas dos chefes

Ficam em `src/main/resources/desafios`, um arquivo por linguagem. O primeiro chefe usa os de nível 1, o segundo, os de
nível 2, e assim até o décimo primeiro. São três por nível em cada linguagem. Para criar um, copie um que já existe e troque:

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
| `companheiros.mjs` | o gatinho e o cachorro, também com uma linha para cada ação |
| `inimigos.mjs` | os inimigos, com uma cor para cada mundo, e onde cada quadro tem corpo |
| `efeitos.mjs` | o corte da espada, os poderes, as faíscas e a fumaça |
| `chefes.mjs`, `chefes-mundo2.mjs` e `chefes-mundo3.mjs` | os chefes de cada mundo |
| `icones.mjs` | os ícones, o papel do mapa de cada mundo e o portal |
| `fonte.mjs` | as letras |

Rodar `node arte/fase1-3.mjs`, por exemplo, pinta a fase 1-3 e grava as imagens e o `cena.json`, que lista as camadas de
trás para a frente e diz o que se mexe. As cores ficam no topo de cada script. Os pincéis que todos usam ficam em
`pincel.mjs`; os das árvores do mundo 2, em `mata.mjs`; os dos cristais, cogumelos e lanternas do mundo 3, em
`encanto.mjs`; os do céu a pinceladas, em `ventania.mjs`; os dos chefes, em `escultura.mjs`; e os do cavaleiro e dos
companheiros, em `boneco.mjs`.

Também dá para editar os PNGs e o `cena.json` à mão, mas aí não rode mais o script correspondente: ele grava por cima.

Os scripts leem o mapa, mas a pintura não muda sozinha. Quem mexer no `.txt` de uma fase precisa rodar o script dela, e
mover os objetos que ficaram fora do lugar. O teste avisa quando o mapa e a pintura deixam de combinar.

No script do cavaleiro, o elmo é desenhado com letras em `ELMO` e as poses ficam na tabela `ACOES`. No dos companheiros, a
cara é desenhada com letras em `cara`. Uma ação nova, ou com outro número de quadros, precisa entrar também na lista
`Acao` de `Cavaleiro.java` ou de `Companheiro.java`.

## O que vem do pixelfx

Os nove inimigos, o corte da espada, os poderes, as cachoeiras das fases 1-1 e 1-5 e o esqueleto que articula as poses do
cavaleiro são do [pixelfx](https://github.com/madilima/pixelfx), de licença MIT. A parte usada está em `arte/pixelfx`, sem
alterações e com a licença. Ele roda em JavaScript, então os scripts passam cada animação para uma folha de quadros, que é
o que o jogo em Java lê. As cores dos mundos 2 e 3 são escolhidas em `inimigos.mjs`.
