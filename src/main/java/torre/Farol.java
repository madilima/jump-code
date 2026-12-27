package torre;

import com.badlogic.gdx.graphics.Color;
import com.badlogic.gdx.graphics.GL20;
import com.badlogic.gdx.graphics.Texture;
import com.badlogic.gdx.graphics.g2d.SpriteBatch;
import com.badlogic.gdx.math.MathUtils;

/**
 * Desenha a luta final: a mariposa, as lâmpadas, o aviso de cada ataque e a luz que volta no fim. As regras estão em
 * Mariposa e em Duelo, e as imagens saem de arte/chefe-final.mjs.
 */
final class Farol {
    private static final Color LUZ = new Color(1, 0.8f, 0.45f, 0.62f), PISCA = new Color(1, 0.72f, 0.4f, 0.3f),
        PO = Color.valueOf("ffdc8c"), AVISO = Color.valueOf("ffd267"), PERIGO = Color.valueOf("ff6f61"),
        TREVAS = Color.valueOf("050310"), ROSADO = Color.valueOf("ff5a78");
    private static final int LARGA = 32, ALTA = 44; // cada desenho de lampadas.png: apagada, piscando e quatro acesas
    private static final int LENTE_LARGA = 72, LENTE_ALTA = 96; // o mesmo em lente.png, que é a última lâmpada
    private static final int ACESAS = 2, QUADROS = 6;
    private static final int FEIXE_ALTO = 120;
    /** De que altura da lente sai a luz, a partir da base dela. */
    private static final int FOCO = 52;

    private final Texture branco;
    private final Painel painel;
    private final Retratos retratos;
    private final Texture lampadas = new Texture("farol/lampadas.png"), lente = new Texture("farol/lente.png"),
        olhos = new Texture("farol/olhos.png"), feixe = new Texture("farol/feixe.png");

    Farol(Painel painel, Retratos retratos, Texture branco) {
        this.painel = painel;
        this.retratos = retratos;
        this.branco = branco;
    }

    // ---- o lugar

    /** O que falta de luz no céu: diminui a cada lâmpada, e some quando o dia nasce. */
    void trevas(SpriteBatch lote, int tela, int acesas, int total) {
        lote.setColor(TREVAS.r, TREVAS.g, TREVAS.b, 0.42f * (total - acesas) / total);
        lote.draw(branco, 0, tela * Torre.ALTURA_TELA, Torre.LARGURA, Torre.ALTURA_TELA);
        lote.setColor(Color.WHITE);
    }

