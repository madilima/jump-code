package torre;

import com.badlogic.gdx.utils.JsonValue;
import java.util.Locale;

/**
 * As criaturas da torre. A letra marca o ninho delas nos mapas. O desenho sai de arte/inimigos.mjs, com uma cor para
 * cada mundo, e traz junto onde cada quadro tem corpo. O jeito de se mexer está em Inimigo.
 */
enum Especie {
    GOSMA('g', 1, true), RA('r', 1, true), COBRA('c', 2, true),
    MORCEGO('m', 1, false), FANTASMA('f', 2, false), OLHO('o', 2, false), CAVEIRA('v', 2, false), AGUAVIVA('a', 2, false),
    BOITATA('b', 1, false), PASSARO('p', 2, false), CENTELHA('e', 2, false);

    private static final class Medidas {
        static final JsonValue TODAS = Quadros.ler("/inimigos/inimigos.json");
    }

    final char letra;
    final int vida;
    /** Se anda pela plataforma embaixo do ninho. As outras voam em volta dele. */
    final boolean anda;
    final String imagem = name().toLowerCase(Locale.ROOT);
    final Quadros quadros;
    private final int[] noAr;
    private final int[][] corpos; // em cada quadro: esquerda, baixo, direita, cima, a partir da origem do desenho

    Especie(char letra, int vida, boolean anda) {
        this.letra = letra;
        this.vida = vida;
        this.anda = anda;
        JsonValue medidas = Medidas.TODAS.get(imagem);
        quadros = new Quadros(medidas);
        noAr = anda ? medidas.get("noAr").asIntArray() : new int[quadros.quantos()];
        corpos = new int[quadros.quantos()][];
        for (int i = 0; i < corpos.length; i++) corpos[i] = medidas.get("corpos").get(i).asIntArray();
    }

    /** A espécie com esta letra, ou null. */
    static Especie daLetra(char letra) {
        for (Especie e : values()) if (e.letra == letra) return e;
        return null;
    }

    /** Se neste quadro os pés estão fora do chão: quem pula só avança aí. */
    boolean noAr(int quadro) {
        return noAr[quadro] == 1;
    }

    /** O corpo num quadro, olhando para a direita. */
    int[] corpo(int quadro) {
        return corpos[quadro];
    }

    /** O menor espaço que contém o corpo em todos os quadros, para qualquer lado que olhe. */
    int[] espaco() {
        int lado = 0, baixo = 0, cima = 0;
        for (int[] c : corpos) {
            lado = Math.max(lado, Math.max(-c[0], c[2]));
            baixo = Math.min(baixo, c[1]);
            cima = Math.max(cima, c[3]);
        }
        return new int[] {-lado, baixo, lado, cima};
    }
}
