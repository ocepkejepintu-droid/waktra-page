// The shape of a programme page (Swararaba, Panggung Pertunjukan, Komunitas).
// A page is a hero, a list of blocks and a closing ask. To add a section, add a block to the page's copy file.
import type { Lang, PurposeKey } from '@/content'

export type Ground = 'night' | 'day'

/** One photo. Leave `src` empty and the page shows an empty photo space with the caption. */
export type Photo = { src?: string; alt: string; caption: string }

export type Block =
  /** A heading with one or more paragraphs beside it. */
  | { kind: 'text'; ground: Ground; label: string; title: string; paras: string[] }
  /** Numbered cards, such as the four Swararaba teaching tools. */
  | { kind: 'cards'; ground: Ground; label: string; title: string; lead?: string; items: { t: string; p: string }[] }
  /** One quiet boxed note. */
  | { kind: 'note'; ground: Ground; label: string; title: string; p: string }
  /** Rows with a time or a short label on the left, such as training stages. */
  | { kind: 'steps'; ground: Ground; label: string; title: string; steps: { when: string; t: string; p: string }[]; foot?: string }
  /** A list of names, such as events, venues or groups. */
  | { kind: 'names'; ground: Ground; label: string; title: string; lead?: string; items: string[] }
  /** Photo spaces, two side by side. */
  | { kind: 'photos'; ground: Ground; label: string; empty: string; items: Photo[] }

export type ProgramPage = {
  /** Browser tab title. */
  title: string
  back: string
  hero: { label: string; title: string; lead: string; logo?: { src: string; alt: string; /** Sets the logo on a light card, for a logo drawn in dark colours. */ panel?: boolean } }
  blocks: Block[]
  support: { label: string; title: string; lead: string; cta: string; wa: string; waMsg: string; purpose: PurposeKey }
}

export type ProgramCopy = Record<Lang, ProgramPage>
