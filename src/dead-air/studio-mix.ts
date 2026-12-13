export type MusicPick = 'auto' | 'salt' | 'platform' | 'redline' | 'synth' | 'off'
export type Fader = 'score' | 'effects' | 'speech'
export type MixState = {
  pick: MusicPick
  playing: 'salt' | 'platform' | 'redline' | 'night' | 'battle' | 'cruise' | 'off' | 'tape'
  muted: boolean
  loading: boolean
  fallback: boolean
  // seconds, absolute, 0 if no progress in the current selection
  current: number
  duration: number
  // Reactive envelope: 12 bands 0..1, silence if undefined
  bands?: number[]
  // Individual levels 0..100. Global master mute via dedicated button.
  levels: Record<Fader, number>
}
export type Mixer = {
  read(): MixState
  select(p: MusicPick): void
  volume(f: Fader, value: number): void
  seek(seconds: number): void
  mute(): void
  close(): void
}
