// The site speaks the visitor's language: the first of the browser's
// preferred languages that it has (any Portuguese → pt-BR, any Spanish →
// es-AR, any French → fr-FR, any English → en). Anything else gets English,
// which is also what crawlers read in the static pages (src/seo.json).
// Picked once, when the page loads; there is no switcher.
import en, { type Messages } from "./en"
import ptBR from "./pt-BR"
import esAR from "./es-AR"
import frFR from "./fr-FR"

export type Locale = "en" | "pt-BR" | "es-AR" | "fr-FR"

const dictionaries: Record<Locale, Messages> = { en, "pt-BR": ptBR, "es-AR": esAR, "fr-FR": frFR }

const byLanguage: Record<string, Locale> = { en: "en", pt: "pt-BR", es: "es-AR", fr: "fr-FR" }

export function pickLocale(preferred: readonly string[]): Locale {
  for (const tag of preferred) {
    const match = byLanguage[tag.toLowerCase().split(/[-_]/)[0]]
    if (match) return match
  }
  return "en"
}

function browserLanguages(): readonly string[] {
  if (typeof navigator === "undefined") return []
  if (navigator.languages?.length) return navigator.languages
  return navigator.language ? [navigator.language] : []
}

export const locale: Locale = pickLocale(browserLanguages())
export const t: Messages = dictionaries[locale]

if (typeof document !== "undefined") document.documentElement.lang = locale

export type { Messages }
export type { HeroWord, Segment } from "./shared"
