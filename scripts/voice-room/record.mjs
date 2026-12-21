// Playwright init script for games with a single Web Audio master bus.
// Capture the signal just before the speakers. The node only emits silence.
export function recordMix() {
  const connect = AudioNode.prototype.connect
  const blocks = []
  window.mixBlocks = blocks
  AudioNode.prototype.connect = function (target, ...args) {
    const ctx = this.context
    if (target !== ctx.destination || 'startRendering' in ctx) return connect.call(this, target, ...args)
    if (window.mixClock) throw Error('Expected one master output')
    window.mixClock = ctx
    const quiet = ctx.createGain()
    quiet.gain.value = 0
    connect.call(this, quiet)
    connect.call(quiet, target)

    // Keep sample times on the audio thread, even when WebGL blocks a frame.
    function install() {
      class Capture extends AudioWorkletProcessor {
        start = 0
        used = 0
        data = new Int16Array(4096)
        flush() {
          const packet = this.data.slice(0, this.used)
          this.port.postMessage([this.start, packet], [packet.buffer])
          this.used = 0
        }
        process([[left, right]]) {
          if (!left) return true
          if (this.used && currentFrame !== this.start + this.used) this.flush()
          for (let i = 0; i < left.length; i++) {
            if (!this.used) this.start = currentFrame + i
            const x = right ? (left[i] + right[i]) / 2 : left[i]
            this.data[this.used++] = Math.round(32767 * Math.max(-1, Math.min(1, x)))
            if (this.used === this.data.length) this.flush()
          }
          return true
        }
      }
      registerProcessor('mix-capture', Capture)
    }

    const file = new Blob(['(' + install.toString() + ')()'], { type: 'text/javascript' })
    const url = URL.createObjectURL(file)
    ctx.audioWorklet
      .addModule(url)
      .then(() => {
        const node = new AudioWorkletNode(ctx, 'mix-capture', { outputChannelCount: [1] })
        node.port.onmessage = ({ data: [frame, samples] }) => {
          blocks.push([frame, btoa(String.fromCharCode(...new Uint8Array(samples.buffer)))])
        }
        connect.call(this, node)
        connect.call(node, target)
      })
      .finally(() => URL.revokeObjectURL(url))
    return target
  }
}

// Keep real time gaps. Concatenating blocks shifts later takes out of sync.
export async function readMix(page) {
  const [rate, blocks] = await page.evaluate(() => [window.mixClock.sampleRate, window.mixBlocks])
  if (!blocks.length) throw Error('No audio reached the mix recorder')
  const [last, bytes] = blocks.at(-1)
  const samples = Buffer.alloc(last * 2 + Buffer.byteLength(bytes, 'base64'))
  for (const [frame, data] of blocks) Buffer.from(data, 'base64').copy(samples, frame * 2)
  return { rate, samples }
}
