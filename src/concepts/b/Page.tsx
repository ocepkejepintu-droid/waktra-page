import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { animate, motion, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import './theme.css'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { EMAIL, INSTAGRAM, NOTES, WA_DISPLAY, WA_NUMBER, type PurposeKey } from '@/content'
import { LangProvider, useLang } from '@/shared/i18n'
import { GiveProvider, fmt, useGive } from '@/shared/give'
import { EASE, SkipLink } from '@/shared/sections'
import { cn } from '@/lib/utils'
import { B } from './copy'
import { Sleeve } from './Art'
import { GiveFlow, Trust } from './GiveFlow'
import { useSent } from './sent'
import { WhyStory } from './WhyStory'
import { PhotoSlot } from './program/PhotoSlot'
import { COVERS, Player, PlayGlyph, SPOTIFY, play, usePlaying } from './Player'
import { BAR_H, StageField, barRect, geometry } from './StageField'

/*
 * Panggung Malam. A dark stage and a lit house, one story, one ask:
 *   1 who we are (five lights) → 2 what we believe (one voice)            night
 *   → 3 what already happened (figures, the seven songs)                  day
 *   → 4 the gap, and Kakak Asuh closing it                                night
 *   → 5 three steps to give, on one sheet of paper → 6 questions          day
 * Night is for performance and appeal, day for evidence and action.
 * Motion is spent on four moments only: the lights rising, five becoming one line,
 * the evidence arriving, and the gap closing.
 */
export default function Page() {
  return (
    <LangProvider>
      <GiveProvider>
        <Boot />
        <SkipLink />
        <Header />
        <main id="main">
          <Stage />
          <Evidence />
          <Stance />
          <ParentVoice />
          <KakakAsuh />
          <Programs />
          <Give />
          <Questions />
        </main>
        <Foot />
        <StickyAsk />
        <Player />
      </GiveProvider>
    </LangProvider>
  )
}

/* ---------- grounds ---------- */

type Ground = 'night' | 'day'
type Zone = 'karya' | 'kakak' | 'program' | 'dukung' | 'tanya'

/* Preview only: ?ground=malam or ?ground=terang puts every section on one ground, to compare with the default rhythm. */
const MODE = new URLSearchParams(location.search).get('ground')
const groundOf = (z: Zone): Ground => (MODE === 'malam' ? 'night' : MODE === 'terang' ? 'day' : z === 'kakak' ? 'night' : 'day')

/** Which ground is under a fixed element near the top or the bottom edge of the screen. */
function useGroundAt(edge: 'top' | 'bottom') {
  const [ground, setGround] = useState<Ground>('night')
  const { scrollY } = useScroll()
  const read = useCallback(() => {
    const y = edge === 'top' ? 64 : innerHeight - 40
    let g: Ground = 'night'
    for (const el of document.querySelectorAll<HTMLElement>('[data-ground]')) {
      if (el.getBoundingClientRect().top <= y) g = el.dataset.ground as Ground
    }
    setGround(g)
  }, [edge])
  useMotionValueEvent(scrollY, 'change', read)
  useEffect(() => {
    const raf = requestAnimationFrame(read)
    addEventListener('resize', read)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('resize', read)
    }
  }, [read])
  return ground
}

/**
 * Runs once. This page leads with Kakak Asuh, so the form opens on it (before first paint).
 * The page mounts after the browser has already tried the URL hash, so deep links such as
 * #dukung or #transparansi are honoured here.
 */
const GIVE_KEY = 'waktra-b-give'

function Boot() {
  const g = useGive()
  const api = useRef(g)
  const resume = useRef(false)
  const first = useRef(true)
  // A phone may drop this tab while the donor is in their banking app. Bring their choices back when they return.
  useLayoutEffect(() => {
    const s = api.current
    try {
      const v = JSON.parse(sessionStorage.getItem(GIVE_KEY) || 'null')
      if (v && typeof v.purpose === 'string' && v.purpose in B.id.give.purposes) {
        const n = Math.floor(Number(v.amount))
        s.setPurpose(v.purpose)
        s.setMonthly(v.purpose === 'kakakasuh' || v.monthly !== false)
        s.setAmount(n > 0 && n <= 9999999999 ? n : 0)
        // Cut by whole characters: half an emoji cannot be put into the WhatsApp link.
        s.setName(typeof v.name === 'string' ? Array.from<string>(v.name.slice(0, 200)).filter((c) => !/^[\uD800-\uDFFF]$/.test(c)).join('') : '')
        s.setPaid(v.paid === true)
        resume.current = n > 0 || v.paid === true
        return
      }
    } catch {
      /* storage blocked or unreadable: start fresh */
    }
    s.setPurpose('kakakasuh')
  }, [])
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    try {
      sessionStorage.setItem(GIVE_KEY, JSON.stringify({ purpose: g.purpose, monthly: g.monthly, amount: g.amount, name: g.name, paid: g.paid }))
    } catch {
      /* storage blocked: nothing to keep */
    }
  }, [g.purpose, g.monthly, g.amount, g.name, g.paid])
  useEffect(() => {
    let id = ''
    try {
      id = decodeURIComponent(location.hash.slice(1))
    } catch {
      return
    }
    // A reload or a restored tab is the donor coming back, whatever section link they used before. A fresh navigation is a deep link.
    const nav = (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type
    const returning = nav === 'reload' || nav === 'back_forward' || (document as { wasDiscarded?: boolean }).wasDiscarded === true
    if (!id || id === 'en' || id === 'id' || id === 'top' || (resume.current && returning)) {
      if (!resume.current) return
      const back = requestAnimationFrame(() => document.getElementById('transfer')?.scrollIntoView({ behavior: 'instant' }))
      return () => cancelAnimationFrame(back)
    }
    const raf = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }))
    return () => cancelAnimationFrame(raf)
  }, [])
  // Inside a host frame without its own URL, a "#section" link would load the host page. Scroll instead.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null
      if (!a || a.href.split('#')[0] === location.href.split('#')[0]) return
      e.preventDefault()
      const id = a.getAttribute('href')!.slice(1)
      ;(id === 'top' ? document.body : document.getElementById(id))?.scrollIntoView()
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])
  return null
}

