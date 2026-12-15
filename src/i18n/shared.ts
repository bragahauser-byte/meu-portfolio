// Types and helpers every dictionary uses.

export type HeroWord = {
  text: string
  tone: "dark" | "gray"
  href?: string
  after?: string
  // desktop only: start a new line before this word
  breakBefore?: boolean
}

// About text: one array per paragraph; links are { text, href }.
export type Segment = string | { text: string; href: string }

// a Google search, for the places and people named in the About text
export const g = (q: string) => `https://www.google.com/search?q=${encodeURIComponent(q).replace(/%20/g, "+")}`

export const workco = "https://www.work.co/"
