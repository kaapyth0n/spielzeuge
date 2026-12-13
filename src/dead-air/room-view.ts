import * as T from 'three'
import { studio } from './room-studio'
import { diner } from './room-diner'
import { envelope } from './room-fixtures'
import { parquet } from './room-floor'
import { Kit } from './room-kit'
import type { RoomId } from './room-plan'
import { roomAtlas } from './room-prints'
import { portWindow } from './room-window'

export function room(scene: T.Scene, id: RoomId) {
  const root = new T.Group()
  root.name = id === 7 ? '89.9' : 'SOL'
  const kit = new Kit(),
    map = roomAtlas(id)
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const clocks = {
    time: { value: 0 },
    night: { value: 0 },
    power: { value: 0 },
    day: { value: 0 },
    lane: { value: 0 },
  }
  envelope(kit, id)
  if (id === 7) studio(kit)
  else diner(kit)
  const move = kit.build(root, id, map, clocks)
  const glass = portWindow(root, id, clocks)
  const releaseFloor = parquet(scene, root, id, clocks)
  scene.add(root)
  return {
    update(clock: number, night: number, power = 0, keepsakes = 0) {
      const t = reduced ? 0 : clock
      clocks.time.value = t
      clocks.night.value = night
      clocks.power.value = power
      clocks.day.value = Math.max(0, -Math.sin((clock * Math.PI) / 230)) ** 1.5
      clocks.lane.value = ((t * 7.82 + 8) % 39) - 19.5
      move(t, keepsakes)
    },
    dispose() {
      root.removeFromParent()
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
      glass.dispose()
    },
  }
}
