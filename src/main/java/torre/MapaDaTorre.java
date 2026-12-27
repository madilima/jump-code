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
 * O mapa: um papel para cada mundo, com a torre inteira e as salas secretas no lugar delas. Cada tela é a própria cena
 * do jogo, reduzida, e se mexe igual. Uma sala secreta fica coberta até ser achada, com uma pista de onde se entra.
 */
final class MapaDaTorre {
    /** Quem sabe desenhar uma tela do jogo, em tamanho normal e no lugar dela na torre. */
    interface Pintor {
        void desenhar(Torre torre, int tela, int lado);
    }

    /** O papel de um mundo e as cores do que se escreve nele. */
    private record Folha(Texture papel, Color tinta, Color fraca, Color alerta) {
        Folha(int mundo, String tinta, String fraca, String alerta) {
            this(new Texture("interface/papel-" + mundo + ".png"), Color.valueOf(tinta), Color.valueOf(fraca), Color.valueOf(alerta));
        }
    }

    private static final int REDUZ = 3; // uma tela no mapa tem um terço do tamanho
    private static final int LARGA = Torre.LARGURA / REDUZ, ALTA = Torre.ALTURA_TELA / REDUZ;
    private static final int MARGEM = 20, COLUNAS = 22; // onde começa o texto ao lado da torre e quantas letras cabem
    static final int COLUNAS_DA_PISTA = 24; // dentro da sala secreta
    private static final Color COBERTA = Color.valueOf("2b1a14f0"), LONGE = Color.valueOf("9a8f96");
    private static final float RAPIDO = 9, DEVAGAR = 1.5f; // quanto do caminho a rolagem anda por segundo

    private final List<Torre> mundos;
    private final List<Cenario> cenarios;
    private final Folha[] folhas = {
        new Folha(1, "3a2214", "7d5a38", "a3242f"), new Folha(2, "e6ecff", "93a5d6", "ff9aa2"),
        new Folha(3, "ffeed8", "c39ac8", "ffb07a"), new Folha(4, "122a52", "42689c", "b01f45"),
        new Folha(5, "e2fff8", "6fb4bc", "ff86c8"), new Folha(6, "3b2a18", "8a6a44", "9c2a2a")
    };
    private final FrameBuffer[][][] fotos;
    private final OrthographicCamera camera = new OrthographicCamera(Torre.LARGURA, Torre.ALTURA_TELA);
    private Torre torre;
    private Cenario cenario;
    private Folha folha;
    private int escolhida; // a fase
    private float rolagem; // a tela da torre que está no meio; no caminho entre duas, um valor quebrado
    private float pressa;

    MapaDaTorre(List<Torre> mundos, List<Cenario> cenarios) {
        this.mundos = mundos;
        this.cenarios = cenarios;
        fotos = new FrameBuffer[mundos.size()][][];
        for (int m = 0; m < fotos.length; m++) fotos[m] = new FrameBuffer[mundos.get(m).telas()][3];
    }

    void abrir(Torre torre, int tela) {
        this.torre = torre;
        cenario = cenarios.get(torre.mundo() - 1);
        folha = folhas[torre.mundo() - 1];
        escolhida = torre.fase(tela);
        rolagem = meio(escolhida);
        pressa = RAPIDO;
    }

    /** A tela que fica no meio de uma fase. Entre dois andares, é um valor quebrado. */
    private float meio(int fase) {
        return (torre.primeira(fase) + torre.primeira(fase + 1) - 1) / 2f;
    }

    /** Abre o mapa de um mundo novo mostrando tudo o que vem pela frente, do alto até a primeira fase. */
    void apresentar(Torre torre) {
        abrir(torre, 0);
        rolagem = torre.telas() - 1;
        pressa = DEVAGAR;
    }

    void mover(int passo) {
        escolhida = MathUtils.clamp(escolhida + passo, 0, torre.fases() - 1);
        pressa = RAPIDO;
    }

    /** Vira a página, se o jogador já esteve no outro mundo. */
    void virar(int passo, Progresso progresso) {
        int m = torre.mundo() + passo;
        if (aberto(m, progresso)) abrir(mundos.get(m - 1), passo > 0 ? 0 : mundos.get(m - 1).telas() - 1);
    }

    private boolean aberto(int mundo, Progresso progresso) {
        return mundo >= 1 && mundo <= mundos.size() && progresso.visitou(mundo, 0, 0);
    }

