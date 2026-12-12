import { useEffect, useId, useRef, useState, type ChangeEvent, type ClipboardEvent, type MouseEvent, type ReactNode } from 'react'
import { ACCOUNT, EMAIL, WA_DISPLAY, WA_NUMBER, type PurposeKey } from '@/content'
import { useLang } from '@/shared/i18n'
import { fmt, useGive } from '@/shared/give'
import { RollingNumber } from '@/shared/sections'
import { B } from './copy'
import { useMessage } from './message'
import { markSent, useSent } from './sent'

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

/** A step heading. It can take focus (never by Tab), so a jump to the form has somewhere to land. */
function StepHead({ n, step, title, id }: { n: number; step: string; title: string; id: string }) {
  return (
    <h3 id={id} tabIndex={-1} className="flex scroll-mt-24 items-baseline gap-4 border-t border-border pt-5 outline-none">
      <span className="font-display text-[1.625rem] leading-none font-light text-muted-foreground tabular-nums" aria-hidden>{n}</span>
      <span className="text-[1.3125rem] leading-snug font-medium">
        <span className="sr-only">{step} {n}: </span>
        {title}
      </span>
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
  const msg = useMessage()
  const sent = useSent()
  const uid = useId()
  const [choosing, setChoosing] = useState(false)
  const [needAmount, setNeedAmount] = useState(false)
  // Keeps step 3's own amount field in place once the donor is in it; otherwise it would vanish at the first digit.
  const [askHere, setAskHere] = useState(false)
  const [copied, setCopied] = useState<'' | 'acct' | 'amt'>('')
  const [copyFail, setCopyFail] = useState<'' | 'acct' | 'amt'>('')
  const timer = useRef(0)
  const list = useRef<HTMLFieldSetElement>(null)
  // The donor asked for a one-time gift. Kakak Asuh is always monthly, so this brings their choice back after it.
  const once = useRef(false)
  // Digits typed since a dot or comma at the end of the amount; -1 when there is none.
  const sep = useRef(-1)
  useEffect(() => () => clearTimeout(timer.current), [])
  // An ask from elsewhere on the page closes the purpose list; the chosen purpose then shows as one line.
  useEffect(() => {
    const close = () => setChoosing(false)
    addEventListener('waktra-b-ask', close)
    return () => removeEventListener('waktra-b-ask', close)
  }, [])
  useEffect(() => {
    if (g.amount) setNeedAmount(false)
  }, [g.amount])

  const kakak = g.purpose === 'kakakasuh'
  const { setMonthly } = g
  // An effect, not a click handler, because the programme buttons elsewhere on the page change the purpose too.
  useEffect(() => {
    if (!kakak && once.current) setMonthly(false)
  }, [kakak, setMonthly])
  // A one-time choice brought back after a reload counts as asked for, too.
  useEffect(() => {
    if (!kakak && !g.monthly) once.current = true
  }, [kakak, g.monthly])
  const current = b.purposes[g.purpose]
  const raw = g.amount ? fmt(g.amount, lang) : ''
  const preset = (p: number) => (p >= 1e6 ? fmt(p / 1e6, lang) + (lang === 'en' ? 'm' : ' jt') : fmt(p / 1000, lang) + (lang === 'en' ? 'k' : ' rb'))

  const setFreq = (monthly: boolean) => {
    once.current = !monthly
    setMonthly(monthly)
  }
  const openList = () => {
    setChoosing(true)
    // Once the list is on screen, move to the selected option, so keyboard and screen reader carry on from there.
    requestAnimationFrame(() => list.current?.querySelector<HTMLInputElement>('input:checked')?.focus())
  }

  // Ten digits at most, so the largest amount (Rp 9.999.999.999) still fits the field. Anything longer is not taken.
  const toAmount = (v: string) => {
    const d = v.replace(/\D/g, '').replace(/^0+/, '')
    return d.length > 10 ? g.amount : parseInt(d, 10) || 0
  }

  const onAmount = (e: ChangeEvent<HTMLInputElement>) => {
    const el = e.target
    const at = el.selectionStart ?? el.value.length
    let left = el.value.slice(0, at).replace(/\D/g, '')
    let right = el.value.slice(at).replace(/\D/g, '')
    // Backspace or Delete on a thousands separator removes no digit: take the digit next to it instead.
    if (left + right === String(g.amount)) {
      const kind = (e.nativeEvent as InputEvent).inputType
      if (kind === 'deleteContentBackward') left = left.slice(0, -1)
      if (kind === 'deleteContentForward') right = right.slice(1)
    }
    const n = toAmount(left + right)
    const ev = e.nativeEvent as InputEvent
    const typed = ev.inputType === 'insertText' && !right
    if (typed && (ev.data === ',' || ev.data === '.')) sep.current = 0
    else if (typed && /^\d$/.test(ev.data ?? '') && sep.current >= 0) {
      // A digit refused at the ten-digit limit does not count.
      if (n !== g.amount) sep.current = sep.current === 2 ? -1 : sep.current + 1
    } else sep.current = -1
    g.setAmount(n)
    // Re-formatting sends the caret to the end. When it was elsewhere, write the new text now and put the caret back,
    // counted in digits to its right because separators move. React then finds the field up to date and leaves it alone.
    // Done here, not a frame later, so a quick second keystroke still lands at the caret.
    if (right) {
      el.value = n ? fmt(n, lang) : ''
      let i = el.value.length
      for (let k = right.length; k > 0 && i > 0; i--) if (/\d/.test(el.value[i - 1])) k--
      el.setSelectionRange(i, i)
    }
  }
  // A pasted "1.500.000,00" or "250,000.00 IDR" must not turn its cents into two more digits.
  // Cents are one or two digits after a dot or comma; a thousands group always has three.
  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const text = e.clipboardData.getData('text')
    // Text with no digits is not an amount: keep what is there.
    if (!/\d/.test(text)) return
    sep.current = -1
    g.setAmount(toAmount(text.replace(/[.,]\d{1,2}(?!\d)/, '')))
  }
  // Step 1's amount field and the one step 3 shows while the amount is missing are the same field twice.
  const amountInput = {
    inputMode: 'numeric' as const,
    autoComplete: 'off',
    placeholder: '0',
    value: raw,
    onChange: onAmount,
    onPaste,
    // "250000,00" typed in full: one or two digits after the separator are cents, three are a thousands group.
    onBlur: () => {
      if (sep.current > 0) g.setAmount(Math.floor(g.amount / 10 ** sep.current))
      sep.current = -1
    },
    className: 'font-display w-0 min-w-0 flex-1 bg-transparent py-2 text-[clamp(1.5rem,7vw,2.5rem)] leading-tight font-light tracking-[-0.02em] tabular-nums placeholder:font-sans placeholder:font-normal placeholder:text-muted-foreground/80 max-[359px]:py-2.5 max-[359px]:text-[1.3125rem] lg:text-[clamp(1.625rem,2.5vw,2.25rem)]',
  }

  const copy = async (what: 'acct' | 'amt', text: string) => {
    let ok = false
    try {
      await navigator.clipboard.writeText(text)
      ok = true
    } catch {
      // Inside an embedding frame the Clipboard API is blocked, but the old copy command still works there.
      const prev = document.activeElement as HTMLElement | null
      const ta = document.createElement('textarea')
      ta.value = text
      ta.readOnly = true
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0'
      document.body.append(ta)
      ta.select()
      try {
        ok = document.execCommand('copy')
      } catch {
        // Leave ok false: the line below the buttons then asks the donor to copy by hand.
      }
      ta.remove()
      prev?.focus()
    }
    clearTimeout(timer.current)
    setCopied(ok ? what : '')
    setCopyFail(ok ? '' : what)
    if (ok) timer.current = window.setTimeout(() => setCopied(''), 2200)
  }

  const onSend = (e: MouseEvent<HTMLAnchorElement>) => {
    // "I have transferred" needs the amount. Ask for it right here instead of sending half a sentence.
    if (g.paid && !g.amount) {
      e.preventDefault()
      setNeedAmount(true)
      document.getElementById('amountPaid')?.focus()
      return
    }
    markSent(msg.text)
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-16 lg:grid-cols-12">
      {/* ---------- 1 · choose ---------- */}
      {/* Sticky only on screens tall enough to show the whole column; on shorter ones it scrolls with the page. */}
      <section aria-labelledby="langkah-1" className="grid content-start gap-9 lg:col-span-5 lg:self-start">
        <StepHead n={1} step={b.step} title={b.s1} id="langkah-1" />

        <Group label={f.purpose}>
          {!choosing && (
            <div className="grid gap-1.5">
              <p className="text-[1.3125rem] leading-snug">{current.t}</p>
              <p className="small">{current.p}</p>
            </div>
          )}
          {choosing && (
            <fieldset ref={list} className="grid">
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
          <button type="button" id="ganti-tujuan" className="tlink min-h-11 justify-self-start text-[0.9375rem]" aria-expanded={choosing} onClick={() => (choosing ? setChoosing(false) : openList())}>
            {choosing ? b.done : b.change}
          </button>
        </Group>

        {/* Kakak Asuh is always monthly, so there is nothing to choose: its one line sits under the amount instead. */}
        {!kakak && (
          <Group label={f.freq}>
            <div className="seg" role="radiogroup" aria-label={f.freq}>
              <label>
                <input type="radio" name={uid + 'freq'} className="sr-only" checked={g.monthly} onChange={() => setFreq(true)} />
                {f.monthly}
              </label>
              <label>
                <input type="radio" name={uid + 'freq'} className="sr-only" checked={!g.monthly} onChange={() => setFreq(false)} />
                {f.once}
              </label>
            </div>
            {g.monthly && <p className="small">{b.monthlyNote}</p>}
          </Group>
        )}

        <Group label={f.amount} htmlFor="amount">
          <div className="money">
            <span className="text-lg text-muted-foreground" aria-hidden>Rp</span>
            <input id="amount" {...amountInput} aria-describedby={`${uid}words ${uid}hint`} />
            {g.monthly && <span className="text-[0.9375rem] whitespace-nowrap text-muted-foreground">{b.perMonth}</span>}
          </div>
          <div className="grid grid-cols-4 gap-2 sm:flex sm:flex-wrap">
            {f.presets.map((p) => (
              <button key={p} type="button" className="chip max-sm:px-0" aria-pressed={g.amount === p} aria-label={`${preset(p)}, Rp ${fmt(p, lang)}`} onClick={() => g.setAmount(p)}>
                {preset(p)}
              </button>
            ))}
          </div>
          {/* Always on the page, with its line kept free, so the amount in words is read out and nothing below jumps. */}
          <p id={uid + 'words'} aria-live="polite" className="small min-h-[1.45rem]">{g.words}</p>
          {/* "May be left empty" would contradict step 3 while it is asking for the amount. */}
          {!needAmount && <p id={uid + 'hint'} className="small">{b.amountHint}</p>}
          {kakak && (
            <p className="small">
              {b.kakakMonthly} {b.monthlyNote} {b.kakakFreqA}
              <button type="button" className="tlink -my-3 py-3 text-foreground" onClick={() => { setFreq(false); g.setPurpose('umum'); openList() }}>
                {b.kakakFreqLink}
              </button>
              .
            </p>
          )}
        </Group>

        <Group label={f.name} htmlFor="donorName">
          <input id="donorName" className="field" autoComplete="name" placeholder={f.namePh} value={g.name} onChange={(e) => g.setName(e.target.value)} />
        </Group>
      </section>

      <div className="grid content-start gap-16 lg:col-span-6 lg:col-start-7">
        {/* ---------- 2 · transfer ---------- */}
        <section aria-labelledby="transfer" className="grid content-start gap-7">
          <StepHead n={2} step={b.step} title={b.s2} id="transfer" />

          <div className="grid gap-2">
            <p className="label">Bank Mandiri · {b.acct}</p>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
              {/* Grouped 4-4-5 with margins, not spaces, so selecting it copies the plain digits. Screen readers get one digit at a time. */}
              <p className="font-display text-[clamp(1.5rem,6.6vw,2.25rem)] leading-tight font-light tracking-[0.01em] tabular-nums">
                <span aria-hidden>
                  {[ACCOUNT.slice(0, 4), ACCOUNT.slice(4, 8), ACCOUNT.slice(8)].map((s, i) => (
                    <span key={i} className={i < 2 ? 'mr-[0.3em]' : undefined}>{s}</span>
                  ))}
                </span>
                <span className="sr-only select-none">{ACCOUNT.split('').join(' ')}</span>
              </p>
              <button type="button" className="chip grid place-items-center" onClick={() => copy('acct', ACCOUNT)}>
                {/* Both labels share one cell, so the button keeps its width when it confirms. */}
                <span className={'col-start-1 row-start-1' + (copied === 'acct' ? ' invisible' : '')}>{f.copyAcct}</span>
                <span className={'col-start-1 row-start-1' + (copied === 'acct' ? '' : ' invisible')}>{b.copied}</span>
              </button>
            </div>
          </div>

          <div className="grid gap-1.5">
            <p className="label">{b.holderLabel}</p>
            <p className="leading-snug font-medium">{b.holder}</p>
            {/* The decree and registration numbers stay whole while they fit, and break only when the line cannot hold them. One per line. */}
            <p className="small">
              {t.legal.rows[2][0]}: <span className="inline-block max-w-full [overflow-wrap:anywhere]">{t.legal.rows[2][1]}</span>
              <br />
              <span className="inline-block max-w-full [overflow-wrap:anywhere]">{t.legal.rows[3].join(' ')}</span>
            </p>
            <p className="small">{b.relation}</p>
          </div>

          <div className="grid justify-items-start gap-3 border-t border-border pt-5">
            <div className="grid gap-1.5">
              <p className="label">{f.slipAmt}</p>
              <p className="font-display text-[1.5rem] leading-tight font-light">
                {g.amount ? <>Rp <RollingNumber value={g.amount} format={(n) => fmt(n, lang)} /></> : <span className="font-sans text-[1.125rem] text-muted-foreground">{f.yourChoice}</span>}
              </p>
            </div>
            {g.amount > 0 && (
              <button type="button" className="chip grid place-items-center" onClick={() => copy('amt', String(g.amount))}>
                {/* Both labels share one cell, so the button keeps its width when it confirms. */}
                <span className={'col-start-1 row-start-1' + (copied === 'amt' ? ' invisible' : '')}>{f.copyAmt}</span>
                <span className={'col-start-1 row-start-1' + (copied === 'amt' ? '' : ' invisible')}>{b.copied}</span>
              </button>
            )}
          </div>
          <p role="status" className="sr-only">{copied === 'acct' ? f.copiedAcct : copied === 'amt' ? f.copiedAmt : ''}</p>
          {copyFail && (copyFail === 'acct' || g.amount > 0) && <p role="alert" className="small">{f.copyFail} {copyFail === 'acct' ? ACCOUNT : g.amount}</p>}

          <p className="border-l-2 border-[var(--mark)] pl-4 leading-normal font-medium text-balance">{b.warn}</p>
          {/* Wide screens: step 3 starts below the fold, so say it exists and go there. */}
          <button
            type="button"
            className="tlink min-h-11 justify-self-start text-left text-[0.9375rem] max-lg:hidden"
            onClick={() => {
              g.setPaid(true)
              const h = document.getElementById(uid + 's3')
              h?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
              setTimeout(() => h?.focus({ preventScroll: true }), 600)
            }}
          >
            {/* If it must wrap, it wraps after the question, not before the last word. */}
            {b.toStep3.split('? ').flatMap((part, i, all) => [<span key={i} className="whitespace-nowrap">{part}{i < all.length - 1 ? '?' : ''}</span>, ' '])}
          </button>
          <p className="small">{b.abroad}</p>
        </section>
      </div>

      {/* ---------- 3 · tell us ---------- */}
      {/* On wide screens it runs under both columns, so neither column is left half empty. */}
      <section aria-labelledby={uid + 's3'} className="grid content-start gap-x-10 gap-y-7 lg:col-span-12 lg:grid-cols-12">
        <div className="lg:col-span-12"><StepHead n={3} step={b.step} title={b.s3} id={uid + 's3'} /></div>

        <div className="grid content-start gap-7 lg:col-span-5">
          <fieldset className="grid">
            <legend className="sr-only">{b.paidLegend}</legend>
            <label className="flex min-h-14 cursor-pointer items-center gap-4 border-b border-border py-3">
              <input type="radio" name={uid + 'paid'} className="dot" checked={g.paid} onChange={() => g.setPaid(true)} />
              {b.paidYes}
            </label>
            <label className="flex min-h-14 cursor-pointer items-center gap-4 border-b border-border py-3">
              <input type="radio" name={uid + 'paid'} className="dot" checked={!g.paid} onChange={() => { g.setPaid(false); setNeedAmount(false); setAskHere(false) }} />
              {b.paidNo}
            </label>
          </fieldset>

          {/* A transfer is reported but the amount is unknown: ask here, not back up in step 1. */}
          {g.paid && (askHere || !g.amount) && (
            <Group label={b.paidAmount} htmlFor="amountPaid">
              <div className="money">
                <span className="text-lg text-muted-foreground" aria-hidden>Rp</span>
                <input id="amountPaid" {...amountInput} onFocus={() => setAskHere(true)} aria-describedby={needAmount ? uid + 'err' : undefined} aria-invalid={needAmount || undefined} />
              </div>
              {needAmount && <p id={uid + 'err'} role="alert" className="border-l-2 border-[var(--mark)] pl-3 text-[0.9375rem]">{b.needAmount}</p>}
            </Group>
          )}
        </div>

        <div className="grid content-start gap-7 lg:col-span-6 lg:col-start-7">
          {/* No preview of "I have transferred" until it can name the amount. */}
          {(!g.paid || g.amount > 0) && (
            <div className="grid gap-3">
              <p className="label" id={uid + 'pv'}>{f.preview}</p>
              <p aria-labelledby={uid + 'pv'} className="border-l border-border pl-4 text-[1.0625rem] leading-relaxed [overflow-wrap:anywhere] whitespace-pre-wrap">{msg.text.replaceAll('Kakak Asuh', 'Kakak\u00A0Asuh')}</p>
            </div>
          )}

          <div className="grid gap-4">
            <div>
              {/* A middle click opens the link too, so it goes through the same check. */}
              <a href={msg.href} target="_blank" rel="noopener" className="wa-btn" onClick={onSend} onAuxClick={(e) => e.button === 1 && onSend(e)}>
                <WhatsAppGlyph /> {g.paid ? b.btnPaid : b.btnAsk}
              </a>
              {/* The status line is always on the page, so screen readers announce the note when it appears. */}
              <p role="status">
                {sent && <span className="mt-4 block border-l-2 border-[var(--wa)] pl-4 text-[0.9375rem] leading-normal">{b.sent}</span>}
              </p>
            </div>
            {!sent && <p className="small">{f.st3p}</p>}
            <p className="small">{b.contact}</p>
            <p className="small -mt-3 flex flex-wrap gap-x-6">
              <a className="tlink inline-flex min-h-11 items-center text-foreground" href={'https://wa.me/' + WA_NUMBER} target="_blank" rel="noopener">WhatsApp {WA_DISPLAY}</a>
              <a className="tlink inline-flex min-h-11 items-center text-foreground" href={'mailto:' + EMAIL}>{EMAIL}</a>
            </p>
          </div>
        </div>
      </section>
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
                <dd className="break-words text-balance max-[339px]:text-[0.9375rem]">{lang === 'en' ? v.replace(' a.n. ', ', in the name of ') : v}</dd>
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
        <p className="leading-relaxed text-foreground/85 lg:col-span-8">
          {t.partners.flatMap((name, i, all) => [<span key={name} className="lg:inline-block lg:max-w-full">{name}{i < all.length - 1 ? '\u00A0·' : ''}</span>, ' '])}
        </p>
      </div>
    </div>
  )
}
