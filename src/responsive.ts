// Responsive project images: next to every large webp in src/imports there
// are .w1200 and .w2000 copies (made by tool/image-variants.py), so a phone
// does not download a 3668 px original to fill a 390 px screen.
import widths from "./imports/widths.json"

const files = import.meta.glob("/src/imports/**/*.webp", { eager: true, import: "default" }) as Record<string, string>

const sets = new Map<string, string>()
for (const [path, url] of Object.entries(files)) {
  const full = (widths as Record<string, number>)[path]
  if (!full) continue
  const parts = [1200, 2000]
    .map((w) => [files[path.replace(/\.webp$/, `.w${w}.webp`)], w] as const)
    .filter(([u]) => u)
    .map(([u, w]) => `${u} ${w}w`)
  sets.set(url, [...parts, `${url} ${full}w`].join(", "))
}

// props for an <img> showing `src`: srcSet + sizes when variants exist
export const responsive = (src: string, sizes = "100vw") => {
  const srcSet = sets.get(src)
  return srcSet ? { srcSet, sizes } : {}
}
