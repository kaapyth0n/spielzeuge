// A finger rests on the glass, another one taps twice: Safari zooms into the
// page, whatever `touch-action` says, and a game that forbids pinches cannot be
// zoomed out again. In an app on the Home Screen `user-scalable=no` is enough,
// a Safari tab ignores it. So the second quick tap is taken away from Safari.
// No click is lost: Safari sends none while another finger is down. Pointer
// events still arrive. Import this file once in the main script of a game.
export function guardTaps(page: Pick<Document, 'addEventListener'>) {
  let last = -1000
  page.addEventListener(
    'touchend',
    (e) => {
      const quick = e.timeStamp - last < 450
      last = e.timeStamp
      if (quick && e.touches.length && e.cancelable) e.preventDefault()
    },
    { passive: false }
  )
}
if (typeof document !== 'undefined') guardTaps(document)
