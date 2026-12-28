package torre;

import com.badlogic.gdx.graphics.Color;
import com.badlogic.gdx.math.MathUtils;

/** Mostra um Duelo: a fala do chefe na cena e, depois, a escolha da arma, o problema e o resultado. */
final class TelaDoDuelo {
    // A coluna da esquerda tem o chefe e o cavaleiro; a janela da direita, o problema.
    private static final int COLUNA = 156, X = 158, Y = 8, LARGURA = 316, ALTURA = 344;
    private static final int DENTRO = X + 8;
    private static final int CHAO = 208; // onde o chefe pisa, na coluna dele
    static final int COLUNAS = 50; // letras que cabem numa linha da janela
    static final int LINHA_DE_CODIGO = 11;
    private static final Color ESCURO = Color.valueOf("0b0914d8"), CODIGO = Color.valueOf("0f0c18"),
        SELECAO = Color.valueOf("3a3155");

    private final Retratos retratos;
    private final Cavaleiro cavaleiro;
    private final Bichos bichos;

    TelaDoDuelo(Retratos retratos, Cavaleiro cavaleiro, Bichos bichos) {
        this.retratos = retratos;
        this.cavaleiro = cavaleiro;
        this.bichos = bichos;
    }

    /** Quanto do chefe já se juntou, ou ainda não se espalhou, na cena. */
    static float inteiro(Duelo d) {
        return switch (d.etapa) {
            case CHEGADA -> d.tempo / Duelo.CHEGADA;
            case DESPEDIDA -> 1 - (d.tempo - d.someEm()) / (d.despedida() - d.someEm());
            default -> 1;
        };
    }

    /** Com a janela aberta, o chefe sai da cena e vai para a coluna da esquerda. */
    static boolean naCena(Duelo d) {
        return switch (d.etapa) {
            case ARMA, PERGUNTA, ERRO, ACERTO -> false;
            default -> true;
        };
    }

    /** companheiro: quem está com o jogador, ou null. */
    void desenhar(Painel p, Duelo d, Progresso progresso, Jogador jogador, Bicho companheiro, float relogio) {
        switch (d.etapa) {
            case FALA -> fala(p, d.chefe, d.chefe.fala(d.dados()), d.tempo, true);
            case DESPEDIDA -> fala(p, d.chefe, d.chefe.despedida, d.tempo, false);
            case ARMA, PERGUNTA, ERRO, ACERTO -> {
                p.caixa(0, 0, Painel.LARGURA, Painel.ALTURA, ESCURO);
                lutadores(p, d, progresso, jogador, companheiro, relogio);
                p.janela(X, Y, LARGURA, ALTURA);
                if (d.etapa == Duelo.Etapa.ARMA) armas(p, d);
                else problema(p, d, progresso);
            }
            default -> { }
        }
    }

    /** A caixa de fala embaixo da cena. O texto aparece letra por letra. */
    private void fala(Painel p, Chefe chefe, String texto, float tempo, boolean espera) {
        int x = 24, y = 284, letras = Math.min(texto.length(), (int) (tempo * 38));
        p.janela(x, y, Painel.LARGURA - 2 * x, 62);
        p.texto(chefe.nome, x + 12, y + 9, Color.valueOf(chefe.cor));
        p.paragrafo(texto.substring(0, letras), x + 12, y + 25, 68, Painel.CLARO);
        if (espera && letras == texto.length() && tempo % 1 < 0.7f) p.texto("ENTER →", 398, y + 44, Painel.OURO);
    }

