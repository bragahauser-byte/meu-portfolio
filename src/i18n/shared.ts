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

// Mindflow was made with four classmates; their names link to LinkedIn
export const mindflowPeople: [name: string, href: string][] = [
  ["Lívia Custódio", "https://www.linkedin.com/in/l%C3%ADvia-cust%C3%B3dio-a5a903297/"],
  ["Maria Eduarda Carvalho Campos", "https://www.linkedin.com/in/mariaeduardadecarvalhocampos/"],
  ["Rebecka Torres", "https://www.linkedin.com/in/rebecka-torres-077752209/"],
  ["Walter Saldanha", "https://www.linkedin.com/in/walter-saldanha/"],
]
