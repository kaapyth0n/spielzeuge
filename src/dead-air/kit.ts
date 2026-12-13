// Three independent sockets. A zero trit always means factory behaviour.
// Only the wiring is persistent. No live charges, timers or world positions
// ever get copied into the campaign or any multiplayer setup.
export type Socket = 0 | 1 | 2
export type Layout = [Socket, Socket, Socket]
export function readKit(value: unknown) {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < 27 ? value : 0
}
export function unpack(value: unknown): Layout {
  const code = readKit(value)
  return [code % 3, Math.floor(code / 3) % 3, Math.floor(code / 9)] as Layout
}
export const pack = ([motion, pulse, buffer]: Layout) => motion + pulse * 3 + buffer * 9
