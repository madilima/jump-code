package torre;

import java.util.List;

/** O que o jogador já fez nesta subida: por onde passou, que pergaminhos achou e que chefes venceu. */
final class Progresso {
    private final Torre torre;
    private final boolean[][] visitadas; // [fase][lado + 1]
    private final boolean[] pergaminhos, vencidos;
    private int dicasUsadas;

    Progresso(Torre torre) {
        this.torre = torre;
        visitadas = new boolean[torre.telas()][3];
        pergaminhos = new boolean[torre.pergaminhos().size()];
        vencidos = new boolean[torre.covis().size()];
    }

    /** Marca a tela como visitada. Devolve true na primeira vez. */
    boolean visitar(int tela, int lado) {
        boolean nova = !visitadas[tela][lado + 1];
        visitadas[tela][lado + 1] = true;
        return nova;
    }

    boolean visitou(int tela, int lado) {
        return visitadas[tela][lado + 1];
    }

    /** Pega o pergaminho em que o jogador encosta. Devolve true se era um que faltava. */
    boolean recolher(Jogador jogador) {
        List<Torre.Ponto> lugares = torre.pergaminhos();
        for (int i = 0; i < pergaminhos.length; i++) {
            if (pergaminhos[i] || !jogador.alcanca(lugares.get(i))) continue;
            pergaminhos[i] = true;
            return true;
        }
        return false;
    }

    boolean temPergaminho(int qual) {
        return pergaminhos[qual];
    }

    int achados() {
        int n = 0;
        for (boolean achado : pergaminhos) if (achado) n++;
        return n;
    }

    /** Cada pergaminho vale uma dica contra um chefe. */
    int dicas() {
        return achados() - dicasUsadas;
    }

    void usarDica() {
        dicasUsadas++;
    }

    boolean venceu(int chefe) {
        return vencidos[chefe];
    }

    void vencer(int chefe) {
        vencidos[chefe] = true;
    }

    /** O chefe que barra o caminho de quem está de pé no covil dele, ou -1. */
    int chefeNoCaminho(Jogador jogador) {
        for (int i = 0; i < vencidos.length; i++) {
            if (!vencidos[i] && jogador.noCovil(torre.covis().get(i))) return i;
        }
        return -1;
    }
}
