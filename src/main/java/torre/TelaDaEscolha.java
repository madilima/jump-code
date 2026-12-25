package torre;

import com.badlogic.gdx.graphics.Color;

/** A janela em que o jogador escolhe quem vai com ele. */
final class TelaDaEscolha {
    private static final int X = 62, Y = 52, LARGURA = 356, ALTURA = 256, FICHA = 162, FICHA_ALTA = 156;
    private static final Color ESCURO = Color.valueOf("0b0914b8"), SELECAO = Color.valueOf("3a3155");

    private final Bichos bichos;

    TelaDaEscolha(Bichos bichos) {
        this.bichos = bichos;
    }

    /** primeira: se ele ainda não tem companheiro, e por isso não dá para fechar sem escolher. */
    void desenhar(Painel p, Bicho escolhido, boolean primeira, float relogio) {
        p.caixa(0, 0, Painel.LARGURA, Painel.ALTURA, ESCURO);
        p.janela(X, Y, LARGURA, ALTURA);
        p.centrado("Quem vai com você?", X, X + LARGURA, Y + 12, Painel.OURO, 2);
        p.centrado("Daqui para a frente, ninguém precisa subir sozinho.", X, X + LARGURA, Y + 42, Painel.FRACO, 1);
        for (Bicho b : Bicho.values()) {
            boolean este = b == escolhido;
            int x = X + 11 + b.ordinal() * (FICHA + 10), y = Y + 62;
            p.caixa(x, y, FICHA, FICHA_ALTA, este ? SELECAO : Painel.FUNDO_ESCURO);
            p.contorno(x, y, FICHA, FICHA_ALTA, este ? Painel.OURO : Painel.MOLDURA);
            p.caixa(x + 36, y + 94, FICHA - 72, 2, Painel.MOLDURA);
            // Quem está para ser escolhido fica todo contente; o outro espera sentado.
            Companheiro.Acao acao = este ? Companheiro.Acao.FELIZ
                : (relogio + b.ordinal()) % 3 < 0.15f ? Companheiro.Acao.PISCANDO : Companheiro.Acao.SENTADO;
            bichos.posar(p.lote, b, acao, relogio, x + FICHA / 2f - 3, Painel.ALTURA - y - 94, 3);
            p.centrado(b.nome, x, x + FICHA, y + 100, este ? Painel.CLARO : Painel.FRACO, 2);
            p.centrado(b.especie, x, x + FICHA, y + 124, este ? Painel.OURO : Painel.MOLDURA, 1);
            p.centrado(b.jeito, x, x + FICHA, y + 137, este ? Painel.CLARO : Painel.MOLDURA, 1);
        }
        p.centrado(primeira ? "← → escolhem   ENTER leva com você" : "← → escolhem   ENTER troca   ESC fecha",
            X, X + LARGURA, Y + ALTURA - 26, Painel.CLARO, 1);
    }
}