    void desenhar(Painel p, Progresso progresso, Jogador jogador, Pintor pintor, float delta, float relogio) {
        rolagem += (meio(escolhida) - rolagem) * Math.min(1, delta * pressa);
        for (int t = 0; t < torre.telas(); t++) {
            if (!aparece(t)) continue;
            for (int lado = -1; lado <= 1; lado++) {
                if (torre.existe(t, lado) && (lado == 0 || visitou(progresso, t, lado))) fotografar(p.lote, t, lado, pintor);
            }
        }

        p.comecar();
        p.imagem(folha.papel, 0, 0, Painel.LARGURA, Painel.ALTURA, false, Color.WHITE);
        for (int t = 0; t < torre.telas(); t++) tela(p, t, 0, visitou(progresso, t, 0));
        for (int f = 0; f < torre.fases(); f++) {
            if (alto(torre.primeira(f + 1) - 1) < Painel.ALTURA && alto(torre.primeira(f)) > -ALTA) fase(p, f, progresso, jogador);
        }
        if (jogador.mundo() == torre.mundo()) jogador(p, jogador, relogio);
        p.caixa(0, Painel.ALTURA - 18, Painel.LARGURA, 18, Painel.SOMBRA);
        p.texto("Mundo " + torre.mundo() + ", fase " + (escolhida + 1) + " de " + torre.fases(), 10, Painel.ALTURA - 15, Painel.OURO);
        boolean vira = aberto(torre.mundo() - 1, progresso) || aberto(torre.mundo() + 1, progresso);
        String teclas = "↑ ↓ sobe e desce   " + (vira ? "← → outro mundo   " : "") + "M fecha";
        p.texto(teclas, Painel.LARGURA - 10 - Painel.largura(teclas), Painel.ALTURA - 15, Painel.CLARO);
        p.acabar();
    }

    private boolean visitou(Progresso progresso, int tela, int lado) {
        return progresso.visitou(torre.mundo(), tela, lado);
    }

    /** Onde fica o alto de uma tela no papel. */
    private float alto(int tela) {
        return Math.round((Painel.ALTURA - ALTA) / 2f - (tela - rolagem) * ALTA);
    }

    private boolean aparece(int tela) {
        return alto(tela) > -ALTA && alto(tela) < Painel.ALTURA;
    }

    private void fotografar(SpriteBatch lote, int tela, int lado, Pintor pintor) {
        FrameBuffer[] andar = fotos[torre.mundo() - 1][tela];
        if (andar[lado + 1] == null) {
            FrameBuffer nova = new FrameBuffer(Pixmap.Format.RGB888, Torre.LARGURA, Torre.ALTURA_TELA, false);
            nova.getColorBufferTexture().setFilter(Texture.TextureFilter.Linear, Texture.TextureFilter.Linear);
            andar[lado + 1] = nova;
        }
        FrameBuffer foto = andar[lado + 1];
        foto.begin();
        ScreenUtils.clear(Color.BLACK);
        camera.position.set((lado + 0.5f) * Torre.LARGURA, (tela + 0.5f) * Torre.ALTURA_TELA, 0);
        camera.update();
        lote.setProjectionMatrix(camera.combined);
        lote.begin();
        pintor.desenhar(torre, tela, lado);
        lote.end();
        foto.end();
    }

    /** O contorno de uma fase com todos os andares, a sala secreta e o que se escreve ao lado. */
    private void fase(Painel p, int f, Progresso progresso, Jogador jogador) {
        int t0 = torre.primeira(f), t1 = torre.primeira(f + 1), sala = torre.existe(t0, -1) ? -1 : torre.existe(t0, 1) ? 1 : 0;
        float y = alto(t1 - 1), altura = (t1 - t0) * ALTA;
        if (sala != 0) sala(p, t0, sala, progresso);
        p.contorno(LARGA - 1, y - 1, LARGA + 2, altura + 2, folha.tinta);
        if (f == escolhida) {
            p.contorno(LARGA, y, LARGA, altura, Painel.OURO);
            p.contorno(LARGA + 1, y + 1, LARGA - 2, altura - 2, Painel.OURO);
        }
        legenda(p, f, sala < 0 ? 2 * LARGA + 10 : MARGEM, progresso, jogador);
    }

    private void tela(Painel p, int t, int lado, boolean visitada) {
        if (!aparece(t)) return; // só as que aparecem foram fotografadas
        p.imagem(fotos[torre.mundo() - 1][t][lado + 1].getColorBufferTexture(), (lado + 1) * LARGA, alto(t), LARGA, ALTA,
            true, visitada ? Color.WHITE : LONGE);
    }

