package torre;

import com.badlogic.gdx.graphics.Color;
import com.badlogic.gdx.graphics.Texture;
import com.badlogic.gdx.graphics.g2d.SpriteBatch;
import com.badlogic.gdx.math.Matrix4;

/**
 * O que se vê em volta do jogador num mundo. Cada tela tem a sua pintura; uma tela nova, enquanto não tem, aparece com
 * blocos simples desenhados a partir do mapa.
 */
final class Cenario {
    private static final Color CEU_ALTO = Color.valueOf("2b4a7a"), CEU_BAIXO = Color.valueOf("88b4d0");
    private static final Color PEDRA = Color.valueOf("7f8fa6"), SOMBRA = Color.valueOf("5c6b84"), TOPO = Color.valueOf("f4f7fa");
    private static final int FAIXAS = 12;

    private final Torre torre;
    private final Texture branco;
    private final Pintura[][] pinturas; // [fase][lado + 1]; null onde ainda não há pintura
    private final Matrix4 lugar = new Matrix4();

    Cenario(Torre torre, Texture branco) {
        this.torre = torre;
        this.branco = branco;
        pinturas = new Pintura[torre.telas()][3];
        for (int tela = 0; tela < torre.telas(); tela++) {
            for (int lado = -1; lado <= 1; lado++) {
                String nome = torre.nome(tela, lado);
                if (torre.existe(tela, lado) && Pintura.existe(nome)) pinturas[tela][lado + 1] = new Pintura(nome, branco);
            }
        }
    }

    void desenharAtras(SpriteBatch lote, int tela, int lado, float tempo) {
        Pintura pintura = pinturas[tela][lado + 1];
        if (pintura == null) {
            desenharSimples(lote, tela, lado);
            return;
        }
        irPara(lote, tela, lado);
        pintura.desenharAtras(lote, tempo);
        irPara(lote, 0, 0);
    }

    void desenharNaFrente(SpriteBatch lote, int tela, int lado, float tempo) {
        Pintura pintura = pinturas[tela][lado + 1];
        if (pintura == null) return;
        irPara(lote, tela, lado);
        pintura.desenharNaFrente(lote, tempo);
        irPara(lote, 0, 0);
    }

    String nome(int tela, int lado) {
        Pintura pintura = pinturas[tela][lado + 1];
        return pintura != null ? pintura.nome : "Ainda sem pintura";
    }

    /** Uma pista de onde fica a entrada de uma sala secreta. */
    String pista(int tela, int lado) {
        Pintura pintura = pinturas[tela][lado + 1];
        return pintura != null ? pintura.pista : "";
    }

    /** Cada pintura desenha como se fosse a primeira fase; aqui ela é levada para o lugar certo. */
    private void irPara(SpriteBatch lote, int tela, int lado) {
        lote.setTransformMatrix(lugar.setToTranslation(lado * Torre.LARGURA, tela * Torre.ALTURA_TELA, 0));
    }

    private void desenharSimples(SpriteBatch lote, int tela, int lado) {
        int altura = Torre.ALTURA_TELA / FAIXAS, c0 = lado * Torre.COLUNAS;
        for (int i = 0; i < FAIXAS; i++) {
            lote.setColor(CEU_BAIXO.cpy().lerp(CEU_ALTO, i / (FAIXAS - 1f)));
            lote.draw(branco, lado * Torre.LARGURA, tela * Torre.ALTURA_TELA + i * altura, Torre.LARGURA, altura);
        }
        for (int l = tela * Torre.LINHAS; l < (tela + 1) * Torre.LINHAS; l++) {
            for (int c = c0; c < c0 + Torre.COLUNAS; c++) if (torre.solido(c, l)) bloco(lote, c, l);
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
        for (Pintura[] andar : pinturas) for (Pintura p : andar) if (p != null) p.dispose();
    }
}
