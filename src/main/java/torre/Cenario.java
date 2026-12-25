package torre;

import com.badlogic.gdx.graphics.Color;
import com.badlogic.gdx.graphics.Texture;
import com.badlogic.gdx.graphics.g2d.SpriteBatch;
import com.badlogic.gdx.math.Matrix4;

/**
 * O que se vê em volta do jogador. Cada tela tem a sua pintura; uma tela nova, enquanto não tem, aparece com blocos
 * simples desenhados a partir do mapa.
 */
final class Cenario {
    private static final Color CEU_ALTO = Color.valueOf("2b4a7a"), CEU_BAIXO = Color.valueOf("88b4d0");
    private static final Color PEDRA = Color.valueOf("7f8fa6"), SOMBRA = Color.valueOf("5c6b84"), TOPO = Color.valueOf("f4f7fa");
    private static final int FAIXAS = 12;

    private final Torre torre;
    private final Texture branco;
    private final Pintura[] pinturas; // null onde ainda não há pintura
    private final Matrix4 lugar = new Matrix4();

    Cenario(Torre torre, Texture branco) {
        this.torre = torre;
        this.branco = branco;
        pinturas = new Pintura[torre.telas()];
        for (int i = 0; i < pinturas.length; i++) if (Pintura.existe(i)) pinturas[i] = new Pintura(i, branco);
    }

    void desenharAtras(SpriteBatch lote, int tela, float tempo) {
        if (pinturas[tela] == null) {
            desenharSimples(lote, tela);
            return;
        }
        irPara(lote, tela);
        pinturas[tela].desenharAtras(lote, tempo);
        irPara(lote, 0);
    }

    void desenharNaFrente(SpriteBatch lote, int tela, float tempo) {
        if (pinturas[tela] == null) return;
        irPara(lote, tela);
        pinturas[tela].desenharNaFrente(lote, tempo);
        irPara(lote, 0);
    }

    /** Cada pintura desenha como se fosse a primeira tela; aqui ela é levada para a altura certa. */
    private void irPara(SpriteBatch lote, int tela) {
        lote.setTransformMatrix(lugar.setToTranslation(0, tela * Torre.ALTURA_TELA, 0));
    }

    private void desenharSimples(SpriteBatch lote, int tela) {
        int altura = Torre.ALTURA_TELA / FAIXAS;
        for (int i = 0; i < FAIXAS; i++) {
            lote.setColor(CEU_BAIXO.cpy().lerp(CEU_ALTO, i / (FAIXAS - 1f)));
            lote.draw(branco, 0, tela * Torre.ALTURA_TELA + i * altura, Torre.LARGURA, altura);
        }
        for (int l = tela * Torre.LINHAS; l < (tela + 1) * Torre.LINHAS; l++) {
            for (int c = 0; c < Torre.COLUNAS; c++) if (torre.solido(c, l)) bloco(lote, c, l);
        }
        lote.setColor(Color.WHITE);
    }

    private void bloco(SpriteBatch lote, int c, int l) {
        int b = Torre.BLOCO, x = c * b, y = l * b;
        lote.setColor(PEDRA);
        lote.draw(branco, x, y, b, b);
        lote.setColor(SOMBRA);
        lote.draw(branco, x, y, b, 1);
        lote.draw(branco, x + (l % 2 == 0 ? 0 : b / 2), y, 1, b); // junta dos tijolos
        if (!torre.solido(c, l + 1)) {
            lote.setColor(TOPO);
            lote.draw(branco, x, y + b - 3, b, 3);
        }
    }

    /** Número "aleatório" que é sempre o mesmo para a mesma posição. */
    static int sorteio(int a, int b) {
        int h = a * 374761393 + b * 668265263;
        h = (h ^ (h >>> 13)) * 1274126177;
        return (h ^ (h >>> 16)) & 0x7fffffff;
    }

    void dispose() {
        for (Pintura p : pinturas) if (p != null) p.dispose();
    }
}
