// Español (Argentina)
import type { Messages } from "./en"
import { g, workco, mindflowPeople } from "./shared"

const esAR: Messages = {
  intro: {
    lines: ["Gabriel Braga", "Designer", "São Paulo, Brasil"],
    selectedWork: "Trabajos seleccionados",
    phrase: "Si no le hace la vida un poco más fácil a alguien, ¿qué sentido tiene?",
  },

  hero: [
    { text: "¡Hola!", tone: "dark" },
    { text: "Soy", tone: "dark" },
    { text: "Gabriel", tone: "dark" },
    { text: "Braga,", tone: "dark" },
    { text: "designer", tone: "gray" },
    { text: "en", tone: "gray" },
    { text: "Work & Co", tone: "gray", href: workco, after: "," },
    { text: "con", tone: "gray", breakBefore: true },
    { text: "base", tone: "gray" },
    { text: "en", tone: "gray" },
    { text: "São", tone: "gray" },
    { text: "Paulo.", tone: "gray" },
  ],

  home: {
    about: "Sobre mí",
    projects: "Proyectos",
    slide: (title, i, n) => `${title} ${i} de ${n}`,
    open: (title) => `Abrir ${title}`,
    profiles: "Perfiles",
    caseStudies: "Casos de estudio",
    visit: (title) => `Visitar ${title} (se abre en una pestaña nueva)`,
    sites: {
      phbraga: { title: "Pedro Braga", subtitle: "Sitio de portfolio de arquitectura" },
      maluroque: { title: "Maria Luiza Roque", subtitle: "Sitio de psicóloga" },
    },
  },

  alt: (title, subtitle) => `${title} — ${subtitle} por Gabriel Braga`,
  altOf: (i, n) => `, imagen ${i} de ${n}`,

  projects: {
    decolar: {
      title: "Decolar",
      subtitle: "Estudio de diseño",
      paragraphs: [
        "Planear un viaje con amigos parece emocionante al principio, pero rápidamente puede convertirse en un problema. Lo que empieza simple se transforma en conversaciones eternas, demasiadas opciones, indecisión y falta de avances. Las diferencias de expectativas, presupuesto, formas de viajar y disponibilidad hacen que al grupo le cueste ponerse de acuerdo, y muchas veces el viaje ni siquiera sucede. Para plataformas como Decolar, este es un punto crítico, ya que todo depende de la decisión del usuario.",
        "La principal dificultad está en el propio proceso grupal. Gran parte de la planificación ocurre fuera del producto, entre chats de WhatsApp, links compartidos y opiniones distintas. Coordinar todo a mano lleva tiempo, genera dudas y termina frenando la decisión. Cuanto más tarda el grupo, más probable es que se pierda el interés y la idea quede en la nada. El objetivo del proyecto fue hacer este proceso más simple y ordenado, para ayudar al grupo a decidir con más rapidez y claridad — no eliminando la colaboración, sino estructurando mejor la forma en que sucede.",
        "El insight fue darse cuenta de que el problema no es la falta de opciones, sino la falta de claridad. Cuando cada persona puede expresar sus preferencias de forma individual, y esa información se organiza de manera inteligente, decidir se vuelve mucho más fácil. A partir de ahí, la solución tomó forma como un sistema basado en un quiz rápido, en el que cada persona indica su presupuesto, sus fechas, su forma de viajar y sus intereses. Con esas respuestas, el producto sugiere los tres destinos que mejor se ajustan al perfil del grupo y muestra un porcentaje de compatibilidad para cada uno, como guía para la elección.",
        "Como resultado, el proceso se vuelve menos confuso y más guiado, lo que aumenta las chances de que el grupo realmente tome una decisión. Y si todavía no es momento de comprar, la experiencia continúa con una alcancía compartida, que ayuda al grupo a juntar dinero entre todos y a mantener el entusiasmo hasta que el viaje por fin se concrete.",
      ],
    },
    metro: {
      title: "Metro de São Paulo",
      subtitle: "Estudio de diseño",
      paragraphs: [
        "São Paulo es una ciudad en movimiento constante. Con millones de personas que dependen del transporte público todos los días, moverse en metro debería ser lo más simple y fluido posible.",
        "Metro SP es un concepto de movilidad digital pensado para que los viajes de todos los días sean más prácticos, accesibles e intuitivos. La idea fue reunir los servicios esenciales del metro en un solo lugar y convertir el celular en la herramienta central para moverse por la ciudad.",
        "Con una interfaz limpia y fácil de usar, la app permite planificar recorridos, explorar estaciones, consultar el estado del servicio en tiempo real y gestionar los boletos sin depender de tarjetas físicas ni de pasajes de papel.",
        "Una de sus funciones principales es el boleto con código QR, que permite a los pasajeros entrar al metro directamente con el celular. También se puede cargar saldo, administrar pagos y seguir los movimientos en pocos pasos.",
        "Más allá de la comodidad, el proyecto explora cómo las experiencias digitales bien pensadas pueden aportar a la movilidad urbana. Al reducir fricciones en las interacciones cotidianas, simplificar el acceso a la información y reunir servicios esenciales, Metro SP busca que el transporte público sea más eficiente y accesible para todos.",
      ],
      note: {
        before: "Un estudio de diseño independiente y sin fines comerciales sobre movilidad digital en São Paulo. Inspirado en el ",
        link: "proyecto de Work & Co. para la MTA",
        after: ".",
        beta: "Explorar la beta",
      },
    },
    mindflow: {
      title: "Mindflow",
      subtitle: "Proyecto Final de Carrera",
      paragraphs: [
        "Proyecto de grado desarrollado en la Universidade Anhembi Morumbi, Brasil, y finalizado en diciembre de 2026.",
        "Las tareas cotidianas están estrechamente relacionadas con cómo nos sentimos. Sin embargo, la mayoría de las herramientas de productividad trata las rutinas como compromisos fijos, dejando de lado el estado emocional de las personas que están detrás de ellas. La energía, la motivación y el bienestar emocional pueden influir en la manera en que encaramos incluso las actividades más simples.",
        "Mindflow es una aplicación de gestión de tareas que propone una perspectiva más humana de la organización cotidiana, incorporando el estado emocional del usuario como parte del proceso de planificación. A través de un registro emocional basado en el Mood Meter, los usuarios pueden identificar cómo se sienten a partir de la combinación de dos dimensiones: energía y nivel de agrado.",
        "A partir de la emoción seleccionada, la experiencia se adapta. La pantalla Home reorganiza las tareas provenientes de aplicaciones integradas, como Notion, Todoist y Slack, ajustando no solo la cantidad de actividades sugeridas, sino también la manera en que se presentan. En momentos de menor energía, las tareas más complejas pueden dividirse en pasos más pequeños, acompañados de indicaciones simples y prácticas que facilitan su realización. En cambio, cuando los usuarios tienen más energía y disposición, la interfaz puede presentar una mayor cantidad de actividades, teniendo en cuenta su disponibilidad en ese momento.",
        "Además de las tareas sincronizadas con otras plataformas, Mindflow permite cargar actividades manualmente, contemplando también compromisos y responsabilidades que no están vinculados a otras aplicaciones. La experiencia incluye, además, vistas de historial y calendario que permiten hacer un seguimiento de las tareas realizadas, las actividades pendientes y los próximos compromisos desde distintas perspectivas: diaria, semanal y mensual.",
        "En lugar de esperar el mismo nivel de productividad todos los días, Mindflow propone una relación más flexible entre las emociones y la organización personal. El proyecto explora cómo la conciencia emocional puede integrarse en una experiencia digital práctica, ayudando a las personas a construir rutinas más acordes con sus necesidades y experiencias cotidianas.",
      ],
      // the note under the text: before + the four names (", " and `and`) + after
      note: {
        before: "Desarrollado en colaboración con ",
        people: mindflowPeople,
        and: " y ",
        after: ".",
      },
    },
    playstation: {
      title: "Playstation",
      subtitle: "Estudio de diseño",
      paragraphs: [
        "Durante la última década, el mercado de los videojuegos atravesó un cambio estructural: cada vez más jugadores migraron de las consolas a la PC, atraídos por la flexibilidad, el rendimiento y precios más accesibles. Mientras competidores como Xbox avanzaron con iniciativas como Game Pass para PC, PlayStation mantuvo una fuerte dependencia de su ecosistema de consolas. PlayStation Connect surge como una exploración de cómo la marca podría entrar de forma estratégica al gaming en PC sin diluir su posicionamiento premium.",
        "La principal fricción no está en el interés por los juegos en sí, sino en el compromiso con el hardware. Muchos jugadores de PC no rechazan los títulos de PlayStation, pero evitan tener que comprar una consola más. Buscan un acceso más directo, modelos de precio más flexibles y continuidad entre dispositivos — algo que el ecosistema actual no ofrece de manera consistente. Con eso en claro, el objetivo quedó definido: crear una forma estructurada de ampliar la presencia de PlayStation en PC, con una experiencia centralizada que eliminara las barreras de entrada y se adaptara a los hábitos de este público. Más que distribuir juegos, la intención era construir una nueva puerta de entrada a la marca.",
        "La respuesta fue PlayStation Connect, un launcher propio que reúne distribución, identidad y acceso en una sola plataforma. Como el compromiso con el hardware era la mayor barrera, la experiencia se pensó para ser completamente nativa de PC, sin necesidad de una consola. La continuidad de la cuenta asegura que el progreso, los trofeos y las bibliotecas acompañen al jugador entre dispositivos, cerrando la brecha que hoy aleja a quienes juegan en PC, mientras que un modelo de suscripción responde a la expectativa de este público de precios más flexibles. Juntas, estas piezas convierten a Connect en un puente entre el ecosistema PlayStation y este nuevo contexto de uso, y no en una tienda de ports más.",
        "Como resultado, el proyecto reposiciona la presencia de PlayStation en PC: deja atrás una colección de ports aislados y avanza hacia una estrategia de plataforma. Al reducir la fricción de acceso y ampliar el alcance de la marca, la solución apunta a un futuro en el que el valor está menos en el hardware y más en la experiencia integrada del servicio. Si esta plataforma estuviera disponible, seguiría las descargas del launcher, la conversión a suscripciones y la tasa de vinculación de cuentas entre consola y PC como indicadores clave de adopción, junto con una encuesta posterior al lanzamiento para entender cómo perciben quienes juegan en PC la accesibilidad de la marca ahora que el hardware ya no es la puerta de entrada.",
      ],
    },
    soundroom: {
      title: "Soundroom",
      subtitle: "Proyecto universitario",
      paragraphs: [
        "Nunca se escuchó tanta música a escala global: los oyentes le dedican horas por semana. Aun así, la forma en que la música se vive y se comenta se volvió cada vez más superficial, moldeada por algoritmos y hábitos fragmentados. Soundroom surge en este contexto con una propuesta de cambio de mirada: tratar la música no solo como contenido para consumir, sino como cultura para pensar, compartir y debatir.",
        "La principal fricción está en el contraste entre frecuencia y profundidad. Aunque la música está presente todo el tiempo en la vida cotidiana, el vínculo profundo — sobre todo con discos completos y artistas independientes — se viene debilitando. La escucha se vuelve pasiva, guiada por recomendaciones automáticas, mientras que el análisis crítico queda en manos de unos pocos. Eso limita el descubrimiento y empobrece la relación del usuario con la música.",
        "El objetivo del proyecto fue profundizar esa relación, fomentando una escucha más consciente y participativa. La propuesta no es competir con plataformas como Spotify, sino complementar el ecosistema existente con una capa que valore la expresión, el intercambio y el descubrimiento guiado por personas.",
        "El insight clave fue entender que el problema no es la falta de acceso a la música, sino la falta de espacios que inviten a la reflexión y al diálogo. Cuando el usuario deja de ser solo un consumidor y empieza a expresarse sobre lo que escucha, la experiencia se vuelve más rica, memorable y significativa. A partir de ahí, la solución tomó forma como una plataforma social dedicada a la experiencia musical, donde se pueden registrar sesiones de escucha, escribir reseñas, armar playlists, seguir a amigos y descubrir nuevos artistas dentro de la comunidad.",
        "Como resultado, el proyecto profundiza culturalmente un hábito ya instalado, fomenta la escucha de discos como obras completas y amplía la visibilidad de los artistas independientes. Al reducir la dependencia de las tendencias algorítmicas, Soundroom vuelve a posicionar la música como una experiencia activa — algo que no solo se escucha, sino que se interpreta, se discute y se preserva.",
      ],
    },
  },

  about: {
    location: "São Paulo, Brasil",
    experience: "Experiencia",
    internship: "Pasantía",
    education: "Formación",
    course: "Diseño Digital — Anhembi Morumbi",
    favorites: "Favoritos",
    categories: { albums: "Discos", books: "Libros", games: "Juegos" },
    close: "Cerrar Sobre mí",
    back: "Volver a Sobre mí",
    soundOn: "Activar el sonido",
    soundOff: "Desactivar el sonido",
    carousel: "carrusel",
    stage: {
      albums: "Discos: las flechas izquierda y derecha recorren la colección, Enter saca el disco de la funda y lo pone a sonar",
      books: "Libros: las flechas izquierda y derecha recorren la colección y pasan las páginas, Enter abre o cierra el libro",
      games: "Juegos: las flechas izquierda y derecha recorren la colección, Enter abre la caja",
    },
    photosBy: (who) => `fotografías de ${who}`,
    paragraphs: [
      [
        "Crear cosas me atrae desde que tengo memoria. Nací y crecí en São Paulo, con raíces familiares en ",
        { text: "Tocos do Moji", href: g("tocos do moji mg") },
        ", un pueblo chico de ",
        { text: "Minas Gerais", href: g("Minas Gerais") },
        ", y siempre tuve curiosidad por el mundo que me rodea y por las posibilidades de hacer cosas desde cero.",
      ],
      [
        "En mi infancia pasaba horas recreando escenas de dibujos animados con papel y cartón, armando pequeños mundos para mis juguetes. Años después, esas mismas ganas de crear encontraron un nuevo lugar para jugar: internet. En la adolescencia empecé a experimentar con animaciones 3D, intros de video, miniaturas, banners y logos para canales de gaming. Lo que empezó como un hobby se fue convirtiendo de a poco en algo más — mis primeros pasos en el mundo del diseño.",
      ],
      [
        "Con el tiempo, me empezó a interesar cada vez más no solo cómo se ven las cosas, sino cómo funcionan, cómo comunican y cómo moldean la experiencia de las personas. Eso es lo que me atrae del diseño: la posibilidad de convertir ideas complejas en experiencias claras, cuidadas y útiles.",
      ],
      [
        "Me inspiran especialmente el trabajo y el pensamiento de ",
        { text: "Massimo Vignelli", href: g("Massimo Vignelli") },
        ", ",
        { text: "Dieter Rams", href: g("Dieter Rams") },
        " y ",
        { text: "Paul Rand", href: g("Paul Rand") },
        ". Sus enfoques refuerzan algo en lo que creo: el buen diseño nace de la intención. Se trata de entender el problema, tomar decisiones deliberadas, encontrar las relaciones justas entre los elementos y saber qué dejar afuera.",
      ],
      [
        "Tengo una curiosidad natural y me gusta aprender haciendo — explorar herramientas nuevas, probar enfoques distintos, intercambiar ideas y pulir mi trabajo todo el tiempo. Valoro el pensamiento crítico, la colaboración genuina y las decisiones basadas en un propósito más que en la convención.",
      ],
      [
        "Al final, el mejor diseño es el que no se interpone y deja que la experiencia hable por sí misma. Si no le hace la vida un poco más fácil a alguien, ¿qué sentido tiene?",
      ],
    ],
  },

  seo: {
    home: {
      title: "Gabriel Braga — Designer en São Paulo, Brasil | Producto, UX/UI y diseño visual",
      description:
        "Gabriel Braga es designer en São Paulo, Brasil, actualmente en Work & Co. Una selección de trabajos de diseño de producto, UX/UI, interfaces y diseño visual: Decolar, Metro de São Paulo, Mindflow, PlayStation Connect y Soundroom.",
    },
    routes: {
      decolar: {
        title: "Decolar — Caso de estudio UX/UI | Gabriel Braga",
        description:
          "Estudio de diseño de Gabriel Braga para Decolar: un flujo con quiz que ayuda a grupos de amigos a ponerse de acuerdo sobre un viaje, con destinos compatibles y una alcancía compartida.",
      },
      metro: {
        title: "Metro de São Paulo — Estudio de diseño | Gabriel Braga",
        description:
          "Estudio de diseño de Gabriel Braga para el Metro de São Paulo: un concepto de app de movilidad que reúne boleto con código QR, carga de saldo, planificación de recorridos en el mapa y estado de las líneas en tiempo real en una sola experiencia.",
      },
      playstation: {
        title: "PlayStation Connect — Caso de estudio UX/UI | Gabriel Braga",
        description:
          "Estudio de diseño de Gabriel Braga para PlayStation Connect: un launcher nativo para PC que lleva los juegos de PlayStation, la continuidad de la cuenta y una suscripción a quienes juegan en PC.",
      },
      mindflow: {
        title: "Mindflow — Proyecto Final de Carrera | Gabriel Braga",
        description:
          "Mindflow, proyecto final de carrera de Gabriel Braga: una app de gestión de tareas con un check-in emocional basado en el Mood Meter que adapta la cantidad y la complejidad de las tareas del día a cómo te sentís.",
      },
      soundroom: {
        title: "Soundroom — Caso de estudio UX/UI | Gabriel Braga",
        description:
          "Soundroom, proyecto universitario de UX/UI de Gabriel Braga: una plataforma social para registrar sesiones de escucha, escribir reseñas, armar playlists y descubrir artistas independientes.",
      },
    },
    pages: {
      about: {
        title: "Sobre Gabriel Braga — Designer en Work & Co, São Paulo",
        description:
          "Gabriel Braga es designer en São Paulo, Brasil, en Work & Co, con raíces en Tocos do Moji, Minas Gerais. Experiencia en Work & Co y Cherey, y formación en Diseño Digital en la Anhembi Morumbi.",
      },
      albums: {
        title: "Discos favoritos — Gabriel Braga",
        description:
          "Los discos a los que Gabriel Braga siempre vuelve, de Pink Floyd y The Beatles a Radiohead, Tame Impala y Porter Robinson — discos en 3D para dar vuelta, sacar de sus fundas gastadas y escuchar.",
      },
      books: {
        title: "Libros favoritos — Gabriel Braga",
        description:
          "Libros que marcaron la forma en que Gabriel Braga piensa el diseño, de Don Norman, Paul Rand, Massimo Vignelli, Ellen Lupton y más — libros en 3D a tamaño real que se abren y dejan hojear sus primeras páginas.",
      },
      games: {
        title: "Juegos favoritos — Gabriel Braga",
        description:
          "Juegos de la colección de Gabriel Braga, de Red Dead Redemption 2 y Shadow of the Colossus a Death Stranding y The Last of Us — cajas físicas de PS2, PS4, PS5 y Xbox 360 para abrir, girar en 3D y sacarles el disco.",
      },
    },
  },
}

export default esAR
