import { execFileSync } from 'node:child_process'
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { shots, cast, seconds } from './edit.mjs'

const run = (...args) =>
  execFileSync('ffmpeg', ['-hide_banner', '-nostdin', '-v', 'error', '-y', ...args], { maxBuffer: 24e6 })
const hz = 48000
const frames = (file) =>
  JSON.parse(
    execFileSync('ffprobe', [
      '-v',
      'error',
      '-show_entries',
      'stream=codec_name,pix_fmt,nb_frames,duration,sample_rate,width,height,avg_frame_rate,color_space,channels',
      '-of',
      'json',
      file,
    ])
  ).streams
const checkVideo = (stream, w, h, count, fps) => {
  if (
    stream.codec_name !== 'h264' ||
    stream.width !== w ||
    stream.height !== h ||
    stream.pix_fmt !== 'yuv420p' ||
    stream.color_space !== 'bt709' ||
    stream.avg_frame_rate !== fps + '/1' ||
    Number(stream.nb_frames) !== count ||
    Math.abs(Number(stream.duration) - count / fps) > 0.001
  )
    throw Error('Bad video stream ' + JSON.stringify(stream))
}

export async function mix(browser, url, root, masters) {
  const premix = root + '/score.f32'
  const page = await browser.newPage()
  const tracks = {
    platform: ['platform', 'Platform Underwater', 0, 13],
    redline: ['redline', 'Redline Ferry', 7.25, 28],
    end: ['redline', 'Redline Ferry', 187.536, 4.2],
  }
  const clips = {}
  for (const [id, [key, name, start, length]] of Object.entries(tracks)) {
    const file = masters ? join(masters, 'DEAD AIR 89.9 — ' + name + '.wav') : 'public/dead-air/music/' + key + '.mp3'
    clips[id] = run(
      '-ss',
      String(start),
      '-i',
      file,
      '-t',
      String(length),
      '-vn',
      '-ar',
      String(hz),
      '-ac',
      '2',
      '-f',
      'f32le',
      'pipe:1'
    )
    if (clips[id].length !== length * hz * 8) throw Error('Short music cue: ' + file)
  }
  await page.route('**/__music/*', (r) =>
    r.fulfill({ contentType: 'application/octet-stream', body: clips[r.request().url().split('/').pop()] })
  )
  await page.route('**/__dubbing', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html>' }))
  await page.goto(url + '__dubbing')
  try {
    const { pilot } = await import('../dead-air-pilots.mjs')
    const keys = {}
    for (const id of ['drive', 'side']) keys[id] = await pilot(id, cast[id])
    const encoded = await page.evaluate(async (keys) => {
      const { soundtrack } = await import('/scripts/dead-air-promo/sound.mjs')
      return soundtrack(keys)
    }, keys)
    const raw = Buffer.from(encoded, 'base64')
    if (raw.length !== hz * seconds * 8) throw Error('Short mix')
    await writeFile(premix, raw)
  } finally {
    await page.close()
  }
  const input = ['-f', 'f32le', '-ar', String(hz), '-ac', '2', '-i', premix]
  const report = run(
    ...input,
    '-af',
    'ebur128=metadata=1,ametadata=mode=print:key=lavfi.r128.I:file=pipe\\\\:1',
    '-f',
    'null',
    '-'
  ).toString()
  const level = Number(report.trim().split('=').at(-1))
  if (!Number.isFinite(level) || level < -35 || level > -5) throw Error('Unexpected mix level ' + level)
  console.log('Stereo mix', level, 'LUFS before mastering')
  run(
    ...input,
    '-af',
    'highpass=f=27,volume=' +
      (-14.8 - level).toFixed(2) +
      'dB,alimiter=limit=0.808:attack=4:release=81:level=0:latency=1',
    '-ar',
    String(hz),
    '-c:a',
    'aac',
    '-b:a',
    '256k',
    root + '/score.m4a'
  )
}

export async function conform(root, dir, w, h, fps) {
  const list = dir + '/sequence.ffconcat'
  const file = dir + '/DEAD-AIR-89.9-' + w + 'x' + h + '-RU.mp4'
  const sequence = ['ffconcat version 1.0']
  const step = 60 / fps
  for (const { id, from, frames: span } of shots) {
    const name = id + '.mp4'
    const count = Math.ceil((from + span) / step) - Math.ceil(from / step)
    checkVideo(frames(dir + '/' + name)[0], w, h, count, fps)
    // Container durations may be rounded to milliseconds. The edit has
    // several odd-length cuts, so give the demuxer the exact tick counts.
    sequence.push('file ' + name, 'duration ' + (count / fps).toFixed(6))
  }
  await writeFile(list, sequence.join('\n') + '\n')
  run(
    '-f',
    'concat',
    '-safe',
    '1',
    '-i',
    list,
    '-i',
    root + '/score.m4a',
    '-map',
    '0:v',
    '-map',
    '1:a',
    '-c',
    'copy',
    '-metadata',
    'title=DEAD AIR 89.9 — Место у окна',
    '-metadata:s:a:0',
    'language=rus',
    '-metadata',
    'comment=https://spielzeuge.kapitonov.su/dead-air/',
    '-movflags',
    '+faststart',
    file
  )
  const [video, audio] = frames(file)
  checkVideo(video, w, h, seconds * fps, fps)
  if (
    audio.codec_name !== 'aac' ||
    audio.channels !== 2 ||
    Number(audio.sample_rate) !== hz ||
    Math.abs(seconds - Number(audio.duration)) > 0.002
  )
    throw Error('Incomplete audio')
  console.log(file, seconds + ' s', video.nb_frames + ' frames', audio.sample_rate + ' Hz')
}
