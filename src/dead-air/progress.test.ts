import { afterEach, describe, expect, it, vi } from 'vitest'

const storage = () => {
  const values = new Map<string, string>()
  const disk = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  }
  vi.stubGlobal('localStorage', disk)
  return { values, disk }
}
afterEach(() => {
  vi.unstubAllGlobals()
  vi.resetModules()
})

describe('DEAD AIR playthroughs', () => {
  it('leaves the save intact if the browser blocks writes but allows removals', async () => {
    const { values, disk } = storage()
    const { slots, writeProgress, eraseProgress } = await import('./progress')
    writeProgress(slots.profile, { xp: 7 })
    const before = new Map(values)
    disk.setItem = () => {
      throw new Error('Read-only')
    }
    expect(eraseProgress(true, false)).toBe(false)
    expect(values).toEqual(before)
  })

  it('restores a previous generation after failure and can still save and retry', async () => {
    const { values, disk } = storage()
    const { slots, writeProgress, eraseProgress, replacedSave } = await import('./progress')
    expect(eraseProgress(false, false)).toBe(true)
    writeProgress(slots.profile, { hero: 2 })
    writeProgress(slots.port, { clock: 10 })
    writeProgress(slots.song, [0, 2, 4])
    const before = new Map(values)
    const remove = disk.removeItem
    disk.removeItem = (key) => (key === slots.song ? false : remove(key))
    expect(eraseProgress(true, false)).toBe(false)
    expect(values).toEqual(before)
    expect(replacedSave()).toBe(false)
    writeProgress(slots.port, { clock: 50 })
    expect(values.get(slots.port)).toBe('{"clock":50}')
    disk.removeItem = remove
    expect(eraseProgress(true, false)).toBe(true)
    expect(Object.values(slots).some((key) => values.has(key))).toBe(false)
  })

  it('never overwrites a newer playthrough from another tab', async () => {
    const { values } = storage()
    const a = await import('./progress')
    a.writeProgress(a.slots.profile, { xp: 700 })
    vi.resetModules()
    const b = await import('./progress')
    expect(b.eraseProgress(true, false)).toBe(true)
    b.writeProgress(b.slots.profile, { xp: 30 })
    expect(a.replacedSave()).toBe(true)
    expect(a.eraseProgress(true, false)).toBe(false)
    a.writeProgress(a.slots.port, { clock: 300 })
    a.writeProgress(a.slots.profile, { xp: 720 })
    expect(values.has(a.slots.port)).toBe(false)
    expect(values.get(a.slots.profile)).toBe('{"xp":30}')
  })

  it('keeps an explicitly temporary restart in memory even if storage later returns', async () => {
    const { values, disk } = storage()
    const { slots, writeProgress, sessionOnly, eraseProgress, hasProgress } = await import('./progress')
    writeProgress(slots.profile, { chapter: 5 })
    const get = disk.getItem
    disk.getItem = () => {
      throw new Error('Denied')
    }
    expect(sessionOnly()).toBe(true)
    writeProgress(slots.port, { clock: 10 })
    expect(eraseProgress(false, true)).toBe(true)
    expect(hasProgress()).toBe(false)
    disk.getItem = get
    expect(hasProgress()).toBe(false)
    writeProgress(slots.profile, { chapter: 0 })
    expect(hasProgress()).toBe(true)
    expect(values).toEqual(new Map([[slots.profile, '{"chapter":5}']]))
  })
})
