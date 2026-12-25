package torre;

import com.badlogic.gdx.graphics.Color;
import com.badlogic.gdx.graphics.OrthographicCamera;
import com.badlogic.gdx.graphics.Pixmap;
import com.badlogic.gdx.graphics.Texture;
import com.badlogic.gdx.graphics.g2d.SpriteBatch;
import com.badlogic.gdx.graphics.glutils.FrameBuffer;
import com.badlogic.gdx.math.MathUtils;
import com.badlogic.gdx.utils.ScreenUtils;
import java.util.List;

/**
 * O mapa: a torre inteira num papel, com as salas secretas no lugar delas. Cada tela é a própria cena do jogo,
 * reduzida, e se mexe igual. Uma sala secreta fica coberta até ser achada, com uma pista de onde se entra.
 */
final class MapaDaTorre {
    /** Quem sabe desenhar uma tela do jogo, em tamanho normal e no lugar dela na torre. */
    interface Pintor {
        void desenhar(int tela, int lado);
    }

    private static final int REDUZ = 3; // uma tela no mapa tem um terço do tamanho
    private static final int LARGA = Torre.LARGURA / REDUZ, ALTA = Torre.ALTURA_TELA / REDUZ;
    private static final int MARGEM = 20, COLUNAS = 22; // onde começa o texto ao lado da torre e quantas letras cabem
    static final int COLUNAS_DA_PISTA = 24; // dentro da sala secreta
    private static final Color TINTA = Color.valueOf("3a2214"), TINTA_FRACA = Color.valueOf("7d5a38"),
        VERMELHO = Color.valueOf("a3242f"), COBERTA = Color.valueOf("2b1a14f0"), LONGE = Color.valueOf("9a8f96");

    private final Torre torre;
    private final Cenario cenario;
    private final Texture papel = new Texture("interface/papel.png");
    private final FrameBuffer[][] fotos;
    private final OrthographicCamera camera = new OrthographicCamera(Torre.LARGURA, Torre.ALTURA_TELA);
    private int escolhida;
    private float rolagem; // a fase que está no meio da tela; no caminho entre duas, um valor quebrado

    MapaDaTorre(Torre torre, Cenario cenario) {
        this.torre = torre;
        this.cenario = cenario;
        fotos = new FrameBuffer[torre.telas()][3];
    }

    void abrir(int tela) {
        escolhida = tela;
        rolagem = tela;
    }

    void mover(int passo) {
        escolhida = MathUtils.clamp(escolhida + passo, 0, torre.telas() - 1);
    }

    void desenhar(Painel p, Progresso progresso, Jogador jogador, Pintor pintor, float delta, float relogio) {
        rolagem += (escolhida - rolagem) * Math.min(1, delta * 9);
        for (int t = 0; t < torre.telas(); t++) {
            if (!aparece(t)) continue;
            for (int lado = -1; lado <= 1; lado++) {
                if (torre.existe(t, lado) && (lado == 0 || progresso.visitou(t, lado))) fotografar(p.lote, t, lado, pintor);
            }
        }

        p.comecar();
        p.imagem(papel, 0, 0, Painel.LARGURA, Painel.ALTURA, false, Color.WHITE);
        for (int t = 0; t < torre.telas(); t++) if (aparece(t)) fase(p, t, progresso, jogador);
        jogador(p, jogador, relogio);
        p.caixa(0, Painel.ALTURA - 18, Painel.LARGURA, 18, Painel.SOMBRA);
        p.texto("Fase " + (escolhida + 1) + " de " + torre.telas(), 10, Painel.ALTURA - 15, Painel.OURO);
        String teclas = "↑ ↓ percorrem a torre   M fecha";
        p.texto(teclas, Painel.LARGURA - 10 - Painel.largura(teclas), Painel.ALTURA - 15, Painel.CLARO);
        p.acabar();
    }

    /** Onde fica o alto de uma fase no papel. */
    private float alto(int tela) {
        return Math.round((Painel.ALTURA - ALTA) / 2f - (tela - rolagem) * ALTA);
    }

    private boolean aparece(int tela) {
        return alto(tela) > -ALTA && alto(tela) < Painel.ALTURA;
    }

    private void fotografar(SpriteBatch lote, int tela, int lado, Pintor pintor) {
        if (fotos[tela][lado + 1] == null) {
            FrameBuffer nova = new FrameBuffer(Pixmap.Format.RGB888, Torre.LARGURA, Torre.ALTURA_TELA, false);
            nova.getColorBufferTexture().setFilter(Texture.TextureFilter.Linear, Texture.TextureFilter.Linear);
            fotos[tela][lado + 1] = nova;
        }
        FrameBuffer foto = fotos[tela][lado + 1];
        foto.begin();
        ScreenUtils.clear(Color.BLACK);
        camera.position.set((lado + 0.5f) * Torre.LARGURA, (tela + 0.5f) * Torre.ALTURA_TELA, 0);
        camera.update();
        lote.setProjectionMatrix(camera.combined);
        lote.begin();
        pintor.desenhar(tela, lado);
        lote.end();
        foto.end();
    }

