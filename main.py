# Encargada de arrancar el juego. No cambia las reglas: solo llama a interfaz.py.

import interfaz


def main():
    # Encargada de abrir el servidor y el navegador.
    interfaz.iniciar()


if __name__ == "__main__":
    main()
