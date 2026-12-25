package torre;

/** Os chefes, de baixo para cima na torre. As imagens e as medidas saem de arte/chefes.mjs. */
enum Chefe {
    GARGULA("Gárgula Nula", "gargula", 8, 148, 134, 72, 22, "c3a6ff",
        "Nenhum ponteiro passa por mim. Muito menos um cavaleiro.",
        "Null... Pointer... Exception..."),
    RAINHA("Rainha Deadlock", "rainha", 8, 140, 150, 210, 10, "9fdcff",
        "Aqui tudo trava. Destrave este código, se puder.",
        "O recurso... foi... liberado..."),
    REI("Rei Recursivo", "rei", 8, 148, 190, 18, 12, "ffb36b",
        "Para me vencer, vença-me primeiro.",
        "Caso base... encontrado...");

    final String nome, imagem;
    /** Quantos quadros há na imagem, lado a lado, e o tamanho de cada um. */
    final int quadros, largura, altura;
    /** Onde ele aparece na tela, a partir do canto de cima à esquerda, como nos cenários. */
    final int x, y;
    final String cor, fala, despedida;

    Chefe(String nome, String imagem, int quadros, int largura, int altura, int x, int y, String cor, String fala,
          String despedida) {
        this.nome = nome;
        this.imagem = imagem;
        this.quadros = quadros;
        this.largura = largura;
        this.altura = altura;
        this.x = x;
        this.y = y;
        this.cor = cor;
        this.fala = fala;
        this.despedida = despedida;
    }

    /** Quem guarda o covil número "qual". Numa torre com mais covis que chefes, eles se revezam. */
    static Chefe da(int qual) {
        return values()[qual % values().length];
    }
}
