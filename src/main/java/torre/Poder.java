package torre;

/** Os poderes, na ordem dos quatro primeiros chefes: vencer cada um deles dá o seu. */
enum Poder {
    FOGO("Fogo", "uma bola de fogo que explode no primeiro inimigo", 1, Icone.FOGO),
    GELO("Gelo", "uma lança que atravessa os inimigos e os congela", 1, Icone.GELO),
    RAIO("Raio", "um raio que cai em até três inimigos da tela", 2, Icone.RAIO),
    ESCUDO("Escudo", "por um tempo, quem encosta em você se machuca", 2, Icone.ESCUDO);

    final String nome, efeito;
    final int custo;
    final Icone icone;

    Poder(String nome, String efeito, int custo, Icone icone) {
        this.nome = nome;
        this.efeito = efeito;
        this.custo = custo;
        this.icone = icone;
    }
}
