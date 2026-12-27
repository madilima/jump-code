package torre;

import java.util.List;

/** O que o jogador já fez nesta subida: por onde passou, que pergaminhos achou e que chefes venceu. */
final class Progresso {
    private final List<Torre> mundos;
    private final boolean[][][] visitadas; // [mundo - 1][tela][lado + 1]
    private final boolean[] pergaminhos, vencidos; // pelo número de cada um, que segue de um mundo para o outro
    private int dicasUsadas;

    Progresso(List<Torre> mundos) {
        this.mundos = mundos;
        visitadas = new boolean[mundos.size()][][];
        for (int m = 0; m < visitadas.length; m++) visitadas[m] = new boolean[mundos.get(m).telas()][3];
        pergaminhos = new boolean[mundos.stream().mapToInt(t -> t.pergaminhos().size()).sum()];
        vencidos = new boolean[mundos.stream().mapToInt(Torre::chefes).sum()];
    }

    /** Dá por feito tudo o que vem antes de uma tela, para começar o jogo por ela. */
    void adiantar(Torre ate, int tela) {
        for (Torre t : mundos) {
            for (int f = 0; f < t.telas(); f++) {
                if (t.mundo() < ate.mundo() || t == ate && f < tela) visitar(t, f, 0);
            }
            for (Torre.Covil c : t.covis()) {
                if (t.mundo() < ate.mundo() || t == ate && c.tela() < tela) vencer(c.chefe());
            }
            if (t.mundo() < ate.mundo() && t.chefeFinal() >= 0) vencer(t.chefeFinal());
        }
    }

    /** Marca a tela como visitada. Devolve true se é a primeira que o jogador vê desta fase, ou desta sala secreta. */
    boolean visitar(Torre torre, int tela, int lado) {
        int fase = torre.fase(tela);
        boolean nova = true;
        for (int t = torre.primeira(fase); t < torre.primeira(fase + 1); t++) nova &= !visitou(torre.mundo(), t, lado);
        visitadas[torre.mundo() - 1][tela][lado + 1] = true;
        return nova;
    }

    boolean visitou(int mundo, int tela, int lado) {
        return visitadas[mundo - 1][tela][lado + 1];
    }

    /** Pega o pergaminho em que o jogador encosta. Devolve true se era um que faltava. */
    boolean recolher(Jogador jogador) {
        for (Torre.Pergaminho p : mundos.get(jogador.mundo() - 1).pergaminhos()) {
            if (pergaminhos[p.numero()] || !jogador.alcanca(p)) continue;
            pergaminhos[p.numero()] = true;
            return true;
        }
        return false;
    }

    boolean temPergaminho(int numero) {
        return pergaminhos[numero];
    }

    int achados() {
        int n = 0;
        for (boolean achado : pergaminhos) if (achado) n++;
        return n;
    }

    /** Quantos pergaminhos existem, em todos os mundos. */
    int pergaminhos() {
        return pergaminhos.length;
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

    /** Quantos chefes existem, em todos os mundos. */
    int chefes() {
        return vencidos.length;
    }

    /** O número do chefe que barra o caminho de quem está de pé no covil dele, ou -1. */
    int chefeNoCaminho(Jogador jogador) {
        for (Torre.Covil c : mundos.get(jogador.mundo() - 1).covis()) {
            if (!vencidos[c.chefe()] && jogador.noCovil(c)) return c.chefe();
        }
        return -1;
    }

    /** Na arena da chefe final, a bandeira só aparece depois que ela é vencida. */
    boolean temBandeira(Torre torre) {
        return torre.bandeira() != null && semChefeFinal(torre);
    }

    /** O portal de um mundo só abre com todos os chefes dele vencidos. */
    boolean portalAberto(Torre torre) {
        return torre.portal() != null && semChefeFinal(torre) && torre.covis().stream().allMatch(c -> vencidos[c.chefe()]);
    }

    private boolean semChefeFinal(Torre torre) {
        return torre.chefeFinal() < 0 || vencidos[torre.chefeFinal()];
    }
}
