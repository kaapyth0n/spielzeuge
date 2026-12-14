import { Batch, type Tint } from './architecture-mesh'

// The causeway and kiosks share centre-based dimensions. The city
// builder normally takes the bottom of a cuboid as its reference.
export class Fixtures extends Batch {
  override box(x: number, y: number, z: number, w: number, h: number, d: number, tint: Tint) {
    super.box(x, y - h * 0.5, z, w, h, d, tint)
  }
}
