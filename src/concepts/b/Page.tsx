import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import './theme.css'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { EMAIL, INSTAGRAM, NOTES, WA_DISPLAY, type PurposeKey } from '@/content'
import { LangProvider, useLang } from '@/shared/i18n'
import { GiveProvider, fmt, useGive } from '@/shared/give'
import { EASE, SkipLink } from '@/shared/sections'
import { cn } from '@/lib/utils'
import { B } from './copy'
import { GiveFlow, Trust } from './GiveFlow'
import { StageField, barRect, geometry } from './StageField'

/*
 * Panggung Malam, refined. One dark stage, one story, one ask:
 *   1 who we are (five lights) → 2 what we believe (one voice) → 3 what already happened (the songs)
 *   → 4 the gap, and Kakak Asuh closing it → 5 three steps to give → 6 questions.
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
          <KakakAsuh />
          <Give />
          <Questions />
        </main>
        <Foot />
        <StickyAsk />
      </GiveProvider>
    </LangProvider>
  )
}

/**
 * Runs once. This page leads with Kakak Asuh, so the form opens on it (before first paint).
 * And because the page mounts after the browser has already tried the URL hash, deep links
 * such as #dukung or #transparansi are honoured here.
 */
function Boot() {
  const g = useGive()
  const set = useRef(g.setPurpose)
  useLayoutEffect(() => set.current('kakakasuh'), [])
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1))
    if (!id || id === 'en' || id === 'id' || id === 'top') return
    const raf = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }))
    return () => cancelAnimationFrame(raf)
  }, [])
  return null
}

function useB() {
  return B[useLang().lang]
}

/* ---------- small shared pieces ---------- */

