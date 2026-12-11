import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { ACCOUNT, EMAIL, WA_DISPLAY, type PurposeKey } from '@/content'
import { useLang } from '@/shared/i18n'
import { fmt, useGive } from '@/shared/give'
import { RollingNumber } from '@/shared/sections'
import { cn } from '@/lib/utils'
import { B } from './copy'

const PURPOSE_KEYS: PurposeKey[] = ['kakakasuh', 'umum', 'pembinaan', 'swararaba', 'panggung', 'sarana']
/** The three legal rows a donor checks first: ministry approval, business number, the account. */
const LEGAL_FIRST = [2, 3, 5]

function WhatsAppGlyph() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
    </svg>
  )
}

function StepHead({ n, title, id }: { n: number; title: string; id?: string }) {
  return (
    <h3 id={id} className="flex scroll-mt-24 items-baseline gap-4 border-t border-border pt-5">
      <span className="font-display text-[1.625rem] leading-none font-light text-muted-foreground tabular-nums" aria-hidden>{n}</span>
      <span className="text-[1.3125rem] leading-snug font-medium">{title}</span>
    </h3>
  )
}

function Group({ label, htmlFor, children }: { label: ReactNode; htmlFor?: string; children: ReactNode }) {
  return (
    <div className="grid gap-3">
      {htmlFor ? <label htmlFor={htmlFor} className="label">{label}</label> : <p className="label">{label}</p>}
      {children}
    </div>
  )
}

/**
 * Panggung Malam's own giving flow, on the shared give state:
 * 1 choose → 2 transfer → 3 tell us on WhatsApp. No cards; every row sits on a hairline.
 */
