package torre;

/**
 * O quanto os inimigos de um mundo são duros. Os dois primeiros mundos ensinam; do terceiro em diante a torre cobra.
 *
 * @param ritmo  quantas vezes mais rápido eles se mexem
 * @param vida   quantos golpes a mais cada um aguenta
 * @param tranco quantas vezes mais longe vai quem encosta num deles
 * @param atira  se os olhos atiram
 */
record Rigor(double ritmo, int vida, double tranco, boolean atira) {
    private static final Rigor[] MUNDOS = {
        new Rigor(1, 0, 1, false),
        new Rigor(1.1, 0, 1, false),
        new Rigor(1.35, 1, 1.25, true),
        new Rigor(1.5, 1, 1.4, true),
        new Rigor(1.65, 2, 1.55, true),
        new Rigor(1.65, 2, 1.2, true), // no farol não há onde se esconder, então o empurrão é mais fraco
    };

    /** O de um mundo, a partir de 1. Depois do último da lista, nada fica mais duro. */
    static Rigor doMundo(int mundo) {
        return MUNDOS[Math.min(mundo, MUNDOS.length) - 1];
    }
}