function useB() {
  return B[useLang().lang]
}

/** Scrolls to a step of the form. With a mouse the field takes focus; on touch the step heading does, so no keyboard opens. */
function land(id: string, field?: string) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
  const touch = matchMedia('(pointer: coarse)').matches
  setTimeout(() => document.getElementById(touch || !field ? id : field)?.focus({ preventScroll: true }), 600)
}

/** Every ask on the page ends in the same place: step 1 of the form, purpose set, amount field in view. */
function useAsk() {
  const g = useGive()
  return (p: PurposeKey) => {
    g.setPurpose(p)
    // The form closes its purpose list, so the amount field is on screen when it takes focus.
    dispatchEvent(new Event('waktra-b-ask'))
    land('langkah-1', 'amount')
  }
}

/* ---------- small shared pieces ---------- */

function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 34" aria-hidden className={cn('h-5 w-6', className)}>
      {[[0, 12, 22], [8.5, 0, 34], [17, 7, 27], [25.5, 3, 31], [34, 10, 24]].map(([x, y, h], i) => (
        <rect key={i} x={x} y={y} width="6" height={h} fill={NOTES[i]} />
      ))}
    </svg>
  )
}

function Arrow() {
  return (
    <svg width="15" height="10" viewBox="0 0 15 10" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden className="inline-block transition-transform duration-300 group-hover:translate-x-1">
      <path d="M0 5h13.5M9.5 1l4 4-4 4" />
    </svg>
  )
}

function Tag({ note, children }: { note: number; children: ReactNode }) {
  return (
    <p className="label flex items-center gap-2.5">
      <span className="size-2.5 shrink-0" style={{ background: NOTES[note] }} aria-hidden />
      {children}
    </p>
  )
}

/** The five notes as one line. `draw` lets it draw itself once when it enters view. */
function FiveLine({ draw, className }: { draw?: boolean; className?: string }) {
  const reduce = useReducedMotion()
  if (!draw || reduce) return <div className={cn('fiveline', className)} aria-hidden />
  return (
    <motion.div
      className={cn('fiveline origin-left', className)}
      aria-hidden
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 1.2, ease: EASE }}
    />
  )
}

/** Content arrives once: a short rise, never repeated. */
function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion()
  if (reduce) return <div className={className}>{children}</div>
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.8, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  )
}

/** A figure counts up once, the first time it is seen. */
function Count({ to }: { to: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true, margin: '0px 0px -10% 0px' })
  const reduce = useReducedMotion()
  const n = Number(to)
  useEffect(() => {
    const el = ref.current
    if (!el || !seen || reduce || !Number.isFinite(n)) return
    const c = animate(0, n, { duration: 1.2, ease: EASE, onUpdate: (v) => (el.textContent = String(Math.round(v))) })
    return () => c.stop()
  }, [seen, reduce, n])
  return <span ref={ref}>{to}</span>
}

/** A decree number such as "AHU-0002835..." never breaks at its hyphen; the line breaks before it instead. */
function keepNumber(s: string): ReactNode {
  const i = s.search(/\S+-/)
  return i < 0 ? s : <>{s.slice(0, i)}<span className="whitespace-nowrap">{s.slice(i)}</span></>
}

/** "Kakak Asuh" is a name: never leave half of it at the end of a line. */
const keepName = (s: string) => s.replace('Kakak Asuh', 'Kakak\u00A0Asuh')

/** Keeps hyphenated words such as "non-disabilitas" on one line. */
function keepHyphens(text: string) {
  return text.split(/(\S+-\S+)/).map((part, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{part}</span> : part))
}

function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  useEffect(() => {
    const el = ref.current!
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, size] as const
}

