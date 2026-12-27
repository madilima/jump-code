package torre;

import com.badlogic.gdx.graphics.Color;
import com.badlogic.gdx.graphics.GL20;
import com.badlogic.gdx.graphics.Texture;
import com.badlogic.gdx.math.MathUtils;
import java.util.List;

/**
 * O fim do jogo, depois da bandeira: a luz do farol desce a torre e passa por um lugar de cada mundo, do último ao
 * primeiro. Aqui ficam a ordem, o que se lê e a luz; quem desenha o lugar é o Jogo.
 */
final class Epilogo {
    /** O andar é contado de baixo, a partir de 1. */
    private record Parada(String fase, int andar, String texto) { }

    private static final List<Parada> PARADAS = List.of(
        new Parada("5-2", 2, "A cidade neon voltou a brilhar."),
        new Parada("4-7", 1, "No gelo, a nevasca parou para olhar."),
        new Parada("3-10", 1, "As estrelas giraram mais devagar."),
        new Parada("2-9", 2, "No porto, o outro farol respondeu."),
        new Parada("1-1", 1, "E, lá embaixo, alguém olhou para cima."));

    // Em segundos.
    private static final float PARADA = 4.6f, PASSA_DE = 0.7f, PASSA_ATE = 2.3f, CLARAO = 0.35f;
    private static final int TARJA = 40, PENUMBRA = 90, FAIXA = 10; // em pixels
    private static final Color ESCURO = Color.valueOf("060412"), LUZ = Color.valueOf("ffe9b8");

    private final List<Torre> mundos;
    private float tempo = -1; // desde a bandeira, ou -1 antes dela

    Epilogo(List<Torre> mundos) {
        this.mundos = mundos;
    }

    void comecar() {
        tempo = 0;
    }

    void passar(float segundos) {
        if (passando()) tempo += segundos;
    }

    boolean passando() {
        return tempo >= 0 && tempo < PARADAS.size() * PARADA;
    }

    /** Pula para a próxima parada. */
    void adiante() {
        tempo = (parada() + 1) * PARADA;
    }

    /** Pula tudo. */
    void acabar() {
        tempo = PARADAS.size() * PARADA;
    }

    private int parada() {
        return Math.min((int) (tempo / PARADA), PARADAS.size() - 1);
    }

    Torre torre() {
        return mundos.get(PARADAS.get(parada()).fase.charAt(0) - '1');
    }

    int tela() {
        return tela(torre(), PARADAS.get(parada()));
    }

    private static int tela(Torre torre, Parada parada) {
        for (int fase = 0; fase < torre.fases(); fase++) {
            if (torre.nome(fase, 0).equals(parada.fase)) return torre.primeira(fase) + parada.andar - 1;
        }
        throw new IllegalStateException("não existe a fase " + parada.fase);
    }

    /** Se é a última parada: o começo da torre, onde outro cavaleiro espera. */
    boolean noComeco() {
        return parada() == PARADAS.size() - 1;
    }

    /** O escuro que a luz vai levando embora, da esquerda para a direita, e o que está escrito embaixo. */
    void desenhar(Painel p, Texture feixe) {
        float agora = tempo - parada() * PARADA;
        float passou = MathUtils.clamp((agora - PASSA_DE) / (PASSA_ATE - PASSA_DE), 0, 1);
        float x = MathUtils.lerp(-PENUMBRA, Painel.LARGURA + PENUMBRA, passou * passou * (3 - 2 * passou));
        for (int c = 0; c < Painel.LARGURA; c += FAIXA) {
            p.opacidade(0.66f * MathUtils.clamp((c - x) / PENUMBRA, 0, 1));
            p.caixa(c, 0, FAIXA, Painel.ALTURA, ESCURO);
        }
        p.opacidade(1);
        if (passou > 0 && passou < 1) {
            p.lote.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE);
            float forca = 0.75f * Math.min(1, 6 * Math.min(passou, 1 - passou));
            p.lote.setColor(LUZ.r, LUZ.g, LUZ.b, forca);
            // O farol está lá em cima, fora da cena: o feixe desce de pé, abrindo.
            float comprido = Painel.ALTURA + 40, aberto = 260;
            p.lote.draw(feixe, x, comprido - aberto / 2, 0, aberto / 2, comprido, aberto, 1, 1, -90, 0, 0,
                feixe.getWidth(), feixe.getHeight(), false, false);
            p.lote.setColor(Color.WHITE);
            p.lote.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA);
        }
        p.caixa(0, 0, Painel.LARGURA, TARJA, Color.BLACK);
        p.caixa(0, Painel.ALTURA - TARJA, Painel.LARGURA, TARJA, Color.BLACK);
        String texto = PARADAS.get(parada()).texto;
        int letras = MathUtils.clamp((int) ((agora - 0.5f) * 30), 0, texto.length());
        p.texto(texto.substring(0, letras), Math.round((Painel.LARGURA - Painel.largura(texto)) / 2f), Painel.ALTURA - 27, Painel.CLARO);
        if (agora > 3) p.texto("ENTER →", Painel.LARGURA - 54, Painel.ALTURA - 15, Painel.FRACO);
        // Um clarão esconde a troca de lugar.
        float borda = Math.min(agora, PARADA - agora);
        if (borda >= CLARAO) return;
        p.opacidade(1 - Math.max(0, borda) / CLARAO);
        p.caixa(0, 0, Painel.LARGURA, Painel.ALTURA, LUZ);
        p.opacidade(1);
    }
}
