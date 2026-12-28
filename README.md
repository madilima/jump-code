# Torre do Cavaleiro

Plataforma vertical com pulo carregado, em Java 17 e libGDX. São cinco mundos de dez fases, de baixo para cima, e cada
fase tem dois andares do tamanho da tela. Inimigos rondam as plataformas, e chefes guardam o caminho: quem quer passar
resolve problemas de código. A partir do mundo 2, um gatinho ou um cachorro sobe junto. Os mundos 1 e 2 ensinam; do 3
em diante, a torre cobra. No alto de tudo há um farol apagado, e quem o apagou ainda está lá.

## Mundo 1

| | | | | |
|---|---|---|---|---|
| ![](arte/fase1-1.png)<br>1-1. Floresta em Ruínas | ![](arte/fase1-2.png)<br>1-2. Estufa Abandonada | ![](arte/fase1-3.png)<br>1-3. Catedral do Dragão | ![](arte/fase1-4.png)<br>1-4. Torre do Relógio | ![](arte/fase1-5.png)<br>1-5. Penhascos no Céu |
| ![](arte/fase1-6.png)<br>1-6. Castelo na Neve | ![](arte/fase1-7.png)<br>1-7. Ponte do Crepúsculo | ![](arte/fase1-8.png)<br>1-8. Porto das Nuvens | ![](arte/fase1-9.png)<br>1-9. Castelo do Rei Recursivo | ![](arte/fase1-10.png)<br>1-10. Ninho da Hidra |

## Mundo 2

| | | | | |
|---|---|---|---|---|
| ![](arte/fase2-1.png)<br>2-1. Floresta Rubra | ![](arte/fase2-2.png)<br>2-2. Bosque do Vulto | ![](arte/fase2-3.png)<br>2-3. Mata em Brasas | ![](arte/fase2-4.png)<br>2-4. Pântano das Ruínas | ![](arte/fase2-5.png)<br>2-5. Cemitério na Névoa |
| ![](arte/fase2-6.png)<br>2-6. Castelo das Lanternas | ![](arte/fase2-7.png)<br>2-7. Vila dos Telhados | ![](arte/fase2-8.png)<br>2-8. Colina dos Corvos | ![](arte/fase2-9.png)<br>2-9. Farol da Lua | ![](arte/fase2-10.png)<br>2-10. Observatório das Estrelas |

## Mundo 3

| | | | | |
|---|---|---|---|---|
| ![](arte/fase3-1.png)<br>3-1. Gruta dos Cristais | ![](arte/fase3-2.png)<br>3-2. Aqueduto dos Afogados | ![](arte/fase3-3.png)<br>3-3. Trono da Sombra | ![](arte/fase3-4.png)<br>3-4. Vale dos Cogumelos | ![](arte/fase3-5.png)<br>3-5. Mata Carmesim |
| ![](arte/fase3-6.png)<br>3-6. Campo dos Lírios | ![](arte/fase3-7.png)<br>3-7. Lago dos Balões | ![](arte/fase3-8.png)<br>3-8. Ilhas Suspensas | ![](arte/fase3-9.png)<br>3-9. Redemoinho de Estrelas | ![](arte/fase3-10.png)<br>3-10. Onde o Sol Gira |

## Mundo 4

| | | | | |
|---|---|---|---|---|
| ![](arte/fase4-1.png)<br>4-1. Porto do Fim do Mundo | ![](arte/fase4-2.png)<br>4-2. Navio Preso no Gelo | ![](arte/fase4-3.png)<br>4-3. Caverna do Mamute | ![](arte/fase4-4.png)<br>4-4. Pinheiral Calado | ![](arte/fase4-5.png)<br>4-5. Vila do Último Lume |
| ![](arte/fase4-6.png)<br>4-6. Palácio de Cristal | ![](arte/fase4-7.png)<br>4-7. Geleira dos Ossos | ![](arte/fase4-8.png)<br>4-8. Pico do Teleférico | ![](arte/fase4-9.png)<br>4-9. Mosteiro do Vento Frio | ![](arte/fase4-10.png)<br>4-10. Olho da Nevasca |

## Mundo 5

