import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import IntroContent from './IntroContent'
import ProjectsSection from './ProjectsSection'
import SkillsSection from './SkillsSection'
import ContactSection from './ContactSection'

const PHONE_SCREEN_HEIGHT = 796
const PHONE_HEADER_HEIGHT = 52
const PHONE_VIEW_HEIGHT = PHONE_SCREEN_HEIGHT - PHONE_HEADER_HEIGHT

const NAV_ITEMS = [
  { id: 'about', index: '00', label: 'About' },
  { id: 'projects', index: '01', label: 'Projects' },
  { id: 'skills', index: '02', label: 'Skills' },
  { id: 'contact', index: '03', label: 'Contact' },
]

function PhoneScreenPortfolio({
  phoneScrollRef,
  onScrollToScreenRatio,
  onScrollToWindowTop,
}) {
  const viewportRef = useRef(null)
  const contentTrackRef = useRef(null)
  const projectsRef = useRef(null)
  const skillsRef = useRef(null)
  const contactRef = useRef(null)

  const currentYRef = useRef(0)
  const metricsRef = useRef({
    maxScroll: 0,
    pTop: 9999,
    sTop: 9999,
    cTop: 9999,
  })
  const activeSectionRef = useRef('about')

  const [activeSection, setActiveSection] = useState('about')
  const [menuOpen, setMenuOpen] = useState(false)

  const measureLayout = useCallback(() => {
    const viewport = viewportRef.current
    const track = contentTrackRef.current
    if (!viewport || !track) return

    if (viewport.scrollTop !== 0) {
      viewport.scrollTop = 0
    }

    metricsRef.current = {
      maxScroll: Math.max(0, track.scrollHeight - PHONE_VIEW_HEIGHT),
      pTop: projectsRef.current?.offsetTop ?? 9999,
      sTop: skillsRef.current?.offsetTop ?? 9999,
      cTop: contactRef.current?.offsetTop ?? 9999,
    }
  }, [])

  useEffect(() => {
    measureLayout()
    let roRaf = 0
    let observer = null
    if (typeof ResizeObserver !== 'undefined' && contentTrackRef.current) {
      observer = new ResizeObserver(() => {
        window.cancelAnimationFrame(roRaf)
        roRaf = window.requestAnimationFrame(measureLayout)
      })
      observer.observe(contentTrackRef.current)
    }

    return () => {
      window.cancelAnimationFrame(roRaf)
      observer?.disconnect()
    }
  }, [measureLayout])

  const handleReposLoaded = useCallback(() => {
    window.requestAnimationFrame(measureLayout)
  }, [measureLayout])

  useEffect(() => {
    let rafId = 0
    let lastNow = performance.now()

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000))
      lastNow = now

      const track = contentTrackRef.current
      const { progress } = phoneScrollRef.current
      const { maxScroll, pTop, sTop, cTop } = metricsRef.current

      if (track) {
        const targetY = progress * maxScroll
        if (Math.abs(targetY - currentYRef.current) > 0.25) {
          const smooth = 1 - Math.exp(-14 * dt)
          currentYRef.current += (targetY - currentYRef.current) * smooth
          if (Math.abs(targetY - currentYRef.current) <= 0.25) {
            currentYRef.current = targetY
          }
          track.style.transform = `translate3d(0, ${-currentYRef.current}px, 0)`
        }

        const y = currentYRef.current
        let nextSec = 'about'
        if (y + 220 >= cTop) nextSec = 'contact'
        else if (y + 220 >= sTop) nextSec = 'skills'
        else if (y + 220 >= pTop) nextSec = 'projects'

        if (nextSec !== activeSectionRef.current) {
          activeSectionRef.current = nextSec
          setActiveSection(nextSec)
        }
      }

      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [phoneScrollRef])

  const handleNavigate = useCallback(
    (sectionId) => {
      setMenuOpen(false)
      const { maxScroll, pTop, sTop, cTop } = metricsRef.current
      if (maxScroll <= 0) {
        onScrollToScreenRatio(0)
        return
      }
      const map = { about: 0, projects: pTop, skills: sTop, contact: cTop }
      const offset = map[sectionId] ?? 0
      const ratio = Math.max(0, Math.min(1, offset / maxScroll))
      onScrollToScreenRatio(ratio)
    },
    [onScrollToScreenRatio],
  )

  const handleViewportScroll = useCallback((e) => {
    if (e.currentTarget.scrollTop !== 0) {
      e.currentTarget.scrollTop = 0
    }
  }, [])

  return (
    <div
      className="relative h-[796px] w-[375px] touch-pan-y overflow-hidden rounded-[22px] border border-[#1F1F22] bg-[#0B0B0C] text-white select-none"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      {/* Compact Mobile Header with Collapsible Hamburger Menu */}
      <header className="relative z-40 flex h-[52px] items-center justify-between border-b border-[#1F1F22] bg-[#0B0B0C]/98 px-4">
        <button
          type="button"
          onClick={() => handleNavigate('about')}
          className="flex min-h-[40px] cursor-pointer items-center gap-2 text-left"
        >
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#C6F432]" />
          <span className="font-display text-xs font-bold tracking-[0.12em] text-white uppercase">
            BASANT JANGIR
          </span>
        </button>

        <div className="flex items-center gap-2">
          <span className="border border-[#1F1F22] px-2 py-0.5 font-mono text-[10px] tracking-[0.14em] text-[#C6F432] uppercase">
            {activeSection}
          </span>
          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-[#1F1F22] bg-[#0B0B0C] text-white transition-colors hover:border-[#C6F432] hover:text-[#C6F432]"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Collapsible Mobile Drawer */}
      {menuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="absolute inset-x-0 top-[52px] bottom-0 z-30 flex flex-col justify-between bg-[#0B0B0C] p-5"
        >
          <div className="flex flex-col gap-2">
            <p className="mb-2 font-mono text-[10px] tracking-[0.2em] text-white/40 uppercase">
              // NAVIGATION
            </p>
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`flex min-h-[48px] w-full cursor-pointer items-center justify-between border px-4 py-3 text-left font-mono text-xs tracking-[0.16em] uppercase transition-colors ${
                    isActive
                      ? 'border-[#C6F432] bg-[#C6F432]/10 text-[#C6F432]'
                      : 'border-[#1F1F22] bg-[#0B0B0C] text-white/85 hover:border-[#C6F432]'
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="text-[10px] text-white/45">{item.index}</span>
                </button>
              )
            })}
          </div>

          <a
            href="https://github.com/JangirBasant2"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 bg-[#C6F432] px-4 py-3 font-mono text-xs font-semibold tracking-[0.14em] text-[#0B0B0C] uppercase"
          >
            <span>GitHub Profile</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </nav>
      )}

      {/* Scrollable Inner Mobile Viewport */}
      <div
        ref={viewportRef}
        onScroll={handleViewportScroll}
        className="relative h-[744px] w-full touch-pan-y overflow-hidden"
      >
        <div ref={contentTrackRef} className="w-full will-change-transform">
          <div id="about">
            <IntroContent mobile phase="construct" onNavigate={handleNavigate} />
          </div>
          <div ref={projectsRef}>
            <ProjectsSection mobile phase="construct" onReposLoaded={handleReposLoaded} />
          </div>
          <div ref={skillsRef}>
            <SkillsSection mobile phase="construct" />
          </div>
          <div ref={contactRef}>
            <ContactSection mobile phase="construct" onScrollTop={onScrollToWindowTop} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default memo(PhoneScreenPortfolio)
