package torre;

import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/**
 * Um problema de um chefe. O código tem uma lacuna, que a resposta completa. Sem lacuna, a resposta é o que o código
 * mostra na tela.
 */
record Desafio(Linguagem linguagem, int nivel, String pergunta, List<String> codigo, List<String> respostas,
               String dica, String explicacao) {
    static final String LACUNA = "____";

    /** QUASE: só errou as maiúsculas, que em Java, Python e R fazem diferença. */
    enum Nota { CERTO, QUASE, ERRADO }

    /** O que o problema exige. Cada mundo tem quatro chefes, e por isso quatro níveis. O farol, no fim, segue o mundo 5. */
    String faixa() {
        return switch ((nivel - 1) / 4) {
            case 0 -> "básico";
            case 1, 2 -> "intermediário";
            case 3 -> "avançado";
            default -> "mestre";
        };
    }

    boolean temLacuna() {
        return codigo.stream().anyMatch(l -> l.contains(LACUNA));
    }

    Nota corrigir(String digitado) {
        String dada = limpar(digitado);
        Set<String> aceitas = aceitas();
        if (aceitas.contains(dada)) return Nota.CERTO;
        return aceitas.stream().anyMatch(dada::equalsIgnoreCase) ? Nota.QUASE : Nota.ERRADO;
    }

    /** As respostas e o que dá no mesmo: com os parênteses, com as aspas ou com a linha inteira do código. */
    private Set<String> aceitas() {
        Set<String> aceitas = new HashSet<>();
        respostas.forEach(r -> aceitas.add(limpar(r)));
        if (!temLacuna()) return aceitas;
        String linha = codigo.stream().filter(l -> l.contains(LACUNA)).findFirst().orElseThrow();
        String antes = linha.substring(0, linha.indexOf(LACUNA));
        String depois = linha.substring(antes.length() + LACUNA.length());
        for (String r : respostas) {
            for (String chamada : depois.startsWith("()") ? List.of(r, r + "()") : List.of(r)) {
                aceitas.add(limpar(chamada));
                if (antes.endsWith(".")) aceitas.add(limpar("." + chamada));
            }
            if (antes.endsWith("\"")) aceitas.add(limpar("\"" + r + "\""));
            aceitas.add(limpar(antes + r + depois));
            aceitas.add(limpar(antes + r + depois.replaceFirst("\\s*" + linguagem.comentario + ".*", "")));
        }
        return aceitas;
    }

    /** Tira o que não muda o sentido: espaços sobrando, o tipo de aspas, o ponto e vírgula do fim. */
    private String limpar(String texto) {
        String t = texto.replaceAll("[“”‘’']", "\"");
        if (!temLacuna()) {
            // No que aparece na tela, só os valores contam. O [1] é a numeração que o R põe na frente.
            t = t.trim().replaceFirst("^\\[1\\]", "").replaceAll("[\\[\\](),\"]", " ");
            return t.trim().replaceAll("\\s+", " ");
        }
        t = t.trim().replaceAll("\\s*;$", "").replaceAll("\\s+", " ").replaceAll(" ?([^\\w\\s]) ?", "$1");
        return linguagem == Linguagem.SQL ? t.toUpperCase(Locale.ROOT) : t;
    }
}
