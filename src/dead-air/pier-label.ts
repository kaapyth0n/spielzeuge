import { rng } from './engine'

// One print goes from the cassette in the fight to the close-up on the
// quay. Keep the stamp centred for the narrowest crop of the still.
export function pierLabel(c: CanvasRenderingContext2D) {
  c.fillStyle = '#ffdf98'
  c.fillRect(0, 0, 768, 432)
  c.fillStyle = '#e24740'
  c.fillRect(0, 0, 768, 74)
  c.fillStyle = '#552742'
  c.fillRect(0, 79, 768, 9)
  c.fillStyle = '#fff4c4'
  c.font = 'bold 58px monospace'
  c.fillText('89.9     AURORA', 26, 58)
  c.fillStyle = '#45172f'
  c.font = 'bold 68px monospace'
  c.fillText('07', 643, 62)
  c.fillStyle = '#111028'
  c.fillRect(16, 126, 736, 176)
  c.fillStyle = '#922e46'
  c.fillRect(0, 364, 768, 68)
  c.fillStyle = '#ffcc63'
  c.fillRect(0, 336, 768, 19)
  for (let i = 0; i < 27; i++) c.fillRect(253 + i * 10, 240, 3, i % 5 ? 7 : 16)
  const wear = rng(899)
  for (let i = 0; i < 1400; i++) {
    c.fillStyle = i % 2 ? '#5b00182b' : '#fff0ad42'
    c.fillRect(wear() * 768, wear() * 432, 1.4 + 6 * wear(), 1.1)
  }
  // The departure date in the Archive. Keep the stamp in the centre
  // so it survives the narrow portrait crop of the fallback print.
  c.translate(384, 366)
  c.rotate(-0.034)
  c.fillStyle = '#fff2c8'
  c.fillRect(-186, -40, 372, 79)
  c.strokeStyle = '#b7352d'
  c.lineWidth = 5
  c.strokeRect(-171, -31, 342, 61)
  c.font = '900 47px monospace'
  c.textAlign = 'center'
  c.fillStyle = '#772036'
  c.fillText('08.09.2089', 0, 16)
}
