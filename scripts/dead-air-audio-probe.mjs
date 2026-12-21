// Playwright init script. Listen on the last connection before the speakers.
export function audioProbe({ monitorOutput = true } = {}) {
  const original = AudioNode.prototype.connect,
    start = AudioBufferSourceNode.prototype.start
  const samples = new Float32Array(4096)
  window.monitors = []
  window.recordings = []
  // Follow the actual bytes through decoding and playback. The opening
  // preloads several takes, so a successful request alone proves little.
  const paths = new WeakMap()
  function track(result, path) {
    if (path)
      result.then(
        (value) => paths.set(value, path),
        () => {}
      )
    return result
  }
  const bytes = Response.prototype.arrayBuffer
  Response.prototype.arrayBuffer = function (...args) {
    const path = this.url.includes('/dead-air/voices/') && new URL(this.url).pathname
    return track(bytes.apply(this, args), path)
  }
  const decode = BaseAudioContext.prototype.decodeAudioData
  BaseAudioContext.prototype.decodeAudioData = function (data, ...args) {
    return track(decode.call(this, data, ...args), paths.get(data))
  }
  const sources = new WeakMap()
  const outputs = new WeakMap()
  const stop = AudioBufferSourceNode.prototype.stop,
    disconnect = AudioNode.prototype.disconnect
  AudioBufferSourceNode.prototype.stop = function (...args) {
    const result = stop.apply(this, args)
    if (sources.has(this)) sources.get(this).stopped = true
    return result
  }
  AudioNode.prototype.disconnect = function (...args) {
    const result = disconnect.apply(this, args)
    if (sources.has(this)) sources.get(this).disconnected = true
    return result
  }
  window.nativeLines = []
  Object.defineProperty(window, 'speechSynthesis', {
    value: Object.assign(new EventTarget(), {
      speak(u) {
        if (u.text.trim()) window.nativeLines.push(u.text)
      },
      cancel() {},
      getVoices() {
        return []
      },
      resume() {},
    }),
  })
  AudioNode.prototype.connect = function (destination, ...args) {
    outputs.set(this, destination)
    // Only silence real speakers. Offline contexts render the player's WAV file.
    if (monitorOutput && destination === this.context.destination && !('startRendering' in this.context)) {
      const monitor = this.context.createAnalyser()
      monitor.fftSize = samples.length
      const quiet = this.context.createGain()
      quiet.gain.value = 0
      original.call(this, monitor)
      original.call(monitor, quiet)
      original.call(quiet, destination)
      window.monitors.push(monitor)
      return destination
    }
    return original.call(this, destination, ...args)
  }
  AudioBufferSourceNode.prototype.start = function (...args) {
    const path = paths.get(this.buffer)
    if (path) {
      const level = outputs.get(outputs.get(this))?.gain
      const row = {
        path,
        start: args[0] ?? 0,
        // Clear dialogue passes through its trim and the speech fader.
        get volume() {
          return level?.value
        },
        beat: document.querySelector('.fl[data-beat]')?.dataset.beat,
        ended: false,
        duration: this.buffer.duration,
        lang: document.documentElement.lang,
      }
      sources.set(this, row)
      this.addEventListener('ended', () => (row.ended = true))
      window.recordings.push(row)
    }
    return start.apply(this, args)
  }
  window.peak = () => {
    let peak = 0
    for (const m of window.monitors) {
      if (m.context.state !== 'running') continue
      m.getFloatTimeDomainData(samples)
      for (const x of samples) peak = Math.max(peak, Math.abs(x))
    }
    return peak
  }
}

// Some game tests drive rAF manually. Poll audio on wall time instead.
export async function expectRecording(page, lang, id, since = 0) {
  const prefix = '/dead-air/voices/' + lang + '/'
  const match = id ? prefix + id + '.mp3' : prefix
  await page.waitForFunction(
    ([match, since]) => window.recordings.slice(since).some((r) => r.path.startsWith(match) && !r.stopped),
    [match, since],
    { polling: 25 }
  )
  const native = await page.evaluate(() => window.nativeLines)
  if (native.length) throw new Error('Unexpected system speech ' + JSON.stringify(native))
}
