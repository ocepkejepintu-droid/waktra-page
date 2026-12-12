import { useEffect, useRef } from 'react'
import type { MotionValue } from 'motion/react'
import { NOTES } from '@/content'

/** Bar heights from the Lima Nada mark: five notes, five pillars. */
export const BAR_H = [0.8, 1, 0.86, 0.95, 0.82]

export type Geom = {
  /** Content edges, matching the page's `wrap` column. */
  left: number; right: number
  x0: number; x1: number; base: number; maxH: number
  waveY: number; amp: number; lineY: number; wide: boolean
}

export function geometry(w: number, h: number): Geom {
  const pad = w >= 640 ? 24 : 16
  const cw = Math.max(1, Math.min(w, 1216) - pad * 2)
  const left = (w - cw) / 2
  const right = left + cw
  if (w >= 900) return { left, right, x0: left + cw * 0.58, x1: right, base: h * 0.8, maxH: h * 0.5, waveY: h * 0.83, amp: h * 0.045, lineY: h - 2, wide: true }
  // Phones: the words come first, the lights stand on the floor below them.
  return { left, right, x0: left, x1: right, base: h * 0.95, maxH: h * (h < 600 ? 0.13 : h < 650 ? 0.17 : h < 700 ? 0.22 : w >= 640 ? 0.36 : 0.27), waveY: h * 0.88, amp: h * 0.03, lineY: h - 2, wide: false }
}

export function barRect(g: Geom, i: number) {
  const slot = (g.x1 - g.x0) / 5
  const bw = slot * 0.7
  const cx = g.x0 + slot * (i + 0.5)
  return { cx, left: cx - bw / 2, width: bw, slot }
}

type P = { x: number; y: number; vx: number; vy: number; c: number; ax: number; ay: number; bx: number; lx: number; seed: number }

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const inOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2)

/**
 * Canvas particle field with three formations:
 * five columns of light (the five notes) → one wave (one voice) → one flat five-colour line,
 * which lands exactly on the rule that opens the next section.
 * `morph` drives columns → wave, `settle` drives wave → line.
 * `calm` holds the columns still from the start, without the idle breathing.
 */
