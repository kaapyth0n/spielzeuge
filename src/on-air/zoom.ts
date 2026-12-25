// Brings the page back when Safari has zoomed in. The player cannot do it:
// the game switches pinches off, so before this only closing the app helped.
// Forbidding any zoom for a moment makes Safari return to the full picture.
export function keepWhole(
  view: Pick<VisualViewport, 'scale' | 'addEventListener'> | null = window.visualViewport,
  meta: Pick<HTMLMetaElement, 'content'> | null = document.querySelector<HTMLMetaElement>('meta[name=viewport]')
) {
  if (!view || !meta) return
  const usual = meta.content
  let tries = 0,
    busy = false
  const check = () => {
    if (busy) return
    if (view.scale < 1.01) {
      tries = 0
      return
    }
    // A desktop browser ignores the tag. Its zoom belongs to the player.
    if (++tries > 4) return
    busy = true
    meta.content = usual + ', maximum-scale=1'
    setTimeout(() => {
      meta.content = usual
      busy = false
      check()
    }, 350)
  }
  view.addEventListener('resize', check)
  check()
}
