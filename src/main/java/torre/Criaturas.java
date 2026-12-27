package torre;

import com.badlogic.gdx.graphics.GL20;
import com.badlogic.gdx.graphics.Texture;
import com.badlogic.gdx.graphics.g2d.SpriteBatch;
import java.util.EnumMap;
import java.util.Map;

/** Desenha os inimigos e o que a luta solta no ar. As folhas saem do pixelfx, por arte/inimigos.mjs e arte/efeitos.mjs. */
final class Criaturas {
    /** Quantas cores cada criatura tem na folha, uma fileira para cada mundo. */
    static final int CORES = 5;

    /** O primeiro mundo em que os inimigos atiram: é dele a primeira cor da folha dos tiros. */
    private static final int ATIRAM = 3;

    private final Map<Especie, Texture> especies = new EnumMap<>(Especie.class);
    private final Map<Efeito, Texture> efeitos = new EnumMap<>(Efeito.class);

    Criaturas() {
        for (Especie e : Especie.values()) especies.put(e, new Texture("inimigos/" + e.imagem + ".png"));
        for (Efeito e : Efeito.values()) efeitos.put(e, new Texture("efeitos/" + e.imagem + ".png"));
    }

    /** t: quanto do caminho entre o passo anterior da física e o último já passou, de 0 a 1. */
    void inimigos(SpriteBatch lote, Combate combate, int mundo, int tela, float t, float relogio) {
        for (Inimigo i : combate.inimigos()) {
            if (!i.viva() || i.ninho.tela() != tela) continue;
            float x = (float) (i.antesX + (i.x - i.antesX) * t), y = (float) (i.antesY + (i.y - i.antesY) * t);
            Texture folha = especies.get(i.especie);
            Quadros q = i.especie.quadros;
            int cor = (mundo - 1) % CORES;
            quadro(lote, folha, q, i.quadro(), cor, x, y, i.olhando);
            if (i.tonta() && (int) (relogio * 20) % 2 == 0) {
                // Somar o desenho a ele mesmo dá o clarão de quem levou um golpe.
                lote.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE);
                for (int n = 0; n < 2; n++) quadro(lote, folha, q, i.quadro(), cor, x, y, i.olhando);
                lote.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA);
            }
            if (i.congelada()) congelar(lote, i, relogio);
            // O tiro cresce na frente do olho enquanto ele mira.
            if (i.pontaria() > 0) orbe(lote, mundo, (int) (relogio * 24), x + i.olhando * 14, y, i.olhando, (float) i.pontaria());
        }
    }

    private void congelar(SpriteBatch lote, Inimigo i, float relogio) {
        double[] c = i.corpo();
        float meio = (float) (c[0] + c[2]) / 2, pes = (float) c[1] - 2;
        // Quem é comprido precisa de mais de um bloco.
        float lado = c[2] - c[0] > 50 ? 20 : 0;
        for (float d = -lado; d <= lado; d += 2 * Math.max(1, lado)) {
            quadro(lote, efeitos.get(Efeito.BLOCO), Efeito.BLOCO.quadros, Efeito.BLOCO.quadros.em(relogio), 0, meio + d, pes, 1);
        }
    }

    private void orbe(SpriteBatch lote, int mundo, int n, float x, float y, int lado, float tamanho) {
        Quadros q = Efeito.ORBE.quadros;
        int fileira = Math.max(0, Math.min(CORES, mundo) - ATIRAM);
        float largura = q.largura() * tamanho, meio = (lado < 0 ? q.largura() - q.meio() : q.meio()) * tamanho;
        lote.draw(efeitos.get(Efeito.ORBE), x - meio, y - q.base() * tamanho, largura, q.altura() * tamanho,
            n % q.quantos() * q.largura(), fileira * q.altura(), q.largura(), q.altura(), lado < 0, false);
    }

    /** Tudo o que passa na frente do cavaleiro, que está com os pés em (x, y), o canto de baixo do corpo dele. */
    void efeitos(SpriteBatch lote, Combate combate, Jogador j, int mundo, float x, float y, float t, float relogio) {
        float meio = x + Jogador.LARGURA / 2f;
        for (Combate.Disparo d : combate.disparos()) {
            float dx = (float) (d.antesX + (d.x - d.antesX) * t), dy = (float) (d.antesY + (d.y - d.antesY) * t);
            orbe(lote, mundo, d.passos / 4, dx, dy, d.lado(), 1);
        }
        for (Combate.Tiro tiro : combate.tiros()) {
            Efeito e = tiro.poder == Poder.FOGO ? Efeito.FOGO : Efeito.GELO;
            float onde = (float) (tiro.antesX + (tiro.x - tiro.antesX) * t);
            desenhar(lote, e, e.quadros.em(tiro.passos * Jogador.PASSO), onde, (float) tiro.y, tiro.lado);
        }
        for (Combate.Figura f : combate.figuras()) {
            desenhar(lote, f.efeito, (int) (f.passos * Jogador.PASSO * f.efeito.quadros.porSegundo()), (float) f.x, (float) f.y, f.lado);
        }
        int corte = (int) Math.floor((combate.golpe() - 1) * Jogador.PASSO * Efeito.CORTE.quadros.porSegundo());
        if (combate.golpe() >= 1) desenhar(lote, Efeito.CORTE, corte, meio, y - 5, j.olhando);
        int escudo = combate.escudo();
        if (escudo > 75 || escudo / 6 % 2 == 1) { // pisca antes de acabar
            desenhar(lote, Efeito.ESCUDO, Efeito.ESCUDO.quadros.em(relogio * 1.5), meio, y - 5, 1);
        }
    }

    private void desenhar(SpriteBatch lote, Efeito e, int n, float x, float y, int lado) {
        if (n < e.quadros.quantos()) quadro(lote, efeitos.get(e), e.quadros, n, 0, x, y, lado);
    }

    /** Um quadro com a origem do desenho em (x, y), virado para um lado. */
    private static void quadro(SpriteBatch lote, Texture folha, Quadros q, int n, int fileira, float x, float y, int lado) {
        boolean esquerda = lado < 0;
        lote.draw(folha, x - (esquerda ? q.largura() - q.meio() : q.meio()), y - q.base(), q.largura(), q.altura(),
            n * q.largura(), fileira * q.altura(), q.largura(), q.altura(), esquerda, false);
    }

    void dispose() {
        especies.values().forEach(Texture::dispose);
        efeitos.values().forEach(Texture::dispose);
    }
}
