package torre;

/** Os chefes, na ordem em que aparecem: de baixo para cima em cada mundo. As imagens e as medidas saem de arte/chefes*.mjs. */
enum Chefe {
    GARGULA("Gárgula Nula", "gargula", 2, 2, 8, 132, 104, 123, 0, -1, "c3a6ff",
        "Nenhum ponteiro passa por mim. Muito menos um cavaleiro.",
        "Null... Pointer... Exception..."),
    RAINHA("Rainha Deadlock", "rainha", 2, 2, 8, 120, 118, 208, 15, -1, "9fdcff",
        "Aqui tudo trava. Destrave este código, se puder.",
        "O recurso... foi... liberado..."),
    REI("Rei Recursivo", "rei", 2, 2, 8, 84, 103, 241, 0, -1, "ffb36b",
        "Para me vencer, vença-me primeiro.",
        "Caso base... encontrado..."),
    HIDRA("Hidra do Legado", "hidra", 4, 2, 8, 146, 130, 246, 79, -1, "7ff0c4",
        "Sou código de vinte anos. Corrija um bug e nascem dois.",
        "Código... finalmente... limpo..."),
    ARANHA("Aranha Assíncrona", "aranha", 2, 2, 8, 136, 118, 256, 0, -1, "ffb36b",
        "Cada fio meu é uma promessa. Nenhuma foi cumprida.",
        "Promessa... rejeitada..."),
    RAPOSA("Raposa Regex", "raposa", 2, 2, 8, 132, 102, 98, 0, 1, "ff9ec4",
        "Nove caudas, nove padrões. Você casa com algum?",
        "Nenhuma... correspondência..."),
    KRAKEN("Kraken Concorrente", "kraken", 2, 2, 8, 150, 130, 224, 194, -1, "8fd0ff",
        "Oito braços, um só recurso. Quem chegar primeiro leva.",
        "Condição... de corrida... perdida..."),
    COLOSSO("Colosso Overflow", "colosso", 4, 2, 8, 128, 132, 150, 172, -1, "ffc46b",
        "Dois bilhões, cento e quarenta e sete milhões... e mais um!",
        "Menos... dois bilhões... e caindo..."),
    SOMBRA("Sombra do Escopo", "sombra", 2, 2, 8, 134, 118, 262, 114, -1, "8ff0d0",
        "O que existe aqui dentro não existe lá fora. Nem você.",
        "Fora... de... escopo..."),
    GATO("Gato de Schrödinger", "schrodinger", 2, 2, 8, 120, 102, 225, -2, -1, "ffe9c0",
        "Estou vivo e estou morto. Só o seu código abre a caixa.",
        "Fui... observado..."),
    OUROBOROS("Ouroboros Big O", "ouroboros", 2, 2, 8, 116, 105, 82, -1, -1, "ff9ad8",
        "Eu cresço com o quadrado do seu medo.",
        "Tempo... constante... enfim..."),
    LEAO("Leão do Laço Infinito", "leao", 4, 2, 8, 134, 108, 172, -4, 1, "ffb84c",
        "Eu giro, giro e giro. Onde está o seu break?",
        "break... finalmente... break..."),
    MAMUTE("Mamute Imutável", "mamute", 2, 2, 8, 148, 116, 314, 72, -1, "9cdcff",
        "Nada em mim muda há dez mil anos.",
        "Valor... reatribuído..."),
    CISNE("Cisne Polimorfo", "cisne", 2, 2, 8, 136, 112, 34, 49, 1, "f4bce8",
        "Já fui pato, já fui feio. Qual é o meu tipo agora?",
        "ClassCast... Exception..."),
    YETI("Yeti 404", "yeti", 2, 2, 8, 132, 118, 308, 66, -1, "c8e4fc",
        "Você não me encontrou. Ninguém me encontra.",
        "200... OK..."),
    CERBERO("Cérbero do Merge", "cerbero", 4, 2, 8, 146, 114, 60, 47, 1, "8cd4ff",
        "Três cabeças, três versões. Qual delas é a certa?",
        "Conflito... resolvido..."),
    TREM("Expresso Pipeline", "trem", 2, 2, 8, 148, 110, 332, 64, -1, "ffb060",
        "Próxima etapa: você.",
        "Pipeline... interrompido..."),
    ORACULO("Oráculo Overfit", "oraculo", 2, 2, 8, 120, 128, 50, 42, 1, "b8a8f8",
        "Decorei todos os cavaleiros que já vi. Você é igual a eles.",
        "Dado... nunca... visto..."),
    MEDUSA("Medusa da Injeção", "medusa", 2, 2, 8, 136, 132, 294, 42, -1, "90f0a0",
        "Digite o seu nome. Qualquer nome serve.",
        "Entrada... validada..."),
    KERNEL("Kernel Panic", "kernel", 4, 1, 8, 142, 146, 236, 64, -1, "ff9a7c",
        "A torre inteira roda em mim. Se eu paro, tudo para.",
        "Reiniciando... o sistema..."),
    /** A chefe final. Entre um golpe e outro ela volta a voar, e tem mais o que dizer. */
    MARIPOSA("Mariposa Zero", "mariposa", 5, 1, 8, 154, 132, 203, 56, -1, "ffd98c",
        "Em 1947 me acharam num relé e me colaram num caderno. Eu sou o bug número zero.",
        "Bug número zero... fechado. Que luz... bonita...",
        "Você venceu os meus vinte filhos. Eu ainda apago a luz.",
        "Todo programa tem um erro. Todo erro tem a minha asa.",
        "Por que essa luz dói... e eu não consigo ir embora?",
        "Só mais uma. A maior de todas. Acenda... se tiver coragem.");

    final String nome, imagem;
    /** Quantos acertos o derrubam, e quantos deles podem vir da mesma arma. */
    final int golpes, porArma;
    /**
     * Quantos quadros há na imagem, lado a lado, e o tamanho de cada um. Quem muda a cada golpe tem uma fileira para cada
     * um; os outros têm uma só.
     */
    final int quadros, largura, altura;
    /** Onde ele aparece na tela, a partir do canto de cima à esquerda, como nos cenários. */
    final int x, y;
    /** Para que lado ele olha na torre: 1 é a direita, como nas imagens, e -1 a esquerda. */
    final int lado;
    final String cor, despedida;
    private final String[] falas; // a primeira e, na chefe final, uma depois de cada golpe

    Chefe(String nome, String imagem, int golpes, int porArma, int quadros, int largura, int altura, int x, int y, int lado,
          String cor, String fala, String despedida, String... depois) {
        this.nome = nome;
        this.imagem = imagem;
        this.golpes = golpes;
        this.porArma = porArma;
        this.quadros = quadros;
        this.largura = largura;
        this.altura = altura;
        this.x = x;
        this.y = y;
        this.lado = lado;
        this.cor = cor;
        this.despedida = despedida;
        falas = new String[1 + depois.length];
        falas[0] = fala;
        System.arraycopy(depois, 0, falas, 1, depois.length);
    }

    /** O que ele diz depois de levar tantos golpes. */
    String fala(int golpes) {
        return falas[Math.min(golpes, falas.length - 1)];
    }

    /** O chefe de cada número. Se houver mais covis que chefes, eles se revezam. */
    static Chefe da(int qual) {
        return values()[qual % values().length];
    }
}
