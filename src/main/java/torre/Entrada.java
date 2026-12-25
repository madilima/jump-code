package torre;

/** O que o jogador está apertando em um passo da simulação. */
public record Entrada(boolean esquerda, boolean direita, boolean pulo) {

    /** -1 para esquerda, 1 para direita, 0 se nenhum ou os dois. */
    public int direcao() {
        return (direita ? 1 : 0) - (esquerda ? 1 : 0);
    }
}
