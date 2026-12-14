import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'

const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chromium'
const server = process.env.BASE_URL
  ? null
  : await createServer({
      configFile: false,
      cacheDir: 'tmp/vite-thumb-' + engine,
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
    })
const browser =
  engine === 'webkit'
    ? await webkit.launch()
    : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
const key = 'dead-air.port.1'
async function check(base, lang, w, h, flat) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true })
  const errors = []
  page.setDefaultTimeout(15000)
  page.on('pageerror', (err) => errors.push(err.message))
  await page.addInitScript(
    ({ key, flat }) => {
      localStorage.setItem(key, JSON.stringify({ clock: 5, heard: 1 << 30 }))
      const calls = []
      let t = 0
      window.requestAnimationFrame = (f) => calls.push(f)
      window.tick = (n = 1) => {
        for (let i = 0; i < n; ++i) {
          t += 50
          for (const cb of calls.splice(0)) cb(t)
        }
      }
      if (flat) {
        const scale = CanvasRenderingContext2D.prototype.scale
        CanvasRenderingContext2D.prototype.scale = function (x, y) {
          if (this.canvas.id === 'pr-glass' && x === y && x > 2) window.chartScale = x
          return scale.call(this, x, y)
        }
        const ctx = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (n, ...args) {
          return n === 'webgl2' ? null : ctx.call(this, n, ...args)
        }
      }
      window.downs = []
      window.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'touch' && e.isTrusted) window.downs.push(e.pointerId)
      })
    },
    { key, flat }
  )
  const tick = (n = 1) => page.evaluate((n) => window.tick(n), n)
  const snap = async (name) => {
    if (process.env.SHOTS)
      await page.screenshot({ path: process.env.SHOTS + '/' + engine + '-' + w + '-' + name + '.jpg', quality: 92 })
  }
  const action = async (id) =>
    page
      .locator('[data-action="' + id + '"]:visible')
      .first()
      .tap()
  const save = async () => {
    await page.keyboard.press('m')
    await page.locator('.pr-sheet').waitFor()
    const result = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), key)
    await page.keyboard.press('m')
    return result
  }
  const pad = () =>
    page.locator('#pr-stick').evaluate((el) => {
      const r = el.getBoundingClientRect()
      return {
        x: r.x + r.width / 2,
        y: r.y + r.height / 2,
        knob: el.querySelector('i').getBoundingClientRect().width,
        active: el.classList.contains('pr-grip'),
        fast: el.classList.contains('pr-fast'),
      }
    })
  // Chrome exposes true multi-contact gestures. WebKit's Playwright tap is
  // native, then its simultaneous drags use the same DOM PointerEvents.
  const cdp = engine === 'chromium' ? await page.context().newCDPSession(page) : null
  const finger = (id, x, y) => ({ id, x: Math.round(x), y: Math.round(y) })
  const dispatch = (name, ...points) =>
    page.evaluate(
      ([name, points]) => {
        for (const { id, x, y } of points)
          document.querySelector('#pr-glass').dispatchEvent(
            new PointerEvent(name === 'lostpointercapture' ? name : 'pointer' + name, {
              bubbles: true,
              pointerType: 'touch',
              pointerId: id,
              clientX: x,
              clientY: y,
              buttons: name === 'up' ? 0 : 1,
              cancelable: true,
            })
          )
      },
      [name, points]
    )
  let ids = new Set()
  async function send(type, ...points) {
    if (cdp) await cdp.send('Input.dispatchTouchEvent', { type: 'touch' + type, touchPoints: points })
    else if (type === 'End' || type === 'Cancel') {
      for (const id of ids) await dispatch(type === 'End' ? 'up' : 'cancel', finger(id, 0, 0))
    } else {
      for (const p of points) await dispatch(ids.has(p.id) ? 'move' : 'down', p)
    }
    if (type === 'End' || type === 'Cancel') ids.clear()
    else points.forEach((p) => ids.add(p.id))
  }
  try {
    await page.goto(new URL('/dead-air/?lang=' + lang, base).href)
    await action('world')
    await page.locator('#port[data-view]').waitFor()
    await tick(2)
    const port = await page.locator('#port').boundingBox()
    assert.ok(port.width >= w - 2 && port.height >= h - 2)
    const mode = await page.locator('#port').getAttribute('data-view')
    assert.equal(mode, flat ? 'map' : '3d')
    const hand = (x, y) => finger(1, x, y),
      gaze = (x, y) => finger(2, x, y)
    const x = Math.floor(w * 0.24),
      y = Math.floor(h * 0.72)
    const a = hand(x, y),
      b = gaze(0.51 * w, 0.37 * h)
    const start = await save()
    assert.equal(start.bearing, 0)
    // Probe the corners of the entire activation area plus its centre.
    for (const [u, v] of [
      [0.02, 0.52],
      [0.32, 0.52],
      [0.17, 0.76],
      [0.02, 0.96],
      [0.32, 0.96],
    ]) {
      const q = hand(w * u, h * v)
      await send('Start', q)
      const r = await pad()
      assert.ok(
        r.active && Math.abs(q.x - r.x) < 1.1 && Math.abs(q.y - r.y) < 1.1 && r.knob > 32,
        JSON.stringify({ q, r })
      )
      await send('End')
      assert.equal((await pad()).active, false)
    }
    await send('Start', a)
    await send('Move', hand(x + 3, y - 2))
    await tick(2)
    await send('End')
    const idle = await save()
    assert.equal(idle.x, start.x)
    assert.equal(idle.z, start.z)
    // Left thumb steering, then another touch and an independent camera turn.
    await send('Start', a)
    await send('Move', hand(x, y - 38))
    await tick(3)
    assert.equal((await pad()).fast, false)
    await send('Start', hand(x, y - 38), b)
    await send('Move', hand(x, y - 68), gaze(b.x + 35, b.y + 11))
    await send('Move', hand(x, y - 68), gaze(b.x + 74, b.y + 19))
    await tick(3)
    await snap('together')
    assert.ok((await pad()).fast)
    await send('End')
    assert.ok(!(await pad()).active)
    const walked = await save()
    assert.ok(
      walked.x > 0.1 && walked.z < start.z - 0.5 && walked.bearing > 0.56 && walked.bearing < 1.1,
      JSON.stringify([start, walked])
    )
    // Turn with the right thumb first. Even a swipe crossing the left pad
    // remains a look gesture, never a new steering command.
    await send('Start', b)
    await send('Start', b, a)
    await send('Move', gaze(x + 10, y - 2), hand(x + 23, y - 13))
    await tick(1)
    assert.ok((await pad()).active)
    await send('Cancel')
    assert.equal((await pad()).active, false)
    const crossed = await save()
    assert.ok(crossed.bearing < walked.bearing - 0.59)
    // Two touches on the view must change zoom, not spin the camera.
    const baseZoom = await page.evaluate(() => window.chartScale)
    const extra = finger(3, b.x + 73, b.y)
    await send('Start', b, extra)
    await send('Move', gaze(b.x - 23, b.y), finger(3, b.x + 94, b.y))
    await tick(4)
    if (flat)
      assert.ok(await page.evaluate((base) => window.chartScale > 1.2 * base, baseZoom), 'spread fingers to zoom in')
    await send('End')
    const zoom = await save()
    assert.ok(Math.abs(zoom.bearing - crossed.bearing) < 0.001)
    // Checked independently on both engines via trusted taps.
    await page.touchscreen.tap(b.x, b.y)
    await page.touchscreen.tap(b.x, b.y)
    await tick(9)
    if (flat)
      assert.ok(
        await page.evaluate((base) => Math.abs(window.chartScale / base - 1) < 0.01, baseZoom),
        'double-tap should restore zoom'
      )
    const centred = await save()
    const diff = Math.cos(centred.bearing + zoom.yaw - Math.PI)
    assert.ok(diff > 0.999999, JSON.stringify([centred.bearing, zoom.yaw, centred.yaw]))
    // Releasing just the camera must preserve the ongoing walk.
    await dispatch('down', a, b)
    await dispatch('move', hand(x, y - 60), gaze(b.x + 38, b.y))
    await dispatch('up', b)
    assert.ok((await pad()).fast)
    await dispatch('lostpointercapture', a)
    assert.ok(!(await pad()).active)
    await send('Start', a)
    await send('Move', hand(x, y - 45))
    await page.keyboard.press('m')
    assert.ok(!(await pad()).active)
    await send('End')
    await action('closeport')
    await tick()
    await snap('reset')
    // A real HUD button should take priority and never capture the view.
    await page.locator('[data-port="pulse"]:visible').tap()
    await tick()
    assert.ok(!(await pad()).active)
    const afterAction = await save()
    // The earlier single camera swipe was +38 px.
    assert.ok(
      Math.abs(afterAction.bearing - centred.bearing - (38 * Math.PI) / Math.max(240, 0.72 * Math.min(w, h))) < 0.02
    )
    // Keep the existing desktop drag direction and sensitivity on hybrids.
    await page.mouse.move(b.x, b.y)
    await page.mouse.down()
    await page.mouse.move(b.x + 50, b.y)
    await page.mouse.up()
    const dragged = await save()
    assert.ok(Math.abs(afterAction.bearing - dragged.bearing - 0.3) < 0.001)
    await send('Start', a)
    await send('Move', hand(x + 18, y - 25))
    await page.evaluate(() => window.dispatchEvent(new Event('blur')))
    await send('Move', hand(x + 35, y - 30))
    assert.ok(!(await pad()).active)
    await send('End')
    if (w > h) {
      // The FM receiver takes the lower-left corner on landscape phones.
      // The relocated marker must stay entirely clear of its neighbours.
      await page.keyboard.press('t')
      await tick(2)
      const receiver = await page.locator('#pr-rec').boundingBox()
      const rest = await page.locator('#pr-stick').boundingBox()
      const keys = await page.locator('.pr-keys').boundingBox()
      assert.ok(rest.x > receiver.x + receiver.width && rest.x + rest.width < keys.x)
      const above = hand(rest.x + rest.width + w * 0.055, h * 0.78)
      await send('Start', above)
      const engaged = await pad()
      assert.ok(engaged.active && engaged.knob > 32)
      await snap('fm')
      await send('End')
      await page.locator('#pr-rec [data-port="receiver"]').tap()
      await tick(2)
      assert.ok(await page.locator('#pr-rec').isHidden())
    }
    assert.ok((await page.evaluate(() => window.downs.length)) >= (cdp ? 12 : 3))
    assert.deepEqual(errors, [])
    console.log(
      engine,
      lang,
      w,
      h,
      mode,
      'touch pad, concurrent walk + look, camera turn',
      walked.bearing.toFixed(3),
      'rad, cancel, pinch, double-tap and modal passed'
    )
  } finally {
    await page.close()
  }
}
try {
  if (server) await server.listen()
  const base = process.env.BASE_URL || server.resolvedUrls.local[0]
  for (const args of [
    ['ru', 844, 390, true],
    ['de', 320, 568, true],
    ['en', 568, 320, true],
    ['ru', 390, 844, false],
    ['de', 896, 414, false],
  ]) {
    await check(base, ...args)
  }
} finally {
  await browser.close()
  await server?.close()
}
