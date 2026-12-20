import { describe, expect, it } from 'vitest'
import { A, B, L, R, type Setup } from './engine'
import { canalCue, canalRoute, topTip } from './canal-guide'
import { races } from './races'

const course = (extra: Partial<Setup> = {}) =>
  races('top', { count: 1, hero: 0, power: 0, level: 0, seed: 0, fx() {}, ...extra })
const langs = ['ru', 'de', 'en'] as const

describe('Dead water driving coach', () => {
  it('points to a real opening, follows a committed gold route and leaves the simulation unchanged', () => {
    const { race } = course()
    const p = race.cars[0]
    const before = JSON.stringify(race)
    const lane = canalRoute(race, p)!
    expect(lane.target).toBe(race.gates.find((g) => g.type === 'pad'))
    expect(lane.steer).toBe(lane.target.x > 0 ? R : L)
    expect(lane.gold).toBe(false)
    expect(canalRoute(race, race.cars[1])).toBeUndefined()
    expect(JSON.stringify(race)).toBe(before)
    const q = race.branches![0]
    p.s = q.s + 0.1
    p.branch!.lane = q.id
    expect(canalRoute(race, p)).toMatchObject({ gold: true, target: q.marks[1] })
    p.s = q.marks[1].s
    expect(canalRoute(race, p)?.target).toBe(q.marks[2])
    p.arrived = 3300
    expect(canalRoute(race, p)).toBeUndefined()
    p.place = 3
    expect(topTip(race, p, 'ru')).toBe('')
  })
  it('detects sustained braking, the bank and an overheated engine in three languages', () => {
    for (const [command, label, tip] of [
      [B, ['тормоз', 'Bremse', 'brake'], ['Тормоз', 'gebremst', 'braking']],
      [L, ['стены', 'Ufer', 'bank'], ['берега', 'Ufer', 'bank']],
      [A, ['Отпусти', 'Loslassen', 'Release'], ['перегрелось', 'überhitzt', 'overheated']],
    ] as const) {
      const game = course()
      const { race } = game
      const p = race.cars[0]
      expect(canalCue(race, p, 'ru', 'Z', 'X')).toContain('Z')
      for (let i = 0; i < 110; ++i) game.tick([command])
      for (const [i, lang] of langs.entries()) expect(canalCue(race, p, lang, 'A', 'B')).toContain(label[i])
      for (let i = 110; i < 5600 && !game.result; ++i) game.tick([command])
      expect(game.result?.won).toBe(false)
      for (const [i, lang] of langs.entries()) expect(topTip(race, p, lang)).toContain(tip[i])
      if (command === B) expect(topTip(race, p, 'ru', 2)).toContain('B (P)')
      if (command === A) expect(topTip(race, p, 'de', 1)).toContain('A (F)')
    }
  })
  it('lets a novice reach the podium reacting every 267 ms to just the visible cues', () => {
    let wins = 0
    for (let n = 0; n < 12; n++) {
      const game = course({ seed: n * 129043 })
      const { race } = game
      const p = race.cars[0]
      let boost = false
      let keys = 0
      for (let t = 0; t < 5600 && !game.result; t++) {
        if (t % 16 === 0) {
          const cue = canalCue(race, p, 'ru', 'Z', 'X')
          if (cue.startsWith('Z')) boost = true
          if (cue.startsWith('Отпусти Z')) boost = false
          keys = (canalRoute(race, p)?.steer ?? 0) | (boost ? A : 0)
        }
        game.tick([keys])
      }
      expect(game.result).toBeDefined()
      if (game.result!.won) wins++
      for (const lang of langs) expect(!topTip(race, p, lang)).toBe(game.result!.won)
    }
    expect(wins).toBeGreaterThanOrEqual(8)
  })
  it('keeps individual hints out of relay and league courses', () => {
    for (const extra of [{ count: 2, team: true }, { league: true }]) {
      const { race } = course(extra)
      const p = race.cars[0]
      expect(canalRoute(race, p)).toBeUndefined()
      expect(canalCue(race, p, 'ru', 'Z', 'X')).toBe('')
      if (race.relay) expect(topTip(race, p, 'en')).toBe('')
    }
  })
})
