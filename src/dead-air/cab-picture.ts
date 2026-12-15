import { tapeFrame } from './street-jump-city'
export const picture = (id: number, home = false) =>
  `<canvas class="tx-frame" data-frame="${id}" data-home="${Number(
    home
  )}" aria-hidden="true" width="144" height="66"></canvas>`

// One loop per mounted strip. No time advances in the simulation.
export function playPicture() {
  const el = document.querySelector<HTMLCanvasElement>('.tx-frame')
  const c = el?.getContext('2d')
  if (!el || !c) return
  const quiet = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const id = Number(el.dataset.frame),
    home = el.dataset.home === '1'
  let last = -Infinity
  function paint(now: number) {
    if (!el?.isConnected || !c) return
    if (now - last > 60) {
      last = now
      tapeFrame(c, id, quiet ? 0 : now * 0.06, home)
    }
    if (!quiet) requestAnimationFrame(paint)
  }
  paint(performance.now())
}
