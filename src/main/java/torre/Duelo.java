package torre;

import java.util.EnumMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import java.util.stream.Stream;

/**
 * O encontro com um chefe: em vez de luta, problemas de código. Dois acertos vencem o chefe, menos quem guarda um portal:
 * esse precisa de quatro, e cada arma só acerta algumas vezes (veja Chefe.porArma). Cada erro custa uma vida, e sem vidas
 * ele joga o cavaleiro longe. Contra a chefe final, cada problema precisa ser alcançado: entre um e outro o jogo volta a
 * andar, e só uma lâmpada acesa a traz para perto. Aqui ficam só as regras; quem desenha é TelaDoDuelo.
 */
final class Duelo {
    static final int VIDAS = 3;
    static final int RESPOSTA_MAX = 40;
    /** Quanto o chefe demora para se montar e para se desmanchar, em segundos. */
    static final float CHEGADA = 1.3f, DESPEDIDA = 2.4f, SOME_EM = 1.1f;
    private static final float ADEUS = 5.4f, APAGA_EM = 2.2f; // a chefe final demora mais

    /** Em LUTA e ATRAIDA, que só existem com a chefe final, quem anda é o jogo. */
    enum Etapa { CHEGADA, FALA, LUTA, ATRAIDA, ARMA, PERGUNTA, ERRO, ACERTO, DESPEDIDA, VENCIDO, PERDIDO }

    final int qual;
    final Chefe chefe;
    private final Desafios desafios;
    private final Progresso progresso;
    private final Mariposa mariposa; // null com os outros chefes
    private final Map<Linguagem, Desafio> abertos = new EnumMap<>(Linguagem.class);
    private final Set<Desafio> vistos = new HashSet<>(), comDicaPaga = new HashSet<>();
    private final Map<Linguagem, Integer> usos = new EnumMap<>(Linguagem.class); // quantas vezes cada arma já acertou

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
        this(qual, desafios, progresso, null);
    }

    /** O encontro com a chefe final, que voa entre um golpe e outro. */
    Duelo(int qual, Desafios desafios, Progresso progresso, Mariposa mariposa) {
        this.qual = qual;
        this.desafios = desafios;
        this.progresso = progresso;
        this.mariposa = mariposa;
        chefe = Chefe.da(qual);
        golpes = chefe.golpes;
    }

    /** Quem perde para a chefe final volta direto para a luta, com todas as vidas e nenhuma lâmpada acesa. */
    Duelo deNovo() {
        Duelo outro = new Duelo(qual, desafios, progresso, mariposa);
        outro.lutar();
        return outro;
    }

    int nivel() {
        return Math.min(qual + 1, Desafios.NIVEIS);
    }

    boolean acabou() {
        return etapa == Etapa.VENCIDO || etapa == Etapa.PERDIDO;
    }

    /** Quantos golpes ele já levou. */
    int dados() {
        return chefe.golpes - golpes;
    }

    /** Se é com a chefe final, em que cada golpe deixa uma lâmpada acesa. */
    boolean comLampadas() {
        return mariposa != null;
    }

    /** Se o jogo anda por trás do encontro: é a luta final. Nas outras etapas tudo espera pelo jogador. */
    boolean solto() {
        return etapa == Etapa.LUTA || etapa == Etapa.ATRAIDA;
    }

    /** Quanto dura a despedida, e em que momento dela o chefe começa a sumir. */
    float despedida() {
        return mariposa == null ? DESPEDIDA : ADEUS;
    }

    float someEm() {
        return mariposa == null ? SOME_EM : APAGA_EM;
    }

    void passar(float segundos) {
        tempo += segundos;
        if (etapa == Etapa.CHEGADA && tempo >= CHEGADA) ir(Etapa.FALA);
        if (etapa == Etapa.DESPEDIDA && tempo >= despedida()) ir(Etapa.VENCIDO);
    }

    /** A cada passo da luta final. Com a mariposa na luz e o cavaleiro no chão, é hora do problema. */
    void acompanhar(Jogador jogador) {
        if (etapa == Etapa.LUTA && mariposa.atraida()) ir(Etapa.ATRAIDA);
        if (etapa == Etapa.ATRAIDA && mariposa.acao == Mariposa.Acao.NA_LUZ && jogador.noChao) armar();
    }

    private void lutar() {
        mariposa.lutar(dados());
        ir(Etapa.LUTA);
    }

    private void armar() {
        ir(Etapa.ARMA);
        if (!serve(arma)) mover(1);
    }

    private void ir(Etapa nova) {
        etapa = nova;
        tempo = 0;
    }

    /** ENTER: responde, ou segue adiante. */
    void confirmar() {
        switch (etapa) {
            case FALA -> {
                if (mariposa == null) armar();
                else lutar();
            }
            case ARMA -> perguntar();
            case PERGUNTA -> responder();
            case ERRO -> {
                if (vidas == 0) ir(Etapa.PERDIDO);
                else perguntar();
            }
            case ACERTO -> {
                if (golpes == 0) ir(Etapa.DESPEDIDA);
                else if (mariposa != null) ir(Etapa.FALA);
                else if (serve(arma)) perguntar(); // a luta segue com a mesma arma; ESC deixa trocar
                else armar();
            }
            default -> { }
        }
    }

    /** Trocar de arma não troca o problema: o que ficou aberto em cada linguagem espera por uma resposta. */
    private void perguntar() {
        desafio = abertos.computeIfAbsent(arma, a -> desafios.sortear(a, nivel(), vistos));
        vistos.add(desafio);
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
                usos.merge(arma, 1, Integer::sum);
                abertos.remove(arma);
                if (Stream.of(Linguagem.values()).noneMatch(this::serve)) usos.clear();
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

    /** Uma arma que já acertou tudo o que podia neste chefe não serve mais, a não ser que nenhuma outra sirva. */
    boolean serve(Linguagem arma) {
        return restam(arma) > 0;
    }

    /** Quantos acertos a arma ainda pode dar neste chefe. */
    int restam(Linguagem arma) {
        return chefe.porArma - usos.getOrDefault(arma, 0);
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
