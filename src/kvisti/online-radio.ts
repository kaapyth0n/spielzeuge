// Fixed 50 ms, 16 kHz mono frames let Safari and Chromium talk to one another
// without writing recordings or negotiating incompatible MediaRecorder codecs.
const sampler = `
class WalkieSampler extends AudioWorkletProcessor {
  constructor() {
    super()
    this.frame = new Int16Array(800)
    this.time = this.index = this.sum = this.count = 0
    this.running = true
    this.port.onmessage = () => { this.running = false }
  }
  process(inputs) {
    if (!this.running) return false
    const samples = inputs[0][0]
    if (!samples) return true
    for (const sample of samples) {
      this.sum += sample
      this.count++
      this.time += 16000
      if (this.time >= sampleRate) {
        this.time -= sampleRate
        this.frame[this.index++] = Math.round(Math.max(-1, Math.min(1, this.sum / this.count)) * 32767)
        this.sum = this.count = 0
        if (this.index === 800) {
          this.port.postMessage(this.frame.buffer, [this.frame.buffer])
          this.frame = new Int16Array(800)
          this.index = 0
        }
      }
    }
    return true
  }
}
registerProcessor('walkie-sampler', WalkieSampler)
`

export function createRadio(send: (bytes: ArrayBuffer) => void, change: () => void, unavailable: () => void) {
  let context: AudioContext | undefined
  let enabled = false
  let pressing = false
  let generation = 0
  let cutoff: number | undefined
  let stream: MediaStream | undefined
  let input: MediaStreamAudioSourceNode | undefined
  let node: AudioWorkletNode | undefined
  const queues = new Map<number, number>()

  async function enable() {
    if (context) return
    try {
      const current = (context = new AudioContext())
      await current.resume()
      if (current !== context) return
      const url = URL.createObjectURL(new Blob([sampler], { type: 'text/javascript' }))
      try {
        await current.audioWorklet.addModule(url)
      } finally {
        URL.revokeObjectURL(url)
      }
      if (current !== context) return
      enabled = true
      change()
    } catch {
      disable()
      unavailable()
    }
  }

  function release() {
    generation++
    window.clearTimeout(cutoff)
    if (node) {
      node.port.onmessage = null
      node.port.postMessage('stop')
      node.disconnect()
    }
    input?.disconnect()
    stream?.getTracks().forEach((t) => t.stop())
    node = input = stream = undefined
    if (pressing) {
      pressing = false
      change()
    }
  }

  function disable() {
    release()
    void context?.close().catch(() => {})
    context = undefined
    queues.clear()
    if (enabled) {
      enabled = false
      change()
    }
  }

  async function talk() {
    if (!enabled || !context || pressing) return
    const turn = ++generation
    pressing = true
    change()
    cutoff = window.setTimeout(release, 15000)
    try {
      const mic = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true } })
      if (generation !== turn) {
        mic.getTracks().forEach((t) => t.stop())
        return
      }
      stream = mic
      mic.getAudioTracks()[0].onended = () => {
        if (turn === generation) release()
      }
      input = context.createMediaStreamSource(mic)
      node = new AudioWorkletNode(context, 'walkie-sampler')
      node.port.onmessage = (event) => {
        if (turn === generation && !document.hidden) send(event.data)
      }
      // The worklet leaves its output silent.
      input.connect(node).connect(context.destination)
      change()
    } catch {
      if (generation !== turn) return
      release()
      unavailable()
    }
  }

  function play(bytes: ArrayBuffer) {
    if (!context || !enabled || bytes.byteLength !== 1602 || document.hidden) return
    const id = new DataView(bytes).getUint16(0, true)
    const audio = context.createBuffer(1, 800, 16000)
    const samples = audio.getChannelData(0)
    const pcm = new Int16Array(bytes, 2)
    for (let i = 0; i < samples.length; ++i) samples[i] = pcm[i] / 65536
    const now = context.currentTime
    const until = queues.get(id) ?? 0
    if (until > now + 0.4) return
    const at = until > now ? until : now + 0.08
    const source = context.createBufferSource()
    source.buffer = audio
    source.connect(context.destination)
    source.start(at)
    queues.set(id, at + audio.duration)
  }

  return {
    enable,
    disable,
    talk,
    release,
    play,
    enabled: () => enabled,
    holding: () => pressing,
    sending: () => Boolean(node),
  }
}
