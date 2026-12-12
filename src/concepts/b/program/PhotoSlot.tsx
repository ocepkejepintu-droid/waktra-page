import type { Photo } from './types'

/** A photo, or until one is chosen, a clearly empty frame of the same size. */
export function PhotoSlot({ p, empty }: { p: Photo; empty: string }) {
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
