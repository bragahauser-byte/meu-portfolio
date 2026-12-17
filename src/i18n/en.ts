// English: the site's own language and the fallback for every other one.
// The other dictionaries (pt-BR, es-AR, fr-FR) follow this shape exactly.
import { g, type HeroWord, type Segment, mindflowPeople } from "./shared"

const en = {
  intro: {
    lines: ["Gabriel Braga", "Designer", "São Paulo, Brazil"],
    selectedWork: "Selected work",
    phrase: "If it doesn't make someone's life a little easier, what's the point?",
  },

  // Words (not lines) are the animated unit. "Work & Co" is one unbreakable
  // unit and carries its trailing comma outside the link; breakBefore starts
  // a new line on desktop.
  hero: [
  { text: "Hi!", tone: "dark" },
  { text: "I'm", tone: "dark" },
  { text: "Gabriel", tone: "dark" },
  { text: "Braga,", tone: "dark" },
  { text: "a", tone: "gray" },
  { text: "designer", tone: "gray" },
  { text: "at", tone: "gray" },
  { text: "Work & Co", tone: "gray", href: "https://www.work.co/", after: "," },
  { text: "based", tone: "gray", breakBefore: true },
  { text: "in", tone: "gray" },
  { text: "São", tone: "gray" },
  { text: "Paulo.", tone: "gray" },
  ] as HeroWord[],

  home: {
    about: "About",
    projects: "Projects",
    slide: (title: string, i: number, n: number) => `${title} ${i} of ${n}`,
    open: (title: string) => `Open ${title}`,
    profiles: "Profiles",
    caseStudies: "Case studies",
    // home cards that open another site (a new tab), not a case study here
    visit: (title: string) => `Visit ${title} (opens in a new tab)`,
    sites: {
      phbraga: { title: "Pedro Braga", subtitle: "Architecture portfolio website" },
      maluroque: { title: "Maria Luiza Roque", subtitle: "Psychologist website" },
    },
  },

  // image descriptions: "<title> — <subtitle> by Gabriel Braga[, image i of n]"
  alt: (title: string, subtitle: string) => `${title} — ${subtitle} by Gabriel Braga`,
  altOf: (i: number, n: number) => `, image ${i} of ${n}`,

  projects: {
    decolar: {
      title: "Decolar",
      subtitle: "Design study",
      paragraphs: [
  `Planning a trip with friends seems exciting at first, but it can quickly turn into a problem. What starts simple transforms into long conversations, too many options, indecision, and lack of progress. Differences in expectations, budget, travel styles, and availability make it difficult for the group to align, and often the trip doesn't even happen. For platforms like Decolar, this is a critical point, since everything depends on the user's decision.`,
  `The main difficulty lies in the group process itself. Much of the planning happens outside the product, through WhatsApp conversations, shared links, and different opinions. Aligning everything manually takes time, generates doubts, and ultimately stalls the decision. The longer the group takes, the greater the chance of losing interest and giving up altogether. The goal of the project was to make this process simpler and more organized, helping the group reach a decision more quickly and clearly — not by eliminating collaboration, but by better structuring how it happens.`,
  `The insight was realizing that the problem isn't a lack of options, but a lack of clarity. When each person can express their preferences individually, and this input is organized intelligently, deciding becomes much easier. From there, the solution took shape as a system based on a quick quiz, where each person indicates their budget, dates, travel style, and interests. Based on these answers, the product suggests three destinations that best match the group's profile, showing a compatibility percentage for each one to help guide the choice.`,
  `As a result, the process becomes less confusing and more guided, increasing the chances of the group actually making a decision. And if it's not yet time to buy, the experience continues through a shared piggy bank, helping the group manage money together and stay engaged until the trip finally happens.`,
      ],
    },
    metro: {
      title: "São Paulo Metro",
      subtitle: "Design Study",
      paragraphs: [
  `São Paulo is a city in constant movement. With millions of people relying on public transportation every day, navigating the metro system should be as simple and seamless as possible.`,
  `Metro SP is a digital mobility concept designed to make everyday commuting more practical, accessible, and intuitive. The idea was to bring essential metro services together in one place, transforming the smartphone into a central tool for navigating the city.`,
  `Through a clean and user-friendly interface, the app allows users to plan routes, explore metro stations, check real-time service updates, and manage their tickets without relying on physical cards or paper tickets.`,
  `One of its core features is the integration of QR Code ticketing, allowing passengers to access the metro directly through their smartphones. Users can also recharge their balance, manage payments, and keep track of their transactions in just a few steps.`,
  `Beyond convenience, the project explores how thoughtful digital experiences can contribute to urban mobility. By reducing friction in everyday interactions, simplifying access to information, and bringing essential services together, Metro SP aims to make public transportation more efficient and approachable for everyone.`,
      ],
      // the note under the text: before + link + after, then the beta link
      note: {
        before: "An independent, non-commercial design study exploring digital mobility for São Paulo. Inspired by ",
        link: "Work & Co.’s MTA project",
        after: ".",
        beta: "Explore beta",
      },
    },
    mindflow: {
      title: "Mindflow",
      subtitle: "Undergraduate Capstone Project",
      paragraphs: [
        "Developed as an undergraduate capstone project at Universidade Anhembi Morumbi, Brazil, and completed in December 2026.",
        "Everyday tasks are closely connected to how we feel, yet most productivity tools treat daily routines as fixed commitments, overlooking the emotional state of the person behind them. Energy, motivation, and emotional well-being can influence how we approach even the simplest activities.",
        "Mindflow is a task management application that explores a more human approach to everyday organization by incorporating the user's emotional state into the planning process. Through an emotional check-in based on the Mood Meter, users can identify how they are feeling through two dimensions: energy and pleasantness.",
        "The experience adapts according to the emotion selected. The Home screen reorganizes tasks from integrated applications such as Notion, Todoist, and Slack, adjusting both the number of suggested activities and the way they are presented. When users experience lower energy, more complex tasks can be broken down into smaller steps, accompanied by practical guidance to make them easier to approach. In moments of greater energy and motivation, the interface can suggest a larger number of activities, reflecting the user's availability and willingness to engage.",
        "In addition to synchronizing tasks from other platforms, Mindflow allows users to manually add activities, accommodating responsibilities that are not connected to external applications. The experience also includes history and calendar views, allowing users to track completed tasks, pending activities, and upcoming commitments across daily, weekly, and monthly perspectives.",
        "Rather than expecting the same level of productivity every day, Mindflow proposes a more flexible relationship between emotions and personal organization. The project explores how emotional awareness can be integrated into a practical digital experience, helping people build routines that are more responsive to their needs and everyday experiences.",
      ],
      // the note under the text: before + the four names (", " and `and`) + after
      note: {
        before: "Developed in collaboration with ",
        people: mindflowPeople,
        and: " and ",
        after: ".",
      },
    },
    playstation: {
      title: "Playstation",
      subtitle: "Design study",
      paragraphs: [
  `Over the past decade, the gaming market has undergone a structural shift, with a growing number of gamers migrating from consoles to PC, driven by flexibility, performance, and more affordable price points. While competitors like Xbox have moved forward with initiatives such as Game Pass for PC, PlayStation has maintained a strong reliance on its console ecosystem. PlayStation Connect emerges as an exploration of how the brand could strategically enter the PC gaming space without diluting its premium positioning.`,
  `The main friction lies not in interest in the games themselves, but in the commitment to the hardware. Many PC gamers don't reject PlayStation titles, but they avoid the need to purchase an additional console. They seek more direct access, more flexible pricing models, and continuity across devices — something the current ecosystem doesn't consistently provide. Understanding this, the goal became clear: create a structured way to expand PlayStation's presence on PC, offering a centralized experience that eliminated barriers to entry and adapted to the habits of this audience. More than just distributing games, the intention was to build a new gateway for the brand.`,
  `The answer was PlayStation Connect, a dedicated launcher that consolidates distribution, identity, and access on a single platform. Since hardware commitment was the biggest barrier, the experience was designed to be fully native to PC, with no console required. Account continuity ensures that progress, trophies, and libraries carry over seamlessly across devices, closing the gap that currently pushes PC gamers away, while a subscription model responds to this audience's expectation for more flexible pricing. Together, these pieces turn Connect into a bridge between the PlayStation ecosystem and this new context of use, rather than just another storefront for ports.`,
  `As a result, the project repositions PlayStation's presence on PC, moving away from a collection of isolated ports and towards a platform strategy. By reducing access friction and expanding brand reach, the solution points to a future where value lies less in hardware and more in the integrated service experience. If this platform were live, I would track launcher downloads, subscription conversion, and account-linking rates between console and PC as core indicators of adoption, complemented by a post-launch survey to understand how PC gamers perceive the brand's accessibility now that hardware is no longer the entry point.`,
      ],
    },
    soundroom: {
      title: "Soundroom",
      subtitle: "University Project",
      paragraphs: [
  `Music consumption has never been so intense on a global scale, with listeners dedicating hours a week to listening. Even so, the way music is experienced and discussed has become progressively superficial, shaped by algorithms and fragmented habits. Soundroom emerges in this context proposing a change of perspective: treating music not only as content to be consumed, but as culture to be reflected upon, shared, and debated.`,
  `The main friction lies in the contrast between frequency and depth. Although music is a constant part of daily life, meaningful engagement — especially with full albums and independent artists — has been weakening. Listening becomes passive, guided by automatic recommendations, while critical analysis is restricted to a few. This limits discovery and impoverishes the user's relationship with music.`,
  `The goal of the project was to deepen this relationship, encouraging more conscious and participatory listening. The proposal is not to compete with platforms like Spotify, but to complement the existing ecosystem with a layer that values expression, exchange, and discovery guided by people.`,
  `The key insight was understanding that the problem isn't a lack of access to music, but a lack of spaces that encourage reflection and dialogue. When the user stops being just a consumer and starts expressing themselves about what they hear, the experience becomes richer, more memorable, and more meaningful. From there, the solution took shape as a social platform dedicated to the musical experience, where users can record their listening sessions, write entries, create playlists, follow friends, and discover new artists within the community.`,
  `As a result, the project culturally deepens an already recurring habit, encouraging the listening of albums as complete works and expanding the visibility of independent artists. By reducing dependence on algorithmic trends, Soundroom repositions music as an active experience — something that is not only listened to, but interpreted, discussed, and preserved.`,
      ],
    },
  },

  about: {
    location: "São Paulo, Brazil",
    experience: "Experience",
    internship: "Internship",
    education: "Education",
    course: "Digital Design — Anhembi Morumbi",
    favorites: "Favorites",
    categories: { albums: "Albums", books: "Books", games: "Games" },
    close: "Close About",
    back: "Back to About",
    soundOn: "Turn sound on",
    soundOff: "Turn sound off",
    carousel: "carousel",
    stage: {
      albums: "Albums: left and right arrows browse, Enter takes the record out of its sleeve and plays it",
      books: "Books: left and right arrows browse and turn pages, Enter opens or closes the book",
      games: "Games: left and right arrows browse, Enter opens the case",
    },
    photosBy: (who: string) => `photographs by ${who}`,
    paragraphs: [
  [
    "I've been drawn to creating things for as long as I can remember. Born and raised in São Paulo, with family roots in ",
    { text: "Tocos do Moji", href: g("tocos do moji mg") },
    ", a small town in ",
    { text: "Minas Gerais", href: g("Minas Gerais") },
    ", I've always been curious about the world around me and the possibilities of making things from scratch.",
  ],
  [
    "As a kid, I spent hours recreating scenes from cartoons with paper and cardboard, building little worlds for my toys. Years later, that same urge to create found a new playground: the internet. During my teenage years, I began experimenting with 3D animations, video intros, thumbnails, banners, and logos for gaming channels. What started as a hobby gradually turned into something more — my first steps into the world of design.",
  ],
  [
    "Over time, I became increasingly interested not just in how things look, but in how they work, how they communicate, and how they shape people's experiences. That's what draws me to design: the opportunity to turn complex ideas into clear, thoughtful, and useful experiences.",
  ],
  [
    "I'm particularly inspired by the work and thinking of ",
    { text: "Massimo Vignelli", href: g("Massimo Vignelli") },
    ", ",
    { text: "Dieter Rams", href: g("Dieter Rams") },
    ", and ",
    { text: "Paul Rand", href: g("Paul Rand") },
    ". Their approaches reinforce something I believe in: good design comes from intention. It's about understanding the problem, making deliberate decisions, finding the right relationships between elements, and knowing what to leave out.",
  ],
  [
    "I'm naturally curious and enjoy learning by doing — exploring new tools, experimenting with different approaches, exchanging ideas, and constantly refining my work. I value critical thinking, meaningful collaboration, and decisions grounded in purpose rather than convention.",
  ],
  [
    "Ultimately, the best design is the kind that gets out of the way, allowing the experience to speak for itself. If it doesn't make someone's life a little easier, what's the point?",
  ],
    ] as Segment[][],
  },

  // titles and descriptions the browser shows (the static pages, read by
  // crawlers and link previews, stay in English: src/seo.json)
  seo: null as SeoText | null,
}

export type SeoText = {
  home: { title: string; description: string }
  routes: Record<"decolar" | "metro" | "mindflow" | "playstation" | "soundroom", { title: string; description: string }>
  pages: Record<"about" | "albums" | "books" | "games", { title: string; description: string }>
}

export type Messages = typeof en
export default en