export function StageField({ morph, settle, reduce, calm = false }: { morph: MotionValue<number>; settle: MotionValue<number>; reduce: boolean; calm?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  // Read through a ref so that changing `calm` does not rebuild the field and replay the rise.
  const still = useRef(calm)
  useEffect(() => { still.current = calm }, [calm])

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let w = 0, h = 0, dpr = 1, g: Geom
    let ps: P[] = []
    let raf = 0
    let visible = true
    let t0 = -1
    let frames = 0, last = 0, slow = 0, thinned = false
    const fine = matchMedia('(pointer: fine)').matches
    const mouse = { x: -9999, y: -9999 }

    const build = () => {
      const r = canvas.getBoundingClientRect()
      w = r.width; h = r.height
      dpr = Math.min(devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      g = geometry(w, h)
      const n = Math.round((w < 640 ? 1200 : w < 900 ? 1600 : 2400) / (thinned ? 2 : 1))
      const span = g.right - g.left
      const old = ps
      ps = Array.from({ length: n }, (_, k) => {
        const c = k % 5
        const { left, width } = barRect(g, c)
        const ax = left + Math.random() * width
        const ay = Math.pow(Math.random(), 1.35) // fraction up the column, denser near the floor; the live level is applied per frame
        const bx = g.left + (k / n) * span
        const lx = g.left + ((c + Math.random()) / 5) * span // the line is sorted by colour, in fifths
        const prev = old[k]
        return { x: prev?.x ?? ax, y: prev?.y ?? g.base, vx: 0, vy: 0, c, ax, ay, bx, lx, seed: Math.random() * Math.PI * 2 }
      })
    }

    const draw = (t: number) => {
      if (t0 < 0) t0 = t
      const e1 = reduce ? 0 : inOut(clamp01(morph.get()))
      const e2 = reduce ? 0 : inOut(clamp01(settle.get()))
      // First moment: the lights rise from the floor.
      const rise = reduce ? 1 : 1 - Math.pow(1 - clamp01((t - t0) / 1300), 3)
      // The breathing fades out within 4.5s of load. After that nothing moves on its own:
      // only scrolling and the pointer move the lights (WCAG 2.2.2).
      const breathe = reduce || still.current ? 0 : clamp01(1 - (t - t0 - 1300) / 3200)
      ctx.clearRect(0, 0, w, h)
      ctx.globalAlpha = reduce ? 1 : clamp01((t - t0) / 450)
      const buckets: number[][] = [[], [], [], [], []]
      const time = t / 1000
      const phase = morph.get() * 6 + settle.get() * 2 // the wave travels with the scroll, not with the clock
      const span = g.right - g.left
      const repel = fine && e2 < 0.5
      for (const q of ps) {
        // Formation A: five columns, each level breathing on its own rhythm.
        const level = BAR_H[q.c] * (0.92 + 0.08 * breathe * Math.sin(time * (1.1 + q.c * 0.23) + q.c * 1.7)) * rise
        const tyA = g.base - q.ay * g.maxH * level
        // Formation B: one wave made from all five voices.
        const xn = (q.bx - g.left) / span
        const tyB = g.waveY + Math.sin(xn * 7 + phase * 1.2 + q.c * 0.6) * g.amp * (0.3 + 0.7 * Math.sin(xn * Math.PI)) + Math.sin(q.seed + phase * 2) * 1.4
        let tx = q.ax + (q.bx - q.ax) * e1
        let ty = tyA + (tyB - tyA) * e1
        // Formation C: the wave comes to rest as one line.
        if (e2 > 0) {
          tx += (q.lx - tx) * e2
          ty += (g.lineY - ty) * e2
        }
        if (reduce) {
          q.x = tx; q.y = ty
        } else {
          q.vx += (tx - q.x) * 0.06
          q.vy += (ty - q.y) * 0.06
          if (repel) {
            const dx = q.x - mouse.x, dy = q.y - mouse.y
            const d2 = dx * dx + dy * dy
            if (d2 < 11000) {
              const f = (1 - d2 / 11000) * 2.2
              const d = Math.sqrt(d2) || 1
              q.vx += (dx / d) * f; q.vy += (dy / d) * f
            }
          }
          q.vx *= 0.8; q.vy *= 0.8
          q.x += q.vx; q.y += q.vy
        }
        buckets[q.c].push(q.x, q.y)
      }
      const s0 = w < 640 ? 1.7 : 2
      const s = s0 + (2 - s0) * e2
      buckets.forEach((b, c) => {
        ctx.fillStyle = NOTES[c]
        ctx.beginPath()
        for (let k = 0; k < b.length; k += 2) ctx.rect(b[k], b[k + 1], s, s)
        ctx.fill()
      })
    }

    const loop = (t: number) => {
      draw(t)
      // Slow device: once the lights have risen, sample 60 frames. If more than half of them
      // took over 24ms (under ~40fps), keep every other particle. Load jank is not sampled.
      if (!thinned && frames < 60 && t - t0 > 1500) {
        if (last && t - last > 24) slow++
        last = t
        if (++frames === 60 && slow > 30) {
          thinned = true
          ps = ps.filter((_, k) => k % 10 < 5)
        }
      }
      if (visible && !reduce) raf = requestAnimationFrame(loop)
    }
    const start = () => {
      cancelAnimationFrame(raf)
      last = 0
      raf = requestAnimationFrame(loop)
    }

    build()
    start()

    // Resizing clears the canvas, so repaint in the same frame.
    const ro = new ResizeObserver(() => { build(); draw(reduce ? 0 : performance.now()) })
    ro.observe(canvas)
    // Run only while the canvas is on screen and the tab is showing; restart only on a change to visible.
    let onScreen = true
    const sync = () => {
      const was = visible
      visible = onScreen && !document.hidden
      if (visible && !was) start()
    }
    const io = new IntersectionObserver(([en]) => { onScreen = en.isIntersecting; sync() })
    io.observe(canvas)
    document.addEventListener('visibilitychange', sync)
    const onMove = (ev: PointerEvent) => {
      if (!visible) return
      const r = canvas.getBoundingClientRect()
      mouse.x = ev.clientX - r.left; mouse.y = ev.clientY - r.top
    }
    const onLeave = () => { mouse.x = mouse.y = -9999 }
    if (fine) {
      window.addEventListener('pointermove', onMove, { passive: true })
      document.documentElement.addEventListener('pointerleave', onLeave)
    }

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect(); io.disconnect()
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [morph, settle, reduce])

  return <canvas ref={ref} className="absolute inset-0 size-full" aria-hidden />
}