function Mark() {
  return (
    <svg width="24" height="20" viewBox="0 0 40 34" aria-hidden>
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
      <span className="size-2 shrink-0" style={{ background: NOTES[note] }} aria-hidden />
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

/* ---------- header ---------- */

function Header() {
  const { t, lang, toggle } = useLang()
  const b = useB()
  const { scrollY } = useScroll()
  const [solid, setSolid] = useState(false)
  // Clear while the stage is pinned, solid as soon as the page starts to move under it.
  useMotionValueEvent(scrollY, 'change', (v) => {
    const top = document.getElementById('top')
    setSolid(v > Math.max(24, (top ? top.offsetHeight : innerHeight) - innerHeight - 4))
  })
  const link = 'hidden rounded-sm px-3 py-2 text-[0.9375rem] text-muted-foreground transition-colors hover:text-foreground md:inline'
  return (
    <header className={cn('fixed inset-x-0 top-0 z-40', solid ? 'head-solid' : 'head-clear')}>
      <div className="wrap flex h-16 items-center justify-between gap-3">
        <a href="#top" className="flex items-center gap-3 rounded-sm">
          <Mark />
          <span className="font-display text-[0.9375rem] font-light tracking-[-0.01em]">Lima Nada</span>
        </a>
        <nav className="flex items-center gap-1" aria-label={lang === 'en' ? 'Main' : 'Utama'}>
          <a href="#karya" className={link}>{b.nav.work}</a>
          <a href="#kakak-asuh" className={link}>{b.nav.kakak}</a>
          <a href="#transparansi" className={link}>{b.nav.legal}</a>
          <button type="button" onClick={toggle} aria-label={b.langAria} className="flex min-h-11 items-center gap-1.5 rounded-sm px-3 text-[0.8125rem] font-medium tracking-[0.12em] text-muted-foreground">
            <span className={cn(lang === 'id' && 'text-foreground')}>ID</span>
            <span aria-hidden className="opacity-50">/</span>
            <span className={cn(lang === 'en' && 'text-foreground')}>EN</span>
          </button>
          <a href="#dukung" className="pill pill-sm ml-2 hidden md:inline-flex">{t.nav.give}</a>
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
  const o = useTransform(p, [start, start + (span * 4) / n], [0.45, 1])
  return <motion.span style={{ opacity: o }}>{children} </motion.span>
}

function Stage() {
  const { t } = useLang()
  const b = useB()
  const g = useGive()
  const reduce = !!useReducedMotion()
  const section = useRef<HTMLElement>(null)
  const [stickyRef, { w, h }] = useSize<HTMLDivElement>()
  const { scrollYProgress: p } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const morph = useTransform(p, [0.06, 0.42], [0, 1], { clamp: true })
  const settle = useTransform(p, [0.8, 0.98], [0, 1], { clamp: true })
  const introO = useTransform(p, [0.03, 0.2], [1, 0])
  const introY = useTransform(p, [0.03, 0.2], [0, -24])
  const labelsO = useTransform(p, [0, 0.1], [1, 0])
  const quoteO = useTransform(p, [0.28, 0.4], [0, 1])
  const quoteY = useTransform(p, [0.28, 0.4], [20, 0])
  const [quoting, setQuoting] = useState(false)
  useMotionValueEvent(p, 'change', (v) => setQuoting(v > 0.2))
  const geom = geometry(w || 1, h || 1)
  const words = t.belief.text.split(' ')
  const last = t.hero.titleB.replace(/\.$/, '')

  const caption = (
    <figcaption className="grid gap-1">
      <span className="font-medium">{t.belief.name}</span>
      <span className="small max-w-[46ch]">{t.belief.role}</span>
    </figcaption>
  )
  const quoteType = 'max-w-[27em] text-[clamp(1.3125rem,2.6vw,2.375rem)] leading-[1.3] font-light tracking-[-0.012em]'

  return (
    <>
      <section ref={section} id="top" className={cn('relative', !reduce && 'h-[170svh] min-[900px]:h-[200svh]')}>
        <div ref={stickyRef} className={cn('top-0 h-svh min-h-[34rem] overflow-hidden', reduce ? 'relative' : 'sticky')}>
          <div className="floor pointer-events-none absolute inset-0" aria-hidden />
          <StageField morph={morph} settle={settle} reduce={reduce} />
          {/* Without the pin there is no line at the stage's edge, so let the floor light fade out instead. */}
          {reduce && <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[5%] bg-gradient-to-t from-background to-transparent min-[900px]:h-[18%]" aria-hidden />}

          {/* Frame A: who we are, and the ask. */}
          <motion.div
            style={reduce ? undefined : { opacity: introO, y: introY }}
            inert={!reduce && quoting}
            className="wrap relative z-10 flex h-full flex-col pt-[5.5rem] min-[900px]:justify-center min-[900px]:pt-10 min-[900px]:pb-24"
          >
            <div className="arrive grid max-w-[34rem] gap-5 min-[900px]:max-w-[54%] min-[900px]:gap-7">
              <p className="label">
                {b.hero.kicker[0]}
                <span className="max-sm:hidden"> · </span>
                <br className="sm:hidden" />
                {b.hero.kicker[1]}
              </p>
              <h1 className="display text-[clamp(2.5rem,5.2vw,4.75rem)]">
                {t.hero.titleA}
                <br />
                {last}
                <span className="text-primary">.</span>
              </h1>
              <p className="lede max-w-[31rem]">{keepHyphens(b.hero.lead)}</p>
              <div className="flex flex-wrap items-center gap-x-8 gap-y-4 pt-1">
                <button type="button" className="pill" onClick={() => g.pick('kakakasuh')}>{t.simple.heroCta}</button>
                <a href="#karya" className="tlink hidden text-[0.9375rem] sm:inline">{b.hero.link}</a>
              </div>
              <a href="#transparansi" className="max-w-[34rem] text-[0.8125rem] leading-normal text-balance text-muted-foreground transition-colors hover:text-foreground [@media(max-height:700px)]:max-[899px]:hidden">
                {b.hero.trust}
              </a>
            </div>
          </motion.div>

          {/* The five pillars, named under their lights (wide screens only). */}
          {geom.wide && w > 0 && (
            <motion.ol style={reduce ? undefined : { opacity: labelsO }} aria-label={t.pillarsCap} className="pointer-events-none absolute inset-0">
              {t.pillars.map((name, i) => {
                const r = barRect(geom, i)
                return (
                  <li key={name} className="absolute text-[0.75rem] leading-[1.3] text-muted-foreground" style={{ left: r.left, width: r.width + 14, top: geom.base + 18 }}>
                    {name}
                  </li>
                )
              })}
            </motion.ol>
          )}

          {/* Frame B: what we believe, lit word by word as the five lights become one voice. */}
          {!reduce && (
            <motion.figure
              style={{ opacity: quoteO, y: quoteY }}
              className="wrap pointer-events-none absolute inset-x-0 top-0 z-10 flex h-[80%] flex-col justify-center gap-6 pt-16 min-[900px]:h-[76%] min-[900px]:gap-8"
            >
              <blockquote className={quoteType}>
                “{words.map((wd, i) => (
                  <Word key={i} p={p} i={i} n={words.length}>{i === words.length - 1 ? wd + '”' : wd}</Word>
                ))}
              </blockquote>
              {caption}
            </motion.figure>
          )}
        </div>
      </section>

      {reduce && (
        <figure className="wrap grid gap-6 pt-20 pb-24">
          <blockquote className={quoteType}>“{t.belief.text}”</blockquote>
          {caption}
        </figure>
      )}
    </>
  )
}

/* ---------- 3 · what already happened ---------- */

function Evidence() {
  const { t } = useLang()
  const b = useB()
  const reduce = useReducedMotion()
  const facts = b.proof.facts.map((f, i) => (i === 1 ? { ...f, d: t.proof.groups.join(' · ') } : f))
  return (
    <section id="karya" className="relative">
      {/* The line the stage settles into: it overlaps the last two pixels of the pinned frame. */}
      <div className="wrap relative z-10 -mt-[2px]"><FiveLine /></div>
      <div className="wrap pt-24 pb-28 md:pt-36 md:pb-40">
        <Reveal className="grid max-w-[50rem] gap-5">
          <p className="label">{b.proof.kicker}</p>
          <h2 className="display h2">{t.proof.title}</h2>
        </Reveal>

        <div className="mt-16 grid gap-x-10 gap-y-10 md:mt-24 lg:grid-cols-12">
          <Reveal className="grid content-start gap-4 lg:col-span-4">
            <Tag note={4}>{b.proof.songs.tag}</Tag>
            <p className="text-[1.375rem] leading-[1.35] md:text-[1.5rem]">{t.simple.songsSummary}</p>
            <p className="small max-w-[36ch]">{b.proof.songs.d}</p>
          </Reveal>
          <ol className="lg:col-span-8">
            {t.songs.map(([title, by], i) => (
              <motion.li
                key={title}
                className="grid grid-cols-[2.25rem_minmax(0,1fr)] items-baseline gap-x-3 gap-y-1 border-t border-border py-4 last:border-b md:grid-cols-[3.25rem_minmax(0,1fr)_auto] md:gap-x-4 md:py-5"
                initial={reduce ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '0px 0px -8% 0px' }}
                transition={{ duration: 0.7, ease: EASE, delay: i * 0.09 }}
              >
                <span className="text-[0.8125rem] text-muted-foreground tabular-nums" aria-hidden>{String(i + 1).padStart(2, '0')}</span>
                <span className="font-display text-[1.3125rem] leading-[1.2] font-light tracking-[-0.02em] md:text-[clamp(1.5rem,2.5vw,2.125rem)]">{title}</span>
                <span className="col-start-2 text-[0.8125rem] text-muted-foreground md:col-start-3 md:text-right">{by || t.proof.byStudent}</span>
              </motion.li>
            ))}
          </ol>
        </div>

        <ul className="mt-16 grid gap-x-16 md:mt-24 md:grid-cols-2">
          {facts.map((f, i) => (
            <li key={f.tag} className="border-t border-border">
              <Reveal delay={(i % 2) * 0.08} className="grid content-start gap-3 py-8 md:py-10">
                <Tag note={f.note}>{f.tag}</Tag>
                <p className="max-w-[32ch] text-[1.3125rem] leading-[1.35] md:text-[1.4375rem]">{f.s}</p>
                {f.d && <p className="small max-w-[58ch]">{f.d}</p>}
              </Reveal>
            </li>
          ))}
        </ul>
        <p className="small max-w-[58ch] border-t border-border pt-8">{b.proof.privacy}</p>
      </div>
    </section>
  )
}

/* ---------- 4 · the gap, and the offer that closes it ---------- */

function GapLine() {
  const b = useB().need
  const reduce = useReducedMotion()
  return (
    <figure className="my-16 grid gap-4 md:my-24" role="img" aria-label={b.gapAria}>
      <div className="relative h-5 text-[0.8125rem] text-muted-foreground">
        <span className="absolute bottom-0 left-[42%] pl-px">{b.gapRest}</span>
      </div>
      <div className="relative h-[2px]">
        <div className="absolute inset-y-0 left-0 w-[42%] bg-foreground" />
        <div className="gapdots absolute inset-y-0 right-0 left-[42%]" />
        {/* The fourth moment: Kakak Asuh closes most of the gap, once, and stays. */}
        <motion.div
          className="absolute inset-y-0 left-[42%] w-[40%] origin-left bg-primary"
          initial={reduce ? false : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, margin: '0px 0px -25% 0px' }}
          transition={{ duration: 1.1, ease: EASE, delay: 0.25 }}
        />
      </div>
      <div className="relative h-5 text-[0.8125rem]">
        <span className="absolute top-0 left-0">{b.gapFamily}</span>
        <span className="absolute top-0 left-[42%] flex items-center gap-2 pl-px"><span className="size-2 bg-primary" />{b.gapKakak}</span>
      </div>
      <figcaption className="text-[0.8125rem] text-muted-foreground/80">{b.gapNote}</figcaption>
    </figure>
  )
}

const OTHER_ORDER: PurposeKey[] = ['swararaba', 'pembinaan', 'panggung', 'sarana']

function KakakAsuh() {
  const { t } = useLang()
  const b = useB()
  const g = useGive()
  const others = OTHER_ORDER.map((k) => t.uses.items.find((u) => u.key === k)!)
  return (
    <section id="kakak-asuh" className="wrap pb-28 md:pb-40">
      <Reveal className="grid max-w-[50rem] gap-5">
        <p className="label">{t.simple.whyTitle}</p>
        <h2 className="display h2">{b.need.title}</h2>
        <p className="lede max-w-[40rem]">{b.need.text}</p>
      </Reveal>

      <GapLine />

      <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
        <Reveal className="grid content-start justify-items-start gap-6 lg:col-span-6">
          <h2 className="display h2">{t.simple.offerTitle}</h2>
          <p className="lede max-w-[34rem]">{t.simple.offerLead}</p>
          <button type="button" className="pill mt-2" onClick={() => g.pick('kakakasuh')}>{t.simple.heroCta}</button>
        </Reveal>
        <ul className="lg:col-span-5 lg:col-start-8">
          {b.need.points.map((pt) => (
            <li key={pt.t} className="grid gap-1.5 border-t border-border py-5 last:border-b">
              <p className="text-[1.125rem] leading-snug font-medium">{pt.t}</p>
              <p className="small">{pt.p}</p>
            </li>
          ))}
        </ul>
      </div>

      <div id="program" className="mt-24 scroll-mt-24 md:mt-36">
        <h2 className="label">{t.simple.otherTitle}</h2>
        <ul className="mt-6">
          {others.map((u) => (
            <li key={u.key} className="border-t border-border last:border-b">
              <button
                type="button"
                onClick={() => g.pick(u.key)}
                className="group grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-2 py-6 text-left lg:grid-cols-[auto_17rem_minmax(0,1fr)_auto] lg:gap-x-8"
              >
                <span className="size-2 -translate-y-0.5" style={{ background: NOTES[u.note] }} aria-hidden />
                <span className="text-[1.1875rem] leading-snug font-medium">{u.t}</span>
                <span className="small col-span-2 col-start-2 row-start-2 max-w-[62ch] lg:col-span-1 lg:col-start-3 lg:row-start-1">{u.p}</span>
                <span className="flex items-center gap-2 text-[0.9375rem] whitespace-nowrap lg:col-start-4">{b.programs.choose} <Arrow /></span>
              </button>
            </li>
          ))}
        </ul>
        <a href="#perusahaan" className="group mt-8 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] text-muted-foreground transition-colors hover:text-foreground">
          {b.programs.corp} <Arrow />
        </a>
      </div>
    </section>
  )
}

/* ---------- 5 · three steps to give ---------- */

function Give() {
  const { t } = useLang()
  return (
    <section id="dukung" className="relative">
      <div className="wrap"><FiveLine draw /></div>
      <div className="floor-soft pointer-events-none absolute inset-x-0 top-0 h-[36rem]" aria-hidden />
      <div className="wrap relative pt-24 pb-28 md:pt-36 md:pb-40">
        <Reveal className="grid max-w-[50rem] gap-5">
          <p className="label">{t.nav.give}</p>
          <h2 className="display h2">{t.simple.giveTitle}</h2>
          <p className="lede max-w-[40rem]">{t.form.lead}</p>
        </Reveal>
        <div className="mt-16 md:mt-24"><GiveFlow /></div>
        <div className="mt-24 md:mt-32"><Trust /></div>
      </div>
    </section>
  )
}

/* ---------- 6 · questions, companies ---------- */

function Questions() {
  const { t } = useLang()
  const b = useB()
  const g = useGive()
  return (
    <section id="tanya" className="wrap pb-28 md:pb-40">
      <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
        <h2 className="display h2 lg:col-span-4">{t.faq.title}</h2>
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

      <a href={INSTAGRAM} target="_blank" rel="noopener" className="group mt-16 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] text-muted-foreground transition-colors hover:text-foreground">
        {b.questions.insta} <Arrow />
      </a>
    </section>
  )
}

function Foot() {
  const { t } = useLang()
  return (
    <footer>
      <div className="wrap"><FiveLine draw /></div>
      <div className="wrap grid gap-8 pt-14 pb-36 md:grid-cols-12 md:pb-16">
        <div className="grid content-start gap-3 md:col-span-6">
          <p className="font-display text-[1.125rem] leading-snug font-light tracking-[-0.01em]">{t.footer.name}</p>
          <p className="small max-w-[44ch]">{t.footer.home}</p>
        </div>
        <div className="small grid content-start gap-1.5 md:col-span-6">
          <p>{t.footer.legal}</p>
          <p>{t.footer.address}</p>
          <p>
            WhatsApp <span className="whitespace-nowrap">{WA_DISPLAY}</span> · <a className="tlink" href={'mailto:' + EMAIL}>{EMAIL}</a>
          </p>
          <p>
            Instagram <a className="tlink" href={INSTAGRAM} target="_blank" rel="noopener">@waktraofficial_limanada</a>
          </p>
          <p className="pt-3">© 2026 Yayasan Pendidikan Musik Lima Nada</p>
        </div>
      </div>
    </footer>
  )
}

/** Phones: one floating ask after the stage. It steps aside for the form, and for the keyboard. */
function StickyAsk() {
  const { t, lang } = useLang()
  const b = useB()
  const g = useGive()
  const { scrollY } = useScroll()
  const [past, setPast] = useState(false)
  const [atForm, setAtForm] = useState(false)
  const [typing, setTyping] = useState(false)
  useMotionValueEvent(scrollY, 'change', (v) => {
    const top = document.getElementById('top')
    setPast(v > (top ? top.offsetHeight : innerHeight) - innerHeight * 0.6)
  })
  useEffect(() => {
    const el = document.getElementById('dukung')
    if (!el) return
    const io = new IntersectionObserver(([en]) => setAtForm(en.isIntersecting), { rootMargin: '0px 0px -25% 0px' })
    io.observe(el)
    const onFocus = (e: FocusEvent) => setTyping(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)
    const onBlur = () => setTyping(false)
    document.addEventListener('focusin', onFocus)
    document.addEventListener('focusout', onBlur)
    return () => {
      io.disconnect()
      document.removeEventListener('focusin', onFocus)
      document.removeEventListener('focusout', onBlur)
    }
  }, [])
  const show = past && !atForm && !typing
  // Once the visitor has started, the pill takes them back to where they were instead of starting over.
  const started = g.amount > 0 || g.purpose !== 'kakakasuh' || g.paid || g.name.trim() !== ''
  const label = g.amount
    ? `${b.sticky.go} · Rp ${fmt(g.amount, lang)} ${g.monthly ? b.sticky.monthly : b.sticky.once}`
    : started ? b.sticky.goPlain : t.simple.sticky
  const go = () => {
    if (!started) return g.pick('kakakasuh')
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById(g.amount ? 'transfer' : 'dukung')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
  }
  return (
    <div
      className={cn(
        'pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center bg-gradient-to-t from-background via-background/80 to-transparent px-4 pt-10 transition-[opacity,translate] duration-300 md:hidden',
        show ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0',
      )}
      style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom, 0px))' }}
      aria-hidden={!show}
    >
      <button type="button" className={cn('pill max-w-full shadow-[0_10px_30px_-10px_rgb(0_0_0/0.8)]', show && 'pointer-events-auto')} tabIndex={show ? 0 : -1} onClick={go}>
        {label}
      </button>
    </div>
  )
}
