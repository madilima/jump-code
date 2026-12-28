package torre;

import java.util.Set;

/** As armas contra os chefes: cada uma é uma linguagem. Os problemas dela ficam em desafios/, num arquivo só seu. */
enum Linguagem {
    JAVA("Java", Icone.MARTELO, "Martelo Compilado", "laços, listas e classes", "java", "//",
        "boolean break case catch char class continue default double else enum extends false final finally for if "
            + "implements import int interface length long new null private public record return static String super "
            + "switch synchronized this throw true try var void while"),
    SQL("SQL", Icone.LANCA, "Lança das Consultas", "tabelas, grupos e junções", "sql", "--",
        "ALL ALTER AND AS ASC AVG BEGIN BETWEEN BY CASE COMMIT COUNT CREATE DELETE DESC DISTINCT ELSE END EXISTS FROM "
            + "FULL GROUP HAVING IN INSERT INTO IS JOIN KEY LEFT LIKE LIMIT MAX MIN NOT NULL ON OR ORDER OVER PRIMARY "
            + "RECURSIVE SELECT SET SUM TABLE THEN UNION UPDATE VALUES VIEW WHEN WHERE WITH"),
    PYTHON("Python", Icone.ADAGA, "Adaga dos Dados", "listas, pandas e numpy", "python", "#",
        "and as assert break class continue def elif else except False finally for from if import in is lambda None not "
            + "or print raise return True try while with yield"),
    R("R", Icone.ARCO, "Arco Estatístico", "vetores, dplyr e ggplot2", "r", "#",
        "break else FALSE for function if in library NA next NULL repeat return TRUE while");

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
