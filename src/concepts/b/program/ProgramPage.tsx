import { Fragment, useEffect, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import '../theme.css'
import { EMAIL, INSTAGRAM, NOTES, WA_DISPLAY, WA_NUMBER, type PurposeKey } from '@/content'
import { LangProvider, useLang } from '@/shared/i18n'
import { EASE, SkipLink } from '@/shared/sections'
import { cn } from '@/lib/utils'
import type { Block, Ground, Photo, ProgramCopy } from './types'

/**
 * One programme page in the Panggung Malam style (Swararaba, Panggung Pertunjukan, Komunitas).
 * The page is drawn from the copy file alone: to add a section, add a block to that file's `blocks`
 * list (in both languages). Night is for the opening and the appeal, day for the facts.
 */
export default function ProgramPage({ copy }: { copy: ProgramCopy }) {
  return (
    <LangProvider>
      <SkipLink />
      <Body copy={copy} />
    </LangProvider>
  )
}

const GIVE_KEY = 'waktra-b-give'

/** Hands the chosen purpose to the form on the main page, then goes there. */
function give(purpose: PurposeKey) {
  try {
    const v = JSON.parse(sessionStorage.getItem(GIVE_KEY) || 'null') ?? {}
    sessionStorage.setItem(GIVE_KEY, JSON.stringify({ monthly: false, amount: 0, name: '', paid: false, ...v, purpose }))
  } catch {
    /* storage blocked: the main page starts with its default purpose */
  }
  location.href = '../#dukung'
}

function Body({ copy }: { copy: ProgramCopy }) {
  const { lang } = useLang()
  const c = copy[lang]
  // The language provider sets the main page's title after this runs, so wait one frame.
  useEffect(() => {
    const id = requestAnimationFrame(() => (document.title = c.title))
    return () => cancelAnimationFrame(id)
  }, [c.title])
  return (
    <>
      <Head cta={c.support.cta} purpose={c.support.purpose} back={c.back} />
      <main id="main">
        <section className="ground night relative overflow-hidden">
          <div className="floor pointer-events-none absolute inset-0" aria-hidden />
          <div className="wrap relative grid items-center gap-12 pt-32 pb-20 md:pt-40 md:pb-28 lg:grid-cols-12">
            <div className="arrive grid gap-6 lg:col-span-7">
              <p className="label">{c.hero.label}</p>
              <h1 className="display text-[clamp(2.25rem,5.4vw,4.5rem)] text-balance">{c.hero.title}</h1>
              <p className="lede max-w-[46ch]">{c.hero.lead}</p>
            </div>
            {c.hero.logo && (
              <div className="lg:col-span-5">
                <img src={c.hero.logo.src} alt={c.hero.logo.alt} width={720} height={539} className="mx-auto w-full max-w-[26rem]" />
              </div>
            )}
          </div>
        </section>
        {c.blocks.map((b, i) => (
          <Fragment key={i}>
            <BlockView b={b} prev={i === 0 ? 'night' : c.blocks[i - 1].ground} />
          </Fragment>
        ))}
        <section id="dukung" className="ground night">
          <div className="wrap"><FiveLine draw /></div>
          <div className="wrap grid justify-items-start gap-6 pt-20 pb-24 md:pt-28 md:pb-32">
            <p className="label">{c.support.label}</p>
            <h2 className="display max-w-[16em] text-[clamp(2rem,4.6vw,3.75rem)] text-balance">{c.support.title}</h2>
            <p className="lede max-w-[52ch]">{c.support.lead}</p>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-4 pt-2">
              <button type="button" className="pill" onClick={() => give(c.support.purpose)}>{c.support.cta}</button>
              <a className="tlink inline-flex min-h-11 items-center" href={'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(c.support.waMsg)} target="_blank" rel="noopener">
                {c.support.wa}
              </a>
            </div>
          </div>
        </section>
      </main>
      <Foot back={c.back} />
    </>
  )
}

/* ---------- blocks ---------- */

function Divider({ ground, prev }: { ground: Ground; prev: Ground }) {
  return <div className="wrap">{ground !== prev ? <FiveLine draw /> : <div className="border-t border-border" />}</div>
}

function BlockView({ b, prev }: { b: Block; prev: Ground }) {
  return (
    <section className={cn('ground relative', b.ground)}>
      <Divider ground={b.ground} prev={prev} />
      <div className="wrap py-20 md:py-28">
        <Reveal>
          <BlockBody b={b} />
        </Reveal>
      </div>
    </section>
  )
}

function Title({ label, title }: { label: string; title: string }) {
  return (
    <>
      <p className="label flex items-center gap-2.5">
        <span className="size-2.5 shrink-0" style={{ background: NOTES[1] }} aria-hidden />
        {label}
      </p>
      <h2 className="display mt-4 max-w-[18em] text-[clamp(1.75rem,3.6vw,3rem)] text-balance">{title}</h2>
    </>
  )
}

function BlockBody({ b }: { b: Block }) {
  switch (b.kind) {
    case 'text':
      return (
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5"><Title label={b.label} title={b.title} /></div>
          <div className="grid content-start gap-5 lg:col-span-6 lg:col-start-7">
            {b.paras.map((p, i) => <p key={i} className="lede max-w-[58ch]">{p}</p>)}
          </div>
        </div>
      )
    case 'cards':
      return (
        <>
          <Title label={b.label} title={b.title} />
          {b.lead && <p className="lede mt-6 max-w-[60ch]">{b.lead}</p>}
          <ol className="mt-10 grid gap-px overflow-hidden rounded-2xl bg-border sm:grid-cols-2 lg:grid-cols-4">
            {b.items.map((it, i) => (
              <li key={i} className="grid content-start gap-3 bg-background p-6 md:p-8">
                <span className="label flex items-center gap-2.5">
                  <span className="size-2.5 shrink-0" style={{ background: NOTES[i % NOTES.length] }} aria-hidden />
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="text-[1.1875rem] leading-snug font-medium">{it.t}</h3>
                <p className="small">{it.p}</p>
              </li>
            ))}
          </ol>
        </>
      )
    case 'note':
      return (
        <div className="why-card grid gap-4 rounded-2xl p-8 md:p-10">
          <Title label={b.label} title={b.title} />
          <p className="lede max-w-[62ch]">{b.p}</p>
        </div>
      )
    case 'steps':
      return (
        <>
          <Title label={b.label} title={b.title} />
          <ol className="mt-10">
            {b.steps.map((s, i) => (
              <li key={i} className="grid gap-2 border-t border-border py-6 last:border-b lg:grid-cols-12 lg:gap-10">
                <p className="label lg:col-span-3">{s.when}</p>
                <h3 className="text-[1.1875rem] leading-snug font-medium lg:col-span-3">{s.t}</h3>
                <p className="small max-w-[60ch] lg:col-span-6">{s.p}</p>
              </li>
            ))}
          </ol>
          {b.foot && <p className="small mt-6 max-w-[62ch]">{b.foot}</p>}
        </>
      )
    case 'names':
      return (
        <>
          <Title label={b.label} title={b.title} />
          {b.lead && <p className="lede mt-6 max-w-[60ch]">{b.lead}</p>}
          <ul className="mt-10 grid gap-x-10 sm:grid-cols-2">
            {b.items.map((n, i) => (
              <li key={i} className="flex items-baseline gap-3 border-t border-border py-4 text-[1.0625rem] leading-snug">
                <span className="size-2 shrink-0 -translate-y-px" style={{ background: NOTES[i % NOTES.length] }} aria-hidden />
                {n}
              </li>
            ))}
          </ul>
        </>
      )
    case 'photos':
      return (
        <>
          <p className="label flex items-center gap-2.5">
            <span className="size-2.5 shrink-0" style={{ background: NOTES[1] }} aria-hidden />
            {b.label}
          </p>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {b.items.map((p, i) => <PhotoSlot key={i} p={p} empty={b.empty} />)}
          </div>
        </>
      )
  }
}

/** A photo, or until one is chosen, a clearly empty frame of the same size. */
function PhotoSlot({ p, empty }: { p: Photo; empty: string }) {
  return (
    <figure className="grid gap-3">
      {p.src ? (
        <img src={p.src} alt={p.alt} loading="lazy" className="cover aspect-[4/3] w-full rounded-2xl object-cover" />
      ) : (
        <div role="img" aria-label={`${empty}: ${p.caption}`} className="grid aspect-[4/3] w-full place-items-center rounded-2xl border-2 border-dashed border-border text-muted-foreground">
          <span className="grid justify-items-center gap-3">
            <svg width="40" height="32" viewBox="0 0 40 32" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
              <path d="M3 9h8l3-5h12l3 5h8v20H3z" />
              <circle cx="20" cy="18" r="6.5" />
            </svg>
            <span className="label">{empty}</span>
          </span>
        </div>
      )}
      <figcaption className="small">{p.caption}</figcaption>
    </figure>
  )
}

/* ---------- frame ---------- */

function Head({ cta, purpose, back }: { cta: string; purpose: PurposeKey; back: string }) {
  const { lang, toggle } = useLang()
  const on = 'text-foreground underline decoration-1 underline-offset-[0.4em]'
  return (
    <header className="night head-solid fixed inset-x-0 top-0 z-40 text-foreground">
      <div className="wrap flex h-16 items-center justify-between gap-3">
        <a href="../" aria-label={back} className="flex min-h-11 items-center gap-3 rounded-sm">
          <Mark />
          <span className="font-display text-[0.9375rem] font-light tracking-[-0.01em]">Lima Nada</span>
        </a>
        <nav className="flex items-center gap-1" aria-label={lang === 'en' ? 'Main' : 'Utama'}>
          <button type="button" onClick={toggle} aria-label={lang === 'en' ? 'ID / EN, change language' : 'ID / EN, ganti bahasa'} className="flex min-h-11 items-center gap-1.5 rounded-sm px-3 text-[0.8125rem] font-medium tracking-[0.12em] text-muted-foreground">
            <span className={cn(lang === 'id' && on)}>ID</span>
            <span aria-hidden className="opacity-50">/</span>
            <span className={cn(lang === 'en' && on)}>EN</span>
          </button>
          <button type="button" onClick={() => give(purpose)} className="pill pill-sm ml-2 hidden md:inline-flex">{cta}</button>
        </nav>
      </div>
    </header>
  )
}

function Foot({ back }: { back: string }) {
  const { t } = useLang()
  const row = 'tlink inline-flex min-h-11 items-center'
  return (
    <footer className="ground night">
      <div className="wrap"><div className="border-t border-border" /></div>
      <div className="wrap grid gap-x-10 gap-y-8 pt-14 pb-16 md:grid-cols-12">
        <div className="grid content-start gap-4 md:col-span-6">
          <Mark className="h-9 w-11" />
          <p className="font-display text-[1.125rem] leading-snug font-light tracking-[-0.01em]">{t.footer.name}</p>
          <p className="small max-w-[44ch]">{t.footer.home}</p>
          <a href="../" className="group inline-flex min-h-11 items-center gap-2 text-[0.9375rem] text-muted-foreground transition-colors hover:text-foreground">
            <span className="rotate-180"><Arrow /></span> {back}
          </a>
        </div>
        <div className="small grid content-start gap-1.5 md:col-span-6">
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

/* ---------- small pieces, as on the main page ---------- */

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

function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion()
  if (reduce) return <div className={className}>{children}</div>
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.8, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}
