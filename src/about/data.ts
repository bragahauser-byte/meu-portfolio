import type { PlatformId } from "./games/platforms"

// Favorites shown on the About screens. Every entry credits its authors:
// albums → artist, books → author, games → studio. Covers live in /public/about.

export type Category = "albums" | "books" | "games"

export type Favorite = {
  slug: string
  title: string
  credit: string // second line under the title: who made it (and year)
  cover: string
  edge: string // average color of the cover's left edge (book spine, sleeve edge)
  tone: string // average color of the whole cover
  track?: { title: string; src: string } // albums only
  game?: GameMedia // games only
  vinyl?: VinylMedia // albums only
  book?: BookMedia // books only
}

// A record in its sleeve: scans of the sleeve's front and back and of the
// label (cut to a circle). `year` drives the wear: the older the pressing,
// the more the sleeve has lived (fading, ring wear, split seams, stains…).
export type VinylMedia = {
  front: string
  back: string
  label: string
  year: number
  disc: VinylColor
}
// black vinyl unless a colour is given; opacity < 1 = translucent pressing
export type VinylColor = { color?: [number, number, number]; opacity?: number; marble?: boolean }

// A book at its real size (mm). `pages`: the ten pages a visitor can turn,
// plus the one left under them (p01…p11); `inside`: the inside of the
// front cover, when the scan has it (p00).
export type BookMedia = {
  h: number
  w: number
  d: number
  hard: boolean
  pages: string[]
  inside?: string
}

export type GameMedia = {
  platform: PlatformId
  wrap: string // full cover insert (back | spine | front), for the 3D viewer
  discs: string[] // printed face of each disc; empty = no disc in the case
  ost?: { title: string; src: string } // plays when a disc is taken out (or the case opens, if it has none)
}

const base = import.meta.env.BASE_URL
const cover = (cat: Category, slug: string) => `${base}about/${cat}/${slug}.webp`
const song = (file: string) => `${base}about/songs/${file}`
const rgb = (c: number[]) => `rgb(${c[0]} ${c[1]} ${c[2]})`

// coloured pressings (the rest are black vinyl)
const pressing: Record<string, VinylColor> = {
  aaa: { color: [222, 222, 218], opacity: 0.8, marble: true }, // clear with black smoke
  nurture: { color: [226, 234, 232], opacity: 0.5 }, // crystal clear (a little body, or it vanishes on the white page)
  "minecraft-volume-alpha": { color: [26, 150, 48], opacity: 0.93 }, // translucent green: dense, light only shows through at the edge
  "the-new-abnormal": { color: [178, 14, 28], opacity: 0.95 }, // deep translucent red (over white it read pink at 0.86)
}

function album(
  slug: string,
  title: string,
  artist: string,
  year: number,
  track: string,
  file: string | null, // null until the song file is in public/about/songs
  edge: number[],
  tone: number[],
): Favorite {
  const dir = `${base}about/albums/${slug}/`
  return {
    slug,
    title,
    credit: `${artist}, ${year}`,
    cover: cover("albums", slug),
    edge: rgb(edge),
    tone: rgb(tone),
    track: file ? { title: track, src: song(file) } : undefined,
    vinyl: { front: `${dir}front.webp`, back: `${dir}back.webp`, label: `${dir}label.webp`, year, disc: pressing[slug] ?? {} },
  }
}

export const needleSound = `${base}about/albums/needle.mp3`

