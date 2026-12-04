import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Button from '../ui/Button'
import Modal from '../ui/Modal'

const SLIDE_INTERVAL_MS = 4000
const SLIDE_DURATION_MS = 700 // keep in sync with duration-700 below
const MAX_VISIBLE = 3 // posters on screen at once on large screens (2 on tablets, 1 on phones)

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// Auto-sliding strip of announcement posters. Clicking a poster opens it full size.
// posters = [{ id, title, faculty, image }]
export default function PosterGallery({ posters }) {
  const count = posters.length
  const [index, setIndex] = useState(0) // first visible slide
  const [animate, setAnimate] = useState(true)
  const [paused, setPaused] = useState(false)
  const [hidden, setHidden] = useState(() => typeof document !== 'undefined' && document.hidden)
  const [viewerIndex, setViewerIndex] = useState(null) // poster open in the full-size viewer
  const [reduceMotion] = useState(prefersReducedMotion)

  // The first posters are repeated at the end so the loop can wrap around without a visible jump
  const canSlide = count > 1
  const slides = canSlide
    ? [...posters, ...Array.from({ length: MAX_VISIBLE }, (_, k) => posters[k % count])]
    : posters

  // Stop sliding while the browser tab is in the background
  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  // Advance one poster every few seconds
  useEffect(() => {
    if (!canSlide || paused || hidden || reduceMotion || viewerIndex !== null) return
    const timer = setInterval(() => {
      setAnimate(true)
      setIndex((i) => Math.min(i + 1, count))
    }, SLIDE_INTERVAL_MS)
    return () => clearInterval(timer)
  }, [canSlide, paused, hidden, reduceMotion, viewerIndex, count])

  // After sliding onto the repeated copies, jump back to the real first poster without animation.
  // (A timer instead of onTransitionEnd: that event also bubbles up from the posters' hover effects.)
  useEffect(() => {
    if (index < count) return
    const timer = setTimeout(() => {
      setAnimate(false)
      setIndex(0)
    }, SLIDE_DURATION_MS + 50)
    return () => clearTimeout(timer)
  }, [index, count])

  const step = useCallback((delta) => setViewerIndex((i) => (i + delta + count) % count), [count])

  // ← / → switch posters while the viewer is open
  useEffect(() => {
    if (viewerIndex === null) return
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') step(-1)
      if (e.key === 'ArrowRight') step(1)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [viewerIndex, step])

  if (count === 0) return null
  const open = viewerIndex === null ? null : posters[viewerIndex]

  return (
    <>
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Announcement posters"
        className="overflow-hidden"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        {/* --slide = width of one poster as a share of the strip (translate % is relative to the strip) */}
        <div
          className={`flex [--slide:100%] sm:[--slide:50%] lg:[--slide:33.3333%] ${animate ? 'transition-transform duration-700 ease-in-out' : ''}`}
          style={{ transform: `translateX(calc(var(--slide) * ${-index}))` }}
        >
          {slides.map((poster, i) => {
            const isCopy = i >= count
            return (
              <div key={`${poster.id}-${i}`} className="shrink-0 basis-full px-2 sm:basis-1/2 lg:basis-1/3" aria-hidden={isCopy || undefined}>
                <button
                  type="button"
                  tabIndex={isCopy ? -1 : undefined}
                  onClick={() => setViewerIndex(i % count)}
                  aria-label={`Open poster: ${poster.title} – ${poster.faculty}`}
                  className="block w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50 transition hover:border-slate-300"
                >
                  <img
                    src={poster.image}
                    alt={isCopy ? '' : poster.title}
                    className="aspect-[1049/1500] w-full object-contain"
                    draggable={false}
                  />
                </button>
              </div>
            )
          })}
        </div>
      </div>

      {/* Full-size viewer */}
      <Modal
        open={Boolean(open)}
        onClose={() => setViewerIndex(null)}
        size="lg"
        title={open?.title}
        subtitle={open?.faculty}
        footer={
          <div className="flex w-full items-center justify-between gap-3">
            <Button variant="secondary" icon={ChevronLeft} onClick={() => step(-1)}>
              Previous
            </Button>
            <span className="text-sm text-slate-500">
              {viewerIndex + 1} / {count}
            </span>
            <Button variant="secondary" onClick={() => step(1)}>
              Next <ChevronRight className="size-4" />
            </Button>
          </div>
        }
      >
        {open && <img src={open.image} alt={open.title} className="mx-auto max-h-[65vh] w-auto object-contain" />}
      </Modal>
    </>
  )
}
