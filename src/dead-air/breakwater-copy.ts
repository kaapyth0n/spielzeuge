import { line, tracks, type Text } from './story'
import type { Race } from './races'

export const seawall: [Text, Text, Text] = [
  line('Волнорез', 'Wellenbrecher', 'Breakwater'),
  tracks.drive[1],
  line(
    'Войди в тройку. ← → рули · ↓ сбрось газ · B занос · A турбо. Держись пены для разгона. Глубокая вода тормозит. Перед прыжком доверни к кольцу.',
    'Unter die ersten drei! ← → lenken · ↓ Gas weg · B Drift · A Turbo. Auf der Gischt gibt’s Schub. Tiefes Wasser bremst. Schon auf der Rampe zum Ring lenken.',
    'Finish top three. ← → steer · ↓ lift · B drift · A boost. Ride the foam for speed. Deep water slows you down. Steer for the ring before takeoff.'
  ),
]

export const beamCue = line(
  'Вега · На дамбе сдох кабель. Удержишь машину на белой пене, колёса запустят реле. Хоть бы на один оборот линзы.',
  'Vega · Das Kabel am Damm ist hin. Bleib auf der weißen Gischt, dann schalten die Räder das Relais. Eine Umdrehung der Linse würde mir reichen.',
  'Vega · The cable on the seawall blew. Stay on the white foam and your wheels can trip the relay. Give me one turn of that lens.'
)
export const lightOn = line(
  'Кира · Вижу огонь с рынка! Старый маяк за доком до сих пор молчит. Подойди и дай импульс.',
  'Kira · Vom Markt sehe ich das Licht! Der alte Turm hinter dem Dock schweigt noch. Sende dort einen Puls.',
  'Kira · I can see the light from the market! The old tower past the dock is still dark. Get close and send a pulse.'
)
export const connected = line(
  'Кира · Теперь два луча. Мама водила паром в туман по этим огням. Сегодня домой я пойду пешком.',
  'Kira · Jetzt sind es zwei. Mama steuerte die Fähre im Nebel nach diesen Lichtern. Heute laufe ich nach Hause.',
  'Kira · Both lights. Mum used to steer the ferry through fog by those beams. Tonight I’m walking home.'
)
export function crossings(race: Race, seat?: number) {
  const pilots = race.cars.filter((p) => p.human && (race.relay || seat === undefined || seat === p.id))
  const tally = pilots.reduce((a, p) => a + (p.surfs || 0), 0)
  const reached = pilots.some(
    (p) => p.arrived !== undefined && p.s >= race.finish && (p.surfs || (race.relay && tally))
  )
  return { pilots, tally, reached }
}
