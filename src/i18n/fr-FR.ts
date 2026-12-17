// Français (France)
// Written with ordinary spaces before : ; ! ? — `typo` below turns them into
// no-break spaces, so the punctuation never starts a line on its own. (The
// site's typeface has no narrow no-break space, so the regular one is used.)
import type { Messages } from "./en"
import { g, workco, mindflowPeople } from "./shared"

const frFR: Messages = {
  intro: {
    lines: ["Gabriel Braga", "Designer", "São Paulo, Brésil"],
    selectedWork: "Travaux sélectionnés",
    phrase: "Si ça ne rend pas la vie de quelqu'un un peu plus simple, à quoi bon ?",
  },

  hero: [
    { text: "Bonjour !", tone: "dark" },
    { text: "Je", tone: "dark" },
    { text: "suis", tone: "dark" },
    { text: "Gabriel", tone: "dark" },
    { text: "Braga,", tone: "dark" },
    { text: "designer", tone: "gray" },
    { text: "chez", tone: "gray" },
    { text: "Work & Co", tone: "gray", href: workco, after: "," },
    { text: "à", tone: "gray", breakBefore: true },
    { text: "São", tone: "gray" },
    { text: "Paulo.", tone: "gray" },
  ],

  home: {
    about: "À propos",
    projects: "Projets",
    slide: (title, i, n) => `${title} ${i} sur ${n}`,
    open: (title) => `Ouvrir ${title}`,
    profiles: "Profils",
    caseStudies: "Études de cas",
    visit: (title) => `Visiter ${title} (s’ouvre dans un nouvel onglet)`,
    sites: {
      phbraga: { title: "Pedro Braga", subtitle: "Site portfolio d’architecture" },
      maluroque: { title: "Maria Luiza Roque", subtitle: "Site de psychologue" },
    },
  },

  alt: (title, subtitle) => `${title} — ${subtitle} par Gabriel Braga`,
  altOf: (i, n) => `, image ${i} sur ${n}`,

  projects: {
    decolar: {
      title: "Decolar",
      subtitle: "Étude de design",
      paragraphs: [
        "Organiser un voyage entre amis semble enthousiasmant au départ, mais cela peut vite tourner au casse-tête. Ce qui commence simplement se transforme en longues conversations, en options trop nombreuses, en indécision et en projets qui n'avancent pas. Les différences d'attentes, de budget, de façons de voyager et de disponibilités compliquent l'accord du groupe, et bien souvent le voyage n'a même pas lieu. Pour des plateformes comme Decolar, c'est un point critique, puisque tout dépend de la décision de l'utilisateur.",
        "La principale difficulté tient au fonctionnement même du groupe. Une grande partie de l'organisation se fait en dehors du produit, entre conversations WhatsApp, liens partagés et avis divergents. Tout coordonner à la main prend du temps, crée des doutes et finit par bloquer la décision. Plus le groupe tarde, plus l'intérêt risque de retomber, jusqu'à l'abandon pur et simple du projet. L'objectif était de rendre ce processus plus simple et mieux organisé, pour aider le groupe à décider plus vite et plus clairement — non pas en supprimant la collaboration, mais en structurant mieux la manière dont elle se déroule.",
        "Le déclic a été de comprendre que le problème ne vient pas d'un manque d'options, mais d'un manque de clarté. Quand chacun peut exprimer ses préférences individuellement, et que ces réponses sont organisées intelligemment, décider devient beaucoup plus simple. La solution a ainsi pris la forme d'un court quiz dans lequel chaque personne indique son budget, ses dates, sa façon de voyager et ses centres d'intérêt. À partir de ces réponses, le produit propose les trois destinations qui correspondent le mieux au profil du groupe, avec pour chacune un pourcentage de compatibilité qui aide à orienter le choix.",
        "Résultat : le processus devient moins confus et mieux guidé, ce qui augmente les chances que le groupe prenne réellement une décision. Et si le moment d'acheter n'est pas encore venu, l'expérience se prolonge avec une cagnotte commune, qui aide le groupe à mettre de l'argent de côté ensemble et à rester motivé jusqu'au départ.",
      ],
    },
    metro: {
      title: "Métro de São Paulo",
      subtitle: "Étude de design",
      paragraphs: [
        "São Paulo est une ville en mouvement permanent. Avec des millions de personnes qui prennent les transports en commun chaque jour, se déplacer en métro devrait être aussi simple et fluide que possible.",
        "Metro SP est un concept de mobilité numérique pensé pour rendre les trajets du quotidien plus pratiques, accessibles et intuitifs. L'idée était de réunir les services essentiels du métro en un seul endroit, pour faire du smartphone l'outil central des déplacements en ville.",
        "Grâce à une interface épurée et facile à prendre en main, l'application permet de planifier un itinéraire, d'explorer les stations, de suivre l'état du trafic en temps réel et de gérer ses titres de transport sans carte physique ni ticket papier.",
        "L'une de ses fonctionnalités clés est le billet en QR code, qui permet aux voyageurs d'accéder au métro directement avec leur smartphone. Ils peuvent aussi recharger leur solde, gérer leurs paiements et suivre leurs transactions en quelques étapes.",
        "Au-delà de la praticité, le projet explore la manière dont des expériences numériques bien pensées peuvent contribuer à la mobilité urbaine. En réduisant les frictions du quotidien, en simplifiant l'accès à l'information et en réunissant les services essentiels, Metro SP vise à rendre les transports en commun plus efficaces et plus accessibles à tous.",
      ],
      note: {
        before: "Une étude de design indépendante et non commerciale sur la mobilité numérique à São Paulo. Inspirée du ",
        link: "projet de Work & Co. pour la MTA",
        after: ".",
        beta: "Découvrir la bêta",
      },
    },
    mindflow: {
      title: "Mindflow",
      subtitle: "Projet de fin d'études",
      paragraphs: [
        "Projet de fin de cursus universitaire réalisé à l'Universidade Anhembi Morumbi, au Brésil, et achevé en décembre 2026.",
        "Les tâches du quotidien sont étroitement liées à notre état émotionnel. Pourtant, la plupart des outils de productivité considèrent les routines comme des engagements fixes, sans tenir compte de l'état émotionnel des personnes qui les accomplissent. L'énergie, la motivation et le bien-être émotionnel peuvent influencer notre manière d'aborder même les activités les plus simples.",
        "Mindflow est une application de gestion des tâches qui explore une approche plus humaine de l'organisation au quotidien, en intégrant l'état émotionnel de l'utilisateur au processus de planification. Grâce à un bilan émotionnel inspiré du Mood Meter, les utilisateurs peuvent identifier leur état émotionnel en combinant deux dimensions : le niveau d'énergie et le degré d'agréabilité.",
        "En fonction de l'émotion sélectionnée, l'expérience s'adapte. L'écran Home réorganise les tâches issues d'applications intégrées telles que Notion, Todoist et Slack, en ajustant non seulement le nombre d'activités proposées, mais aussi leur présentation. Lorsque le niveau d'énergie est plus faible, les tâches complexes peuvent être décomposées en étapes plus petites, accompagnées d'indications simples et pratiques pour en faciliter la réalisation. À l'inverse, lorsque les utilisateurs disposent de davantage d'énergie et de motivation, l'interface peut proposer un plus grand nombre d'activités, en tenant compte de leur disponibilité à cet instant.",
        "En complément des tâches synchronisées depuis d'autres plateformes, Mindflow permet également d'ajouter des activités manuellement, afin de prendre en compte les engagements et les responsabilités qui ne sont pas liés à d'autres applications. L'expérience comprend également un historique et un calendrier permettant de suivre les tâches accomplies, les activités en attente et les engagements à venir, selon différentes vues : journalière, hebdomadaire et mensuelle.",
        "Plutôt que d'attendre le même niveau de productivité chaque jour, Mindflow propose une relation plus souple entre les émotions et l'organisation personnelle. Le projet explore la manière dont la conscience émotionnelle peut être intégrée à une expérience numérique pratique, afin d'aider chacun à construire des routines davantage adaptées à ses besoins et à son vécu quotidien.",
      ],
      // the note under the text: before + the four names (", " and `and`) + after
      note: {
        before: "Développé en collaboration avec ",
        people: mindflowPeople,
        and: " et ",
        after: ".",
      },
    },
    playstation: {
      title: "Playstation",
      subtitle: "Étude de design",
      paragraphs: [
        "Au cours de la dernière décennie, le marché du jeu vidéo a connu un changement structurel : de plus en plus de joueurs sont passés de la console au PC, attirés par la flexibilité, les performances et des prix plus abordables. Alors que des concurrents comme Xbox ont avancé avec des initiatives telles que le Game Pass pour PC, PlayStation est restée très dépendante de son écosystème de consoles. PlayStation Connect explore la manière dont la marque pourrait s'implanter stratégiquement sur le jeu PC sans diluer son positionnement premium.",
        "Le principal frein ne tient pas à l'intérêt pour les jeux eux-mêmes, mais à l'engagement qu'exige le matériel. Beaucoup de joueurs PC ne rejettent pas les titres PlayStation ; ils évitent simplement d'acheter une console de plus. Ils recherchent un accès plus direct, des formules tarifaires plus souples et une continuité entre les appareils — ce que l'écosystème actuel n'offre pas de façon constante. Dès lors, l'objectif était clair : créer un moyen structuré d'étendre la présence de PlayStation sur PC, avec une expérience centralisée qui lève les barrières d'entrée et s'adapte aux habitudes de ce public. Plus que distribuer des jeux, il s'agissait de construire une nouvelle porte d'entrée vers la marque.",
        "La réponse : PlayStation Connect, un launcher dédié qui réunit distribution, identité et accès sur une seule plateforme. Puisque l'engagement matériel était le principal obstacle, l'expérience a été conçue pour être entièrement native sur PC, sans console. La continuité du compte garantit que la progression, les trophées et les bibliothèques suivent le joueur d'un appareil à l'autre, comblant l'écart qui éloigne aujourd'hui les joueurs PC, tandis qu'un modèle d'abonnement répond à leurs attentes en matière de prix plus souples. Ensemble, ces éléments font de Connect un pont entre l'écosystème PlayStation et ce nouveau contexte d'usage, plutôt qu'une boutique de portages de plus.",
        "Au final, le projet repositionne la présence de PlayStation sur PC : on passe d'une collection de portages isolés à une véritable stratégie de plateforme. En réduisant les frictions d'accès et en élargissant la portée de la marque, la solution dessine un avenir où la valeur réside moins dans le matériel que dans l'expérience de service intégrée. Si cette plateforme existait, je suivrais les téléchargements du launcher, la conversion en abonnements et le taux de liaison des comptes entre console et PC comme indicateurs clés d'adoption, complétés par une enquête après le lancement pour comprendre comment les joueurs PC perçoivent l'accessibilité de la marque, maintenant que le matériel n'est plus la porte d'entrée.",
      ],
    },
    soundroom: {
      title: "Soundroom",
      subtitle: "Projet universitaire",
      paragraphs: [
        "On n'a jamais autant écouté de musique à l'échelle mondiale : les auditeurs y consacrent des heures chaque semaine. Pourtant, la manière de vivre la musique et d'en parler est devenue de plus en plus superficielle, façonnée par les algorithmes et des habitudes fragmentées. Soundroom naît dans ce contexte et propose un changement de regard : considérer la musique non seulement comme un contenu à consommer, mais comme une culture à penser, à partager et à débattre.",
        "Le principal point de friction réside dans le contraste entre fréquence et profondeur. Si la musique est omniprésente au quotidien, l'écoute attentive — en particulier des albums complets et des artistes indépendants — s'affaiblit. L'écoute devient passive, guidée par des recommandations automatiques, tandis que l'analyse critique reste l'affaire de quelques-uns. Cela limite la découverte et appauvrit la relation de l'utilisateur à la musique.",
        "L'objectif du projet était d'approfondir cette relation en encourageant une écoute plus consciente et plus participative. Il ne s'agit pas de concurrencer des plateformes comme Spotify, mais de compléter l'écosystème existant par une couche qui valorise l'expression, l'échange et la découverte guidée par des personnes.",
        "L'idée clé a été de comprendre que le problème n'est pas l'accès à la musique, mais le manque d'espaces qui invitent à la réflexion et au dialogue. Lorsque l'utilisateur cesse d'être un simple consommateur et commence à s'exprimer sur ce qu'il écoute, l'expérience devient plus riche, plus marquante et plus porteuse de sens. La solution a ainsi pris la forme d'une plateforme sociale dédiée à l'expérience musicale, où l'on peut consigner ses sessions d'écoute, écrire des critiques, créer des playlists, suivre ses amis et découvrir de nouveaux artistes au sein de la communauté.",
        "Au final, le projet donne une profondeur culturelle à une habitude déjà bien ancrée, en encourageant l'écoute des albums comme des œuvres à part entière et en offrant plus de visibilité aux artistes indépendants. En réduisant la dépendance aux tendances algorithmiques, Soundroom refait de la musique une expérience active — quelque chose qu'on ne se contente pas d'écouter, mais qu'on interprète, dont on discute et que l'on préserve.",
      ],
    },
  },

  about: {
    location: "São Paulo, Brésil",
    experience: "Expérience",
    internship: "Stage",
    education: "Formation",
    course: "Design numérique — Anhembi Morumbi",
    favorites: "Favoris",
    categories: { albums: "Albums", books: "Livres", games: "Jeux" },
    close: "Fermer la page À propos",
    back: "Revenir à la page À propos",
    soundOn: "Activer le son",
    soundOff: "Couper le son",
    carousel: "carrousel",
    stage: {
      albums: "Albums : les flèches gauche et droite font défiler, Entrée sort le disque de sa pochette et le lance",
      books: "Livres : les flèches gauche et droite font défiler et tournent les pages, Entrée ouvre ou ferme le livre",
      games: "Jeux : les flèches gauche et droite font défiler, Entrée ouvre le boîtier",
    },
    photosBy: (who) => `photographies d'${who}`,
    paragraphs: [
      [
        "Aussi loin que je me souvienne, j'ai toujours aimé créer. São Paulo est ma ville natale, et ma famille a ses racines à ",
        { text: "Tocos do Moji", href: g("tocos do moji mg") },
        ", une petite ville du ",
        { text: "Minas Gerais", href: g("Minas Gerais") },
        ". Le monde qui m'entoure, comme la possibilité de fabriquer des choses à partir de rien, a toujours éveillé ma curiosité.",
      ],
      [
        "Enfant, je passais des heures à recréer des scènes de dessins animés avec du papier et du carton, à construire de petits mondes pour mes jouets. Des années plus tard, cette même envie de créer a trouvé un nouveau terrain de jeu : Internet. À l'adolescence, j'ai commencé à expérimenter avec des animations 3D, des intros vidéo, des miniatures, des bannières et des logos pour des chaînes de jeux vidéo. Ce qui n'était qu'un passe-temps est peu à peu devenu bien plus — mes premiers pas dans le monde du design.",
      ],
      [
        "Avec le temps, mon intérêt s'est porté non seulement sur l'apparence des choses, mais aussi sur leur fonctionnement, sur ce qu'elles communiquent et sur la manière dont elles façonnent l'expérience des gens. C'est ce qui m'attire dans le design : la possibilité de transformer des idées complexes en expériences claires, réfléchies et utiles.",
      ],
      [
        "Je m'inspire particulièrement du travail et de la pensée de ",
        { text: "Massimo Vignelli", href: g("Massimo Vignelli") },
        ", ",
        { text: "Dieter Rams", href: g("Dieter Rams") },
        " et ",
        { text: "Paul Rand", href: g("Paul Rand") },
        ". Leurs approches confortent une conviction : le bon design naît de l'intention. Il s'agit de comprendre le problème, de prendre des décisions délibérées, de trouver les justes relations entre les éléments et de savoir ce qu'il faut laisser de côté.",
      ],
      [
        "J'ai une curiosité naturelle et j'aime apprendre en faisant — explorer de nouveaux outils, essayer d'autres approches, échanger des idées et affiner sans cesse mon travail. J'accorde de l'importance à l'esprit critique, à une vraie collaboration et à des décisions guidées par le sens plutôt que par la convention.",
      ],
      [
        "Au fond, le meilleur design est celui qui s'efface pour laisser l'expérience parler d'elle-même. Si ça ne rend pas la vie de quelqu'un un peu plus simple, à quoi bon ?",
      ],
    ],
  },

  seo: {
    home: {
      title: "Gabriel Braga — Designer à São Paulo, Brésil | Produit, UX/UI et design visuel",
      description:
        "Gabriel Braga est designer à São Paulo, au Brésil, actuellement chez Work & Co. Une sélection de travaux en design produit, UX/UI, design d'interface et design visuel : Decolar, Métro de São Paulo, Mindflow, PlayStation Connect et Soundroom.",
    },
    routes: {
      decolar: {
        title: "Decolar — Étude de cas UX/UI | Gabriel Braga",
        description:
          "Étude de design de Gabriel Braga pour Decolar : un parcours sous forme de quiz qui aide un groupe d'amis à s'accorder sur un voyage, avec des destinations compatibles et une cagnotte commune.",
      },
      metro: {
        title: "Métro de São Paulo — Étude de design | Gabriel Braga",
        description:
          "Étude de design de Gabriel Braga pour le métro de São Paulo : un concept d'application de mobilité qui réunit billet en QR code, rechargement, itinéraires sur le plan et état du trafic en temps réel dans une seule expérience épurée.",
      },
      playstation: {
        title: "PlayStation Connect — Étude de cas UX/UI | Gabriel Braga",
        description:
          "Étude de design de Gabriel Braga pour PlayStation Connect : un launcher natif pour PC qui apporte les jeux PlayStation, la continuité du compte et un abonnement aux joueurs PC.",
      },
      mindflow: {
        title: "Mindflow — Projet de fin d'études | Gabriel Braga",
        description:
          "Mindflow, projet de fin d'études de Gabriel Braga : une application de gestion de tâches avec un check-in émotionnel inspiré du Mood Meter, qui adapte le nombre et la complexité des tâches du jour à ce que l'on ressent.",
      },
      soundroom: {
        title: "Soundroom — Étude de cas UX/UI | Gabriel Braga",
        description:
          "Soundroom, projet universitaire d'UX/UI de Gabriel Braga : une plateforme sociale pour consigner ses écoutes, écrire des critiques, créer des playlists et découvrir des artistes indépendants.",
      },
    },
    pages: {
      about: {
        title: "À propos de Gabriel Braga — Designer chez Work & Co, São Paulo",
        description:
          "Gabriel Braga est designer à São Paulo, au Brésil, chez Work & Co, avec des racines à Tocos do Moji, dans le Minas Gerais. Expérience chez Work & Co et Cherey, formation en design numérique à l'université Anhembi Morumbi.",
      },
      albums: {
        title: "Albums favoris — Gabriel Braga",
        description:
          "Les albums auxquels Gabriel Braga revient toujours, de Pink Floyd et des Beatles à Radiohead, Tame Impala et Porter Robinson — des vinyles en 3D à retourner, à sortir de leur pochette usée et à écouter.",
      },
      books: {
        title: "Livres favoris — Gabriel Braga",
        description:
          "Les livres qui ont façonné la manière dont Gabriel Braga pense le design, de Don Norman, Paul Rand, Massimo Vignelli, Ellen Lupton et d'autres — des livres en 3D à taille réelle, qui s'ouvrent et se feuillettent.",
      },
      games: {
        title: "Jeux favoris — Gabriel Braga",
        description:
          "Les jeux de l'étagère de Gabriel Braga, de Red Dead Redemption 2 et Shadow of the Colossus à Death Stranding et The Last of Us — des boîtiers PS2, PS4, PS5 et Xbox 360 à ouvrir, à faire tourner en 3D et dont on peut sortir le disque.",
      },
    },
  },
}

// French spacing: a no-break space before : ; ! ? (never a line of its own)
function typo<T>(v: T): T {
  if (typeof v === "string") return v.replace(/ ([:;!?])/g, " $1") as T
  if (Array.isArray(v)) return v.map(typo) as T
  if (v && typeof v === "object")
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === "href" ? x : typo(x)])) as T
  return v
}

export default typo(frFR)
