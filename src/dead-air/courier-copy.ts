import { line } from './story'
import { script } from './voice-lines'

export const titles = [
  line('До утра', 'Bis morgen früh', 'Until morning'),
  line('Почта за три года', 'Drei Jahre Post', 'Three years of mail'),
  line('Весь порт поёт', 'Der Hafen singt', 'The port sings'),
]
export const runs = [
  [script['run-cool'], script['run-cradle'], script['run-cold'], script['run-cooler']],
  [script['run-letters'], script['run-sack'], script['run-stamp'], script['run-letter']],
  [script['run-refrain'], script['run-tune'], script['run-counter'], script['run-song']],
]
export function courierNotice(job: number, stage: 'start' | 'first' | 'second' | 'win' | 'timeout') {
  if (stage === 'timeout') return script['run-late']
  return runs[job][{ start: 0, first: 1, second: 2, win: 3 }[stage]]
}
