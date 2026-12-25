import type { ReactNode } from 'react'
import { Folded, Petals } from './paper'
import type { WordCategoryKey } from './words'

const CUT = 'var(--fill)'

/** Užgavėnės devil mask */
export const mask = (
  <Folded
    cuts={
      <>
        <path d="M12 -58C32 -90 70 -90 88 -66L82 -56C64 -74 38 -72 18 -46Z" />
        <path d="M16 -26C34 -58 72 -56 82 -32C62 -12 36 -8 16 -26Z" />
        <path d="M-1 -20H5L22 34C14 46 6 46 -1 42Z" />
        <path d="M-1 66C26 70 52 60 68 40C66 90 34 118 -1 120Z" />
        <circle cx="68" cy="14" r="8" />
        <path d="M-1 -98L9 -84L-1 -68Z" />
      </>
    }
    over={
      <>
        <circle cx="48" cy="-33" r="10" />
        <path d="M6 67L22 66L14 88Z" />
        <path d="M30 64L46 56L42 80Z" />
        <path d="M8 119L22 116L14 98Z" />
      </>
    }
  >
    <path d="M16 -96C62 -98 78 -128 66 -178C112 -156 126 -92 88 -46Z" />
    <path d="M88 -30C124 -52 132 4 90 26Z" />
    <path d="M-1 -112C72 -112 102 -70 96 -4C91 64 54 134 -1 166Z" />
  </Folded>
)

const bowl = (
  <>
    <g fill="none" stroke="currentColor" strokeWidth="15" strokeLinecap="round">
      <path d="M-52 -12C-78 -42 -26 -68 -52 -104" />
      <path d="M0 -12C-28 -52 28 -88 0 -138" />
      <path d="M52 -12C26 -42 78 -68 52 -104" />
    </g>
    <Folded
      cuts={
        <>
          <path d="M0 46L17 68L0 90Z" />
          <path d="M43 46L60 68L43 90L26 68Z" />
          <path d="M84 46L99 64L82 88L69 68Z" />
          <path d="M-1 26H112V32H-1Z" />
        </>
      }
    >
      <path d="M-1 14H118C116 86 72 136 -1 138Z" />
      <path d="M-1 132H44L54 158H-1Z" />
    </Folded>
  </>
)

const tower = (
  <>
    <path d="M-4 -176H4V-92H-4Z" />
    <path d="M4 -174C32 -188 56 -158 92 -174V-126C56 -110 32 -140 4 -126Z" />
    <Folded
      cuts={
        <>
          <path d="M16 -8V-28A11 11 0 0 1 38 -28V-8Z" />
          <path d="M18 50V28A12 12 0 0 1 42 28V50Z" />
          <path d="M-1 126V96A20 20 0 0 1 20 96V126Z" />
          <path d="M-1 8H60V14H-1ZM-1 66H63V72H-1Z" />
        </>
      }
    >
      <path d="M-1 -66H56L66 142H-1Z" />
      <path d="M-1 -78H64V-54H-1Z" />
      <path d="M-1 -100H12V-74H-1ZM26 -100H42V-74H26ZM52 -100H64V-74H52Z" />
      <path d="M-1 126C62 122 112 140 128 172H-1Z" />
    </Folded>
  </>
)

const sun = (
  <g transform="scale(0.76)">
    <Petals count={8} d="M0 -58C26 -92 24 -126 0 -164C-24 -126 -26 -92 0 -58Z" />
    <Petals count={8} turn={22.5} d="M0 -62C13 -84 12 -104 0 -124C-12 -104 -13 -84 0 -62Z" />
    <circle r="54" />
    <g fill={CUT}>
      <Petals count={8} d="M0 -84C9 -100 9 -116 0 -132C-9 -116 -9 -100 0 -84Z" />
      <Petals count={8} turn={22.5} d="M0 -18C10 -28 9 -38 0 -46C-9 -38 -10 -28 0 -18Z" />
      <circle r="9" />
    </g>
  </g>
)