| | | | | |
|---|---|---|---|---|
| ![](arte/fase5-1.png)<br>5-1. Rua da Chuva Elétrica | ![](arte/fase5-2.png)<br>5-2. Telhados do Fliperama | ![](arte/fase5-3.png)<br>5-3. Linha do Fim | ![](arte/fase5-4.png)<br>5-4. Corredor dos Servidores | ![](arte/fase5-5.png)<br>5-5. O Dissipador |
| ![](arte/fase5-6.png)<br>5-6. Rio de Dados | ![](arte/fase5-7.png)<br>5-7. Pôr do Sol Vetorial | ![](arte/fase5-8.png)<br>5-8. Floresta de Circuitos | ![](arte/fase5-9.png)<br>5-9. A Nuvem | ![](arte/fase5-10.png)<br>5-10. O Núcleo |

## O farol

| ![](arte/fase6-1.png)<br>6-1. O Farol | ![](arte/luta-final.png) |
|---|---|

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

**O que fica mais difícil.** Do mundo 3 em diante as plataformas são mais estreitas, e cada pulo aceita menos forças. O
mundo 4 tem gelo, em que o cavaleiro demora a andar e escorrega ao pousar, e nevasca, que empurra quem está no
ar. No mundo 5 as plataformas são as mais estreitas, e o vento volta mais vezes. As riscas mostram para onde ele sopra.

## Inimigos, espada e poderes

| ![](arte/espada.png) | ![](arte/poder.png) |
|---|---|

**Inimigos.** Quem encosta em um leva um tranco: perde a carga do pulo e vai para trás, o que pode custar uma queda. Cada
um ronda o seu pedaço da fase e nunca sai dele. Os vencidos voltam depois de um tempo, mas nunca com você no mesmo
andar. As cores mudam de mundo para mundo.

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
| `p` | Pássaro | 2 | plana no alto e mergulha em quem passa embaixo |
| `e` | Centelha | 2 | dá voltas num quadrado, sem parar |

| Mundo | Por andar | Velocidade | Golpes a mais | Tranco | Os olhos atiram |
|---|---|---|---|---|---|
| 1 | 1 | normal | 0 | normal | não |
| 2 | 1 ou 2 | +10% | 0 | normal | não |
| 3 | 2 | +35% | 1 | +25% | sim |
| 4 | 2 ou 3 | +50% | 1 | +40% | sim |
| 5 | 2 ou 3 | +65% | 2 | +55% | sim |

O olho brilha antes de atirar. Um golpe de espada na hora certa devolve o tiro, e o escudo o apaga.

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

**Chefes.** São vinte na subida, um a cada três fases e mais um no alto de cada mundo, e a chefe final no farol.

| Fase | Chefe | Os problemas são sobre |
|---|---|---|
| 1-3 | Gárgula Nula | o básico e os valores vazios |
| 1-6 | Rainha Deadlock | condições e filtros |
| 1-9 | Rei Recursivo | laços, funções e somas |
| 1-10 | Hidra do Legado | textos, números e dados sujos |
| 2-3 | Aranha Assíncrona | esperas e séries no tempo |
| 2-6 | Raposa Regex | textos e padrões |
| 2-9 | Kraken Concorrente | cadeados, disputas e empates |
| 2-10 | Colosso Overflow | limites, divisões e arredondamento |
| 3-3 | Sombra do Escopo | nomes, cópias e referências |
| 3-6 | Gato de Schrödinger | sorteios, chances e amostras |
| 3-9 | Ouroboros Big O | laços, crescimento e velocidade |
| 3-10 | Leão do Laço Infinito | laços que não acabam e como sair deles |
| 4-3 | Mamute Imutável | valores que não mudam e regras das tabelas |
| 4-6 | Cisne Polimorfo | tipos, classes e conversões |
| 4-9 | Yeti 404 | o que não foi encontrado e como tratar erros |
| 4-10 | Cérbero do Merge | juntar tabelas, listas e conjuntos |
| 5-3 | Expresso Pipeline | uma etapa depois da outra |
| 5-6 | Oráculo Overfit | médias, previsões e modelos |
| 5-9 | Medusa da Injeção | segurança e dados escondidos |
| 5-10 | Kernel Panic | de tudo um pouco, no nível mais alto |
| 6-1 | Mariposa Zero | os bugs clássicos de cada linguagem |

