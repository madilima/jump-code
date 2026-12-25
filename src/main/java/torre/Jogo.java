package torre;

import com.badlogic.gdx.ApplicationAdapter;
import com.badlogic.gdx.Gdx;
import com.badlogic.gdx.Input.Keys;
import com.badlogic.gdx.graphics.Color;
import com.badlogic.gdx.graphics.Pixmap;
import com.badlogic.gdx.graphics.Texture;
import com.badlogic.gdx.graphics.g2d.BitmapFont;
import com.badlogic.gdx.graphics.g2d.SpriteBatch;
import com.badlogic.gdx.utils.Align;
import com.badlogic.gdx.utils.ScreenUtils;
import com.badlogic.gdx.utils.viewport.FitViewport;
import java.util.Locale;

public class Jogo extends ApplicationAdapter {
    // O texto usa o dobro da resolução do jogo para ficar legível.
    private static final int TEXTO_LARGURA = Torre.LARGURA * 2;
    private static final int TEXTO_ALTURA = Torre.ALTURA_TELA * 2;
    private static final int PLACAR_LARGO = 135, PLACAR_ALTO = 21; // em pixels do jogo

    private final FitViewport visaoJogo = new FitViewport(Torre.LARGURA, Torre.ALTURA_TELA);
    private final FitViewport visaoTexto = new FitViewport(TEXTO_LARGURA, TEXTO_ALTURA);

    private SpriteBatch lote;
    private BitmapFont fonte;
    private Texture branco;
    private Cavaleiro cavaleiro;
    private Cenario cenario;

    private Torre torre;
    protected Jogador jogador;
    private double xAnterior, yAnterior;
    private double sobra;
    private float relogio; // segundos desde que o jogo abriu, para as animações
    private int passos;
    private boolean venceu;

    @Override
    public void create() {
        Pixmap ponto = new Pixmap(1, 1, Pixmap.Format.RGBA8888);
        ponto.setColor(Color.WHITE);
        ponto.fill();
        branco = new Texture(ponto);
        ponto.dispose();

        lote = new SpriteBatch();
        fonte = new BitmapFont();
        cavaleiro = new Cavaleiro();
        torre = Torre.carregar();
        cenario = new Cenario(torre, branco);
        reiniciar();
    }

    private void reiniciar() {
        jogador = new Jogador(torre);
        xAnterior = jogador.x;
        yAnterior = jogador.y;
        sobra = 0;
        passos = 0;
        venceu = false;
    }

    protected Entrada lerEntrada() {
        return new Entrada(
            Gdx.input.isKeyPressed(Keys.LEFT) || Gdx.input.isKeyPressed(Keys.A),
            Gdx.input.isKeyPressed(Keys.RIGHT) || Gdx.input.isKeyPressed(Keys.D),
            Gdx.input.isKeyPressed(Keys.SPACE));
    }

    @Override
    public void render() {
        if (Gdx.input.isKeyJustPressed(Keys.ESCAPE)) Gdx.app.exit();
        if (Gdx.input.isKeyJustPressed(Keys.R)) reiniciar();

        // Física em passo fixo: o pulo é igual em qualquer taxa de quadros.
        // O limite evita que uma travada longa vire uma avalanche de passos.
        sobra += Math.min(Gdx.graphics.getDeltaTime(), 0.1f);
        relogio += Gdx.graphics.getDeltaTime();
        while (sobra >= Jogador.PASSO) {
            sobra -= Jogador.PASSO;
            if (!venceu) avancar();
        }
        desenhar();
    }

    private void avancar() {
        xAnterior = jogador.x;
        yAnterior = jogador.y;
        jogador.passo(lerEntrada());
        passos++;
        if (jogador.chegou()) {
            venceu = true;
            xAnterior = jogador.x;
            yAnterior = jogador.y;
        }
    }

    private void desenhar() {
        ScreenUtils.clear(Color.BLACK);

        // A câmera não segue o jogador: troca de tela inteira quando ele muda de tela.
        int tela = jogador.tela();
        visaoJogo.apply();
        visaoJogo.getCamera().position.set(
            Torre.LARGURA / 2f, (tela + 0.5f) * Torre.ALTURA_TELA, 0);
        visaoJogo.getCamera().update();
        lote.setProjectionMatrix(visaoJogo.getCamera().combined);
        lote.begin();
        cenario.desenharAtras(lote, tela, relogio);
        desenharBandeira();
        desenharJogador();
        cenario.desenharNaFrente(lote, tela, relogio);
        lote.end();

        visaoTexto.apply(true);
        lote.setProjectionMatrix(visaoTexto.getCamera().combined);
        lote.begin();
        desenharTexto();
        lote.end();
    }