    /** Uma sala, a partir da tela em que ela começa. Os andares em que o jogador não esteve ficam cobertos. */
    private void sala(Painel p, int t0, int lado, Progresso progresso) {
        int t = t0;
        boolean achada = false;
        for (; torre.existe(t, lado) && torre.fase(t) == torre.fase(t0); t++) {
            boolean visitada = visitou(progresso, t, lado);
            achada |= visitada;
            if (visitada) tela(p, t, lado, true);
            else p.caixa((lado + 1) * LARGA, alto(t), LARGA, ALTA, COBERTA);
            if (visitada) pergaminho(p, t, lado, (lado + 1) * LARGA + LARGA - 20, alto(t) + 19, progresso);
        }
        float x = (lado + 1) * LARGA, y = alto(t - 1);
        if (achada) {
            p.caixa(x, y, LARGA, 15, Painel.SOMBRA);
            p.centrado(cenario.nome(t0, lado), x, x + LARGA, y + 1, Painel.CLARO, 1);
        } else {
            p.centrado("?", x, x + LARGA, y + 6, Painel.OURO, 3);
            List<String> pista = Letras.quebrar(cenario.pista(t0, lado), COLUNAS_DA_PISTA);
            for (int i = 0; i < pista.size(); i++) p.centrado(pista.get(i), x, x + LARGA, y + 48 + i * Letras.LINHA, Painel.CLARO, 1);
        }
        p.contorno(x - 1, y - 1, LARGA + 2, (t - t0) * ALTA + 2, folha.tinta);
    }

    /** O ícone do pergaminho de uma tela, cheio depois de achado. Sem pergaminho ali, não desenha nada. */
    private void pergaminho(Painel p, int t, int lado, float x, float y, Progresso progresso) {
        for (Torre.Pergaminho s : torre.pergaminhos()) {
            boolean aqui = Math.floor(s.y() / Torre.ALTURA_TELA) == t && Math.floor(s.x() / Torre.LARGURA) == lado;
            if (aqui) p.icone(progresso.temPergaminho(s.numero()) ? Icone.PERGAMINHO : Icone.PERGAMINHO_VAZIO, x, y);
        }
    }

    private void legenda(Painel p, int f, float x, Progresso progresso, Jogador jogador) {
        float y = alto(torre.primeira(f + 1) - 1) + 22;
        p.texto("Fase " + torre.nome(f, 0), x, y, folha.fraca);
        y = p.paragrafo(cenario.nome(torre.primeira(f), 0), x, y + 13, COLUNAS, folha.tinta) + 5;
        for (Torre.Covil c : torre.covis()) {
            if (torre.fase(c.tela()) != f) continue;
            boolean livre = progresso.venceu(c.chefe());
            p.icone(livre ? Icone.VENCIDO : Icone.CHEFE, x, y);
            y = p.paragrafo(Chefe.da(c.chefe()).nome, x + 21, y - 2, COLUNAS - 4, folha.tinta);
            boolean portal = naTela(torre.portal(), c.tela());
            p.texto(livre ? portal ? "portal aberto" : "caminho livre"
                : portal ? "guarda o portal" : naTela(torre.bandeira(), c.tela()) ? "guarda a bandeira" : "guarda o caminho",
                x + 21, y, livre ? folha.fraca : folha.alerta);
            y += 17;
        }
        if (torre.chefeFinal() >= 0) {
            boolean livre = progresso.venceu(torre.chefeFinal());
            p.icone(livre ? Icone.LAMPADA : Icone.CHEFE, x, y);
            y = p.paragrafo(Chefe.da(torre.chefeFinal()).nome, x + 21, y - 2, COLUNAS - 4, folha.tinta);
            p.texto(livre ? "a luz voltou" : "apagou a luz", x + 21, y, livre ? folha.fraca : folha.alerta);
            y += 17;
        }
        if (jogador.mundo() == torre.mundo() && torre.fase(jogador.tela()) == f) p.texto("Você está aqui", x, y, folha.alerta);
    }

    private static boolean naTela(Torre.Ponto ponto, int tela) {
        return ponto != null && (int) (ponto.y() / Torre.ALTURA_TELA) == tela;
    }

    private void jogador(Painel p, Jogador j, float relogio) {
        float x = LARGA + (float) (j.x + Jogador.LARGURA / 2.0) / REDUZ;
        float y = alto(j.tela()) + ALTA - (float) (j.y - j.tela() * Torre.ALTURA_TELA) / REDUZ;
        float pula = Math.abs(MathUtils.sin(relogio * 4)) * 4;
        p.icone(Icone.CAVALEIRO, Math.round(x) - 7, Math.round(y - 28 - pula));
        p.texto("↓", Math.round(x) - 2, Math.round(y - 16 - pula), Painel.OURO);
    }

    void dispose() {
        for (Folha f : folhas) f.papel.dispose();
        for (FrameBuffer[][] mundo : fotos) for (FrameBuffer[] andar : mundo) for (FrameBuffer f : andar) if (f != null) f.dispose();
    }
}
