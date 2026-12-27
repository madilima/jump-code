package torre;

/** Os chefes, na ordem em que aparecem: de baixo para cima em cada mundo. As imagens e as medidas saem de arte/chefes*.mjs. */
enum Chefe {
    GARGULA("Gárgula Nula", "gargula", 1, 8, 148, 134, 72, 22, "c3a6ff",
        "Nenhum ponteiro passa por mim. Muito menos um cavaleiro.",
        "Null... Pointer... Exception..."),
    RAINHA("Rainha Deadlock", "rainha", 1, 8, 140, 150, 210, 10, "9fdcff",
        "Aqui tudo trava. Destrave este código, se puder.",
        "O recurso... foi... liberado..."),
    REI("Rei Recursivo", "rei", 1, 8, 148, 190, 18, 12, "ffb36b",
        "Para me vencer, vença-me primeiro.",
        "Caso base... encontrado..."),
    HIDRA("Hidra do Legado", "hidra", 3, 8, 154, 196, 230, 10, "7ff0c4",
        "Sou código de vinte anos. Corrija um bug e nascem dois.",
        "Código... finalmente... limpo..."),
    ARANHA("Aranha Assíncrona", "aranha", 1, 8, 148, 176, 214, 0, "ffb36b",
        "Cada fio meu é uma promessa. Nenhuma foi cumprida.",
        "Promessa... rejeitada..."),
    RAPOSA("Raposa Regex", "raposa", 1, 8, 154, 172, 116, 4, "ff9ec4",
        "Nove caudas, nove padrões. Você casa com algum?",
        "Nenhuma... correspondência..."),
    KRAKEN("Kraken Concorrente", "kraken", 1, 8, 154, 200, 292, 132, "8fd0ff",
        "Oito braços, um só recurso. Quem chegar primeiro leva.",
        "Condição... de corrida... perdida..."),
    COLOSSO("Colosso Overflow", "colosso", 3, 8, 154, 200, 84, 34, "ffc46b",
        "Dois bilhões, cento e quarenta e sete milhões... e mais um!",
        "Menos... dois bilhões... e caindo..."),
    SOMBRA("Sombra do Escopo", "sombra", 1, 8, 154, 172, 276, 56, "8ff0d0",
        "O que existe aqui dentro não existe lá fora. Nem você.",
        "Fora... de... escopo..."),
    GATO("Gato de Schrödinger", "schrodinger", 1, 8, 154, 186, 175, 0, "ffe9c0",
        "Estou vivo e estou morto. Só o seu código abre a caixa.",
        "Fui... observado..."),
    OUROBOROS("Ouroboros Big O", "ouroboros", 1, 8, 154, 152, 51, 0, "ff9ad8",
        "Eu cresço com o quadrado do seu medo.",
        "Tempo... constante... enfim..."),
    LEAO("Leão do Laço Infinito", "leao", 3, 8, 154, 172, 173, 14, "ffb84c",
        "Eu giro, giro e giro. Onde está o seu break?",
        "break... finalmente... break..."),
    MAMUTE("Mamute Imutável", "mamute", 1, 8, 154, 158, 322, 24, "9cdcff",
        "Nada em mim muda há dez mil anos.",
        "Valor... reatribuído..."),
    CISNE("Cisne Polimorfo", "cisne", 1, 8, 154, 166, 22, 6, "f4bce8",
        "Já fui pato, já fui feio. Qual é o meu tipo agora?",
        "ClassCast... Exception..."),
    YETI("Yeti 404", "yeti", 1, 8, 154, 178, 318, 4, "c8e4fc",
        "Você não me encontrou. Ninguém me encontra.",
        "200... OK..."),
    CERBERO("Cérbero do Merge", "cerbero", 3, 8, 154, 156, 92, 1, "8cd4ff",
        "Três cabeças, três versões. Qual delas é a certa?",
        "Conflito... resolvido..."),
    TREM("Expresso Pipeline", "trem", 1, 8, 154, 170, 324, 0, "ffb060",
        "Próxima etapa: você.",
        "Pipeline... interrompido..."),
    ORACULO("Oráculo Overfit", "oraculo", 1, 8, 154, 168, 34, 0, "b8a8f8",
        "Decorei todos os cavaleiros que já vi. Você é igual a eles.",
        "Dado... nunca... visto..."),
    MEDUSA("Medusa da Injeção", "medusa", 1, 8, 154, 168, 318, 2, "90f0a0",
        "Digite o seu nome. Qualquer nome serve.",
        "Entrada... validada..."),
    KERNEL("Kernel Panic", "kernel", 4, 8, 154, 200, 250, 6, "ff9a7c",
        "A torre inteira roda em mim. Se eu paro, tudo para.",
        "Reiniciando... o sistema...");

    final String nome, imagem;
    /** Quantos acertos o derrubam. Com mais de um, cada acerto precisa de uma arma diferente. */
    final int golpes;
    /** Quantos quadros há na imagem, lado a lado, e o tamanho de cada um. Há uma fileira para cada golpe que ele leva. */
    final int quadros, largura, altura;
    /** Onde ele aparece na tela, a partir do canto de cima à esquerda, como nos cenários. */
    final int x, y;
    final String cor, fala, despedida;

    Chefe(String nome, String imagem, int golpes, int quadros, int largura, int altura, int x, int y, String cor, String fala,
          String despedida) {
        this.nome = nome;
        this.imagem = imagem;
        this.golpes = golpes;
        this.quadros = quadros;
        this.largura = largura;
        this.altura = altura;
        this.x = x;
        this.y = y;
        this.cor = cor;
        this.fala = fala;
        this.despedida = despedida;
    }

    /** O chefe de cada número. Se houver mais covis que chefes, eles se revezam. */
    static Chefe da(int qual) {
        return values()[qual % values().length];
    }
}