    private void desenharBandeira() {
        float x = (float) torre.bandeiraX() + 5, y = (float) torre.bandeiraY();
        retangulo("e8e4d8", x, y, 2, 47); // alta o bastante para aparecer acima do penacho
        int balanco = passos / 20 % 2;
        retangulo("e4483c", x + 2, y + 35 + balanco, 9, 11);
        retangulo("e4483c", x + 11, y + 36 - balanco, 8, 9);
    }

    private void desenharJogador() {
        float t = (float) (sobra / Jogador.PASSO);
        float x = (float) (xAnterior + (jogador.x - xAnterior) * t);
        float y = (float) (yAnterior + (jogador.y - yAnterior) * t);
        cavaleiro.desenhar(lote, jogador, x, y, relogio);

        if (jogador.carga > 0) {
            float carga = jogador.carga / (float) Jogador.CARGA_MAX;
            retangulo("16161d", x - 2, y + Jogador.ALTURA + 3, 22, 5);
            retangulo(carga > 0.8f ? "e4483c" : "ffd75e",
                x - 1, y + Jogador.ALTURA + 4, 20 * carga, 3);
        }
    }

    private void retangulo(String cor, float x, float y, float largura, float altura) {
        lote.setColor(Color.valueOf(cor));
        lote.draw(branco, x, y, largura, altura);
        lote.setColor(Color.WHITE);
    }

    private void desenharTexto() {
        if (venceu) {
            faixaEscura(TEXTO_ALTURA / 2f - 110, TEXTO_LARGURA, 220);
            escrever("Você chegou ao topo!", TEXTO_ALTURA / 2f + 70, 2.5f);
            escrever(String.format(Locale.ROOT, "Tempo %s     Pulos %d     Quedas %d",
                tempo(), jogador.pulos, jogador.quedas), TEXTO_ALTURA / 2f, 1.5f);
            escrever("R para jogar de novo", TEXTO_ALTURA / 2f - 60, 1.2f);
        } else if (jogador.pulos == 0) {
            faixaEscura(TEXTO_ALTURA - 82, TEXTO_LARGURA, 82);
            escrever("Setas ou A/D para andar", TEXTO_ALTURA - 16, 1.4f);
            escrever("Segure ESPAÇO para carregar e solte com a direção apertada",
                TEXTO_ALTURA - 48, 1.4f);
        } else if (!sobOPlacar()) {
            faixaEscura(TEXTO_ALTURA - 2 * PLACAR_ALTO, 2 * PLACAR_LARGO, 2 * PLACAR_ALTO);
            fonte.getData().setScale(1.2f);
            fonte.draw(lote, String.format(Locale.ROOT, "%s   Pulos %d   Quedas %d",
                tempo(), jogador.pulos, jogador.quedas), 16, TEXTO_ALTURA - 14);
        }
    }

    /** O placar some quando o jogador, ou a barra de carga dele, passa por trás. */
    private boolean sobOPlacar() {
        double topo = jogador.y + Jogador.ALTURA + 8 - jogador.tela() * Torre.ALTURA_TELA;
        return jogador.x < PLACAR_LARGO && topo > Torre.ALTURA_TELA - PLACAR_ALTO;
    }

    private void faixaEscura(float y, float largura, float altura) {
        lote.setColor(0, 0, 0, 0.6f);
        lote.draw(branco, 0, y, largura, altura);
        lote.setColor(Color.WHITE);
    }

    private void escrever(String texto, float y, float escala) {
        fonte.getData().setScale(escala);
        fonte.draw(lote, texto, 0, y, TEXTO_LARGURA, Align.center, false);
    }

    private String tempo() {
        int segundos = (int) (passos * Jogador.PASSO);
        return String.format(Locale.ROOT, "%d:%02d", segundos / 60, segundos % 60);
    }

    @Override
    public void resize(int largura, int altura) {
        visaoJogo.update(largura, altura);
        visaoTexto.update(largura, altura, true);
    }

    @Override
    public void dispose() {
        lote.dispose();
        fonte.dispose();
        branco.dispose();
        cavaleiro.dispose();
        cenario.dispose();
    }
}