Escolha uma arma, que é a linguagem do problema: Java, SQL, Python (pandas e numpy) ou R. Dois acertos vencem quase
todos, com a mesma arma ou trocando no meio com ESC. O chefe do alto de cada mundo precisa de quatro, no máximo dois com
cada arma, e com o Kernel Panic é um com cada uma. Os quadradinhos embaixo do nome dele mostram quantos faltam.

Cada erro custa uma das três vidas e mostra a resposta com a explicação. O problema seguinte é outro. Sem vidas, o
cavaleiro é arremessado e precisa subir de novo. Chefe vencido não volta.

**Portal.** Vencido o chefe do alto de um mundo, o portal atrás dele se abre e leva ao mundo seguinte. O do mundo 5 leva
ao farol, e a bandeira só sobe depois da luta final.

**Mapa.** Tem uma página para cada mundo e mostra as fases, onde você está e que chefes ainda guardam o caminho. As
setas para cima e para baixo percorrem a torre, e as dos lados viram a página dos mundos em que você já esteve.

![](arte/mapa.png)

**Salas secretas.** São três em cada mundo, fora do caminho principal. O mapa mostra ao lado de que fase cada uma fica e
dá uma pista da entrada. Cada sala guarda um pergaminho, que vale uma dica contra um chefe: no duelo, aperte TAB.

## A luta final

A Mariposa Zero é o bug número zero. Em 9 de setembro de 1947, uma mariposa presa num relé parou o computador Harvard
Mark II. Quem a achou colou o bicho no caderno e anotou que era o primeiro caso real de bug. Agora ela apagou o farol da
torre, e nada a derruba no ar:

1. Suba até a lâmpada que pisca e a acenda com a espada ou com o fogo.
2. A luz atrai a mariposa. Com ela ali, escolha uma arma e resolva o problema.
3. Acertou, a lâmpada fica acesa, e a seguinte, mais acima, começa a piscar. São cinco, e a última é a lente do farol.

Cada linguagem acerta uma vez, e na quinta lâmpada todas voltam a valer. As três vidas são para a luta toda: sem elas, a
mariposa apaga tudo, e a luta recomeça da primeira lâmpada. Enquanto você sobe, ela ataca, com menos descanso a cada
lâmpada:

| Ataque | Como se defender |
|---|---|
| Pó das asas | a espada o manda de volta, e as plataformas o seguram; nas duas últimas lâmpadas são três nuvens de uma vez |
| Vento | só leva quem está no ar |
| Investida | uma risca mostra a altura em que ela vai passar: saia dali ou use o escudo |

O pó devolvido, um golpe de espada ou um poder a deixam tonta por uns segundos. Para ir direto à luta, use
`./gradlew run --args="6-1"`.

## Onde mexer

- `src/main/java/torre/Jogador.java`: física. As constantes no topo ajustam o pulo, a gravidade, o quique e quanto do
  corpo precisa estar em cima de um bloco para o cavaleiro não escorregar da quina.
- `src/main/resources/mapas`: as fases, com 40 colunas e 30 linhas para cada andar. `1-3.txt` é a terceira do mundo 1. `#`
  é bloco, `=` é gelo, `.` é vazio, `<` e `>` são vento, `P` é o início, `B` é a bandeira, `O` é o portal, `C` é um chefe
  (de pé na plataforma que ele guarda), `S` é um pergaminho e `L` é uma lâmpada da luta final. As letras minúsculas são os
  inimigos da tabela acima.
- `src/main/java/torre/Combate.java`: a espada, os poderes, o tranco e a energia. O alcance e as durações ficam no topo.
- `src/main/java/torre/Inimigo.java`: como cada inimigo se mexe e até onde vai. A letra e a vida ficam em `Especie.java`.
- `src/main/java/torre/Rigor.java`: o quanto os inimigos de cada mundo são rápidos, resistentes e fortes.
- `src/main/java/torre/Companheiro.java`: como o companheiro segue o jogador. As distâncias e os tempos ficam no topo. Os
  nomes ficam em `Bicho.java`.
