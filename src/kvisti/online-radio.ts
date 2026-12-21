// Fixed 50 ms, 16 kHz mono frames let Safari and Chromium talk to one another
// without writing recordings or negotiating incompatible MediaRecorder codecs.
// Keep this function self-contained. The audio thread and the compatibility
// path must emit exactly the same packets, independent of the device rate.
export function packetizer(rate: number, forward: (packet: ArrayBuffer) => void) {
  let frame = new Int16Array(800)
  let time = 0,
    index = 0,
    sum = 0,
    count = 0
  return (samples: Float32Array) => {
    for (const sample of samples) {
      sum += sample
      count++
      time += 16000
      if (time >= rate) {
        time -= rate
        frame[index++] = Math.round(Math.max(-1, Math.min(1, sum / count)) * 32767)
        sum = count = 0
        if (index === 800) {
          forward(frame.buffer)
          frame = new Int16Array(800)
          index = 0
        }
      }
    }
  }
}

const sampler = `
const makeFrames = ${packetizer.toString()}
class WalkieSampler extends AudioWorkletProcessor {
  constructor() {
    super()
    this.frames = makeFrames(sampleRate, packet => this.port.postMessage(packet, [packet]))
    this.port.onmessage = () => {this.frames = null}
  }
  process(inputs) {
    if (!this.frames) return false
    const samples = inputs[0][0]
    if (samples) this.frames(samples)
    return true
  }
}
registerProcessor('walkie-sampler', WalkieSampler)
`

export const requestMic = () =>
  navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } })
export function createRadio(send: (bytes: ArrayBuffer) => void, change: () => void, unavailable: () => void) {
  let context: AudioContext | undefined
  let enabled = false
  let pressing = false
  let generation = 0
  let cutoff: number | undefined
  let stream: MediaStream | undefined
  let input: MediaStreamAudioSourceNode | undefined
  let node: AudioWorkletNode | ScriptProcessorNode | undefined
  let worklet = false
  const queues = new Map<number, number>()

  async function enable() {
    if (context) return
    let current: AudioContext | undefined, timeout: number | undefined
    try {
      const c = (current = context = new AudioContext())
      // A stalled resume() or a blocked worklet must not leave the switch stuck.
      const prepare = async () => {
        await c.resume()
        if (c !== context) return false
        if (c.audioWorklet && typeof AudioWorkletNode === 'function') {
          const url = URL.createObjectURL(new Blob([sampler], { type: 'text/javascript' }))
          try {
            await c.audioWorklet.addModule(url)
            return true
          } catch {
            // Some embedded browsers expose the API but reject blob modules.
          } finally {
            URL.revokeObjectURL(url)
          }
        }
        if (typeof c.createScriptProcessor !== 'function') throw Error('No capture processor')
        return false
      }
      const ready = await Promise.race([
        prepare(),
        new Promise<never>((_, reject) => {
          timeout = window.setTimeout(() => reject(Error('Audio start timed out')), 6000)
        }),
      ])
      if (c !== context) return
      worklet = ready
      enabled = true
      change()
    } catch {
      if (current !== context) return
      disable()
      unavailable()
    } finally {
      window.clearTimeout(timeout)
    }
  }

  function release() {
    generation++
    window.clearTimeout(cutoff)
    if (node) {
      if ('port' in node) {
        node.port.onmessage = null
        node.port.postMessage('stop')
      } else node.onaudioprocess = null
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

  async function talk(approved?: MediaStream) {
    if (!enabled || !context || pressing || document.hidden) {
      approved?.getTracks().forEach((t) => t.stop())
      return
    }
    const turn = ++generation
    pressing = true
    change()
    cutoff = window.setTimeout(release, 15000)
    try {
      if (context.state !== 'running') void context.resume().catch(() => {})
      const mic = approved ?? (await requestMic())
      if (generation !== turn) {
        mic.getTracks().forEach((t) => t.stop())
        return
      }
      stream = mic
      const track = mic.getAudioTracks()[0]
      if (!track || track.readyState === 'ended') throw Error('Missing audio track')
      track.onended = () => {
        if (turn === generation) release()
      }
      input = context.createMediaStreamSource(mic)
      const forward = (packet: ArrayBuffer) => {
        if (turn === generation && !document.hidden) send(packet)
      }
      if (worklet) {
        node = new AudioWorkletNode(context, 'walkie-sampler')
        node.port.onmessage = (event) => forward(event.data)
      } else {
        const capture = context.createScriptProcessor(2048, 1, 1)
        const frames = packetizer(context.sampleRate, forward)
        capture.onaudioprocess = (event) => frames(event.inputBuffer.getChannelData(0))
        node = capture
      }
      // Neither processor copies the microphone signal to the speakers.
      input.connect(node).connect(context.destination)
      change()
    } catch {
      if (generation !== turn) return
      release()
      unavailable()
    }
  }

  function play(bytes: ArrayBuffer, volume = 1) {
    if (!context || !enabled || bytes.byteLength !== 1602 || document.hidden) return
    if (!volume) return
    if (context.state !== 'running') void context.resume().catch(() => {})
    const id = new DataView(bytes).getUint16(0, true)
    const audio = context.createBuffer(1, 800, 16000)
    const samples = audio.getChannelData(0)
    const pcm = new Int16Array(bytes, 2)
    for (let i = 0; i < samples.length; ++i) samples[i] = (pcm[i] * volume) / 65536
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
