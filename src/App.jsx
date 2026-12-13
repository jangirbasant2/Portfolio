import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { ArrowDown } from 'lucide-react'
import Navbar from './components/Navbar'
import IntroContent from './components/IntroContent'
import ProjectsSection from './components/ProjectsSection'
import SkillsSection from './components/SkillsSection'
import ContactSection from './components/ContactSection'

const LaptopScene = lazy(() => import('./components/LaptopScene'))

function clamp01(v) {
  return Math.max(0, Math.min(1, v))
}

export default function App() {
  const scrollTrackRef = useRef(null)
  const progressRef = useRef(0)
  const screenScrollRef = useRef({ progress: 0, isScreenOpen: false, openT: 0 })
  const activeScrollAnimRef = useRef(null)

  // Direct DOM refs so window scroll drives zero React re-renders
  const introOverlayRef = useRef(null)
  const statusLabelRef = useRef(null)
  const pctLabelRef = useRef(null)
  const progressBarRef = useRef(null)
  const lockedStateRef = useRef(false)

  const [activeMobileSection, setActiveMobileSection] = useState('about')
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

  // Desktop: drive 0%->20% laptop opening + 20%->100% embedded screen scroll with ZERO setState
  useEffect(() => {
    if (isMobile) return

    const syncHudToDom = (progress) => {
      if (introOverlayRef.current) {
        const overlayOpacity = clamp01(1 - progress / 0.12)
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

      const isLocked = progress >= 0.2
      if (isLocked !== lockedStateRef.current) {
        lockedStateRef.current = isLocked
        if (statusLabelRef.current) {
          statusLabelRef.current.textContent = isLocked
            ? 'WORKSPACE_ACTIVE // SCROLL'
            : 'STUDIO_VIEW'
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
      syncHudToDom(progress)
    }

    updateProgress()
    window.addEventListener('scroll', updateProgress, { passive: true })
    window.addEventListener('resize', updateProgress, { passive: true })
    return () => {
      window.removeEventListener('scroll', updateProgress)
      window.removeEventListener('resize', updateProgress)
    }
  }, [isMobile])

  // Mobile active section tracking (updates state only when active section ID changes)
  useEffect(() => {
    if (!isMobile) return

    let lastActive = 'about'
    const updateActive = () => {
      const ids = ['contact', 'skills', 'projects']
      const triggerY = window.innerHeight * 0.4
      let nextActive = 'about'
      for (const id of ids) {
        const el = document.getElementById(id)
        if (!el) continue
        if (el.getBoundingClientRect().top <= triggerY) {
          nextActive = id
          break
        }
      }
      if (nextActive !== lastActive) {
        lastActive = nextActive
        setActiveMobileSection(nextActive)
      }
    }

    updateActive()
    window.addEventListener('scroll', updateActive, { passive: true })
    window.addEventListener('resize', updateActive, { passive: true })
    return () => {
      window.removeEventListener('scroll', updateActive)
      window.removeEventListener('resize', updateActive)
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

  const handleScrollToWindowTop = useCallback(() => {
    smoothScrollWindowTo(0, 950)
  }, [smoothScrollWindowTo])

  useEffect(() => {
    return () => {
      activeScrollAnimRef.current?.cancel()
    }
  }, [])

  const handleMobileNavigate = useCallback(
    (sectionId) => {
      if (sectionId === 'about') {
        smoothScrollWindowTo(0, 650)
        return
      }
      const targetEl = document.getElementById(sectionId)
      if (targetEl) {
        const y = targetEl.getBoundingClientRect().top + window.scrollY - 64
        smoothScrollWindowTo(Math.max(0, y), 650)
      }
    },
    [smoothScrollWindowTo],
  )

  if (isMobile) {
    return (
      <div className="min-h-screen bg-[#0B0B0C] text-white">
        <Navbar
          visible
          activeSection={activeMobileSection}
          onNavigate={handleMobileNavigate}
        />
        <section id="about" className="bg-[#0B0B0C] pt-4 pb-6">
          <IntroContent phase="construct" onNavigate={handleMobileNavigate} />
        </section>
        <main className="relative z-10 bg-[#0B0B0C]">
          <ProjectsSection phase="construct" />
          <SkillsSection phase="construct" />
          <ContactSection phase="construct" onScrollTop={handleScrollToWindowTop} />
        </main>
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