- `src/main/java/torre/Duelo.java`: as regras do encontro com um chefe, como o número de vidas.
- `src/main/java/torre/Chefe.java`: nome, falas, lugar e quantos acertos derrubam cada chefe.
- `src/main/java/torre/Mariposa.java`: os ataques da chefe final, com a ordem, os avisos e os descansos no topo.
- `src/main/java/torre/Epilogo.java`: os lugares por onde o fim do jogo passa e o que se lê em cada um.
- `src/main/java/torre/Cavaleiro.java`: qual desenho do personagem aparece em cada momento.
- `src/main/java/torre/Pintura.java`: como o jogo monta e anima o cenário. Os comentários explicam cada tipo de camada.

**Mais uma fase:** crie `5-11.txt` e passe para ela o portal e o chefe da 5-10. Ela pode ter quantos andares quiser, um
embaixo do outro no arquivo. Enquanto não tiver pintura, aparece com blocos simples. Os testes cobram um chefe a cada três
fases e mais um na última, que não dê para passar sem vencê-los e que os pulos de cada mundo, a partir do 3, peçam mais
pontaria que os do anterior.

**Mais um inimigo:** escreva a letra dele no mapa da fase, em cima de uma plataforma se ele anda, ou no meio do caminho se
ele voa. Os testes levam trancos em todo lugar que ele alcança e avisam se alguém pode ficar preso, se um tranco faz
pular um chefe ou se ele chega perto demais do começo e do fim do mundo.

**Mais um companheiro:** desenhe-o em `arte/companheiros.mjs`, acrescente-o em `Bicho.java` e abra espaço para ele em
`TelaDaEscolha.java`, que hoje mostra dois lado a lado.

**Mais uma sala secreta:** crie `2-4-direita.txt` ou `2-4-esquerda.txt`, por exemplo. A passagem fica onde a coluna da
sala que encosta na fase não tem bloco. A pista do mapa é o campo `pista` do `cena.json` da sala.

**Mais um mundo:** o farol precisa continuar no fim. Passe o que é dele de 6 para 7: `mapas/6-1.txt`, a pasta
`cenario/6-1`, `arte/fase6-1.mjs` e o papel do mapa, pintado em `arte/icones.mjs`. Depois crie as fases a partir de
`6-1.txt`, com um chefe e um portal na última, e abra uma linha para elas, antes da do farol, em `Rigor.java` e no topo de
`MapaDaTorre.java`.

**Mais um chefe:** acrescente-o em `Chefe.java`, na ordem em que aparece, com o número de acertos que o derrubam
(`golpes`) e quantos deles podem vir da mesma arma (`porArma`), e escreva os problemas do nível dele. O número de níveis
fica em `Desafios.java`. Para o desenho combinar com o resto, faça como nos scripts `chefes`: cabeça grande, corpo
montado com os volumes de `boneco.mjs`, que dão a ele o contorno e a luz do cavaleiro, e sempre virado para a direita. O
jogo espelha quando precisa. São oito quadros, numa fileira só ou, se ele muda conforme apanha, numa fileira para cada
golpe que leva antes de cair.

## Os problemas dos chefes

Ficam em `src/main/resources/desafios`, um arquivo por linguagem. O primeiro chefe usa os de nível 1, o segundo, os de
nível 2, e assim até a chefe final, no nível 21. A dificuldade sobe com os mundos, e a janela do duelo diz qual é:

| Mundo | Níveis | Faixa | O que cai |
|---|---|---|---|
| 1 | 1 a 4 | básico | variáveis, condições, laços, somas e textos simples, sempre com uma tabela só |
| 2 e 3 | 5 a 12 | intermediário | grupos, junções, datas, padrões de texto, cópias, sorteios e recursão curta |
| 4 | 13 a 16 | avançado | records, herança, regras das tabelas, tratamento de erros e coletores |
| 5 e o farol | 17 a 21 | mestre | funções de janela, etapas encadeadas, modelos, segurança e bugs famosos |

São quatro por nível em cada linguagem, e cinco no último: 340 no total. Quatro bastam para a pior luta que ainda se
vence, com dois acertos e dois erros da mesma arma, sem nenhum problema repetido.

Para criar um, copie um que já existe e troque:

- `pergunta`, `dica` e `explicacao`: os textos.
- `codigo`: as linhas do código, com `____` no lugar do que falta. Sem lacuna, a pergunta é o que aparece na tela.
- `respostas`: tudo o que vale como certo. A primeira é a que o jogo mostra depois de um erro. Espaços, aspas e os
  parênteses de uma chamada não fazem diferença, e em SQL as maiúsculas também não.
