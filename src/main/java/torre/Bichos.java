package torre;

import com.badlogic.gdx.graphics.Texture;
import com.badlogic.gdx.graphics.g2d.SpriteBatch;
import java.util.EnumMap;
import java.util.Map;

/** Desenha os companheiros. As folhas saem de arte/companheiros.mjs, com todos olhando para a direita. */
final class Bichos {
    /** Cada quadro é um quadrado, com o meio das patas na coluna MEIO e na última linha antes de PES. */
    static final int LADO = 44;
    private static final int MEIO = 21, PES = 36;

    private final Map<Bicho, Texture> folhas = new EnumMap<>(Bicho.class);

    Bichos() {
        for (Bicho b : Bicho.values()) folhas.put(b, new Texture("companheiros/" + b.especie + ".png"));
    }

    /** t: quanto do caminho entre o passo anterior da física e o último já passou, de 0 a 1. */
    void desenhar(SpriteBatch lote, Companheiro c, float t) {
        float x = (float) (c.antesX + (c.x - c.antesX) * t), y = (float) (c.antesY + (c.y - c.antesY) * t);
        desenhar(lote, c.bicho, c.acao(), c.quadro(), x, y, c.olhando, 1);
    }

    /** Uma ação que se repete com o relógio, fora da torre. */
    void posar(SpriteBatch lote, Bicho b, Companheiro.Acao acao, float relogio, float x, float y, int escala) {
        desenhar(lote, b, acao, (int) (relogio * acao.porSegundo) % acao.quadros, x, y, 1, escala);
    }

    private void desenhar(SpriteBatch lote, Bicho b, Companheiro.Acao acao, int quadro, float x, float y, int olhando, int escala) {
        boolean esquerda = olhando < 0;
        lote.draw(folhas.get(b), x - (esquerda ? LADO - MEIO : MEIO) * escala, y - (LADO - PES) * escala, LADO * escala, LADO * escala,
            quadro * LADO, acao.ordinal() * LADO, LADO, LADO, esquerda, false);
    }

    void dispose() {
        folhas.values().forEach(Texture::dispose);
    }
}
