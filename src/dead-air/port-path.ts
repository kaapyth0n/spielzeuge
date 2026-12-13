import { dist, sites, route, pt, type Point } from './port'
import type { Tide } from './tide'

let path: Point[] = [],
  last = '',
  sample = pt(400, 400)
export function directions(g: Tide) {
  const key = g.destination + '/' + g.bridge + '/' + g.p.below
  if (key !== last || dist(sample, g.p) > 1.3) {
    sample = pt(g.p.x, g.p.z)
    last = key
    path = route(g.p, sites[g.destination], g.bridge, g.p.below)
  }
  return path
}
