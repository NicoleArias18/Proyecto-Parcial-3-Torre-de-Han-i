"""Los capítulos y las conversaciones de la viajera con Ladrillo."""

MUNDOS = {
    1: {"titulo": "Bosque Escondido", "tema": "bosque", "fondo": "/img/pixel/santuario.png"},
    2: {"titulo": "Minas de Cristal", "tema": "minas", "fondo": "/img/pixel/fondo_minas.png"},
    3: {"titulo": "Ciudad Celestial", "tema": "ciudad", "fondo": "/img/pixel/fondo_ciudad.png"},
    4: {"titulo": "Reino Fragmentado", "tema": "ruinas", "fondo": "/img/pixel/fondo_ruinas.png"},
    5: {"titulo": "Pilares Restaurados", "tema": "final", "fondo": "/img/pixel/fondo_final.png"},
}

GUIAS = {
    1: "¿Ves la estrella de la derecha? Allí levantaremos el pilar. Usa el poste del centro para guardar los discos pequeños mientras mueves los grandes.",
    2: "¿Oyes el eco? Cada movimiento enciende una veta de cristal. Vigila cuántos te quedan antes de mover el disco más grande.",
    3: "Desde aquí se ve mi casa entre las nubes. Deja espacio en el destino para el disco más grande.",
    4: "Esas grietas llegaban hasta mi aldea. Usa el pilar auxiliar para levantar y guardar una torre pequeña.",
    5: "¡Ya escucho a mi gente! Un último pilar y podremos volver a casa. Te acompaño hasta el último disco.",
}

# Los dos primeros recuerdos cuentan el prólogo. Cada victoria agrega otro al diario.
PANELES = [
    ("El reino se apaga", "historia_00_reino.png", "Los pilares que sostenían el reino se quebraron al caer la noche. Uno a uno, los habitantes de piedra se quedaron dormidos.", 0),
    ("Una piedra despierta", "santuario.png", "En el claro, la viajera apartó el musgo de una piedra. «¡Eh, que me haces cosquillas!», protestó Ladrillo. Era el primer vecino que despertaba en cien años.", 0),
    ("El bosque respira", "santuario.png", "Al encajar el último disco, las raíces bebieron de nuevo. Ladrillo pegó la oreja al suelo. Desde las minas le contestaron tres golpecitos.", 1),
    ("Cristales reavivados", "fondo_minas.png", "Una chispa recorrió la veta. Los mineros de piedra abrieron los ojos y levantaron un farol hacia la escalera que subía a las nubes.", 2),
    ("La ciudad en las nubes", "fondo_ciudad.png", "Las campanas de la Ciudad Celestial volvieron a sonar. Entre dos nubes se dibujó el puente hacia la parte más antigua del reino.", 3),
    ("El núcleo agrietado", "fondo_ruinas.png", "Las dos mitades del puente encajaron. Al otro lado esperaba la plaza de Ladrillo, quieta todavía, con un único pilar por restaurar.", 4),
    ("El reino vive", "fondo_final.png", "De las ventanas asomaron cientos de brotes verdes. Ladrillo llevó a la viajera hasta su casa. Esta vez, todo el reino estaba despierto para recibirla.", 5),
]


class Historia:
    def __init__(self):
        self.completados = set()

    def album(self):
        return [
            {"titulo": titulo, "imagen": "/img/pixel/" + imagen, "texto": texto,
             "nivel": nivel, "desbloqueado": nivel == 0 or nivel in self.completados}
            for titulo, imagen, texto, nivel in PANELES
        ]

    def desbloquear_por_nivel(self, nivel):
        self.completados.add(nivel)
        return next(panel for panel in self.album() if panel["nivel"] == nivel)

# Cada intervención tiene hablante, texto y un fondo que sitúa la conversación.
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
