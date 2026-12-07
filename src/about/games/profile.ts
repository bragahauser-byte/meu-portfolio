import type { Favorite } from "../data"
import { closeCurve, openCurve, SNAP } from "../stage/stage"
import type { Profile, StageItem } from "../stage/stage"
import { buildCase, disposeSleeveTexture, sleeveTexture } from "./models"
import { snapClose, snapOpen } from "./sfx"
import { getWear } from "./wear"

// Games: real cases (DVD / Blu-ray / Xbox 360). Opening strains the
// snap-fit, clicks and swings the lid; a disc taken off its hub plays the
// soundtrack (a case without a disc plays it as soon as it is open).

export function gamesItems(items: Favorite[]): StageItem[] {
  return items.map((it) => ({
    slug: it.slug,
    openable: true,
    music: it.game!.discs.length ? "disc" : it.game!.ost ? "open" : "none",
  }))
}

export function gamesProfile(items: Favorite[]): Profile {
  // wear textures: drawn once per visit (in a worker), shared by every case
  const wear = getWear()
  return {
    refH: 190, // mm: a DVD case; Blu-ray cases (170 mm) stand visibly shorter
    refW: 136,
    shared: [sleeveTexture()],
    build: async (index, { loadTex, keyDir }) => {
      const g = items[index].game!
      const [wrap, ...labels] = await Promise.all([loadTex(g.wrap), ...g.discs.map(loadTex)])
      return { rig: buildCase(g.platform, wrap, labels, keyDir, await wear), textures: [wrap, ...labels] }
    },
    open: {
      dur: 1.5,
      curve: openCurve,
      close: closeCurve,
      snap: SNAP,
      onSnap: snapOpen,
      onClosed: snapClose,
      pose: { rx: -0.22, ry: -0.05 },
    },
    // the wear textures stay for the next visit to Games (see wear.ts)
    dispose: () => disposeSleeveTexture(),
  }
}