/** True when the screen is too short for the pinned stage (landscape phones, heavy zoom): the stage then scrolls like any section. */
function useShort() {
  const [short, setShort] = useState(() => matchMedia('(max-height: 33.99rem)').matches)
  useEffect(() => {
    const mq = matchMedia('(max-height: 33.99rem)')
    const on = () => setShort(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return short
}

/* ---------- header ---------- */

function Header() {
  const { t, lang, toggle } = useLang()
  const b = useB()
  const { scrollY } = useScroll()
  const ground = useGroundAt('top')
  const [solid, setSolid] = useState(false)
  // Clear while the stage is pinned, solid as soon as the page starts to move under it.
  useMotionValueEvent(scrollY, 'change', (v) => {
    const top = document.getElementById('top')
    const pin = top?.firstElementChild as HTMLElement | null
    setSolid(v > Math.max(24, (top && pin ? top.offsetHeight - pin.offsetHeight : 0) - 4))
  })
  const link = 'hidden rounded-sm px-3 py-2 text-[0.9375rem] text-muted-foreground transition-colors hover:text-foreground md:inline'
  const on = 'text-foreground underline decoration-1 underline-offset-[0.4em]'
  return (
    <header className={cn('fixed inset-x-0 top-0 z-40 text-foreground', ground, solid && 'head-solid')}>
      <div className="wrap flex h-16 items-center justify-between gap-3">
        <a href="#top" className="flex min-h-11 items-center gap-3 rounded-sm">
          <Mark />
          <span className="font-display text-[0.9375rem] font-light tracking-[-0.01em]">Lima Nada</span>
        </a>
        <nav className="flex items-center gap-1" aria-label={lang === 'en' ? 'Main' : 'Utama'}>
          <a href="#karya" className={link}>{b.nav.work}</a>
          <a href="#kakak-asuh" className={link}>{b.nav.kakak}</a>
          <a href="#transparansi" className={link}>{b.nav.legal}</a>
          <button type="button" onClick={toggle} aria-label={'ID / EN, ' + b.langAria} className="flex min-h-11 items-center gap-1.5 rounded-sm px-3 text-[0.8125rem] font-medium tracking-[0.12em] text-muted-foreground">
            <span className={cn(lang === 'id' && on)}>ID</span>
            <span aria-hidden className="opacity-50">/</span>
            <span className={cn(lang === 'en' && on)}>EN</span>
          </button>
          <a href="#dukung" className="pill pill-sm ml-2 hidden md:inline-flex [@media(max-height:33.99rem)_and_(min-width:30rem)]:inline-flex">{t.nav.give}</a>
        </nav>
      </div>
    </header>
  )
}

/* ---------- 1 + 2 · the stage: five lights, one voice, one line ---------- */

function Word({ p, i, n, children }: { p: MotionValue<number>; i: number; n: number; children: string }) {
  const a = 0.36
  const span = 0.32
  const start = a + (span * i) / n
  const o = useTransform(p, [start, start + (span * 4) / n], [0.5, 1])
  return <motion.span style={{ opacity: o }}>{children} </motion.span>
}

function Stage() {
  const { t } = useLang()
  const b = useB()
  const ask = useAsk()
  const short = useShort()
  // Large text or wide letter spacing can make the opening taller than the screen. Then the stage grows and does not pin.
  const intro = useRef<HTMLDivElement>(null)
  const [tight, setTight] = useState(false)
  useEffect(() => {
    const el = intro.current
    const box = el?.parentElement
    if (!el || !box) return
    const check = () => {
      const cs = getComputedStyle(box)
      // From 900px the lights stand beside the words and the bottom padding only lifts the words above centre: they may run into it.
      const below = matchMedia('(min-width: 900px)').matches ? 24 : parseFloat(cs.paddingBottom)
      setTight(el.offsetHeight + parseFloat(cs.paddingTop) + below > Math.max(window.innerHeight, 544))
    }
    const ro = new ResizeObserver(check)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  // Two separate choices. `still`: the visitor asked their system for less motion, so nothing moves.
  // `reduce`: the screen is too short to pin the stage, so it scrolls like any section. The lights still rise and breathe.
  const still = !!useReducedMotion()
  const reduce = still || short || tight
  const rest = useMotionValue(0)
  const section = useRef<HTMLElement>(null)
  const [stickyRef, { w, h }] = useSize<HTMLDivElement>()
  const { scrollYProgress: p } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const morph = useTransform(p, [0.06, 0.42], [0, 1], { clamp: true })
  const settle = useTransform(p, [0.8, 0.98], [0, 1], { clamp: true })
  const introO = useTransform(p, [0.03, 0.2], [1, 0])
  const introY = useTransform(p, [0.03, 0.2], [0, -24])
  const labelsO = useTransform(p, [0, 0.1], [1, 0])
  const beamsO = useTransform(p, [0.05, 0.3], [1, 0])
  // The floor light dims but stays on: paper follows, and the line needs its footlights.
  const floorO = useTransform(p, [0.8, 0.98], [1, 0.7])
  const quoteO = useTransform(p, [0.28, 0.4], [0, 1])
  const quoteY = useTransform(p, [0.28, 0.4], [20, 0])
  const [quoting, setQuoting] = useState(false)
  useMotionValueEvent(p, 'change', (v) => setQuoting(v > 0.2))
  const geom = geometry(w || 1, h || 1)
  const words = t.belief.text.split(' ')
  const away = !reduce && quoting

  const caption = (
    <figcaption className="grid gap-1">
      <span className="font-medium">{t.belief.name}</span>
      <span className="small max-w-[46ch]">{t.belief.role}</span>
    </figcaption>
  )
  const quoteType = 'max-w-[27em] text-[clamp(1.3125rem,2.6vw,2.375rem)] leading-[1.3] font-light tracking-[-0.012em]'

  return (
    <>
      <section ref={section} id="top" data-ground="night" className={cn('ground night relative', !reduce && 'h-[170svh] min-[900px]:h-[200svh]')}>
        <div ref={stickyRef} className={cn('top-0 overflow-hidden', tight ? 'min-h-[max(100svh,34rem)] pb-10' : 'h-svh min-h-[34rem]', reduce ? 'relative' : 'sticky')}>
          <motion.div style={reduce ? undefined : { opacity: floorO }} className="floor pointer-events-none absolute inset-0" aria-hidden />
          {/* A soft beam behind each column, so the five lights have body and not only sparks. */}
          {w > 0 && (
            <motion.div style={reduce ? undefined : { opacity: beamsO }} className="pointer-events-none absolute inset-0" aria-hidden>
              {NOTES.map((c, i) => {
                const r = barRect(geom, i)
                const tall = geom.maxH * BAR_H[i] * 1.1
                return (
                  <span
                    key={c}
                    className="beam"
                    style={{ left: r.left - r.width * 0.2, width: r.width * 1.4, top: geom.base - tall, height: tall + 24, background: `linear-gradient(to top, ${c}66, ${c}00)`, animationDelay: `${0.15 + i * 0.07}s` }}
                  />
                )
              })}
            </motion.div>
          )}
          <StageField morph={reduce ? rest : morph} settle={reduce ? rest : settle} reduce={still} />
          {/* Without the pin there is no line at the stage's edge, so let the floor light fade out instead. */}
          {reduce && <div className="ground night pointer-events-none absolute inset-x-0 bottom-0 h-[5%] [mask-image:linear-gradient(to_top,#000,transparent)] min-[900px]:h-[18%]" aria-hidden />}

          {/* Frame A: who we are, and the ask. The words stay readable to assistive tech; only the controls switch off once faded. */}
          <motion.div
            style={reduce ? undefined : { opacity: introO, y: introY }}
            className={cn('wrap relative z-10 flex h-full flex-col pt-[5.5rem] min-[900px]:pt-20 min-[900px]:pb-[8.5rem] [@media(max-height:599px)]:max-[899px]:pt-[4.5rem]', away && 'pointer-events-none')}
          >
            <div ref={intro} className="arrive grid max-w-[34rem] gap-5 [@media(max-height:599px)]:max-[899px]:gap-4 min-[900px]:my-auto min-[900px]:max-w-[54%] min-[900px]:gap-7">
              <p className="label">
                <span className="text-foreground">{b.hero.kicker[0]}</span>
                <span className="max-sm:hidden"> · </span>
                <br className="sm:hidden" />
                {b.hero.kicker[1]}
              </p>
              <h1 className="display text-[clamp(2.5rem,min(5.2vw,9.5svh),5.5rem)]">
                {t.hero.titleA}
                <br />
                {t.hero.titleB}
              </h1>
              <p className="lede max-w-[31rem]">{keepHyphens(b.hero.lead)}</p>
              <div inert={away} className="flex flex-wrap items-center gap-x-8 gap-y-4 pt-1">
                <button type="button" className="pill" onClick={() => ask('kakakasuh')}>{t.simple.heroCta}</button>
                <a href="#karya" className="tlink hidden text-[0.9375rem] sm:inline">{b.hero.link}</a>
              </div>
              <a href="#transparansi" inert={away} className="py-px text-[0.875rem] leading-normal text-balance text-muted-foreground transition-colors hover:text-foreground [@media(max-height:799px)]:max-[899px]:hidden">
                {b.hero.trust.split(' · ').flatMap((part, i, all) => [<span key={i} className="sm:whitespace-nowrap">{part}{i < all.length - 1 ? '\u00A0·' : ''}</span>, ' '])}
              </a>
            </div>
          </motion.div>

          {/* The five pillars, named under their lights (wide screens only). */}
          {geom.wide && w > 0 && (
            <motion.div style={reduce ? undefined : { opacity: labelsO }} className="pointer-events-none absolute inset-0">
              <ol aria-label={t.pillarsCap}>
                {t.pillars.map((name, i) => {
                  const r = barRect(geom, i)
                  return (
                    <li key={name} className="absolute text-[0.8125rem] leading-[1.3] text-muted-foreground" style={{ left: r.left, width: r.width + 14, top: geom.base + 18 }}>
                      {name}
                    </li>
                  )
                })}
              </ol>
              <p aria-hidden className="label absolute" style={{ left: barRect(geom, 0).left, top: geom.base + 64 }}>{t.pillarsCap}</p>
            </motion.div>
          )}

          {/* Frame B: what we believe, lit word by word as the five lights become one voice. */}
          {!reduce && (
            <motion.figure
              style={{ opacity: quoteO, y: quoteY }}
              className="wrap pointer-events-none absolute inset-x-0 top-0 z-10 flex h-[80%] flex-col justify-center gap-6 pt-16 min-[900px]:h-[86%] min-[900px]:gap-8"
            >
              <blockquote className={quoteType}>
                <span className="sr-only">“{t.belief.text}”</span>
                <span aria-hidden>
                  “{words.map((wd, i) => (
                    <Word key={i} p={p} i={i} n={words.length}>{i === words.length - 1 ? wd + '”' : wd}</Word>
                  ))}
                </span>
              </blockquote>
              {caption}
            </motion.figure>
          )}
        </div>
      </section>

      {reduce && (
        <figure className="ground night">
          <div className="wrap grid gap-6 pt-20 pb-24">
            <blockquote className={quoteType}>“{t.belief.text}”</blockquote>
            {caption}
          </div>
        </figure>
      )}
    </>
  )
}

/* ---------- 3 · what already happened ---------- */

/** Which of the five pillars each figure in the shared stats stands for: songs, scholarships, communities, certification. */
const STAT_NOTE = [4, 0, 2, 3]

function Evidence() {
  const { t } = useLang()
  const b = useB()
  const reduce = useReducedMotion()
  const playing = usePlaying()
  const g = groundOf('karya')
  const rows = b.proof.rows.map((f, i) => (i === 1 ? { ...f, d: t.proof.groups.join('\u00A0· ') } : f))
  return (
    <section id="karya" data-ground={g} className={cn('ground relative', g)}>
      {/* The line the stage settles into: it overlaps the last two pixels of the pinned frame. */}
      <div className="wrap relative z-10 -mt-[2px]"><FiveLine /></div>
      <div className="wrap pt-24 pb-28 md:pt-28 md:pb-40">
        <Reveal className="grid max-w-[58rem] gap-5">
          <p className="label">
            {b.proof.kicker[0]}
            <span className="max-sm:hidden"> · </span>
            <br className="sm:hidden" />
            {b.proof.kicker[1]}
          </p>
          <h2 className="display h2">{t.proof.title}</h2>
        </Reveal>

        {/* Four figures, each under the colour of the pillar it proves. */}
        <ul className="mt-14 grid grid-cols-2 gap-x-4 gap-y-12 md:mt-24 md:gap-x-10 lg:grid-cols-4">
          {t.proof.stats.map((s, i) => (
            <li key={s.l}>
              <Reveal delay={i * 0.07} className="grid content-start gap-4">
                <span className="h-2" style={{ background: NOTES[STAT_NOTE[i]] }} aria-hidden />
                <p className="label max-sm:min-h-[2.2rem]">{t.pillars[STAT_NOTE[i]]}</p>
                <p className="figure pt-1"><Count to={s.n} /></p>
                <p className="max-w-[24ch] text-[1.0625rem] leading-snug">{s.l}</p>
                {/* Wide screens: the appointment and its decree number take a line each, so the number is never left alone. */}
                {i === 3 && (
                  <p className="text-[0.8125rem] leading-normal text-muted-foreground">
                    {b.proof.tukDetail.split(' · ').flatMap((part, k) => [k > 0 && <span key={'s' + k} className="lg:hidden">{' · '}</span>, <span key={k} className="lg:block">{part}</span>])}
                  </p>
                )}
              </Reveal>
            </li>
          ))}
        </ul>

        {/* The seven songs, each with a picture drawn from its title. */}
        <div className="mt-20 md:mt-28">
          <h3 className="label">{b.proof.songs.tag}</h3>
          <p className="small mt-2 max-w-[58ch]">{b.proof.songs.art}</p>
          {/* The first song is the lead picture; the other six sit around it. The list holds the seven songs only. */}
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 md:mt-8 md:grid-cols-4 md:gap-x-10 md:gap-y-12">
            <ol role="list" className="contents">
              {t.songs.map(([title, by], i) => (
                <motion.li
                  key={title}
                  className={cn('grid content-start gap-3.5', i === 0 && 'col-span-2 md:row-span-2 md:gap-5')}
                  initial={reduce ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '0px 0px -8% 0px' }}
                  transition={{ duration: 0.8, ease: EASE, delay: (i % 4) * 0.08 }}
                >
                  {SPOTIFY[title] ? (
                    // A song on Spotify: the picture itself is the play button.
                    <button
                      type="button"
                      className="group relative block w-full text-left"
                      aria-label={`${b.player.play}: ${title}`}
                      aria-pressed={playing === title}
                      onClick={() => play(playing === title ? '' : title)}
                    >
                      {COVERS[title] ? (
                        <img src={COVERS[title]} alt="" width={640} height={640} loading="lazy" decoding="async" className="cover aspect-square w-full rounded-[0.5rem] object-cover transition-transform duration-500 group-hover:-translate-y-0.5" />
                      ) : (
                        <Sleeve i={i} className="aspect-square w-full transition-transform duration-500 group-hover:-translate-y-0.5" />
                      )}
                      <span className={cn('play-badge absolute bottom-3 left-3 grid place-items-center rounded-full', i === 0 ? 'size-14 md:bottom-5 md:left-5 md:size-16' : 'size-11')} aria-hidden>
                        {playing === title ? <span className="eq"><i /><i /><i /></span> : <PlayGlyph className={i === 0 ? 'ml-0.5 size-6' : 'ml-0.5 size-[1.125rem]'} />}
                      </span>
                    </button>
                  ) : (
                    <Sleeve i={i} className="aspect-square w-full" />
                  )}
                  <div className="grid gap-1">
                    <p className={cn('font-display leading-[1.25] font-light tracking-[-0.02em]', i === 0 ? 'text-[1.375rem] md:text-[1.75rem]' : 'text-[1rem] md:text-[1.1875rem]')}>{title}</p>
                    <p className="text-[0.8125rem] text-muted-foreground">{by || t.proof.byStudent}</p>
                  </div>
                </motion.li>
              ))}
            </ol>
            <div className="col-span-2 grid content-end gap-3 pb-1 max-md:pt-2">
              <p className="max-w-[26ch] text-[1.125rem] leading-[1.35] md:text-[1.3125rem]">{b.proof.songs.d}</p>
            </div>
          </div>
        </div>

        <ul className="mt-20 grid gap-x-10 border-b border-border md:mt-28 md:grid-cols-2">
          {rows.map((f, i) => (
            <li key={f.s} className="border-t border-border">
              <Reveal delay={i * 0.08} className="grid content-start gap-3 py-8 md:py-10">
                <Tag note={f.note}>{t.pillars[f.note]}</Tag>
                <p className="max-w-[32ch] text-[1.3125rem] leading-[1.35] md:text-[1.4375rem]">{f.s}</p>
                {/* Wide screens keep each name in the list whole. */}
                {f.d && (
                  <p className="small max-w-[58ch]">
                    {f.d.split(/[ \u00A0]· /).flatMap((part, k, all) => [<span key={k} className="lg:inline-block lg:max-w-full">{part}{k < all.length - 1 ? '\u00A0·' : ''}</span>, ' '])}
                  </p>
                )}
              </Reveal>
            </li>
          ))}
        </ul>
        <p className="small max-w-[58ch] pt-8">{b.proof.privacy}</p>
      </div>
    </section>
  )
}

/* ---------- 3b · a parent's story, with room for photos ---------- */

/** What the foundation asks of every listener: judge the playing, not the disability. */
function Stance() {
  const b = useB().stance
  const g = groundOf('karya')
  return (
    <section id="cara-pandang" data-ground={g} className={cn('ground relative', g)}>
      <div className="wrap"><div className="border-t border-border" /></div>
      <div className="wrap pt-20 pb-24 md:pt-28 md:pb-32">
        <Reveal className="grid max-w-[58rem] gap-6">
          <Tag note={0}>{b.label}</Tag>
          <h2 className="display h2">{b.title}</h2>
          <div className="grid max-w-[40rem] gap-5">
            {b.paras.map((p) => <p key={p} className="lede">{p}</p>)}
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function ParentVoice() {
  const { t } = useLang()
  const b = useB()
  const g = groundOf('karya')
  const v = t.stories.voices[0]
  return (
    <section id="kesaksian" data-ground={g} className={cn('ground relative', g)}>
      <div className="wrap"><div className="border-t border-border" /></div>
      <div className="wrap pt-20 pb-24 md:pt-28 md:pb-32">
        <Reveal className="grid max-w-[58rem] gap-5">
          <Tag note={3}>{b.voice.label}</Tag>
          <blockquote className="display max-w-[24em] text-[clamp(1.5rem,3vw,2.375rem)] text-balance">“{v.q}”</blockquote>
          <p className="small">{v.n} · {v.r}</p>
        </Reveal>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {b.voice.photos.map((p, i) => <PhotoSlot key={i} p={p} empty={b.voice.empty} />)}
        </div>
        <p className="small max-w-[58ch] pt-8">{t.stories.photoNote}</p>
      </div>
    </section>
  )
}

/* ---------- 4 · the gap, and the offer that closes it ---------- */

function GapBar() {
  const b = useB().need
  const reduce = !!useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.6 })
  const on = seen || reduce
  // The fee as six coins, the same coins as the third scene above: the family's three are already in,
  // a Kakak Asuh's two drop in, and one stays open for the foundation. Illustration, not to scale.
  const coins = ['paid', 'paid', 'paid', 'kakak', 'kakak', 'open'] as const
  const t = (d: number) => ({ duration: 0.6, ease: EASE, delay: d })
  const legend = [
    { k: 'paid', label: b.gapFamily, span: 'md:col-span-3' },
    { k: 'kakak', label: b.gapKakak, span: 'md:col-span-2' },
    { k: 'open', label: b.gapFoundation, span: 'md:col-span-1' },
  ] as const
  return (
    <figure className="my-16 grid gap-6 md:my-24">
      <p className="label">{b.gapTitle}</p>
      <div ref={ref} role="img" aria-label={b.gapAria} className="grid gap-3">
        {/* The gap: a bracket over what the family cannot pay. */}
        <div className="grid grid-cols-6 gap-1.5 md:gap-2">
          <motion.div
            className="col-span-3 col-start-4 grid gap-2"
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={on ? { opacity: 1, y: 0 } : undefined}
            transition={t(0.7)}
          >
            <span className="text-[0.875rem] text-muted-foreground md:text-[1rem]">{b.gapRest}</span>
            <span className="h-2 rounded-t-md border-x-[1.5px] border-t-[1.5px] border-[color-mix(in_oklab,var(--foreground)_45%,transparent)]" />
          </motion.div>
        </div>
        <div className="grid h-14 grid-cols-6 gap-1.5 md:h-16 md:gap-2">
          {coins.map((c, i) => (
            <span key={i} className="gap-open relative rounded-[0.875rem]">
              {c === 'paid' && (
                <motion.span className="gap-paid absolute -inset-px rounded-[0.875rem] bg-foreground" initial={reduce ? false : { opacity: 0, x: -14 }} animate={on ? { opacity: 1, x: 0 } : undefined} transition={t(i * 0.15)} />
              )}
              {c === 'kakak' && (
                <motion.span className="gap-fill absolute -inset-px rounded-[0.875rem] bg-primary" initial={reduce ? false : { opacity: 0, y: -22 }} animate={on ? { opacity: 1, y: 0 } : undefined} transition={t(1.3 + (i - 3) * 0.25)} />
              )}
            </span>
          ))}
        </div>
        <ul className="grid gap-2.5 pt-1 text-[0.9375rem] leading-tight md:grid-cols-6 md:gap-2 md:text-[1rem]">
          {legend.map((l) => (
            <li key={l.k} className={cn('flex items-start gap-2.5 md:pr-2', l.span)}>
              <span aria-hidden className={cn('mt-[0.2em] size-3 shrink-0 rounded-[0.25rem]', l.k === 'paid' ? 'gap-paid bg-foreground' : l.k === 'kakak' ? 'gap-key bg-primary' : 'gap-open')} />
              <span className={l.k === 'open' ? 'text-muted-foreground' : l.k === 'kakak' ? 'font-medium' : ''}>{l.label}</span>
            </li>
          ))}
        </ul>
      </div>
      <figcaption className="text-[0.875rem] text-muted-foreground">{b.gapNote}</figcaption>
    </figure>
  )
}

const OTHER_ORDER: PurposeKey[] = ['swararaba', 'pembinaan', 'panggung', 'sarana']

function KakakAsuh() {
  const { t } = useLang()
  const b = useB()
  const ask = useAsk()
  const g = groundOf('kakak')
  return (
    <section id="kakak-asuh" data-ground={g} className={cn('ground relative', g)}>
      {g === 'night' && <div className="wash pointer-events-none absolute inset-0" aria-hidden />}
      <div className="wrap relative z-10">{g !== groundOf('karya') ? <FiveLine draw /> : <div className="border-t border-border" />}</div>
      <div className="wrap relative pt-24 pb-28 md:pt-36 md:pb-40">
        <Reveal className="grid max-w-[58rem] gap-5">
          <p className="label">{t.simple.whyTitle}</p>
          <h2 className="display h2">{b.need.title}</h2>
          <p className="lede mt-2 max-w-[40rem]">{b.need.text}</p>
        </Reveal>

        <WhyStory />

        <GapBar />

        <div data-ask className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
          <Reveal className="grid content-start justify-items-start gap-7 lg:col-span-6">
            <h2 className="display h2">{keepName(t.simple.offerTitle)}</h2>
            <p className="lede max-w-[34rem]">{b.need.offerLead}</p>
            <button type="button" className="pill mt-1" onClick={() => ask('kakakasuh')}>{t.simple.heroCta}</button>
          </Reveal>
          <ul className="lg:col-span-6 lg:col-start-7">
            {b.need.points.map((pt) => (
              <li key={pt.t} className="grid gap-1.5 border-t border-border py-5 last:border-b">
                <p className="text-[1.125rem] leading-snug font-medium">{pt.t}</p>
                <p className="small">{pt.p}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-20 grid gap-8 md:mt-28">
          <p className="label">{b.kids.label}</p>
          <div className="grid grid-cols-2 gap-5 md:gap-6 lg:grid-cols-4">
            {b.kids.photos.map((p, i) => <PhotoSlot key={i} p={p} empty={b.kids.empty} />)}
          </div>
        </div>
      </div>
    </section>
  )
}

/** The other purposes, on paper and directly above the form that takes the choice. */
function Programs() {
  const { t } = useLang()
  const b = useB()
  const ask = useAsk()
  const g = groundOf('program')
  const rows = [
    ...OTHER_ORDER.map((k) => {
      const u = t.uses.items.find((x) => x.key === k)!
      return { key: k, color: NOTES[u.note] as string | undefined, t: u.t, p: u.p }
    }),
    // Not one of the five pillars: wherever the need is greatest.
    { key: 'umum' as PurposeKey, color: undefined, t: b.give.purposes.umum.t, p: b.give.purposes.umum.p },
  ]
  return (
    <section data-ground={g} className={cn('ground relative', g)}>
      <div className="wrap">{g !== groundOf('kakak') ? <FiveLine draw /> : <div className="border-t border-border" />}</div>
      <div id="program" className="wrap scroll-mt-24 pt-20 md:pt-28">
        <h2 className="label">{t.simple.otherTitle}</h2>
        <p className="small mt-2">{b.programs.note}</p>
        {/* The floating ask steps aside here: every row is already a way to give. */}
        <ul data-ask className="mt-6">
          {rows.map((r) => (
            <li key={r.key} className="border-t border-border last:border-b">
              <button
                type="button"
                onClick={() => ask(r.key)}
                aria-labelledby={`prog-${r.key}-c prog-${r.key}-t`}
                aria-describedby={`prog-${r.key}-d`}
                className="group grid w-full grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-2 py-6 text-left lg:grid-cols-12 lg:gap-x-10"
              >
                <span id={`prog-${r.key}-t`} className="flex items-baseline gap-3 text-[1.1875rem] leading-snug font-medium lg:col-span-4">
                  <span className={cn('size-2.5 shrink-0 -translate-y-px', !r.color && 'bg-foreground/40')} style={r.color ? { background: r.color } : undefined} aria-hidden />
                  {r.t}
                </span>
                {/* Phones get the short line the form uses, wide screens the full one. */}
                <span id={`prog-${r.key}-d`} className="small col-span-2 row-start-2 max-w-[62ch] lg:col-span-6 lg:col-start-5 lg:row-start-1">
                  <span className="md:hidden">{b.give.purposes[r.key].p}</span>
                  <span className="max-md:hidden">{r.p}</span>
                </span>
                <span id={`prog-${r.key}-c`} className="flex items-center gap-2 text-[0.9375rem] whitespace-nowrap lg:col-span-2 lg:col-start-11 lg:justify-self-end">{b.programs.choose} <Arrow /></span>
              </button>
            </li>
          ))}
        </ul>
        <a href="#perusahaan" className="group mt-8 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] text-muted-foreground transition-colors hover:text-foreground">
          {b.programs.corp} <Arrow />
        </a>
        {/* Each programme has its own page in its own folder (see src/concepts/b/program). */}
        <nav aria-label={b.programs.more} className="mt-10 border-t border-border pt-8">
          <h3 className="label">{b.programs.more}</h3>
          <ul className="mt-3 flex flex-wrap gap-x-8">
            {b.programs.pages.map(([slug, name]) => (
              <li key={slug}>
                <a href={slug + '/'} className="group inline-flex min-h-11 items-center gap-2 text-[0.9375rem] text-muted-foreground transition-colors hover:text-foreground">
                  {name} <Arrow />
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  )
}

/* ---------- 5 · three steps to give ---------- */

function Give() {
  const { t } = useLang()
  const g = groundOf('dukung')
  return (
    <section id="dukung" data-ground={g} className={cn('ground relative', g)}>
      {g !== groundOf('program') && <div className="wrap"><FiveLine draw /></div>}
      <div className="wrap relative pt-24 pb-28 md:pt-32 md:pb-40">
        <Reveal className="grid max-w-[50rem] gap-5">
          <p className="label">{t.nav.give}</p>
          <h2 className="display h2">{t.simple.giveTitle}</h2>
          <p className="lede mt-2 max-w-[40rem]">{t.form.lead}</p>
        </Reveal>
        {/* One sheet of paper holds the three steps. On phones it runs edge to edge. */}
        <div className="day sheet -mx-4 mt-14 px-4 py-10 sm:mx-0 sm:p-10 md:mt-20 lg:p-14"><GiveFlow /></div>
        <div className="mt-24 md:mt-32"><Trust /></div>
      </div>
    </section>
  )
}

/* ---------- 6 · questions and companies ---------- */

function Questions() {
  const { t } = useLang()
  const g = useGive()
  const ground = groundOf('tanya')
  return (
    <section id="tanya" data-ground={ground} className={cn('ground', ground)}>
      <div className="wrap pb-28 md:pb-40">
        <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
          <h2 className="display h2 lg:col-span-4 lg:text-[clamp(1.75rem,3.1vw,2.625rem)]">{t.faq.title}</h2>
          <Accordion type="single" collapsible className="border-y border-border lg:col-span-8">
            {t.faq.items.map((it, i) => (
              <AccordionItem key={i} value={'q' + i} className="border-border">
                <AccordionTrigger className="items-center gap-6 rounded-none py-5 text-[1.125rem] leading-snug font-medium hover:no-underline">{it.q}</AccordionTrigger>
                <AccordionContent className="max-w-[62ch] pb-6 text-[1.0625rem] leading-relaxed text-muted-foreground">{it.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        <div id="perusahaan" className="mt-24 grid scroll-mt-24 gap-x-10 gap-y-6 md:mt-32 lg:grid-cols-12">
          <h2 className="label lg:col-span-4">{t.form.corpT}</h2>
          <div className="grid justify-items-start gap-5 lg:col-span-8">
            <p className="lede max-w-[40rem]">{t.form.corp}</p>
            <a href={g.corpHref} target="_blank" rel="noopener" className="group tlink inline-flex min-h-11 items-center gap-2">
              {t.form.corpBtn} <Arrow />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- 7 · the last scene: the five lights once more, behind the one ask ---------- */

function Foot() {
  const { t } = useLang()
  const ask = useAsk()
  const row = 'tlink inline-flex min-h-11 items-center'
  return (
    <footer data-ground="night" className="ground night">
      <div className="wrap relative z-10"><FiveLine draw /></div>
      <div className="relative overflow-hidden">
        <div className="wrap pointer-events-none absolute inset-0" aria-hidden>
          <div className="finale absolute inset-x-6 bottom-0 flex h-[86%] items-end gap-[5%] md:right-[4%] md:left-auto md:w-[42%]">
            {NOTES.map((c, i) => (
              <span key={c} className="flex-1" style={{ height: `${BAR_H[i] * 100}%`, background: `linear-gradient(to top, ${c}85, ${c}00)` }} />
            ))}
          </div>
        </div>
        <div data-ask className="wrap relative grid justify-items-start gap-8 pt-24 pb-24 md:pt-36 md:pb-32">
          <h2 className="display max-w-[14em] text-[clamp(2rem,4.6vw,4rem)] text-balance max-[339px]:text-[1.875rem]">{keepName(t.simple.offerTitle)}</h2>
          <button type="button" className="pill" onClick={() => ask('kakakasuh')}>{t.simple.heroCta}</button>
        </div>
      </div>
      <div className="wrap"><div className="border-t border-border" /></div>
      <div data-ask className="wrap grid gap-x-10 gap-y-8 pt-14 pb-16 md:grid-cols-12">
        <div className="grid content-start gap-4 md:col-span-6">
          <Mark className="h-9 w-11" />
          <p className="font-display text-[1.125rem] leading-snug font-light tracking-[-0.01em]">{t.footer.name}</p>
          <p className="small max-w-[44ch]">{t.footer.home}</p>
        </div>
        <div className="small grid content-start gap-1.5 md:col-span-6">
          <p>{t.footer.legal.split(' · ').map((part) => <span key={part} className="block">{keepNumber(part)}</span>)}</p>
          <p>{t.footer.address}</p>
          <ul className="pt-1">
            <li>WhatsApp <a className={row} href={'https://wa.me/' + WA_NUMBER} target="_blank" rel="noopener">{WA_DISPLAY}</a></li>
            <li>Email <a className={row} href={'mailto:' + EMAIL}>{EMAIL}</a></li>
            <li>Instagram <a className={row} href={INSTAGRAM} target="_blank" rel="noopener">@waktraofficial_limanada</a></li>
          </ul>
          <p className="pt-3">© 2026 Yayasan Pendidikan Musik Lima Nada</p>
        </div>
      </div>
    </footer>
  )
}

/** Phones: one floating ask after the stage. It steps aside for the form, for the keyboard, and wherever the page itself asks. */
function StickyAsk() {
  const { t, lang } = useLang()
  const b = useB()
  const g = useGive()
  const ask = useAsk()
  const ground = useGroundAt('bottom')
  const sent = useSent()
  const short = useShort()
  const playing = usePlaying()
  const { scrollY } = useScroll()
  const [past, setPast] = useState(false)
  const [atForm, setAtForm] = useState(false)
  const [atAsk, setAtAsk] = useState(false)
  const [typing, setTyping] = useState(false)
  useMotionValueEvent(scrollY, 'change', (v) => {
    const top = document.getElementById('top')
    setPast(v > (top ? top.offsetHeight : innerHeight) - innerHeight * 0.6)
    // The observer below reports only when the form crosses its line. A jump from under the form to above it crosses nothing, so read it here too.
    const form = document.getElementById('dukung')
    if (form) setAtForm(form.getBoundingClientRect().top < innerHeight * 0.75)
  })
  useEffect(() => {
    const form = document.getElementById('dukung')
    const io = new IntersectionObserver(
      ([en]) => {
        // Past the form the last scene carries the ask, so the pill stays away instead of returning for one screen.
        setAtForm(en.isIntersecting || en.boundingClientRect.top < 0)
        // A field can keep focus after the visitor scrolls away from the form; the ask comes back anyway.
        if (!en.isIntersecting) setTyping(false)
      },
      { rootMargin: '0px 0px -25% 0px' },
    )
    // The page asks in several places (the offer, the programme rows, the last scene); step aside for each whole block.
    const seen = new Set<Element>()
    const io2 = new IntersectionObserver((ens) => {
      for (const en of ens) if (en.isIntersecting) seen.add(en.target); else seen.delete(en.target)
      setAtAsk(seen.size > 0)
    })
    if (form) io.observe(form)
    document.querySelectorAll('[data-ask]').forEach((el) => io2.observe(el))
    // Only fields that bring up a keyboard count as typing.
    const onFocus = (e: FocusEvent) => {
      const el = e.target
      setTyping(el instanceof HTMLTextAreaElement || (el instanceof HTMLInputElement && el.type !== 'radio' && el.type !== 'checkbox'))
    }
    const onBlur = () => setTyping(false)
    document.addEventListener('focusin', onFocus)
    document.addEventListener('focusout', onBlur)
    return () => {
      io.disconnect()
      io2.disconnect()
      document.removeEventListener('focusin', onFocus)
      document.removeEventListener('focusout', onBlur)
    }
  }, [])
  const show = past && !atForm && !atAsk && !typing && !sent && !short && !playing
  // Once the visitor has started, the pill takes them back to where they were instead of starting over.
  const started = g.amount > 0 || g.purpose !== 'kakakasuh' || g.paid || g.name.trim() !== ''
  const label = g.amount ? `${b.sticky.go} · Rp ${fmt(g.amount, lang)}` : started ? b.sticky.goPlain : t.simple.sticky
  const go = () => {
    if (!started) return ask('kakakasuh')
    land(g.amount ? 'transfer' : 'langkah-1')
  }
  return (
    <div
      className={cn(
        'pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pt-3 transition-[opacity,translate] duration-300 md:hidden',
        ground,
        show ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0',
      )}
      style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom, 0px))' }}
      aria-hidden={!show}
    >
      <button type="button" className={cn('pill pill-float max-w-full', show && 'pointer-events-auto')} tabIndex={show ? 0 : -1} onClick={go}>
        {label}
      </button>
    </div>
  )
}