export const albums: Favorite[] = [
  album("dark-side-of-the-moon", "The Dark Side of the Moon", "Pink Floyd", 1973, "Money", "money.mp3", [1, 1, 1], [7, 7, 6]),
  album("el-camino", "El Camino", "The Black Keys", 2011, "Gold on the Ceiling", "gold-on-the-ceiling.mp3", [42, 40, 36], [110, 104, 90]),
  album("led-zeppelin", "Led Zeppelin", "Led Zeppelin", 1969, "Good Times Bad Times", "good-times-bad-times.mp3", [210, 206, 192], [166, 161, 151]),
  album("aaa", "AAA", "HYUKOH & Sunset Rollercoaster", 2022, "Young Man", "young-man.mp3", [59, 83, 61], [74, 89, 68]),
  album("californication", "Californication", "Red Hot Chili Peppers", 1999, "Californication", "californication.m4a", [99, 82, 99], [108, 76, 89]),
  album("morning-glory", "(What's the Story) Morning Glory?", "Oasis", 1995, "Don't Look Back in Anger", "dont-look-back-in-anger.m4a", [62, 58, 54], [141, 132, 129]),
  album("revolver", "Revolver", "The Beatles", 1966, "Tomorrow Never Knows", "tomorrow-never-knows.mp3", [229, 229, 229], [184, 184, 184]),
  album("nurture", "Nurture", "Porter Robinson", 2021, "Lifelike", "lifelike.mp3", [106, 159, 97], [106, 164, 106]),
  album("rage-against-the-machine", "Rage Against the Machine", "Rage Against the Machine", 1992, "Killing in the Name", "killing-in-the-name.mp3", [138, 146, 150], [143, 154, 161]),
  album("random-access-memories", "Random Access Memories", "Daft Punk", 2013, "Instant Crush (feat. Julian Casablancas)", "instant-crush.mp3", [10, 12, 11], [36, 37, 37]),
  album("currents", "Currents", "Tame Impala", 2015, "New Person, Same Old Mistakes", "new-person-same-old-mistakes.mp3", [90, 73, 93], [91, 72, 93]),
  album("minecraft-volume-alpha", "Minecraft – Volume Alpha", "C418", 2011, "Sweden", "sweden.m4a", [101, 118, 53], [67, 79, 36]),
  album("the-new-abnormal", "The New Abnormal", "The Strokes", 2020, "Selfless", "selfless.m4a", [107, 145, 130], [114, 135, 118]),
  album("kid-a", "Kid A", "Radiohead", 2000, "Everything in Its Right Place", "everything-in-its-right-place.m4a", [38, 55, 72], [123, 124, 125]),
  album("morning-view", "Morning View", "Incubus", 2001, "Wish You Were Here", "wish-you-were-here.mp3", [118, 120, 123], [114, 129, 145]),
  album("hybrid-theory", "Hybrid Theory", "Linkin Park", 2000, "Crawling", "crawling.mp3", [116, 115, 106], [130, 121, 115]),
  // songs pending: set the file name once it's in public/about/songs
  album("roots", "Roots", "Sepultura", 1996, "Roots Bloody Roots", "roots-bloody-roots.mp3", [24, 5, 5], [81, 37, 23]),
  album("a-tabua-de-esmeralda", "A Tábua de Esmeralda", "Jorge Ben", 1974, "Os Alquimistas Estão Chegando", "os-alquimistas-estao-chegando.m4a", [176, 172, 169], [163, 152, 147]),
  album("dig-your-own-hole", "Dig Your Own Hole", "The Chemical Brothers", 1997, "Elektrobank", "elektrobank.mp3", [52, 52, 52], [34, 34, 34]),
  album("significant-other", "Significant Other", "Limp Bizkit", 1999, "Nookie", "nookie.mp3", [132, 110, 138], [139, 111, 129]),
]

// size: height × width × thickness in cm (the publisher's numbers; thickness
// estimated from the page count where it is not published). pages: how many
// page scans are in public/about/books/<slug>/ (0 = the book stays closed;
// 12 = the scan also has the inside of the front cover).
function book(
  slug: string,
  title: string,
  author: string,
  size: [number, number, number],
  hard: boolean,
  pages: 0 | 11 | 12,
  edge: number[],
  tone: number[],
): Favorite {
  const dir = `${base}about/books/${slug}/`
  const p = (n: number) => `${dir}p${String(n).padStart(2, "0")}.webp`
  return {
    slug,
    title,
    credit: author,
    cover: cover("books", slug),
    edge: rgb(edge),
    tone: rgb(tone),
    book: {
      h: size[0] * 10,
      w: size[1] * 10,
      d: size[2] * 10,
      hard,
      pages: pages ? Array.from({ length: 11 }, (_, i) => p(i + 1)) : [],
      inside: pages === 12 ? p(0) : undefined,
    },
  }
}

// Books you can open and leaf through come first, the closed ones after
// (stable: each group keeps the order below). The rule reads the real
// capability — page scans present — so a book that gains pages moves up.
export const isLeafable = (it: Favorite) => (it.book?.pages.length ?? 0) > 0
const leafableFirst = (list: Favorite[]) => [...list.filter(isLeafable), ...list.filter((it) => !isLeafable(it))]

export const books: Favorite[] = leafableFirst([
  book("design-of-everyday-things", "The Design of Everyday Things", "Don Norman", [22.9, 15.2, 2.7], false, 11, [217, 180, 49], [209, 169, 47]),
  book("thoughts-on-design", "Thoughts on Design", "Paul Rand", [27.3, 21.6, 1.2], true, 11, [128, 128, 128], [134, 134, 134]),
  book("mamba-mentality", "The Mamba Mentality: How I Play", "Kobe Bryant, photographs by Andrew D. Bernstein", [28.2, 23.4, 2.5], true, 0, [21, 21, 21], [82, 80, 75]),
  book("vignelli-canon", "The Vignelli Canon", "Massimo Vignelli", [21.0, 14.8, 1.1], false, 12, [239, 78, 34], [239, 78, 34]),
  book("paul-rand-conversations", "Paul Rand: Conversations with Students", "Michael Kroeger", [20.3, 14.0, 1.2], true, 11, [253, 228, 52], [246, 192, 55]),
  book("ayrton-senna", "Ayrton Senna: Memories and Mementoes from a Life Lived at Full Speed", "Christopher Hilton", [31.0, 22.0, 4.0], true, 0, [53, 48, 35], [96, 79, 37]),
  book("thinking-with-type", "Thinking with Type", "Ellen Lupton", [21.7, 18.0, 2.5], false, 11, [214, 152, 49], [222, 153, 36]),
  book("steve-jobs", "Steve Jobs", "Walter Isaacson", [23.5, 15.6, 5.6], true, 11, [254, 254, 254], [165, 165, 165]),
  book("politics-of-design", "The Politics of Design", "Ruben Pater", [17.3, 11.2, 1.3], false, 12, [18, 13, 13], [49, 38, 34]),
  book("distinction", "Distinction: A Social Critique of the Judgement of Taste", "Pierre Bourdieu", [23.5, 15.5, 4.2], false, 11, [134, 108, 81], [181, 122, 67]),
])

