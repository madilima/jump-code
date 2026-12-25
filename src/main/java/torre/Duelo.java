package torre;

import java.util.EnumMap;
import java.util.EnumSet;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

/**
 * O encontro com um chefe: em vez de luta, um problema de código. Um acerto vence o chefe, menos quem guarda um
 * portal: esse precisa de um acerto com cada uma de três armas. Cada erro custa uma vida, e sem vidas ele joga o cavaleiro
 * longe. Aqui ficam só as regras; quem desenha é TelaDoDuelo.
 */
final class Duelo {
    static final int VIDAS = 3;
    static final int RESPOSTA_MAX = 40;
    /** Quanto o chefe demora para se montar e para se desmanchar, em segundos. */
    static final float CHEGADA = 1.3f, DESPEDIDA = 2.4f, SOME_EM = 1.1f;

    enum Etapa { CHEGADA, FALA, ARMA, PERGUNTA, ERRO, ACERTO, DESPEDIDA, VENCIDO, PERDIDO }

    final int qual;
    final Chefe chefe;
    private final Desafios desafios;
    private final Progresso progresso;
    private final Map<Linguagem, Desafio> abertos = new EnumMap<>(Linguagem.class);
    private final Set<Desafio> comDicaPaga = new HashSet<>();
    private final Set<Linguagem> gastas = EnumSet.noneOf(Linguagem.class);

    Etapa etapa = Etapa.CHEGADA;
    float tempo; // desde o começo da etapa
    int vidas = VIDAS;
    int golpes; // quantos acertos ainda faltam
    Linguagem arma = Linguagem.JAVA;
    Desafio desafio;
    String resposta = "";
    boolean comDica, quase;

    /** qual: o número do chefe, 0 para o primeiro, 1 para o segundo... */
    Duelo(int qual, Desafios desafios, Progresso progresso) {
        this.qual = qual;
        this.desafios = desafios;
        this.progresso = progresso;
        chefe = Chefe.da(qual);
        golpes = chefe.golpes;
    }

    int nivel() {
        return Math.min(qual + 1, Desafios.NIVEIS);
    }

    boolean acabou() {
        return etapa == Etapa.VENCIDO || etapa == Etapa.PERDIDO;
    }

    void passar(float segundos) {
        tempo += segundos;
        if (etapa == Etapa.CHEGADA && tempo >= CHEGADA) ir(Etapa.FALA);
        if (etapa == Etapa.DESPEDIDA && tempo >= DESPEDIDA) ir(Etapa.VENCIDO);
    }

    private void ir(Etapa nova) {
        etapa = nova;
        tempo = 0;
    }

    /** ENTER: responde, ou segue adiante. */
    void confirmar() {
        switch (etapa) {
            case FALA -> ir(Etapa.ARMA);
            case ARMA -> perguntar();
            case PERGUNTA -> responder();
            case ERRO -> {
                if (vidas == 0) ir(Etapa.PERDIDO);
                else perguntar();
            }
            case ACERTO -> {
                if (golpes == 0) ir(Etapa.DESPEDIDA);
                else {
                    ir(Etapa.ARMA);
                    mover(1);
                }
            }
            default -> { }
        }
    }

    /** Trocar de arma não troca o problema: o que ficou aberto em cada linguagem espera por uma resposta. */
    private void perguntar() {
        desafio = abertos.computeIfAbsent(arma, a -> desafios.sortear(a, nivel()));
        comDica = comDicaPaga.contains(desafio);
        resposta = "";
        quase = false;
        ir(Etapa.PERGUNTA);
    }

    private void responder() {
        if (resposta.isBlank()) return;
        switch (desafio.corrigir(resposta)) {
            case CERTO -> {
                golpes--;
                gastas.add(arma);
                ir(Etapa.ACERTO);
            }
            case QUASE -> quase = true;
            case ERRADO -> {
                vidas--;
                abertos.remove(arma);
                ir(Etapa.ERRO);
            }
        }
    }

    /** Uma tecla de texto. Na escolha da arma, os números escolhem direto. */
    void digitar(char letra) {
        if (etapa == Etapa.ARMA) {
            int i = letra - '1';
            if (i < 0 || i >= Linguagem.values().length || !serve(Linguagem.values()[i])) return;
            arma = Linguagem.values()[i];
            perguntar();
        } else if (etapa == Etapa.PERGUNTA) {
            quase = false;
            if (letra == '\b') resposta = resposta.isEmpty() ? "" : resposta.substring(0, resposta.length() - 1);
            else if (letra >= ' ' && letra != 127 && resposta.length() < RESPOSTA_MAX) resposta += letra;
        }
    }

    /** Setas para cima e para baixo na escolha da arma. */
    void mover(int passo) {
        if (etapa != Etapa.ARMA) return;
        do {
            arma = Linguagem.values()[Math.floorMod(arma.ordinal() + passo, Linguagem.values().length)];
        } while (!serve(arma));
    }

    /** Uma arma que já acertou este chefe não serve de novo. */
    boolean serve(Linguagem arma) {
        return !gastas.contains(arma);
    }

    /** Gasta um pergaminho para ver a dica do problema. */
    void pedirDica() {
        if (etapa != Etapa.PERGUNTA || comDica || progresso.dicas() == 0) return;
        progresso.usarDica();
        comDicaPaga.add(desafio);
        comDica = true;
    }

    /** ESC: volta para a escolha da arma. */
    void voltar() {
        if (etapa == Etapa.PERGUNTA) ir(Etapa.ARMA);
    }
}
