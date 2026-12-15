import { bitmap, type Ctx, type Ink } from './race-art'

// Plates are shared between all views. The road and split-screen cameras
// can have different resolutions, but the joints use the same bike space.
export function raster(density: number) {
  return function plate(left: number, top: number, width: number, height: number, draw: (g: Ctx) => void) {
    const image = bitmap(width * density, height * density, (g) => {
      g.scale(density, density)
      g.translate(-left, -top)
      g.lineJoin = g.lineCap = 'round'
      draw(g)
    })
    return (c: Ctx, x = 0, y = 0) => c.drawImage(image, x + left, y + top, width, height)
  }
}

export type Plate = ReturnType<typeof raster>

export function enamel(c: Ctx) {
  return (d: string, fill: Ink, stroke = 0, edge = '#0b0924') => {
    const path = new Path2D(d)
    if (stroke) {
      c.lineWidth = stroke
      c.strokeStyle = edge
      c.stroke(path)
    }
    c.fillStyle = fill
    c.fill(path)
  }
}