// Games: each one is a physical case. `cover` is the small insert scan used by
// the shelf (CSS 3D); the viewer loads the full scan and the disc photos only
// when a case is opened. GTA VI has no disc on purpose — the case is empty.
const platformName: Record<PlatformId, string> = { ps2: "PlayStation 2", ps4: "PlayStation 4", ps5: "PlayStation 5", x360: "Xbox 360" }
function game(slug: string, title: string, studio: string, platform: PlatformId, year: number, discCount: number, edge: number[], tone: number[], ost?: string): Favorite {
  const dir = `${base}about/games/${slug}/`
  return {
    slug,
    title,
    credit: `${studio} · ${platformName[platform]}, ${year}`,
    cover: `${dir}cover-sm.webp`,
    edge: rgb(edge),
    tone: rgb(tone),
    game: {
      platform,
      wrap: `${dir}cover.webp`,
      // two discs: [right half (tray), left half (inside the cover)] — the scans
      // are named after where they sit in the real case: disc-1 left, disc-2 right
      discs: discCount === 1 ? [`${dir}disc.webp`] : discCount === 2 ? [`${dir}disc-2.webp`, `${dir}disc-1.webp`] : [],
      ost: ost ? { title: ost, src: `${dir}ost.mp3` } : undefined,
    },
  }
}

export const games: Favorite[] = [
  game("red-dead-redemption-2", "Red Dead Redemption 2", "Rockstar Games", "ps4", 2018, 2, [196, 40, 28], [178, 62, 38], "Red Dead Redemption 2 — May I, Unshaken"),
  game("shadow-of-the-colossus", "Shadow of the Colossus", "Team Ico", "ps2", 2005, 1, [12, 12, 12], [120, 96, 62], "Kow Otani — To the Ancient Land"),
  game("death-stranding-2", "Death Stranding 2: On the Beach", "Kojima Productions", "ps5", 2025, 1, [250, 250, 250], [170, 120, 104], "Death Stranding 2: On the Beach — Soundtrack"),
  game("gta-iv", "Grand Theft Auto IV", "Rockstar North", "x360", 2008, 1, [40, 40, 40], [120, 112, 100], "Grand Theft Auto IV — Theme"),
  game("the-last-of-us", "The Last of Us Remastered", "Naughty Dog", "ps4", 2014, 1, [20, 20, 20], [60, 58, 54], "Gustavo Santaolalla — The Last of Us"),
  game("lego-marvel", "LEGO Marvel Super Heroes", "TT Games", "x360", 2013, 1, [236, 236, 236], [110, 116, 130], "LEGO Marvel Super Heroes — Free Roam"),
  game("spider-man", "Marvel's Spider-Man", "Insomniac Games", "ps4", 2018, 1, [150, 30, 28], [176, 50, 40], "Marvel’s Spider-Man — Main Theme"),
  game("death-stranding", "Death Stranding", "Kojima Productions", "ps4", 2019, 1, [16, 22, 30], [40, 52, 62], "Silent Poets — Asylum for the Feeling"),
  game("fifa-16", "FIFA 16", "EA Canada", "ps4", 2015, 1, [250, 250, 250], [70, 96, 120], "AURORA — Conqueror"),
  game("gta-vi", "Grand Theft Auto VI", "Rockstar Games", "ps5", 2026, 0, [24, 20, 30], [150, 100, 150], "Grand Theft Auto VI — Main Menu"),
]

export const favorites: Record<Category, Favorite[]> = { albums, books, games }

export const categoryLabel: Record<Category, string> = {
  albums: "Albums",
  books: "Books",
  games: "Games",
}

// About text: one array per paragraph; links are { text, href }.
export type Segment = string | { text: string; href: string }
const g = (q: string) => `https://www.google.com/search?q=${encodeURIComponent(q).replace(/%20/g, "+")}`

export const aboutParagraphs: Segment[][] = [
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
]
