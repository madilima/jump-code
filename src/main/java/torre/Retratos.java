package torre;

import com.badlogic.gdx.graphics.Color;
import com.badlogic.gdx.graphics.Texture;
import com.badlogic.gdx.graphics.g2d.SpriteBatch;
import com.badlogic.gdx.math.MathUtils;

/** Desenha os chefes: inteiros, em pedaços que se juntam ou se espalham, ou só a sombra. "golpe" diz quantos ele já levou. */
final class Retratos {
    private static final int PEDACO = 6; // lado de cada pedaço, em pixels
    private static final float POR_SEGUNDO = 8;

    private final Texture[] imagens = new Texture[Chefe.values().length];

    Retratos() {
        for (Chefe c : Chefe.values()) imagens[c.ordinal()] = new Texture("chefes/" + c.imagem + ".png");
    }

    /** (x, y) é o canto de baixo à esquerda. */
    void desenhar(SpriteBatch lote, Chefe c, float x, float y, int golpe, float relogio) {
        lote.draw(imagens[c.ordinal()], x, y, quadro(c, relogio) * c.largura, fileira(c, golpe), c.largura, c.altura);
    }

    /** "inteiro" vai de 0, com os pedaços longe e invisíveis, até 1, com o chefe montado. */
    private void emPedacos(SpriteBatch lote, Chefe c, float x, float y, float inteiro, int golpe, float relogio) {
        if (inteiro >= 1) {
            desenhar(lote, c, x, y, golpe, relogio);
            return;
        }
        int x0 = quadro(c, relogio) * c.largura, y0 = fileira(c, golpe);
        for (int py = 0; py < c.altura; py += PEDACO) {
            for (int px = 0; px < c.largura; px += PEDACO) {
                int largura = Math.min(PEDACO, c.largura - px), altura = Math.min(PEDACO, c.altura - py);
                float atraso = Cenario.sorteio(px, py) % 100 / 100f, giro = Cenario.sorteio(py, px + 7) % 628 / 100f;
                float junto = MathUtils.clamp(inteiro * 1.6f - atraso * 0.6f, 0, 1);
                if (junto <= 0) continue;
                float longe = (1 - junto) * (1 - junto);
                float dx = longe * ((px - c.largura / 2f) * 1.4f + 70 * MathUtils.cos(giro));
                float dy = longe * ((c.altura / 2f - py) * 1.1f + 70 * MathUtils.sin(giro));
                lote.setColor(1, 1, 1, junto);
                lote.draw(imagens[c.ordinal()], Math.round(x + px + dx), Math.round(y + c.altura - py - altura + dy),
                    x0 + px, y0 + py, largura, altura);
            }
        }
        lote.setColor(Color.WHITE);
    }

    /** O chefe no lugar dele na torre. */
    void naTorre(SpriteBatch lote, Chefe c, int tela, float inteiro, int golpe, float relogio) {
        emPedacos(lote, c, c.x, embaixo(c, tela), inteiro, golpe, relogio);
    }

    /** Só o vulto, para o mapa: alguém espera ali. */
    void vulto(SpriteBatch lote, Chefe c, int tela, float relogio) {
        lote.setColor(0.06f, 0.03f, 0.1f, 0.85f);
        desenhar(lote, c, c.x, embaixo(c, tela), 0, relogio);
        lote.setColor(Color.WHITE);
    }

    private static float embaixo(Chefe c, int tela) {
        return (tela + 1) * Torre.ALTURA_TELA - c.y - c.altura;
    }

    private static int fileira(Chefe c, int golpe) {
        return Math.min(golpe, c.golpes - 1) * c.altura;
    }

    private static int quadro(Chefe c, float relogio) {
        return (int) (relogio * POR_SEGUNDO) % c.quadros;
    }

    void dispose() {
        for (Texture t : imagens) t.dispose();
    }
}
