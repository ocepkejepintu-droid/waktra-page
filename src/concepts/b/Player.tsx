import { useEffect, useRef, useSyncExternalStore } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useLang } from '@/shared/i18n'
import { EASE } from '@/shared/sections'
import { B } from './copy'
import surya from './covers/surya.webp'
import bungaku from './covers/bungaku.webp'

/*
 * Songs that are on Spotify, by their title in the song list. The value is Spotify's own path
 * (album/… or track/…), given by the foundation. A song without an entry shows no play button.
 */
export const SPOTIFY: Record<string, string> = {
  'Sang Surya': 'album/7BDCRT9jIFZWEkXnnOGWXP',
  'Bungaku yang Cantik': 'track/1183W5ZAqaMmt9cB6K8QCj',
}

// The real covers of the songs on Spotify, taken from Spotify at 640 px.
export const COVERS: Record<string, string> = {
  'Sang Surya': surya,
  'Bungaku yang Cantik': bungaku,
}

// The song playing now. It lives outside React so the song grid, the player and the floating ask read one value.
let playing = ''
const subs = new Set<() => void>()
const subscribe = (f: () => void) => {
  subs.add(f)
  return () => {
    subs.delete(f)
  }
}
export const play = (title: string) => {
  playing = title
  subs.forEach((f) => f())
}
export const usePlaying = () => useSyncExternalStore(subscribe, () => playing)

export function PlayGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className={className}>
      <path d="M5 3.2v9.6L13 8z" fill="currentColor" />
    </svg>
  )
}

/**
 * One player for the whole page, docked at the bottom of the screen, so the song keeps playing
 * while the visitor reads on. It is Spotify's own player: Spotify plays the song and counts the stream.
 * Nothing is loaded from Spotify until a visitor asks for a song.
 */
export function Player() {
  const { lang } = useLang()
  const p = B[lang].player
  const title = usePlaying()
  const reduce = useReducedMotion()
  const close = useRef<HTMLButtonElement>(null)
  const id = SPOTIFY[title]
  useEffect(() => {
    if (!title) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && play('')
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [title])
  return (
    <AnimatePresence>
      {id && (
        <motion.section
          key="player"
          aria-label={p.label}
          className="night fixed inset-x-3 bottom-3 z-50 grid gap-2 rounded-2xl bg-background p-3 text-foreground shadow-[0_0_0_1px_rgb(255_236_214/0.14),0_24px_60px_-12px_rgb(0_0_0/0.7)] sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[23rem]"
          style={{ marginBottom: 'env(safe-area-inset-bottom, 0px)' }}
          initial={reduce ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.35, ease: EASE }}
        >
          <div className="flex items-center justify-between gap-3 pl-1">
            <p className="min-w-0 truncate text-[0.875rem]" aria-live="polite">
              <span className="text-muted-foreground">{p.now} · </span>
              {title}
            </p>
            <div className="flex shrink-0 items-center">
              <a className="tlink inline-flex min-h-11 items-center px-2 text-[0.8125rem] text-muted-foreground hover:text-foreground" href={'https://open.spotify.com/' + id} target="_blank" rel="noopener">
                {p.open}
              </a>
              <button ref={close} type="button" aria-label={p.close} className="grid size-11 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground" onClick={() => play('')}>
                <svg viewBox="0 0 16 16" aria-hidden className="size-4"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" strokeWidth="1.5" /></svg>
              </button>
            </div>
          </div>
          <iframe
            key={id}
            title={`${p.label}: ${title}`}
            src={`https://open.spotify.com/embed/${id}?utm_source=generator&theme=0`}
            className="block h-[80px] w-full rounded-xl border-0 bg-black/20"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          />
        </motion.section>
      )}
    </AnimatePresence>
  )
}