    private void lutadores(Painel p, Duelo d, Progresso progresso, Jogador jogador, Bicho companheiro, float relogio) {
        Chefe c = d.chefe;
        p.caixa(18, CHAO, COLUNA - 36, 2, Painel.MOLDURA);
        float x = (COLUNA - c.largura) / 2f, pes = CHAO + 4; // as imagens têm 4 pixels embaixo dos pés
        if (d.etapa == Duelo.Etapa.ERRO && d.tempo < 0.6f) pes -= Math.abs(MathUtils.sin(d.tempo * 21)) * 6; // ri
        if (d.etapa == Duelo.Etapa.ACERTO) x += Math.max(0, 0.5f - d.tempo) * 12 * MathUtils.sin(d.tempo * 70); // treme
        retratos.desenhar(p.lote, c, Math.round(x), Math.round(Painel.ALTURA - pes), 1, d.dados(), relogio);
        p.centrado(c.nome, 0, COLUNA, CHAO + 9, Color.valueOf(c.cor), 1);
        marcas(p, (COLUNA - c.golpes * MARCA + 3) / 2, CHAO + 27, d.golpes, c.golpes, Color.valueOf(c.cor));

        p.caixa(companheiro == null ? 18 : 4, 318, companheiro == null ? 40 : 58, 2, Painel.MOLDURA);
        cavaleiro.desenhar(p.lote, jogador, companheiro == null ? 29 : 37, Painel.ALTURA - 318, relogio, -1);
        if (companheiro != null) {
            Companheiro.Acao acao = d.etapa == Duelo.Etapa.ACERTO ? Companheiro.Acao.FELIZ
                : d.etapa == Duelo.Etapa.ERRO && d.tempo < 1.5f ? Companheiro.Acao.SUSTO
                : relogio % 3.4f < 0.15f ? Companheiro.Acao.PISCANDO : Companheiro.Acao.SENTADO;
            bichos.posar(p.lote, companheiro, acao, relogio, 20, Painel.ALTURA - 318, 1);
        }
        for (int i = 0; i < Duelo.VIDAS; i++) p.icone(i < d.vidas ? Icone.VIDA : Icone.VIDA_PERDIDA, 72 + 18 * i, 280);
        p.icone(progresso.dicas() > 0 ? Icone.PERGAMINHO : Icone.PERGAMINHO_VAZIO, 72, 302);
        p.texto(progresso.dicas() == 1 ? "1 dica" : progresso.dicas() + " dicas", 93, 304, Painel.FRACO);
    }

    private static final int MARCA = 13; // de uma marca à seguinte

    /** Quantos golpes faltam, em caixinhas: as cheias são os que faltam. */
    private static void marcas(Painel p, float x, float y, int cheias, int total, Color cor) {
        for (int i = 0; i < total; i++) {
            p.contorno(x + MARCA * i, y, MARCA - 3, 7, Painel.MOLDURA);
            p.caixa(x + MARCA * i + 1, y + 1, MARCA - 5, 5, i < cheias ? cor : Painel.FUNDO_ESCURO);
        }
    }

    /** O que falta para vencer, em cima das armas. */
    private static String regra(Duelo d) {
        if (d.comLampadas()) return "Acerte um problema para esta lâmpada ficar acesa. Cada erro custa uma vida.";
        String acerte = "Acerte " + (d.dados() > 0 ? "mais " : "")
            + (d.golpes == 1 ? "um problema de código" : d.golpes + " problemas de código") + " para passar";
        if (d.golpes <= d.chefe.porArma) return acerte + ". Cada erro custa uma vida.";
        return acerte + ", " + (d.chefe.porArma == 1 ? "um" : "até " + d.chefe.porArma)
            + " com cada arma. Cada erro custa uma vida.";
    }

