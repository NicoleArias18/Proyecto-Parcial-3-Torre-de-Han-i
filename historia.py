# Encargada de la historia: nombres de mundos, consejos y diálogos.
# interfaz.py lee estas listas y se las manda a la web.

# Título, colores y fondo de cada capítulo del mapa.
MUNDOS = {
    1: {"titulo": "Bosque Escondido", "tema": "bosque", "fondo": "/img/pixel/santuario.png"},
    2: {"titulo": "Minas de Cristal", "tema": "minas", "fondo": "/img/pixel/fondo_minas.png"},
    3: {"titulo": "Ciudad Celestial", "tema": "ciudad", "fondo": "/img/pixel/fondo_ciudad.png"},
    4: {"titulo": "Reino Fragmentado", "tema": "ruinas", "fondo": "/img/pixel/fondo_ruinas.png"},
    5: {"titulo": "Pilares Restaurados", "tema": "final", "fondo": "/img/pixel/fondo_final.png"},
}

# Texto de Ladrillo debajo del tablero, uno por capítulo.
GUIAS = {
    1: "¿Ves la estrella de la derecha? Allí levantaremos el pilar. Usa el poste del centro para guardar los discos pequeños mientras mueves los grandes.",
    2: "¿Oyes el eco? Cada movimiento enciende una veta de cristal. Vigila cuántos te quedan antes de mover el disco más grande.",
    3: "Desde aquí se ve mi casa entre las nubes. Deja espacio en el destino para el disco más grande.",
    4: "Esas grietas llegaban hasta mi aldea. Usa el pilar auxiliar para levantar y guardar una torre pequeña.",
    5: "¡Ya escucho a mi gente! Un último pilar y podremos volver a casa. Te acompaño hasta el último disco.",
}


class Historia:
    # Encargada de recordar qué pilares ya se restauraron.
    def __init__(self):
        self.completados = set()

    def desbloquear_por_nivel(self, nivel):
        # Encargada de marcar un capítulo como ganado.
        self.completados.add(nivel)


# Cada línea: quién habla, qué dice y qué imagen de fondo usar.
# La clave 6 es el epílogo, cuando ya se restauraron los 5 pilares.
DIALOGOS = {
    1: [
        ("Viajera", "Por fin, las torres del reino… pero no veo ni una luz encendida. ¿Por qué está todo tan quieto?", "historia_00_reino"),
        ("Viajera", "Espera, esta piedra tiene un brote verde. Un momento… ¿acaba de estornudar?", "santuario"),
        ("Ladrillo", "¡Achís! Cien años dormido bajo el musgo. Soy Ladrillo. Cuando se rompieron los pilares, todo mi pueblo se quedó dormido como yo.", "santuario"),
        ("Viajera", "Entonces habrá que despertarlos uno a uno. Dime, ¿cómo se vuelve a levantar un pilar?", "santuario"),
        ("Ladrillo", "Es sencillo: arrastra el disco de arriba y apóyalo sobre uno más grande, o en un poste vacío. Cuando reunas la pila en el poste de la derecha, el pilar despertará. Aquí puedes practicar sin prisa.", "santuario"),
    ],
    2: [("Ladrillo", "¡Mira los brotes! El bosque vuelve a respirar. Y escucha… ¿oyes esos tres golpecitos bajo nuestros pies?", "santuario"),
        ("Viajera", "Vienen de las minas. Seguro que allá abajo hay más gente de piedra esperando despertar.", "fondo_minas"),
        ("Ladrillo", "Son los mineros. Esta vez el pilar trae un disco más, y ojo: cada movimiento gasta un destello del cristal, así que piensa bien antes de soltar.", "fondo_minas")],
    3: [("Viajera", "El cristal encendió una escalera que sube… ¡llega hasta las nubes!", "fondo_minas"),
        ("Ladrillo", "Es el camino a mi ciudad. De pequeño la trepaba solo para oír las campanas. Si levantamos este pilar, te prometo que volverán a sonar.", "fondo_ciudad")],
    4: [("Ladrillo", "Las campanas despejaron la niebla, y mira… ahí está el puente de mi aldea, partido justo en dos.", "fondo_ciudad"),
        ("Viajera", "Entonces crucemos hasta la grieta. Si pudimos despertar toda una ciudad, también podemos reunir estas piedras.", "fondo_ruinas")],
    5: [("Viajera", "El puente aguantó. Y al otro lado hay una plaza con el último pilar, todavía apagado.", "fondo_ruinas"),
        ("Ladrillo", "¡Es mi casa! Ese pilar sostiene las ventanas, los tejados… y a todos los que aún duermen. Vamos, este es el último esfuerzo.", "fondo_final")],
    6: [("Ladrillo", "¡Mira las ventanas! Hasta mi abuela ya sacó su maceta al sol. Todo el reino volvió a despertar.", "fondo_final"),
        ("Viajera", "Y pensar que vine a cruzar este reino en una tarde… Creo que me quedaré un rato más a escuchar sus campanas.", "fondo_final")],
}
