import { useEffect, useRef, useState } from 'react'
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { EASE } from '@/shared/sections'
import { useLang } from '@/shared/i18n'
import { B } from './copy'

/*
 * Why a family can pay only part of the fee, in three small scenes that play once:
 * 1 · a parent with their child at home, from morning to night;
 * 2 · their seat at work stays empty while the others light up;
 * 3 · the family's coins fill only part of the fee; the empty slots are the gap.
 * Drawn shapes only, no photos and no real child. Each scene plays once (under 5 s) and then holds still.
 */

const INK = 'currentColor'

function Figures({ x, y = 0, opacity }: { x: number; y?: number; opacity?: number }) {
  // A parent and a child, side by side, with an arm around the child.
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <circle cx="0" cy="-58" r="9.5" fill={INK} />
      <rect x="-11" y="-45" width="22" height="45" rx="11" fill={INK} />
      <circle cx="25" cy="-33" r="7" fill={INK} />
      <rect x="17" y="-23" width="16" height="23" rx="8" fill={INK} />
      <path d="M8 -36 C 18 -36, 22 -28, 20 -20" stroke={INK} strokeWidth="5" strokeLinecap="round" fill="none" />
    </g>
  )
}

/* 1 · every day, all day: the sun crosses the sky and night comes; the parent stays. */
function Care({ go, still }: { go: boolean; still: boolean }) {
  const t = useMotionValue(still ? 1 : 0)
  useEffect(() => {
    if (!go || still) return
    const a = animate(t, 1, { duration: 3.6, ease: [0.45, 0, 0.55, 1] })
    return () => a.stop()
  }, [go, still, t])
  const cx = useTransform(t, (v) => 26 + v * 188)
  const cy = useTransform(t, (v) => 96 - Math.sin(v * Math.PI) * 78)
  const sun = useTransform(t, [0, 0.72, 0.88], [1, 1, 0])
  const moon = useTransform(t, [0.8, 1], [0, 1])
  const sky = useTransform(t, [0.55, 1], [0, 0.07])
  return (
    <svg viewBox="0 0 240 160" className="block size-full" aria-hidden>
      <motion.rect width="240" height="160" fill={INK} style={{ opacity: sky }} />
      <motion.circle r="9" fill="var(--why-sun)" style={{ cx, cy, opacity: sun }} />
      <motion.g style={{ opacity: moon }}>
        <path d="M206 30 a 11 11 0 1 0 10 15 a 8.5 8.5 0 1 1 -10 -15 z" fill={INK} />
        {[[40, 26], [70, 46], [176, 54], [150, 22]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.6" fill={INK} />)}
      </motion.g>
      {/* home */}
      <path d="M66 82 L120 46 L174 82" stroke={INK} strokeOpacity=".35" strokeWidth="2" fill="none" strokeLinejoin="round" />
      <path d="M76 76 V140 H164 V76" stroke={INK} strokeOpacity=".35" strokeWidth="2" fill="none" />
      <Figures x={108} y={140} />
      <motion.path
        d="M121 92 c -3 -4 -9 -2 -7 3 l 7 6 l 7 -6 c 2 -5 -4 -7 -7 -3 z"
        fill="var(--why-sun)"
        initial={false}
        animate={go && !still ? { scale: [1, 1.3, 1, 1.3, 1] } : { scale: 1 }}
        transition={{ duration: 1.6, delay: 1.2, ease: 'easeInOut' }}
        style={{ originX: '50%', originY: '50%', transformBox: 'fill-box' }}
      />
      <line x1="16" y1="140" x2="224" y2="140" stroke={INK} strokeOpacity=".35" strokeWidth="2" />
    </svg>
  )
}

/* 2 · at work the windows light up one by one; one seat stays empty. */
function Work({ go, still }: { go: boolean; still: boolean }) {
  const cells = [0, 1, 2, 3, 4, 5, 6, 7, 8]
  const empty = 4
  const on = go || still
  return (
    <svg viewBox="0 0 240 160" className="block size-full" aria-hidden>
      {/* the house, small, with the parent inside */}
      <path d="M12 92 L54 62 L96 92" stroke={INK} strokeOpacity=".35" strokeWidth="2" fill="none" strokeLinejoin="round" />
      <path d="M20 87 V140 H88 V87" stroke={INK} strokeOpacity=".35" strokeWidth="2" fill="none" />
      <g transform="translate(46 140) scale(.8)">
        <Figures x={-6} y={0} />
      </g>
      {/* the road to work: drawn, and never walked */}
      <motion.path
        d="M100 132 H146"
        stroke={INK}
        strokeOpacity=".5"
        strokeWidth="2"
        strokeDasharray="4 5"
        initial={still ? false : { scaleX: 0 }}
        animate={on ? { scaleX: 1 } : { scaleX: 0 }}
        transition={{ duration: 0.9, ease: EASE }}
        style={{ originX: 0, transformBox: 'fill-box' }}
      />
      {/* the workplace */}
      <path d="M152 140 V42 H222 V140" stroke={INK} strokeOpacity=".35" strokeWidth="2" fill="none" />
      {cells.map((c) => {
        const x = 161 + (c % 3) * 19
        const y = 54 + Math.floor(c / 3) * 24
        if (c === empty)
          return (
            <motion.rect key={c} x={x} y={y} width="14" height="16" rx="2" fill="none" stroke={INK} strokeWidth="1.5" strokeDasharray="3 3"
              initial={still ? false : { opacity: 0 }} animate={on ? { opacity: 1 } : { opacity: 0 }} transition={{ duration: 0.5, delay: 2.6 }} />
          )
        const order = [0, 5, 2, 7, 1, 8, 3, 6].indexOf(c)
        return (
          <motion.rect key={c} x={x} y={y} width="14" height="16" rx="2" fill="var(--why-sun)"
            initial={still ? false : { opacity: 0.12 }} animate={on ? { opacity: 1 } : { opacity: 0.12 }}
            transition={{ duration: 0.35, delay: 1 + order * 0.18 }} />
        )
      })}
      <line x1="10" y1="140" x2="230" y2="140" stroke={INK} strokeOpacity=".35" strokeWidth="2" />
    </svg>
  )
}

/* 3 · the family's coins go into the fee; they fill only part of it. */
function Pay({ go, still }: { go: boolean; still: boolean }) {
  const slots = 6
  const paid = 3
  const on = go || still
  const slotY = (i: number) => 128 - i * 17
  return (
    <svg viewBox="0 0 240 160" className="block size-full" aria-hidden>
      {/* the fee: six slots */}
      {Array.from({ length: slots - paid }, (_, k) => (
        <motion.rect key={k} x="138.75" y={slotY(k + paid) + 0.75} width="62.5" height="10.5" rx="5.25" fill="none" strokeWidth="1.5" strokeDasharray="4 4"
          initial={still ? false : { stroke: 'var(--why-ink)' }}
          animate={on ? { stroke: 'var(--why-sun)' } : { stroke: 'var(--why-ink)' }}
          transition={{ delay: 2.4 + k * 0.15, duration: 0.5 }} />
      ))}
      {Array.from({ length: paid }, (_, i) => (
        <rect key={i} x="138.75" y={slotY(i) + 0.75} width="62.5" height="10.5" rx="5.25" fill="none" stroke={INK} strokeOpacity=".2" strokeWidth="1.5" strokeDasharray="4 4" />
      ))}
      {/* the family's coins, moved over one by one */}
      {Array.from({ length: paid }, (_, i) => (
        <motion.rect key={i} width="64" height="12" rx="6" fill={INK}
          initial={still ? false : { x: 38, y: slotY(i) }}
          animate={on ? { x: 138, y: slotY(i) } : { x: 38, y: slotY(i) }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.6 + (paid - 1 - i) * 0.55 }} />
      ))}
      <line x1="10" y1="142" x2="230" y2="142" stroke={INK} strokeOpacity=".35" strokeWidth="2" />
    </svg>
  )
}

const SCENES = [Care, Work, Pay]

function Scene({ i, wide, still, children }: { i: number; wide: boolean; still: boolean; children: (go: boolean) => React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.6 })
  const [go, setGo] = useState(false)
  useEffect(() => {
    if (!seen) return
    // Side by side, the scenes play in turn; stacked, each plays as it comes into view.
    const id = setTimeout(() => setGo(true), wide ? i * 1500 : 150)
    return () => clearTimeout(id)
  }, [seen, wide, i])
  return (
    <div ref={ref} className="why-card aspect-[3/2] overflow-hidden rounded-2xl">
      {children(go || still)}
    </div>
  )
}

export function WhyStory() {
  const b = B[useLang().lang].need.why
  const still = !!useReducedMotion()
  const [wide, setWide] = useState(false)
  useEffect(() => {
    const m = matchMedia('(min-width: 768px)')
    const f = () => setWide(m.matches)
    f()
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  return (
    <section aria-labelledby="why-tag" className="mt-16 grid gap-6 md:mt-24 md:gap-8">
      <p id="why-tag" className="label">{b.tag}</p>
      <ol className="grid gap-10 md:grid-cols-3 md:gap-6 lg:gap-10">
        {b.steps.map((s, i) => {
          const Art = SCENES[i]
          return (
            <li key={s.t} className="grid content-start gap-4">
              <Scene i={i} wide={wide} still={still}>{(go) => <Art go={go} still={still} />}</Scene>
              <div className="grid gap-1.5">
                <p className="flex items-baseline gap-3 text-[1.125rem] leading-snug font-medium md:text-[1.1875rem]">
                  <span className="figure text-[0.8125rem] text-muted-foreground" aria-hidden>0{i + 1}</span>
                  {s.t}
                </p>
                <p className="small max-w-[36ch] pl-[calc(0.8125rem*1.2+0.75rem)]">{s.p}</p>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