export function GiveFlow() {
  const { t, lang } = useLang()
  const b = B[lang].give
  const f = t.form
  const g = useGive()
  const uid = useId()
  const [raw, setRaw] = useState('')
  const [choosing, setChoosing] = useState(false)
  const [needAmount, setNeedAmount] = useState(false)
  const [sent, setSent] = useState(false)
  const [copied, setCopied] = useState<'' | 'acct' | 'amt'>('')
  const [copyFail, setCopyFail] = useState('')
  const timer = useRef(0)
  useEffect(() => setRaw(g.amount ? fmt(g.amount, lang) : ''), [g.amount, lang])
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    if (g.amount) setNeedAmount(false)
  }, [g.amount])

  const onAmount = (v: string) => {
    const d = v.replace(/\D/g, '').replace(/^0+/, '').slice(0, 13)
    g.setAmount(d ? parseInt(d, 10) : 0)
    setRaw(d ? fmt(parseInt(d, 10), lang) : '')
  }

  const copy = async (what: 'acct' | 'amt', text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopyFail('')
      setCopied(what)
      clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(''), 2200)
    } catch {
      setCopied('')
      setCopyFail(f.copyFail + ' ' + text)
    }
  }

  const onSend = (e: MouseEvent<HTMLAnchorElement>) => {
    // "I have transferred" without an amount would send a broken sentence: ask for the amount first.
    if (g.paid && !g.amount) {
      e.preventDefault()
      setNeedAmount(true)
      const el = document.getElementById('amount')
      el?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
      el?.focus({ preventScroll: true })
      return
    }
    setSent(true)
  }

  const kakak = g.purpose === 'kakakasuh'
  const current = b.purposes[g.purpose]
  const preset = (p: number) => (p >= 1e6 ? fmt(p / 1e6, lang) + (lang === 'en' ? 'm' : ' jt') : fmt(p / 1000, lang) + (lang === 'en' ? 'k' : ' rb'))

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-16 lg:grid-cols-12">
      {/* ---------- 1 · choose ---------- */}
      <section aria-labelledby={uid + 's1'} className="grid content-start gap-9 lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
        <StepHead n={1} title={b.s1} id={uid + 's1'} />

        <Group label={f.purpose}>
          {!choosing && (
            <div className="grid gap-1.5">
              <p className="text-[1.3125rem] leading-snug">{current.t}</p>
              <p className="small">{current.p}</p>
            </div>
          )}
          {choosing && (
            <fieldset className="grid">
              <legend className="sr-only">{f.purpose}</legend>
              {PURPOSE_KEYS.map((k) => (
                <label key={k} className="flex min-h-14 cursor-pointer items-start gap-4 border-t border-border py-3.5 last:border-b">
                  <input type="radio" name={uid + 'purpose'} className="dot mt-0.5" checked={g.purpose === k} onChange={() => g.setPurpose(k)} />
                  <span className="grid gap-0.5">
                    <span className="leading-snug">{b.purposes[k].t}</span>
                    <span className="text-sm leading-snug text-muted-foreground">{b.purposes[k].p}</span>
                  </span>
                </label>
              ))}
            </fieldset>
          )}
          <button type="button" id="ganti-tujuan" className="tlink min-h-11 justify-self-start text-[0.9375rem]" aria-expanded={choosing} onClick={() => setChoosing((v) => !v)}>
            {choosing ? b.done : b.change}
          </button>
        </Group>

        <Group label={f.freq}>
          {kakak ? (
            <div className="grid gap-1.5">
              <p className="text-[1.3125rem] leading-snug">{f.monthly}</p>
              <p className="small">
                {b.kakakFreqA}
                <button type="button" className="tlink text-foreground" onClick={() => { setChoosing(true); document.getElementById('ganti-tujuan')?.focus() }}>
                  {b.kakakFreqLink}
                </button>
                .
              </p>
            </div>
          ) : (
            <div className="seg" role="radiogroup" aria-label={f.freq}>
              <label>
                <input type="radio" name={uid + 'freq'} className="sr-only" checked={g.monthly} onChange={() => g.setMonthly(true)} />
                {f.monthly}
              </label>
              <label>
                <input type="radio" name={uid + 'freq'} className="sr-only" checked={!g.monthly} onChange={() => g.setMonthly(false)} />
                {f.once}
              </label>
            </div>
          )}
        </Group>

        <Group label={f.amount} htmlFor="amount">
          <div className="money">
            <span className="text-lg text-muted-foreground" aria-hidden>Rp</span>
            <input
              id="amount"
              inputMode="numeric"
              autoComplete="off"
              placeholder="0"
              value={raw}
              onChange={(e) => onAmount(e.target.value)}
              aria-describedby={`${uid}words ${uid}hint`}
              aria-invalid={needAmount || undefined}
              className="font-display w-0 min-w-0 flex-1 bg-transparent py-2 text-[clamp(1.75rem,7vw,2.5rem)] leading-tight font-light tracking-[-0.02em] tabular-nums placeholder:text-muted-foreground/50"
            />
            {g.monthly && <span className="text-[0.9375rem] whitespace-nowrap text-muted-foreground">{b.perMonth}</span>}
          </div>
          <div className="flex flex-wrap gap-2">
            {f.presets.map((p) => (
              <button key={p} type="button" className="chip" aria-pressed={g.amount === p} aria-label={'Rp ' + fmt(p, lang)} onClick={() => g.setAmount(p)}>
                {preset(p)}
              </button>
            ))}
          </div>
          <p id={uid + 'words'} aria-live="polite" className={cn('small', !g.words && 'hidden')}>{g.words}</p>
          {needAmount && <p role="alert" className="border-l-2 border-primary pl-3 text-[0.9375rem]">{b.needAmount}</p>}
          <p id={uid + 'hint'} className="small">{b.amountHint}</p>
        </Group>

        <Group label={f.name} htmlFor="donorName">
          <input id="donorName" className="field" autoComplete="name" placeholder={f.namePh} value={g.name} onChange={(e) => g.setName(e.target.value)} />
        </Group>
      </section>

      <div className="grid content-start gap-16 lg:col-span-6 lg:col-start-7">
        {/* ---------- 2 · transfer ---------- */}
        <section aria-labelledby="transfer" className="grid content-start gap-7">
          <StepHead n={2} title={b.s2} id="transfer" />

          <div className="grid gap-2">
            <p className="label">Bank Mandiri · {b.acct}</p>
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
              <p className="font-display text-[clamp(1.5rem,6.6vw,2.25rem)] leading-tight font-light tracking-[0.01em] tabular-nums" aria-label={ACCOUNT.split('').join(' ')}>{ACCOUNT}</p>
              <button type="button" className="tlink min-h-11 text-[0.9375rem]" onClick={() => copy('acct', ACCOUNT)}>
                {copied === 'acct' ? b.copied : f.copyAcct}
              </button>
            </div>
          </div>

          <div className="grid gap-1.5">
            <p className="label">{b.holderLabel}</p>
            <p className="leading-snug font-medium">{b.holder}</p>
            <p className="small">{t.footer.legal}</p>
            <p className="small">{b.relation}</p>
          </div>

          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-t border-border pt-5">
            <div className="grid gap-1.5">
              <p className="label">{f.slipAmt}</p>
              <p className="font-display text-[1.5rem] leading-tight font-light">
                {g.amount ? <>Rp <RollingNumber value={g.amount} format={(n) => fmt(n, lang)} /></> : <span className="font-sans text-[1.125rem] text-muted-foreground">{f.yourChoice}</span>}
              </p>
            </div>
            {g.amount > 0 && (
              <button type="button" className="tlink min-h-11 text-[0.9375rem]" onClick={() => copy('amt', String(g.amount))}>
                {copied === 'amt' ? b.copied : f.copyAmt}
              </button>
            )}
          </div>
          <p role="status" className="sr-only">{copied === 'acct' ? f.copiedAcct : copied === 'amt' ? f.copiedAmt : ''}</p>
          {copyFail && <p role="alert" className="small">{copyFail}</p>}

          <p className="border-l-2 border-primary pl-4 leading-normal font-medium">{b.warn}</p>
        </section>

        {/* ---------- 3 · tell us ---------- */}
        <section aria-labelledby={uid + 's3'} className="grid content-start gap-7">
          <StepHead n={3} title={b.s3} id={uid + 's3'} />

          <fieldset className="grid">
            <legend className="sr-only">{b.paidLegend}</legend>
            <label className="flex min-h-14 cursor-pointer items-center gap-4 border-b border-border py-3">
              <input type="radio" name={uid + 'paid'} className="dot" checked={g.paid} onChange={() => g.setPaid(true)} />
              {b.paidYes}
            </label>
            <label className="flex min-h-14 cursor-pointer items-center gap-4 border-b border-border py-3">
              <input type="radio" name={uid + 'paid'} className="dot" checked={!g.paid} onChange={() => { g.setPaid(false); setNeedAmount(false) }} />
              {b.paidNo}
            </label>
          </fieldset>

          <div className="grid gap-3">
            <p className="label" id={uid + 'pv'}>{f.preview}</p>
            <p aria-labelledby={uid + 'pv'} className="border-l border-border pl-4 text-[1.0625rem] leading-relaxed whitespace-pre-wrap">{g.message}</p>
          </div>

          <div className="grid gap-4">
            <a href={g.waHref} target="_blank" rel="noopener" className="wa-btn" onClick={onSend}>
              <WhatsAppGlyph /> {g.paid ? b.btnPaid : b.btnAsk}
            </a>
            <p role="status" className={cn('border-l-2 border-[var(--wa)] pl-4 text-[0.9375rem] leading-normal', !sent && 'hidden')}>{sent ? b.sent : ''}</p>
            <p className="small">{f.st3p}</p>
            <p className="small">
              {b.contact} WhatsApp <span className="whitespace-nowrap text-foreground">{WA_DISPLAY}</span> ·{' '}
              <a className="tlink text-foreground" href={'mailto:' + EMAIL}>{EMAIL}</a>
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}

