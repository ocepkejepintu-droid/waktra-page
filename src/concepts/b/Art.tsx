import type { ReactNode } from 'react'
import { NOTES } from '@/content'

/*
 * Seven small pictures, one per released song, drawn from the song titles with the five
 * note colours. They are illustrations: there are no photos or cover files in this project.
 */
const [Y, O, R, P, T] = NOTES
const INK = '#1D1613'
const CREAM = '#F4EEE5'
/* The two dark covers would vanish on the night ground, so there they take a lifted tone (see theme.css). */
const DARK = 'var(--sleeve-dark)'

const ring = (n: number, turn = 0) => Array.from({ length: n }, (_, i) => turn + (i / n) * Math.PI * 2)

function Cat({ x, y, r, fill, eye }: { x: number; y: number; r: number; fill: string; eye: string }) {
  const ear = (s: number) => `M${x + s * r * 0.99} ${y - r * 0.13}L${x + s * r * 0.82} ${y - r * 1.42}L${x + s * r * 0.2} ${y - r * 0.9}Z`
  return (
    <g fill={fill}>
      <path d={ear(-1)} />
      <path d={ear(1)} />
      <circle cx={x} cy={y} r={r} />
      <circle cx={x - r * 0.36} cy={y - r * 0.08} r={r * 0.1} fill={eye} />
      <circle cx={x + r * 0.36} cy={y - r * 0.08} r={r * 0.1} fill={eye} />
    </g>
  )
}

const SLEEVES: { ground: string; art: ReactNode }[] = [
  {
    // Berani Tampil: one small figure steps into the light.
    ground: R,
    art: (
      <>
        <path d="M40 0H60L92 100H8Z" fill={Y} />
        <ellipse cx="50" cy="84" rx="30" ry="6" fill={CREAM} opacity=".55" />
        <circle cx="50" cy="58" r="6.5" fill={INK} />
        <path d="M41 84V75a9 9 0 0 1 18 0V84Z" fill={INK} />
      </>
    ),
  },
  {
    // We Are Heroes, by 5 Jagoan: five who stand together.
    ground: DARK,
    art: ([[14, 58, Y], [32, 44, O], [50, 52, R], [68, 40, P], [86, 56, T]] as const).map(([x, y, c]) => (
      <g key={x} fill={c}>
        <circle cx={x} cy={y - 9} r="6" />
        <path d={`M${x - 7} 100V${y + 7}a7 7 0 0 1 14 0V100Z`} />
      </g>
    )),
  },
  {
    // Kucing Besar & Kucing Kecil.
    ground: Y,
    art: (
      <>
        <Cat x={40} y={60} r={25} fill={INK} eye={Y} />
        <Cat x={79} y={76} r={11} fill={R} eye={Y} />
      </>
    ),
  },
  {
    // Sang Surya.
    ground: O,
    art: (
      <>
        {ring(16).map((a) => (
          <line key={a} x1={50 + Math.cos(a) * 31} y1={50 + Math.sin(a) * 31} x2={50 + Math.cos(a) * 41} y2={50 + Math.sin(a) * 41} stroke={CREAM} strokeWidth="2.4" strokeLinecap="round" />
        ))}
        <circle cx="50" cy="50" r="24" fill={Y} />
      </>
    ),
  },
  {
    // Bungaku yang Cantik.
    ground: P,
    art: (
      <>
        <path d="M50 56V100" stroke={INK} strokeWidth="2.6" />
        <path d="M50 84c0-9 7-14 17-14 0 9-7 14-17 14Z" fill={INK} />
        {ring(6, Math.PI / 6).map((a) => <circle key={a} cx={50 + Math.cos(a) * 15} cy={42 + Math.sin(a) * 15} r="11.5" fill={R} />)}
        <circle cx="50" cy="42" r="8.5" fill={Y} />
      </>
    ),
  },
  {
    // Bunga Mawar Indah.
    ground: T,
    art: (
      <>
        <path d="M22 78c2-12 12-18 24-16-2 12-12 18-24 16Z" fill={INK} />
        <path d="M80 80c-2-12-12-18-24-16 2 12 12 18 24 16Z" fill={INK} />
        <circle cx="50" cy="46" r="29" fill={R} />
        <circle cx="53" cy="44" r="21" fill={O} />
        <circle cx="48" cy="47" r="13.5" fill={R} />
        <circle cx="51" cy="45" r="6.5" fill={P} />
      </>
    ),
  },
  {
    // Bunga Mawar.
    ground: DARK,
    art: (
      <>
        <path d="M50 52V100" stroke={T} strokeWidth="2.6" />
        <path d="M50 80c0-8-6-13-15-13 0 8 6 13 15 13Z" fill={T} />
        <circle cx="50" cy="36" r="19" fill={R} />
        <path d="M31 36a19 19 0 0 0 38 0c-6 6-12 9-19 9s-13-3-19-9Z" fill={P} />
        <circle cx="50" cy="31" r="6" fill={O} />
      </>
    ),
  },
]

export function Sleeve({ i, className }: { i: number; className?: string }) {
  const s = SLEEVES[i % SLEEVES.length]
  return (
    <span className={'sleeve ' + (className ?? '')} aria-hidden>
      <svg viewBox="0 0 100 100" className="block size-full" style={{ background: s.ground }}>
        {s.art}
      </svg>
    </span>
  )
}