    private void armas(Painel p, Duelo d) {
        p.centrado("Escolha a sua arma", X, X + LARGURA, 22, Painel.OURO, 2);
        p.paragrafo(regra(d), DENTRO, 52, COLUNAS, Painel.FRACO);
        Linguagem[] armas = Linguagem.values();
        for (int i = 0; i < armas.length; i++) {
            Linguagem l = armas[i];
            int y = 88 + 56 * i;
            boolean escolhida = l == d.arma, serve = d.serve(l);
            p.caixa(DENTRO, y, LARGURA - 16, 48, escolhida ? SELECAO : Painel.FUNDO_ESCURO);
            p.contorno(DENTRO, y, LARGURA - 16, 48, escolhida ? Painel.OURO : Painel.MOLDURA);
            p.texto(String.valueOf(i + 1), DENTRO + 10, y + 18, escolhida ? Painel.OURO : Painel.FRACO);
            p.icone(l.icone, DENTRO + 28, y + 16);
            p.texto(l.nome, DENTRO + 58, y + 11, serve ? Painel.CLARO : Painel.MOLDURA, 2);
            p.texto(l.arma, DENTRO + 144, y + 11, escolhida ? Painel.OURO : serve ? Painel.FRACO : Painel.MOLDURA);
            p.texto(serve ? l.assuntos : "já foi usada", DENTRO + 144, y + 25, serve ? Painel.FRACO : Painel.MOLDURA);
            if (serve && d.chefe.porArma > 1 && d.chefe.golpes > d.chefe.porArma) {
                marcas(p, X + LARGURA - 13 - d.chefe.porArma * MARCA, y + 13, d.restam(l), d.chefe.porArma, Painel.OURO);
            }
        }
        rodape(p, "1 a 4, ou ↑ ↓ e ENTER");
    }

    private void problema(Painel p, Duelo d, Progresso progresso) {
        Desafio q = d.desafio;
        boolean respondendo = d.etapa == Duelo.Etapa.PERGUNTA;
        p.icone(q.linguagem().icone, DENTRO, 16);
        p.texto(q.linguagem().nome + ", " + q.faixa(), DENTRO + 22, 19, Painel.OURO);
        String arma = q.linguagem().arma;
        p.texto(arma, X + LARGURA - 8 - Painel.largura(arma), 19, Painel.FRACO);
        p.caixa(DENTRO, 36, LARGURA - 16, 1, Painel.MOLDURA);

        float y = p.paragrafo(q.pergunta(), DENTRO, 43, COLUNAS, Painel.CLARO) + 5;
        y = codigo(p, q, y, respondendo ? d.resposta : q.respostas().get(0), respondendo) + 9;
        switch (d.etapa) {
            case PERGUNTA -> {
                y = campo(p, d, y) + 6;
                if (d.quase) {
                    y = p.paragrafo("Quase! Em " + q.linguagem().nome + ", maiúsculas e minúsculas são diferentes.",
                        DENTRO, y, COLUNAS, Painel.OURO) + 4;
                }
                if (d.comDica) p.paragrafo("Dica: " + q.dica(), DENTRO, y, COLUNAS, Painel.VERDE);
                String dica = d.comDica || progresso.dicas() == 0 ? "" : "TAB usa a dica  ";
                rodape(p, "ENTER responde  " + dica + "ESC troca de arma");
            }
            case ERRO -> {
                p.texto("Errou.", DENTRO, y, Painel.VERMELHO);
                p.texto("A resposta é " + q.respostas().get(0), DENTRO + 42, y, Painel.CLARO);
                p.paragrafo(q.explicacao(), DENTRO, y + 17, COLUNAS, Painel.CLARO);
                rodape(p, d.vidas > 0 ? "ENTER → outro problema"
                    : d.comLampadas() ? "Sem vidas! Ela apaga tudo. ENTER → segure-se" : "Sem vidas! ENTER → segure-se");
            }
            default -> {
                p.texto("Certo!", DENTRO, y, Painel.VERDE);
                p.paragrafo(q.explicacao(), DENTRO, y + 17, COLUNAS, Painel.CLARO);
                String um = d.comLampadas() ? "uma lâmpada" : "um golpe", mais = d.comLampadas() ? " lâmpadas" : " golpes";
                String depois = d.comLampadas() ? "" : d.serve(d.arma) ? " outro problema" : " troque de arma";
                rodape(p, d.golpes == 0 ? "ENTER →"
                    : (d.golpes == 1 ? "Falta " + um : "Faltam " + d.golpes + mais) + "! ENTER →" + depois);
            }
        }
    }