/** Trust, right under the money: three promises, who we work with, and the legal record. */
export function Trust() {
  const { t, lang } = useLang()
  const b = B[lang].give
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const sync = () => {
      if (location.hash === '#transparansi') setOpen(true)
    }
    sync()
    // A second click on the same hash link does not fire hashchange, so listen for the click too.
    const onClick = (e: globalThis.MouseEvent) => {
      if ((e.target as Element | null)?.closest?.('a[href="#transparansi"]')) setOpen(true)
    }
    addEventListener('hashchange', sync)
    document.addEventListener('click', onClick)
    return () => {
      removeEventListener('hashchange', sync)
      document.removeEventListener('click', onClick)
    }
  }, [])
  const rows = t.legal.rows
  const shown = open ? rows : LEGAL_FIRST.map((i) => rows[i])

  return (
    <div className="grid gap-16">
      <ul className="grid gap-x-10 md:grid-cols-3">
        {t.legal.promises.map((p) => (
          <li key={p.t} className="grid content-start gap-1.5 border-t border-border py-5">
            <p className="font-medium">{p.t}</p>
            <p className="small">{p.p}</p>
          </li>
        ))}
      </ul>

      <div id="transparansi" className="grid scroll-mt-24 gap-x-10 gap-y-6 lg:grid-cols-12">
        <div className="grid content-start gap-3 lg:col-span-4">
          <h3 className="label">{b.legal}</h3>
          <p className="small max-w-[40ch]">{t.legal.lead}</p>
        </div>
        <div className="grid gap-5 lg:col-span-8">
          <dl id="legal-rows" className="grid">
            {shown.map(([k, v]) => (
              <div key={k} className="grid gap-x-6 gap-y-1 border-t border-border py-4 sm:grid-cols-[14rem_1fr]">
                <dt className="small">{k}</dt>
                <dd className="break-words">{v}</dd>
              </div>
            ))}
          </dl>
          <button type="button" className="tlink min-h-11 justify-self-start text-[0.9375rem]" aria-expanded={open} aria-controls="legal-rows" onClick={() => setOpen((v) => !v)}>
            {open ? b.legalHide : t.simple.legalFull}
          </button>
        </div>
      </div>

      <div className="grid gap-x-10 gap-y-3 lg:grid-cols-12">
        <h3 className="label lg:col-span-4">{b.partners}</h3>
        <p className="leading-relaxed text-foreground/85 lg:col-span-8">{t.partners.join(' · ')}</p>
      </div>
    </div>
  )
}
