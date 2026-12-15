import { box, dark, white, type Ctx } from './street-art'

// The two white corners identify this device's runner even when teammates'
// colours are hard to tell apart. The two jump pips stay below the name.
export function pilotTag(c: Ctx, x: number, y: number, ink: string) {
  box(c, dark, x - 11, y - 9, 22, 19)
  box(c, ink, x - 7, y - 8, 14, 1)
  for (const dir of [-1, 1]) {
    box(c, white, x + dir * 9 - 1, y - 8, 2, 13)
    box(c, white, x + dir * 7 - 2, y - 8, 4, 2)
    box(c, white, x + dir * 7 - 2, y + 4, 4, 2)
  }
}