- `prova`: `saida` é o que o programa completo mostra, e `modelo` é o que falta em volta do código para ele rodar, com
  `@@` no lugar do código.

Depois rode `node desafios/confere.mjs`, que executa cada resposta na linguagem de verdade e compara a saída. Ele usa
`java`, `sqlite3`, `python3` com pandas e `Rscript` com o tidyverse, e avisa o que pulou por não estar instalado.
O `./gradlew test` confere se o texto cabe na tela e se há problemas bastantes para cada chefe.

## A arte

Tudo é desenhado por scripts em `arte`, que precisam do Node, sem instalar mais nada:

| Script | O que grava em `src/main/resources` |
|---|---|
| `fase1-3.mjs`, `fase2-5-direita.mjs` e os outros `fase` | o cenário da fase ou da sala, com uma pasta para cada andar: `cenario/1-3/1` é o de baixo |
| `cavaleiro.mjs` | o personagem, com uma linha de quadros para cada ação |
| `companheiros.mjs` | o gatinho e o cachorro, também com uma linha para cada ação |
| `inimigos.mjs` | os inimigos, com uma cor para cada mundo, e onde cada quadro tem corpo |
| `efeitos.mjs` | o corte da espada, os poderes, as faíscas e a fumaça |
| `chefes.mjs`, `chefes-mundo2.mjs` e os outros `chefes` | os chefes de cada mundo |
| `chefe-final.mjs` | a mariposa, as lâmpadas e a lente do farol |
| `icones.mjs` | os ícones, o papel do mapa de cada mundo e o portal |
| `fonte.mjs` | as letras |

Rodar `node arte/fase1-3.mjs`, por exemplo, pinta os dois andares da fase 1-3 e grava as imagens e o `cena.json` de cada
um, que lista as camadas de trás para a frente e diz o que se mexe. O `fase6-1.mjs` pinta o farol duas vezes, de noite e
ao amanhecer. As cores ficam no topo de cada script. Os pincéis que
todos usam ficam em `pincel.mjs`, e as peças que se repetem, como céus, ilhas e telhados, em `pecas.mjs`. Os outros:

| Pincéis | Para pintar |
|---|---|
| `mata.mjs` | as árvores do mundo 2 |
| `encanto.mjs` | os cristais, cogumelos e lanternas do mundo 3 |
| `ventania.mjs` | os céus a pinceladas |
| `gelo.mjs` | o gelo, a neve e a aurora do mundo 4 |
| `neon.mjs` | os letreiros, prédios, cabos e circuitos do mundo 5 |
| `escultura.mjs` | as estátuas, os vultos e os bichos dos cenários |
| `boneco.mjs` | o cavaleiro, os companheiros e os chefes |
| `chefe.mjs` | a folha de quadros de cada chefe |

Também dá para editar os PNGs e o `cena.json` à mão, mas aí não rode mais o script correspondente: ele grava por cima.

Os scripts leem o mapa, mas a pintura não muda sozinha. Quem mexer no `.txt` de uma fase precisa rodar o script dela, e
mover os objetos que ficaram fora do lugar. O teste avisa quando o mapa e a pintura deixam de combinar.

No script do cavaleiro, o elmo é desenhado com letras em `ELMO` e as poses ficam na tabela `ACOES`. No dos companheiros, a
cara é desenhada com letras em `cara`. Uma ação nova, ou com outro número de quadros, precisa entrar também na lista
`Acao` de `Cavaleiro.java` ou de `Companheiro.java`.

## O que vem do pixelfx

Os inimigos, o tiro dos olhos, o corte da espada, os poderes, as cachoeiras das fases 1-1 e 1-5 e o esqueleto que
articula as poses do cavaleiro são do [pixelfx](https://github.com/madilima/pixelfx), de licença MIT. A parte usada está
em `arte/pixelfx`, sem alterações e com a licença. Ele roda em JavaScript, então os scripts passam cada animação para uma
folha de quadros, que é o que o jogo em Java lê. As cores dos mundos 2 a 5 são escolhidas em `inimigos.mjs`.
