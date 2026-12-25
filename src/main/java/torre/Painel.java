package torre;

import com.badlogic.gdx.graphics.Color;
import com.badlogic.gdx.graphics.GL20;
import com.badlogic.gdx.graphics.Texture;
import com.badlogic.gdx.graphics.g2d.SpriteBatch;
import com.badlogic.gdx.math.MathUtils;
import com.badlogic.gdx.utils.viewport.FitViewport;

/** Desenha a interface por cima do jogo. As medidas são em pixels do jogo e, como nos cenários, y cresce para baixo. */
final class Painel {
    static final int LARGURA = Torre.LARGURA, ALTURA = Torre.ALTURA_TELA;
    static final Color CLARO = Color.valueOf("f6ecd6"), FRACO = Color.valueOf("a9a1bd"), OURO = Color.valueOf("ffd267"),
        VERDE = Color.valueOf("9be08a"), VERMELHO = Color.valueOf("ff8088"), FUNDO = Color.valueOf("1b1729"),
        FUNDO_ESCURO = Color.valueOf("110e1b"), MOLDURA = Color.valueOf("6a5f86"), SOMBRA = Color.valueOf("0a0812cc");

    final SpriteBatch lote;
    private final Texture branco;
    private final Texture icones = new Texture("interface/icones.png"), halo = new Texture("cenario/halo.png");
    private final Letras letras = new Letras();
    private final FitViewport visao = new FitViewport(LARGURA, ALTURA);
    private float forca = 1; // multiplica a opacidade de tudo

    Painel(SpriteBatch lote, Texture branco) {
        this.lote = lote;
        this.branco = branco;
    }

    void comecar() {
        visao.apply(true);
        lote.setProjectionMatrix(visao.getCamera().combined);
        lote.begin();
    }

    void acabar() {
        lote.end();
    }

    /** De 0 a 1: o que for desenhado daqui em diante fica mais ou menos transparente. */
    void opacidade(float forca) {
        this.forca = forca;
    }

    private void usar(Color cor) {
        lote.setColor(cor.r, cor.g, cor.b, cor.a * forca);
    }

    void caixa(float x, float y, float largura, float altura, Color cor) {
        usar(cor);
        lote.draw(branco, x, ALTURA - y - altura, largura, altura);
        lote.setColor(Color.WHITE);
    }

    /** Só o contorno, de um pixel. */
    void contorno(float x, float y, float largura, float altura, Color cor) {
        caixa(x, y, largura, 1, cor);
        caixa(x, y + altura - 1, largura, 1, cor);
        caixa(x, y + 1, 1, altura - 2, cor);
        caixa(x + largura - 1, y + 1, 1, altura - 2, cor);
    }

    void janela(float x, float y, float largura, float altura) {
        caixa(x + 1, y + 1, largura - 2, altura - 2, FUNDO);
        contorno(x, y, largura, altura, FUNDO_ESCURO);
        contorno(x + 1, y + 1, largura - 2, altura - 2, MOLDURA);
    }

    void texto(String texto, float x, float y, Color cor) {
        texto(texto, x, y, cor, 1);
    }

    void texto(String texto, float x, float y, Color cor, int escala) {
        usar(cor);
        letras.escrever(lote, texto, x, ALTURA - y, escala);
        lote.setColor(Color.WHITE);
    }

    /** Texto com sombra, no meio de quem vai de x0 a x1. */
    void centrado(String texto, float x0, float x1, float y, Color cor, int escala) {
        float x = Math.round((x0 + x1 - largura(texto) * escala) / 2);
        texto(texto, x + escala, y + escala, SOMBRA, escala);
        texto(texto, x, y, cor, escala);
    }

    static int largura(String texto) {
        return texto.length() * Letras.PASSO;
    }

    /** Escreve em várias linhas e devolve a altura em que a próxima começaria. */
    float paragrafo(String texto, float x, float y, int colunas, Color cor) {
        for (String linha : Letras.quebrar(texto, colunas)) {
            texto(linha, x, y, cor);
            y += Letras.LINHA;
        }
        return y;
    }

    /** Uma imagem inteira, esticada para o tamanho pedido. As que vêm de um FrameBuffer estão de ponta-cabeça. */
    void imagem(Texture t, float x, float y, float largura, float altura, boolean virada, Color cor) {
        usar(cor);
        lote.draw(t, x, ALTURA - y - altura, largura, altura, 0, 0, t.getWidth(), t.getHeight(), false, virada);
        lote.setColor(Color.WHITE);
    }

    void icone(Icone icone, float x, float y) {
        usar(Color.WHITE);
        lote.draw(icones, x, ALTURA - y - Icone.LADO, icone.ordinal() * Icone.LADO, 0, Icone.LADO, Icone.LADO);
        lote.setColor(Color.WHITE);
    }

    /** Um ícone no mundo do jogo, em que y cresce para cima. (x, y) é o canto de baixo à esquerda. */
    void iconeNaTorre(Icone icone, float x, float y) {
        lote.draw(icones, x, y, icone.ordinal() * Icone.LADO, 0, Icone.LADO, Icone.LADO);
    }

    /** O clarão que chama a atenção para um pergaminho ou um portal. */
    void brilho(float x, float y, float tamanho, Color cor, float relogio) {
        float raio = tamanho * (1 + 0.15f * MathUtils.sin(relogio * 3));
        lote.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE);
        lote.setColor(cor);
        lote.draw(halo, x - raio, y - raio, raio * 2, raio * 2);
        lote.setColor(Color.WHITE);
        lote.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA);
    }

    void redimensionar(int largura, int altura) {
        visao.update(largura, altura, true);
    }

    void dispose() {
        icones.dispose();
        halo.dispose();
        letras.dispose();
    }
}
