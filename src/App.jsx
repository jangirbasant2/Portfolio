import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { ArrowDown } from 'lucide-react'

const LaptopScene = lazy(() => import('./components/LaptopScene'))
const PhoneScene = lazy(() => import('./components/PhoneScene'))

function clamp01(v) {
  return Math.max(0, Math.min(1, v))
}

export default function App() {
  const scrollTrackRef = useRef(null)
  const progressRef = useRef(0)
  const screenScrollRef = useRef({ progress: 0, isScreenOpen: false, openT: 0, externalSeq: 0 })
  const phoneScrollRef = useRef({ progress: 0, externalSeq: 0 })
  const activeScrollAnimRef = useRef(null)
  const lastInnerSyncedYRef = useRef(-1)
  const lastInnerSyncAtRef = useRef(0)

  // Direct DOM refs so window scroll drives zero React re-renders
  const introOverlayRef = useRef(null)
  const statusLabelRef = useRef(null)
  const pctLabelRef = useRef(null)
  const progressBarRef = useRef(null)
  const lockedStateRef = useRef(false)

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  )

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const onChange = (e) => setIsMobile(e.matches)
    setIsMobile(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Drive 3D laptop (desktop) & 3D smartphone (mobile) scroll phases with ZERO React setState
  useEffect(() => {
    const lockThreshold = isMobile ? 0.24 : 0.2
    const fadeSpan = isMobile ? 0.1 : 0.12
    const lockedLabel = isMobile ? 'PHONE_ACTIVE // SCROLL' : 'WORKSPACE_ACTIVE // SCROLL'

    lockedStateRef.current = null

    const syncHudToDom = (progress) => {
      if (introOverlayRef.current) {
        const overlayOpacity = clamp01(1 - progress / fadeSpan)
        const translateY = progress * -64
        introOverlayRef.current.style.opacity = String(overlayOpacity)
        introOverlayRef.current.style.transform = `translate3d(0, ${translateY}px, 0)`
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress})`
      }

      if (pctLabelRef.current) {
        pctLabelRef.current.textContent = `${Math.round(progress * 100)}%`
      }

      const isLocked = progress >= lockThreshold
      if (isLocked !== lockedStateRef.current) {
        lockedStateRef.current = isLocked
        if (statusLabelRef.current) {
          statusLabelRef.current.textContent = isLocked ? lockedLabel : 'STUDIO_VIEW'
        }
      }
    }

    const updateProgress = () => {
      const el = scrollTrackRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const scrollable = Math.max(1, rect.height - window.innerHeight)
      const progress = clamp01(-rect.top / scrollable)
      progressRef.current = progress

      const curWinY = Math.round(window.scrollY || window.pageYOffset || 0)
      const withinInnerSync =
        lastInnerSyncedYRef.current >= 0 &&
        Math.abs(curWinY - lastInnerSyncedYRef.current) <= 2 &&
        performance.now() - lastInnerSyncAtRef.current < 120

      if (!withinInnerSync) {
        lastInnerSyncedYRef.current = -1
        if (isMobile) {
          phoneScrollRef.current.externalSeq += 1
        } else {
          screenScrollRef.current.externalSeq += 1
        }
      }
      syncHudToDom(progress)
    }

    updateProgress()
    window.addEventListener('scroll', updateProgress, { passive: true })
    window.addEventListener('resize', updateProgress, { passive: true })
    window.visualViewport?.addEventListener('resize', updateProgress, { passive: true })
    return () => {
      window.removeEventListener('scroll', updateProgress)
      window.removeEventListener('resize', updateProgress)
      window.visualViewport?.removeEventListener('resize', updateProgress)
    }
  }, [isMobile])

  const smoothScrollWindowTo = useCallback((targetY, duration = 800) => {
    if (activeScrollAnimRef.current) {
      activeScrollAnimRef.current.cancel()
    }

    const startY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0
    const distance = targetY - startY
    if (Math.abs(distance) < 2) {
      window.scrollTo(0, targetY)
      return
    }

    let cancelled = false
    let rafId = 0
    const startTime = performance.now()

    const cancel = () => {
      if (cancelled) return
      cancelled = true
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('wheel', cancel)
      window.removeEventListener('touchstart', cancel)
      window.removeEventListener('keydown', cancel)
    }

    window.addEventListener('wheel', cancel, { passive: true })
    window.addEventListener('touchstart', cancel, { passive: true })
    window.addEventListener('keydown', cancel, { passive: true })

    const step = (now) => {
      if (cancelled) return
      const elapsed = now - startTime
      const t = clamp01(elapsed / duration)
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
      const nextY = startY + distance * eased
      window.scrollTo(0, nextY)

      if (t < 1) {
        rafId = window.requestAnimationFrame(step)
      } else {
        cancel()
      }
    }

    activeScrollAnimRef.current = { cancel }
    rafId = window.requestAnimationFrame(step)
  }, [])

  const handleScrollToScreenRatio = useCallback(
    (ratio) => {
      const el = scrollTrackRef.current
      if (!el) return
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight)
      const targetPct = 0.2 + 0.8 * clamp01(ratio)
      smoothScrollWindowTo(el.offsetTop + targetPct * scrollable, 620)
    },
    [smoothScrollWindowTo],
  )

  const handleScrollToPhoneRatio = useCallback(
    (ratio) => {
      const el = scrollTrackRef.current
      if (!el) return
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight)
      const targetPct = 0.24 + 0.76 * clamp01(ratio)
      smoothScrollWindowTo(el.offsetTop + targetPct * scrollable, 650)
    },
    [smoothScrollWindowTo],
  )

  const handleScrollToWindowTop = useCallback(() => {
    smoothScrollWindowTo(0, 950)
  }, [smoothScrollWindowTo])

  const handleSyncInnerProgressToWindow = useCallback(
    (ratio) => {
      const el = scrollTrackRef.current
      if (!el) return
      const threshold = isMobile ? 0.24 : 0.2
      const targetPct = threshold + (1 - threshold) * clamp01(ratio)
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight)
      const targetY = Math.round(el.offsetTop + targetPct * scrollable)
      progressRef.current = targetPct
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${targetPct})`
      }
      if (pctLabelRef.current) {
        pctLabelRef.current.textContent = `${Math.round(targetPct * 100)}%`
      }
      if (Math.abs((window.scrollY || 0) - targetY) >= 1) {
        lastInnerSyncedYRef.current = targetY
        lastInnerSyncAtRef.current = performance.now()
        window.scrollTo(0, targetY)
      }
    },
    [isMobile],
  )

  useEffect(() => {
    return () => {
      activeScrollAnimRef.current?.cancel()
    }
  }, [])

  if (isMobile) {
    return (
      <div className="min-h-screen bg-[#0B0B0C] text-white">
        <section ref={scrollTrackRef} className="relative h-[480dvh] w-full touch-pan-y">
          <div className="sticky top-0 h-dvh w-full touch-pan-y overflow-clip bg-[#0B0B0C]">
            {/* Persistent 3D Smartphone Canvas */}
            <div className="absolute inset-0">
              <Suspense fallback={null}>
                <PhoneScene
                  progressRef={progressRef}
                  phoneScrollRef={phoneScrollRef}
                  onScrollToScreenRatio={handleScrollToPhoneRatio}
                  onScrollToWindowTop={handleScrollToWindowTop}
                  onSyncInnerProgress={handleSyncInnerProgressToWindow}
                />
              </Suspense>
            </div>

            {/* 0% Rear-Phone Minimal Intro Overlay (mutated via refs for zero re-renders) */}
            <div
              ref={introOverlayRef}
              className="pointer-events-none absolute inset-0 z-30 flex flex-col justify-between px-5 py-6 will-change-transform"
            >
              <div className="flex items-center justify-between border-b border-[#1F1F22] pb-4">
                <span className="font-mono text-[10px] tracking-[0.2em] text-white/70 uppercase">
                  PORTFOLIO // 2026
                </span>
                <span className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] text-[#C6F432] uppercase">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C6F432]" />
                  MECH_ENG &bull; AI
                </span>
              </div>

              <div className="flex flex-col items-center justify-end gap-2.5 pb-6 text-center">
                <h1 className="font-display text-3xl font-bold tracking-[0.08em] text-white uppercase">
                  BASANT JANGIR
                </h1>
                <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.22em] text-white/65 uppercase">
                  <span>Scroll to Flip</span>
                  <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#C6F432]" />
                </div>
              </div>
            </div>

            {/* Subtle Persistent Mobile Studio Progress Rail */}
            <div className="pointer-events-none absolute right-0 bottom-0 left-0 z-30 flex items-center justify-between px-4 pb-2.5">
              <span
                ref={statusLabelRef}
                className="font-mono text-[10px] tracking-[0.18em] text-white/35 uppercase"
              >
                STUDIO_VIEW
              </span>
              <span
                ref={pctLabelRef}
                className="font-mono text-[10px] tracking-[0.18em] text-[#C6F432]/80"
              >
                0%
              </span>
            </div>

            <div className="pointer-events-none absolute right-0 bottom-0 left-0 z-30 h-[2px] bg-[#1F1F22]">
              <div
                ref={progressBarRef}
                className="h-full w-full origin-left bg-[#C6F432] will-change-transform"
                style={{ transform: 'scaleX(0)' }}
              />
            </div>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-white">
      <section ref={scrollTrackRef} className="relative h-[460vh] w-full">
        <div className="sticky top-0 h-screen w-full overflow-clip bg-[#0B0B0C]">
          {/* Persistent 3D Laptop Canvas */}
          <div className="absolute inset-0">
            <Suspense fallback={null}>
              <LaptopScene
                progressRef={progressRef}
                screenScrollRef={screenScrollRef}
                onScrollToScreenRatio={handleScrollToScreenRatio}
                onScrollToWindowTop={handleScrollToWindowTop}
                onSyncInnerProgress={handleSyncInnerProgressToWindow}
              />
            </Suspense>
          </div>

          {/* 0% Closed-Laptop Minimal Intro Overlay (mutated via refs for zero re-renders) */}
          <div
            ref={introOverlayRef}
            className="pointer-events-none absolute inset-0 z-30 flex flex-col justify-between px-10 py-8 will-change-transform md:px-14 md:py-10"
          >
            <div className="flex items-center justify-between border-b border-[#1F1F22] pb-5">
              <span className="font-mono text-xs tracking-[0.22em] text-white/70 uppercase">
                PORTFOLIO // 2026
              </span>
              <span className="flex items-center gap-2 font-mono text-xs tracking-[0.18em] text-[#C6F432] uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C6F432]" />
                MECH_ENG &bull; TECH_BUILDER
              </span>
            </div>

            <div className="flex flex-col items-center justify-end gap-3 pb-2 text-center">
              <h1 className="font-display text-4xl font-bold tracking-[0.08em] text-white uppercase sm:text-5xl md:text-6xl">
                BASANT JANGIR
              </h1>
              <div className="flex items-center gap-2.5 font-mono text-xs tracking-[0.24em] text-white/65 uppercase">
                <span>Scroll to Open</span>
                <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#C6F432]" />
              </div>
            </div>
          </div>

          {/* Subtle Persistent Studio Progress Rail */}
          <div className="pointer-events-none absolute right-0 bottom-0 left-0 z-30 flex items-center justify-between px-6 pb-2.5">
            <span
              ref={statusLabelRef}
              className="font-mono text-[10px] tracking-[0.2em] text-white/35 uppercase"
            >
              STUDIO_VIEW
            </span>
            <span
              ref={pctLabelRef}
              className="font-mono text-[10px] tracking-[0.2em] text-[#C6F432]/80"
            >
              0%
            </span>
          </div>

          <div className="pointer-events-none absolute right-0 bottom-0 left-0 z-30 h-[2px] bg-[#1F1F22]">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left bg-[#C6F432] will-change-transform"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>
        </div>
      </section>
    </div>
  )
}
