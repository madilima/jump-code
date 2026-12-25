package torre;

/** Quem pode subir com o cavaleiro a partir do mundo 2. Os desenhos saem de arte/companheiros.mjs. */
enum Bicho {
    BIT("Bit", "gatinho", "Curioso e dorminhoco"),
    BYTE("Byte", "cachorro", "Animado e leal");

    /** O que ele é também é o nome da imagem. */
    final String nome, especie, jeito;

    Bicho(String nome, String especie, String jeito) {
        this.nome = nome;
        this.especie = especie;
        this.jeito = jeito;
    }
}