const mushroom = (
  <Folded
    cuts={
      <>
        <circle cx="0" cy="-46" r="17" />
        <circle cx="42" cy="-78" r="11" />
        <circle cx="64" cy="-26" r="15" />
        <circle cx="98" cy="-14" r="7" />
        <path d="M12 52C12 90 18 118 22 142L16 142C10 118 6 90 6 52Z" />
      </>
    }
  >
    <path d="M-1 -122C82 -122 126 -44 120 8C84 30 34 26 -1 26Z" />
    <path d="M-1 34H34C32 84 48 112 52 146C34 160 12 160 -1 160Z" />
    <path d="M64 160C66 122 88 100 116 82C120 116 108 146 88 160Z" />
  </Folded>
)

/** Farmhouse with crossed žirgeliai (horse heads) on the roof */
const house = (
  <Folded
    cuts={
      <>
        <circle cx="58" cy="-138" r="5" />
        <path d="M34 46H70V84H34Z" />
        <path d="M-1 72H18V150H-1Z" />
        <path d="M0 -20L13 -4L0 12Z" />
        <path d="M34 104L44 116L34 128L24 116ZM60 104L70 116L60 128L50 116Z" />
      </>
    }
    over={
      <>
        <path d="M49 46H55V84H49ZM34 62H70V68H34Z" />
      </>
    }
  >
    <path d="M-1 -92L122 14L106 34L-1 -58Z" />
    <path d="M-1 -44L88 32V150H-1Z" />
    <path d="M-2 -84C14 -112 18 -138 46 -156L50 -176L62 -156C76 -150 86 -136 92 -120L82 -108L58 -118C52 -98 34 -78 14 -70Z" />
  </Folded>
)

const clock = (
  <>
    <Folded>
      <circle cx="64" cy="-88" r="36" />
      <path d="M62 92L92 146" stroke="currentColor" strokeWidth="20" strokeLinecap="round" />
    </Folded>
    <circle r="112" cy="14" fill={CUT} />
    <circle r="102" cy="14" />
    <circle r="78" cy="14" fill={CUT} />
    <g transform="translate(0 14)">
      <Petals count={12} d="M-4 -70H4V-56H-4Z" />
      <path d="M0 0V-44M0 0L32 20" stroke="currentColor" strokeWidth="13" strokeLinecap="round" />
    </g>
    <path d="M-10 -122H10V-96H-10Z" />
  </>
)

/** Figure in a flower wreath */
const person = (
  <>
    <Folded
      cuts={
        <>
          <circle cx="19" cy="-18" r="6" />
          <path d="M-1 8C8 8 16 5 20 0C18 16 8 21 -1 21Z" />
          <path d="M-1 68L12 84L24 66L38 84L50 70L46 98L-1 110Z" />
          <path d="M0 120L10 134L0 148ZM40 112L50 126L40 140L30 126ZM80 116L88 128L80 140L72 128Z" />
        </>
      }
    >
      <path d="M-1 52C64 52 112 88 118 162H-1Z" />
      <path d="M-1 20H22V66H-1Z" />
      <path d="M-1 -78C38 -78 52 -50 50 -20C48 18 24 40 -1 42Z" />
    </Folded>
    {[-76, -38, 0, 38, 76].map((angle) => (
      <g key={angle} transform={`rotate(${angle}) translate(0 -84)`}>
        <Petals count={6} d="M0 0C14 -10 12 -26 0 -30C-12 -26 -14 -10 0 0Z" />
        <circle r="7" fill={CUT} />
      </g>
    ))}
  </>
)

const bubble = (
  <>
    <path d="M-68 -122H68A52 52 0 0 1 120 -70V14A52 52 0 0 1 68 66H12L-62 142L-52 66H-68A52 52 0 0 1 -120 14V-70A52 52 0 0 1 -68 -122Z" />
    <Folded>
      <path
        d="M72 -76L38 -54L72 -32"
        fill="none"
        stroke={CUT}
        strokeWidth="15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M-1 -10H50C48 26 24 40 -1 40Z" fill={CUT} />
    </Folded>
    <path d="M-24 34C-12 20 12 20 24 34C12 42 -12 42 -24 34Z" />
  </>
)

