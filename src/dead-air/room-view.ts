import type { RackState } from './kit-rig'
import { porcelain, sill } from './room-porcelain'
import * as T from 'three'
import { cinema, projection } from './room-cinema'
import { garage, coupe } from './room-garage'
import { studio } from './room-studio'
import { cassette } from './room-audio'
import { diner } from './room-diner'
import { envelope } from './room-fixtures'
import { parquet } from './room-floor'
import { Kit } from './room-kit'
import type { RoomId } from './room-plan'
import { roomAtlas } from './room-prints'
import { portWindow } from './room-window'

export function room(scene: T.Scene, id: RoomId) {
  const root = new T.Group()
  root.name = { 1: 'AURORA', 7: '89.9', 8: 'VEGA', 9: 'SOL' }[id]
  const kit = new Kit(),
    map = roomAtlas(id)
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const clocks = {
    time: { value: 0 },
    night: { value: 0 },
    power: { value: 0 },
    day: { value: 0 },
    lane: { value: 0 },
    props: { value: 0 },
    waitingTape: { value: 0 },
  }
  if (id === 1) cinema(kit)
  else if (id === 8) garage(kit)
  else {
    envelope(kit, id)
    if (id === 7) studio(kit)
    else diner(kit)
  }
  const loose = id === 7 ? cassette(kit) : undefined
  const move = kit.build(root, id, map, clocks)
  const glass = id === 1 ? undefined : portWindow(root, id, clocks)
  const service = id === 7 ? porcelain(root) : undefined
  service?.group.position.copy(sill)
  const car = id === 8 ? coupe(root) : undefined
  if (id === 1) projection(root, map, clocks)
  const releaseFloor = parquet(scene, root, id, clocks)
  scene.add(root)
  return {
    update(
      clock: number,
      night: number,
      power = 0,
      keepsakes = 0,
      props = 0,
      tea = 0,
      waitingTape = false,
      take?: { tapeSide?: 'back' | 'play'; elapsed: number },
      gear?: RackState,
      stars = 0
    ) {
      const t = reduced ? 0 : clock
      clocks.time.value = t
      clocks.night.value = night
      clocks.power.value = power
      clocks.day.value = Math.max(0, -Math.sin((clock * Math.PI) / 230)) ** 1.5
      clocks.lane.value = ((t * 7.82 + 8) % 39) - 19.5
      clocks.props.value = props
      clocks.waitingTape.value = +waitingTape
      move(t, id === 1 || id === 8 ? props : keepsakes)
      loose?.(take?.tapeSide, take?.elapsed ?? 0, reduced)
      service?.update(t, tea, reduced)
      car?.update(t, night, props, gear, stars)
    },
    dispose() {
      root.removeFromParent()
      car?.dispose()
      releaseFloor()
      const materials = new Set<T.Material>()
      root.traverse((obj) => {
        if (obj instanceof T.Mesh) {
          obj.geometry.dispose()
          materials.add(obj.material)
        }
      })
      for (const m of materials) m.dispose()
      map.dispose()
      glass?.dispose()
    },
  }
}
