// How much of each neighbour shows at the edges of the Favorites carousels:
// this fraction of its own width on screen, whatever the object or the
// viewport. Only the framing hides the rest (no fade, no blur).
export const PEEK = 0.15

// Where a neighbour's centre stands (on the z = 0 plane, before its depth) so
// that exactly PEEK of its projected width is inside the right edge of the
// view; mirror it for the left. `w`/`d`: width and depth of the object, `z`
// and `turn` (rad): how it stands there, `dist`: the camera's distance,
// `edge`: half the width of the view. All in the same unit.
export function peekX(o: { w: number; d: number; z: number; turn: number; dist: number; edge: number }) {
  const depth = (o.dist - o.z) / o.dist
  const sin = Math.sin(o.turn)
  const cos = Math.cos(o.turn)
  let x = o.edge
  // perspective makes the outline depend a little on the place itself
  for (let i = 0; i < 6; i++) {
    let lo = Infinity
    let hi = -Infinity
    for (const cx of [-o.w / 2, o.w / 2])
      for (const cz of [-o.d / 2, o.d / 2]) {
        const px = ((x * depth + cx * cos + cz * sin) * o.dist) / (o.dist - o.z + cx * sin - cz * cos)
        lo = Math.min(lo, px)
        hi = Math.max(hi, px)
      }
    x += o.edge - PEEK * (hi - lo) - lo
  }
  return x
}