const mug = (
  <>
    <path
      d="M56 -40H84A34 34 0 0 1 118 -6V56A34 34 0 0 1 84 90H56"
      fill="none"
      stroke="currentColor"
      strokeWidth="22"
    />
    <path d="M-92 -62H64V118A34 34 0 0 1 30 152H-58A34 34 0 0 1 -92 118Z" />
    <circle cx="-70" cy="-82" r="36" />
    <circle cx="-16" cy="-104" r="46" />
    <circle cx="42" cy="-80" r="36" />
    <path d="M-100 -78H72V-48H-100Z" />
    <g fill={CUT}>
      <path d="M-66 -20H-46V110H-66ZM-24 -20H-4V110H-24ZM18 -20H38V110H18Z" />
      <circle cx="-24" cy="-104" r="10" />
      <circle cx="20" cy="-88" r="7" />
      <circle cx="-62" cy="-80" r="7" />
    </g>
  </>
)

const notes = (
  <>
    <path d="M-60 -126L96 -158V-104L-60 -72Z" />
    <path d="M-60 -126H-38V104H-60ZM74 -150H96V72H74Z" />
    <ellipse cx="-78" cy="106" rx="42" ry="32" transform="rotate(-18 -78 106)" />
    <ellipse cx="56" cy="74" rx="42" ry="32" transform="rotate(-18 56 74)" />
    <g fill={CUT}>
      <circle cx="-80" cy="106" r="10" />
      <circle cx="54" cy="74" r="10" />
    </g>
  </>
)

const television = (
  <>
    <path d="M0 -74L-52 -156M0 -74L52 -156" stroke="currentColor" strokeWidth="14" strokeLinecap="round" />
    <circle cx="-54" cy="-158" r="14" />
    <circle cx="54" cy="-158" r="14" />
    <path d="M-60 100L-84 156M60 100L84 156" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
    <rect x="-124" y="-84" width="248" height="200" rx="36" />
    <rect x="-102" y="-62" width="204" height="142" rx="22" fill={CUT} />
    <path d="M-28 -36L46 9L-28 54Z" strokeLinejoin="round" stroke="currentColor" strokeWidth="10" />
    <circle cx="-14" cy="98" r="7" fill={CUT} />
    <circle cx="14" cy="98" r="7" fill={CUT} />
  </>
)

const parliament = (
  <Folded
    cuts={
      <>
        <circle cx="0" cy="-88" r="17" />
        <path d="M34 -76L78 -60H34Z" />
      </>
    }
  >
    <path d="M-1 -146L126 -56V-34H-1Z" />
    <path d="M-1 -26H112V-8H-1Z" />
    <path d="M-1 0H16V96H-1ZM34 0H60V96H34ZM78 0H104V96H78Z" />
    <path d="M-1 104H114V124H-1ZM-1 132H128V154H-1Z" />
  </Folded>
)

const trophy = (
  <Folded cuts={<path d="M0 -92L12 -62L44 -60L19 -40L28 -8L0 -26Z" />}>
    <path
      d="M76 -106H116C122 -48 98 -8 56 2"
      fill="none"
      stroke="currentColor"
      strokeWidth="19"
      strokeLinejoin="round"
    />
    <path d="M-1 -146H84C86 -38 58 36 -1 46Z" />
    <path d="M-1 36H15V98H-1Z" />
    <path d="M-1 88H46L56 116H-1ZM-1 124H78V156H-1Z" />
  </Folded>
)

const car = (
  <Folded
    cuts={
      <>
        <path d="M-1 -78H56L76 -20H-1Z" />
        <circle cx="86" cy="32" r="17" />
        <path d="M-1 22H50V32H-1ZM-1 42H50V52H-1Z" />
        <path d="M-1 76H38V94H-1Z" />
      </>
    }
  >
    <path d="M-1 -104H60A18 18 0 0 1 77 -92L102 -16C120 -10 126 2 126 20V100H-1Z" />
    <path d="M106 -38H126A8 8 0 0 1 134 -30V-14H108Z" />
    <path d="M70 92H116V126A12 12 0 0 1 104 138H82A12 12 0 0 1 70 126Z" />
  </Folded>
)

