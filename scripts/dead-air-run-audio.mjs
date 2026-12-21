import assert from 'node:assert/strict'
import { audioProbe } from './dead-air-audio-probe.mjs'

// Advance the game clock independently. Browser decoding, audio and lookups
// still run in real time. Only dialogue is audible at the output analyser.
export async function runAudio(page, fallback = false) {
  await page.addInitScript(audioProbe)
  await page.addInitScript(() => {
    localStorage.setItem('dead-air.mute', '0')
    localStorage.setItem('dead-air.mix.1', JSON.stringify({ levels: { score: 0, effects: 0, speech: 100 } }))
  })
  if (fallback) await page.route('**/dead-air/voices/*/run-*.mp3*', (r) => r.abort())
}

export async function hearRun(page, lang, line, fallback = false) {
  const path = '/dead-air/voices/' + lang + '/' + line.id + '.mp3'
  if (fallback) {
    await page.waitForFunction((text) => window.nativeLines.includes(text), line[lang], { polling: 25 })
    assert(!(await page.evaluate((p) => window.recordings.some((r) => r.path === p), path)))
    return
  }
  await page.waitForFunction(
    (p) => window.recordings.some((r) => r.path === p && !r.stopped && !r.disconnected && !r.ended),
    path,
    { polling: 25 }
  )
  const peak = await page.evaluate(async () => {
    // Leave the previous sound outside the analyser's 4096 sample window.
    await new Promise((resolve) => setTimeout(resolve, 120))
    let peak = 0
    for (let i = 0; i < 17; i++) {
      peak = Math.max(peak, window.peak())
      await new Promise((resolve) => setTimeout(resolve, 20))
    }
    return peak
  })
  assert(peak > 0.001, path + ' signal ' + peak)
}
