package torre;

import com.badlogic.gdx.graphics.Texture;
import com.badlogic.gdx.graphics.g2d.SpriteBatch;

/**
 * O personagem: escolhe e desenha o quadro certo para o que o jogador está fazendo. Os quadros ficam em
 * personagem/cavaleiro.png, gerada por arte/cavaleiro.mjs, todos olhando para a direita.
 */
final class Cavaleiro {
    /** Cada quadro é um quadrado, com os pés do cavaleiro na coluna MEIO e na última linha antes de PES. */
    static final int LADO = 56;
    private static final int MEIO = 30, PES = 48;
    private static final float PASSADA = 35; // pixels percorridos em uma volta da corrida
    private static final float DURACAO_DO_POUSO = 0.14f;

    /** As linhas da imagem, na ordem em que o script as grava, e quantos quadros cada uma tem. */
    enum Acao {
        PARADO(6), PISCANDO(6), CORRENDO(8), CARREGANDO(4), SUBINDO(2), AUGE(1), CAINDO(3), RICOCHETE(2),
        POUSO(2), ESBORRACHADO(1), GOLPE(5), GOLPE_NO_AR(5);

        final int quadros;

        Acao(int quadros) {
            this.quadros = quadros;
        }
    }

    private final Texture folha = new Texture("personagem/cavaleiro.png");
    private boolean estavaNoAr;
    private float pousouEm = -1;

    /** Desenha com os pés em (x, y), o canto inferior esquerdo do jogador. golpe: há quantos passos ele tirou a espada, ou -1. */
    void desenhar(SpriteBatch lote, Jogador j, float x, float y, float relogio, int golpe) {
        if (j.noChao && estavaNoAr) pousouEm = relogio;
        estavaNoAr = !j.noChao;

        Acao acao = golpe < 0 ? acao(j, relogio) : j.noChao ? Acao.GOLPE : Acao.GOLPE_NO_AR;
        float quadro = switch (acao) {
            // A corrida segue a distância, e não o relógio, para o pé não escorregar no chão.
            case CORRENDO -> x * j.olhando / PASSADA * acao.quadros;
            case CARREGANDO -> (j.carga - 1f) / Jogador.CARGA_MAX * acao.quadros;
            case POUSO -> (relogio - pousouEm) / DURACAO_DO_POUSO * acao.quadros;
            case PARADO, PISCANDO -> relogio * 5;
            // A espada sobe e desce num instante, e demora a se recolher.
            case GOLPE, GOLPE_NO_AR -> golpe < 3 ? 0 : golpe < 6 ? 1 : golpe < 10 ? 2 : golpe < 16 ? 3 : 4;
            default -> relogio * 12;
        };
        int coluna = Math.floorMod((int) Math.floor(quadro), acao.quadros);

        // Treme um pouco quando o pulo está quase no máximo.
        if (j.carga > Jogador.CARGA_MAX * 0.8f) x += j.carga % 4 < 2 ? 0.5f : -0.5f;
        boolean esquerda = j.olhando < 0;
        float meio = x + Jogador.LARGURA / 2f - (esquerda ? LADO - MEIO : MEIO);
        lote.draw(folha, meio, y - (LADO - PES), LADO, LADO,
            coluna * LADO, acao.ordinal() * LADO, LADO, LADO, esquerda, false);
    }

    private Acao acao(Jogador j, float relogio) {
        if (!j.noChao) {
            if (j.vx * j.olhando < 0) return Acao.RICOCHETE; // bateu na parede e voltou de costas
            if (j.vy > 150) return Acao.SUBINDO;
            return j.vy > -110 ? Acao.AUGE : Acao.CAINDO;
        }
        if (j.carga > 0) return Acao.CARREGANDO;
        if (j.esborrachado) return Acao.ESBORRACHADO;
        if (j.vx != 0) return Acao.CORRENDO;
        if (relogio - pousouEm < DURACAO_DO_POUSO) return Acao.POUSO;
        return relogio % 3.4f < 0.12f ? Acao.PISCANDO : Acao.PARADO;
    }

    void dispose() {
        folha.dispose();
    }
}
