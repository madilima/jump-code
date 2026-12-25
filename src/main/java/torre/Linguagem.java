package torre;

import java.util.Set;

/** As armas contra os chefes: cada uma é uma linguagem. Os problemas dela ficam em desafios/, num arquivo só seu. */
enum Linguagem {
    JAVA("Java", Icone.MARTELO, "Martelo Compilado", "tipos, laços e recursão", "java", "//",
        "boolean class double else extends false final for if import int length new null private public return static "
            + "String true void while"),
    SQL("SQL", Icone.LANCA, "Lança das Consultas", "tabelas, grupos e junções", "sql", "--",
        "ALL AND AS ASC BY COUNT DESC FROM GROUP HAVING IS JOIN LEFT MAX MIN NOT NULL ON OR ORDER OVER RECURSIVE "
            + "SELECT SUM UNION WHERE WITH"),
    PYTHON("Python", Icone.ADAGA, "Adaga dos Dados", "pandas e numpy", "python", "#",
        "and as def else False for from if import in is lambda None not or print return True while"),
    R("R", Icone.ARCO, "Arco Estatístico", "vetores, dplyr e ggplot2", "r", "#",
        "else FALSE for function if in library NA NULL return TRUE while");

    final Icone icone;
    final String nome, arma, assuntos, arquivo, comentario;
    final Set<String> palavras; // as que aparecem coloridas no código

    Linguagem(String nome, Icone icone, String arma, String assuntos, String arquivo, String comentario,
              String palavras) {
        this.nome = nome;
        this.icone = icone;
        this.arma = arma;
        this.assuntos = assuntos;
        this.arquivo = arquivo;
        this.comentario = comentario;
        this.palavras = Set.of(palavras.split(" "));
    }
}