    private void fase(Painel p, int t, Progresso progresso, Jogador jogador) {
        float y = alto(t);
        int sala = torre.existe(t, -1) ? -1 : torre.existe(t, 1) ? 1 : 0;
        tela(p, t, 0, progresso.visitou(t, 0));
        if (sala != 0) sala(p, t, sala, progresso);
        p.contorno(LARGA - 1, y - 1, LARGA + 2, ALTA + 2, TINTA);
        if (t == escolhida) {
            p.contorno(LARGA, y, LARGA, ALTA, Painel.OURO);
            p.contorno(LARGA + 1, y + 1, LARGA - 2, ALTA - 2, Painel.OURO);
        }
        legenda(p, t, sala < 0 ? 2 * LARGA + 10 : MARGEM, progresso, jogador);
    }

    private void tela(Painel p, int t, int lado, boolean visitada) {
        p.imagem(fotos[t][lado + 1].getColorBufferTexture(), (lado + 1) * LARGA, alto(t), LARGA, ALTA, true,
            visitada ? Color.WHITE : LONGE);
    }

    private void sala(Painel p, int t, int lado, Progresso progresso) {
        float x = (lado + 1) * LARGA, y = alto(t);
        if (progresso.visitou(t, lado)) {
            tela(p, t, lado, true);
            p.caixa(x, y + ALTA - 15, LARGA, 15, Painel.SOMBRA);
            p.centrado(cenario.nome(t, lado), x, x + LARGA, y + ALTA - 14, Painel.CLARO, 1);
            p.icone(achouPergaminho(t, lado, progresso) ? Icone.PERGAMINHO : Icone.PERGAMINHO_VAZIO, x + LARGA - 20, y + 4);
        } else {
            p.caixa(x, y, LARGA, ALTA, COBERTA);
            p.centrado("?", x, x + LARGA, y + 6, Painel.OURO, 3);
            List<String> pista = Letras.quebrar(cenario.pista(t, lado), COLUNAS_DA_PISTA);
            for (int i = 0; i < pista.size(); i++) p.centrado(pista.get(i), x, x + LARGA, y + 48 + i * Letras.LINHA, Painel.CLARO, 1);
        }
        p.contorno(x - 1, y - 1, LARGA + 2, ALTA + 2, TINTA);
    }

    private boolean achouPergaminho(int t, int lado, Progresso progresso) {
        List<Torre.Ponto> pergaminhos = torre.pergaminhos();
        for (int i = 0; i < pergaminhos.size(); i++) {
            Torre.Ponto s = pergaminhos.get(i);
            boolean aqui = Math.floor(s.y() / Torre.ALTURA_TELA) == t && Math.floor(s.x() / Torre.LARGURA) == lado;
            if (aqui && !progresso.temPergaminho(i)) return false;
        }
        return true;
    }

    private void legenda(Painel p, int t, float x, Progresso progresso, Jogador jogador) {
        float y = alto(t) + 22;
        p.texto("Fase " + (t + 1), x, y, TINTA_FRACA);
        y = p.paragrafo(cenario.nome(t, 0), x, y + 13, COLUNAS, TINTA) + 5;
        List<Torre.Covil> covis = torre.covis();
        for (int i = 0; i < covis.size(); i++) {
            if (covis.get(i).tela() != t) continue;
            boolean livre = progresso.venceu(i);
            p.icone(livre ? Icone.VENCIDO : Icone.CHEFE, x, y);
            p.texto(Chefe.da(i).nome, x + 21, y - 2, TINTA);
            p.texto(livre ? "caminho livre" : "guarda o caminho", x + 21, y + 9, livre ? TINTA_FRACA : VERMELHO);
            y += 26;
        }
        if (jogador.tela() == t) p.texto("Você está aqui", x, y, VERMELHO);
    }

    private void jogador(Painel p, Jogador j, float relogio) {
        float x = LARGA + (float) (j.x + Jogador.LARGURA / 2.0) / REDUZ;
        float y = alto(j.tela()) + ALTA - (float) (j.y - j.tela() * Torre.ALTURA_TELA) / REDUZ;
        float pula = Math.abs(MathUtils.sin(relogio * 4)) * 4;
        p.icone(Icone.CAVALEIRO, Math.round(x) - 7, Math.round(y - 28 - pula));
        p.texto("↓", Math.round(x) - 2, Math.round(y - 16 - pula), Painel.OURO);
    }

    void dispose() {
        papel.dispose();
        for (FrameBuffer[] andar : fotos) for (FrameBuffer f : andar) if (f != null) f.dispose();
    }
}