    /** O código, com o que já foi digitado dentro da lacuna. Devolve onde a caixa termina. */
    private float codigo(Painel p, Desafio q, float y, String naLacuna, boolean respondendo) {
        int altura = q.codigo().size() * LINHA_DE_CODIGO + 9;
        p.caixa(DENTRO, y, LARGURA - 16, altura, CODIGO);
        float linha = y + 4;
        for (String texto : q.codigo()) {
            int coluna = 0;
            for (Sintaxe.Trecho t : Sintaxe.separar(q.linguagem(), texto)) {
                boolean lacuna = t.tipo() == Sintaxe.Tipo.LACUNA;
                String s = lacuna && !naLacuna.isEmpty() ? naLacuna : t.texto();
                s = s.substring(0, Math.max(0, Math.min(s.length(), COLUNAS - 1 - coluna)));
                float x = DENTRO + 4 + coluna * Letras.PASSO;
                if (lacuna) p.caixa(x - 1, linha, Painel.largura(s) + 1, LINHA_DE_CODIGO, SELECAO);
                p.texto(s, x, linha - 1, lacuna ? respondendo ? Painel.OURO : Painel.VERDE : cor(t.tipo()));
                coluna += s.length();
            }
            linha += LINHA_DE_CODIGO;
        }
        return y + altura;
    }

    private static final Color PALAVRA = Color.valueOf("ff9ec4"), TEXTO = Color.valueOf("b5dc84"),
        NUMERO = Color.valueOf("ffb978"), COMENTARIO = Color.valueOf("8d86a6");

    private static Color cor(Sintaxe.Tipo tipo) {
        return switch (tipo) {
            case PALAVRA -> PALAVRA;
            case TEXTO -> TEXTO;
            case NUMERO -> NUMERO;
            case COMENTARIO -> COMENTARIO;
            default -> Painel.CLARO;
        };
    }

    private float campo(Painel p, Duelo d, float y) {
        p.caixa(DENTRO, y, LARGURA - 16, 18, Painel.FUNDO_ESCURO);
        p.contorno(DENTRO, y, LARGURA - 16, 18, d.quase ? Painel.OURO : Painel.MOLDURA);
        String rotulo = d.desafio.temLacuna() ? "Resposta:" : "Na tela:";
        p.texto(rotulo, DENTRO + 6, y + 3, Painel.FRACO);
        float x = DENTRO + 12 + Painel.largura(rotulo);
        String visivel = d.resposta.substring(Math.max(0, d.resposta.length() - 36));
        p.texto(visivel, x, y + 3, Painel.OURO);
        if (d.tempo % 1 < 0.55f) p.caixa(x + Painel.largura(visivel), y + 4, 5, 10, Painel.OURO);
        return y + 18;
    }

    private void rodape(Painel p, String texto) {
        p.texto(texto, X + LARGURA - 8 - Painel.largura(texto), Y + ALTURA - 18, Painel.FRACO);
    }

    /** Quantos pixels sobram na janela no pior momento do problema. Negativo quer dizer que o texto não cabe. */
    static int sobra(Desafio q) {
        int pergunta = Letras.quebrar(q.pergunta(), COLUNAS).size(), codigo = q.codigo().size();
        int resultado = 17 + Letras.LINHA * Letras.quebrar(q.explicacao(), COLUNAS).size();
        int dica = 24 + Letras.LINHA * (Letras.quebrar("Dica: " + q.dica(), COLUNAS).size() + 2) + 4;
        int fim = 43 + Letras.LINHA * pergunta + 5 + codigo * LINHA_DE_CODIGO + 9 + 9 + Math.max(resultado, dica);
        return Y + ALTURA - 22 - fim;
    }
}