const fox = (
  <Folded
    cuts={
      <>
        <path d="M84 -108L94 -52L52 -66Z" />
        <path d="M22 -2C36 -24 60 -24 76 -12C64 10 40 14 22 -2Z" />
        <path d="M14 58C44 54 72 40 98 14C94 62 54 110 12 122Z" />
      </>
    }
    over={
      <>
        <circle cx="50" cy="-7" r="9" />
        <path d="M-1 104H20C20 120 10 130 -1 132Z" />
      </>
    }
  >
    <path d="M-1 -64C14 -66 28 -70 42 -78L104 -152C118 -100 124 -40 120 0C116 62 60 124 -1 148Z" />
  </Folded>
)

export type CardKind = WordCategoryKey | 'impostor' | 'back'

type CardStyle = { art: ReactNode; fill: string; tone: string; ink: string; edge: string }

export const CARD_STYLE: Record<CardKind, CardStyle> = {
  back: { art: sun, fill: '#34205c', tone: '#ff5c98', ink: '#ffffff', edge: '#ff5c98' },
  impostor: { art: mask, fill: '#ff4438', tone: '#b30a2c', ink: '#ffffff', edge: '#ffd23f' },
  food: { art: bowl, fill: '#ffb3d4', tone: '#ff92c0', ink: '#6b0038', edge: '#fff4e4' },
  drinks: { art: mug, fill: '#ffd65c', tone: '#f5b92e', ink: '#4d2600', edge: '#fff4e4' },
  places: { art: tower, fill: '#3ccb95', tone: '#24b27d', ink: '#003322', edge: '#ffe27a' },
  culture: { art: person, fill: '#ffa53d', tone: '#f58a17', ink: '#4f1700', edge: '#fff4e4' },
  music: { art: notes, fill: '#b79bff', tone: '#9d7bf5', ink: '#22005c', edge: '#ffd23f' },
  tv: { art: television, fill: '#5fdcea', tone: '#38c3d4', ink: '#003540', edge: '#ff8fc0' },
  sport: { art: trophy, fill: '#ff9468', tone: '#f77a49', ink: '#4a0d00', edge: '#c4f1ff' },
  politics: { art: parliament, fill: '#d9c9a8', tone: '#c4b088', ink: '#3a2a08', edge: '#ff5a3c' },
  daily: { art: house, fill: '#6bb4ff', tone: '#4b9bf0', ink: '#001f4d', edge: '#ffe27a' },
  cars: { art: car, fill: '#b9c6dc', tone: '#9aabc8', ink: '#12203c', edge: '#ffd23f' },
  things: { art: clock, fill: '#e0a6ff', tone: '#cc86f5', ink: '#3d0060', edge: '#c8ff5a' },
  slang: { art: bubble, fill: '#d9fb4b', tone: '#bfe32a', ink: '#252d00', edge: '#a866ff' },
  animals: { art: fox, fill: '#ffc08a', tone: '#f7a05a', ink: '#4d1a00', edge: '#3ccb95' },
  plants: { art: mushroom, fill: '#bfdd55', tone: '#a5c838', ink: '#203600', edge: '#fff4e4' },
}

/** Scalloped card outline: 20-unit bumps round a 300 x 460 sheet. */
export const SCALLOP = [
  'M10 10',
  'a10 10 0 0 1 20 0'.repeat(14),
  'a10 10 0 0 1 0 20'.repeat(22),
  'a10 10 0 0 1 -20 0'.repeat(14),
  'a10 10 0 0 1 0 -20'.repeat(22),
  'Z',
].join('')

let measureContext: CanvasRenderingContext2D | null = null

/** Word size as a share of card width: the longest part spans the card, up to a cap. */
export function wordScale(text: string): number {
  measureContext ??= document.createElement('canvas').getContext('2d')
  if (!measureContext) return 0.12
  measureContext.font = "700 100px 'Rowdies', sans-serif"
  const parts = text.split(' ')
  const widest = Math.max(...parts.map((part) => measureContext!.measureText(part).width / 100), 0.1)
  return Math.min(parts.length > 2 ? 0.24 : 0.34, 0.8 / widest)
}