    /** O rosado do céu entre a noite e o dia, mais forte no meio do caminho. "dia" vai de 0 a 1. */
    void aurora(SpriteBatch lote, int tela, float dia) {
        if (dia <= 0 || dia >= 1) return;
        lote.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE);
        lote.setColor(ROSADO.r, ROSADO.g, ROSADO.b, 0.26f * MathUtils.sin(MathUtils.PI * dia));
        lote.draw(branco, 0, tela * Torre.ALTURA_TELA, Torre.LARGURA, Torre.ALTURA_TELA);
        lote.setColor(Color.WHITE);
        lote.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA);
    }

    /** m: a mariposa, ou null fora da luta. Aí as lâmpadas estão todas acesas, se ela já foi vencida, ou apagadas. */
    void lampadas(SpriteBatch lote, Torre torre, Mariposa m, boolean vencida, float relogio) {
        for (int i = 0; i < torre.lampadas().size(); i++) {
            Torre.Ponto p = torre.lampadas().get(i);
            boolean grande = i == torre.lampadas().size() - 1, acesa = m == null ? vencida : m.acesa(i);
            boolean chama = m != null && m.chama(i), pisca = chama && Cenario.sorteio((int) (relogio * 11), i) % 5 < 3;
            float meio = (float) p.x() + Torre.BLOCO / 2f, base = (float) p.y(), luz = base + (grande ? FOCO : 30);
            if (acesa) painel.brilho(meio, luz, grande ? 130 : 74, LUZ, relogio + i);
            else if (pisca) painel.brilho(meio, luz, grande ? 80 : 46, PISCA, relogio);
            int n = acesa ? ACESAS + (int) (relogio * 9 + i) % (QUADROS - ACESAS) : pisca ? 1 : 0;
            if (grande) quadro(lote, lente, n, LENTE_LARGA, LENTE_ALTA, meio, base);
            else quadro(lote, lampadas, n, LARGA, ALTA, meio, base);
        }
    }

    private static void quadro(SpriteBatch lote, Texture folha, int n, int largura, int altura, float meio, float base) {
        lote.draw(folha, Math.round(meio - largura / 2f), base, n * largura, 0, largura, altura);
    }

    /** Os dois feixes da lente, girando. Quando um deles aponta para quem olha, a lente brilha mais. */
    void feixes(SpriteBatch lote, Torre.Ponto onde, float forca, float relogio) {
        float x = (float) onde.x() + Torre.BLOCO / 2f, y = (float) onde.y() + FOCO, giro = relogio * 0.9f;
        float largura = Torre.LARGURA * MathUtils.cos(giro), frente = Math.max(0, MathUtils.sin(giro));
        lote.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE);
        lote.setColor(1, 0.9f, 0.66f, 0.6f * forca);
        lote.draw(feixe, x, y - FEIXE_ALTO / 2f, largura, FEIXE_ALTO);
        lote.draw(feixe, x, y - FEIXE_ALTO / 2f, -largura, FEIXE_ALTO);
        lote.setColor(Color.WHITE);
        lote.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA);
        painel.brilho(x, y, (70 + 130 * frente * frente) * forca, LUZ, relogio);
    }

    /** A imagem de um feixe, que nasce no meio da borda esquerda e abre para a direita. */
    Texture feixe() {
        return feixe;
    }

    // ---- a mariposa

    /** Ela voa atrás das plataformas, e só passa na frente delas quando investe. */
    void mariposa(SpriteBatch lote, Mariposa m, Duelo d, boolean naFrente, float t, float relogio) {
        if (m == null || d == null || !TelaDoDuelo.naCena(d) || naFrente != (m.acao == Mariposa.Acao.INVESTE)) return;
        float x = (float) (m.antesX + (m.x - m.antesX) * t), y = (float) (m.antesY + (m.y - m.antesY) * t);
        if (!d.solto()) y += 3 * MathUtils.sin(relogio * 2.1f);
        float inteiro = TelaDoDuelo.inteiro(d), asas = relogio * ritmo(m.acao);
        float x0 = Math.round(x - d.chefe.largura / 2f), y0 = Math.round(y - d.chefe.altura / 2f);
        po(lote, x, y, inteiro, relogio);
        retratos.montar(lote, d.chefe, x0, y0, -m.lado, inteiro, d.dados(), asas);
        if (!d.solto()) return;
        boolean tonta = m.acao == Mariposa.Acao.TONTA;
        float brilho = tonta ? m.tempo < 24 && m.tempo / 4 % 2 == 0 ? 0.9f : 0 : (float) m.ameaca() * (0.75f + 0.25f * MathUtils.sin(relogio * 25));
        if (brilho > 0) {
            lote.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE);
            lote.setColor(1, 1, 1, brilho);
            lote.draw(olhos, x0, y0, d.chefe.largura, d.chefe.altura, Retratos.quadro(d.chefe, asas) * d.chefe.largura, 0,
                d.chefe.largura, d.chefe.altura, m.lado > 0, false);
            lote.setColor(Color.WHITE);
            lote.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA);
        }
        if (tonta) estrelas(lote, x, y + 44, relogio);
    }

    private static float ritmo(Mariposa.Acao acao) {
        return switch (acao) {
            case VENTA -> 2.6f;
            case INVESTE -> 3.2f;
            case TONTA -> 0.7f;
            default -> 1.25f;
        };
    }

    /** O pó que cai das asas o tempo todo. */
    private void po(SpriteBatch lote, float x, float y, float forca, float relogio) {
        for (int i = 0; i < 22; i++) {
            float cai = (relogio * (0.35f + i % 5 * 0.06f) + Cenario.sorteio(i, 3) % 100 / 100f) % 1;
            float dx = Cenario.sorteio(i, 5 + (int) (relogio * 0.35f)) % 132 - 66 + 5 * MathUtils.sin(relogio * 2 + i);
            lote.setColor(PO.r, PO.g, PO.b, 0.75f * MathUtils.clamp(forca, 0, 1) * (1 - cai) * Math.min(1, cai * 6));
            int lado = 1 + i % 2;
            lote.draw(branco, Math.round(x + dx), Math.round(y + 14 - 92 * cai), lado, lado);
        }
        lote.setColor(Color.WHITE);
    }

    private void estrelas(SpriteBatch lote, float x, float y, float relogio) {
        for (int i = 0; i < 4; i++) {
            float a = relogio * 5 + i * MathUtils.HALF_PI, px = Math.round(x + 24 * MathUtils.cos(a)), py = Math.round(y + 6 * MathUtils.sin(a));
            lote.setColor(AVISO);
            lote.draw(branco, px - 2, py, 5, 1);
            lote.draw(branco, px, py - 2, 1, 5);
        }
        lote.setColor(Color.WHITE);
    }

    /** Por onde ela vai passar, enquanto espreita. A linha fica vermelha quando ela já não muda mais de altura. */
    void aviso(SpriteBatch lote, Mariposa m, float relogio) {
        if (m == null || m.acao != Mariposa.Acao.ESPREITA) return;
        boolean travou = m.travou();
        Color cor = travou ? PERIGO : AVISO;
        lote.setColor(cor.r, cor.g, cor.b, travou ? m.tempo / 4 % 2 == 0 ? 0.9f : 0.5f : 0.5f * (float) m.ameaca());
        int passo = travou ? 12 : 20, risco = travou ? 9 : 8, anda = Math.floorMod((int) (relogio * 90) * m.rumo, passo);
        for (int x = anda - passo; x < Torre.LARGURA; x += passo) lote.draw(branco, x, Math.round(m.y), risco, travou ? 2 : 1);
        lote.setColor(Color.WHITE);
    }

    // ---- o placar da luta

    private static final int PLACAR_LARGO = 172;

    static int inicioDoPlacar() {
        return Painel.LARGURA - PLACAR_LARGO;
    }

    /** As vidas, as lâmpadas acesas e, se a próxima está em outra tela, para que lado ela fica. */
    void placar(Painel p, Duelo d, Mariposa m, Torre torre, int tela, float relogio) {
        int x = inicioDoPlacar();
        p.caixa(x, 0, PLACAR_LARGO, 18, Painel.SOMBRA);
        for (int i = 0; i < Duelo.VIDAS; i++) p.icone(i < d.vidas ? Icone.VIDA : Icone.VIDA_PERDIDA, x + 8 + 17 * i, 1);
        for (int i = 0; i < torre.lampadas().size(); i++) {
            boolean acesa = m.acesa(i) || m.chama(i) && relogio % 0.8f < 0.4f;
            p.icone(acesa ? Icone.LAMPADA : Icone.LAMPADA_APAGADA, x + 68 + 17 * i, 1);
        }
        if (m.atraida() || m.acesas() == torre.lampadas().size()) return;
        int longe = (int) (torre.lampadas().get(m.acesas()).y() / Torre.ALTURA_TELA) - tela;
        if (longe != 0) p.texto(longe > 0 ? "↑" : "↓", x + 157, 3 + (relogio % 0.8f < 0.4f ? 0 : 1), Painel.OURO);
    }

    void dispose() {
        lampadas.dispose();
        lente.dispose();
        olhos.dispose();
        feixe.dispose();
    }
}
