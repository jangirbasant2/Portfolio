import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import IntroContent from './IntroContent'
import ProjectsSection from './ProjectsSection'
import SkillsSection from './SkillsSection'
import CertificatesSection from './CertificatesSection'
import CertificateLightbox from './CertificateLightbox'
import ContactSection from './ContactSection'
import { CERTIFICATES } from '../data/certificates'

const PHONE_SCREEN_HEIGHT = 800
const PHONE_HEADER_HEIGHT = 52
const PHONE_VIEW_HEIGHT = PHONE_SCREEN_HEIGHT - PHONE_HEADER_HEIGHT

const NAV_ITEMS = [
  { id: 'about', index: '00', label: 'About' },
  { id: 'projects', index: '01', label: 'Projects' },
  { id: 'skills', index: '02', label: 'Skills' },
  { id: 'certificates', index: '03', label: 'Certificates' },
  { id: 'contact', index: '04', label: 'Contact' },
]

function PhoneScreenPortfolio({
  phoneScrollRef,
  onScrollToScreenRatio,
  onScrollToWindowTop,
  onSyncInnerProgress,
}) {
  const viewportRef = useRef(null)
  const contentTrackRef = useRef(null)
  const projectsRef = useRef(null)
  const skillsRef = useRef(null)
  const certificatesRef = useRef(null)
  const contactRef = useRef(null)

  const currentYRef = useRef(0)
  const lastProgrammaticScrollTopRef = useRef(0)
  const lastExternalSeqRef = useRef(-1)
  const lastInnerInputAtRef = useRef(0)
  const windowScrollActiveRef = useRef(false)
  const metricsRef = useRef({
    maxScroll: 0,
    pTop: 9999,
    sTop: 9999,
    certTop: 9999,
    cTop: 9999,
  })
  const activeSectionRef = useRef('about')

  const [activeSection, setActiveSection] = useState('about')
  const [menuOpen, setMenuOpen] = useState(false)
  const [lightboxIdx, setLightboxIdx] = useState(null)

  const measureLayout = useCallback(() => {
    const viewport = viewportRef.current
    const track = contentTrackRef.current
    if (!viewport || !track) return

    const viewH = viewport.clientHeight || PHONE_VIEW_HEIGHT
    const prevMaxScroll = metricsRef.current.maxScroll
    const maxScroll = Math.max(0, track.scrollHeight - viewH)
    metricsRef.current = {
      maxScroll,
      pTop: projectsRef.current?.offsetTop ?? 9999,
      sTop: skillsRef.current?.offsetTop ?? 9999,
      certTop: certificatesRef.current?.offsetTop ?? 9999,
      cTop: contactRef.current?.offsetTop ?? 9999,
    }
    if (viewport.scrollTop > maxScroll) {
      viewport.scrollTop = maxScroll
      currentYRef.current = maxScroll
      lastProgrammaticScrollTopRef.current = maxScroll
    } else if (Math.abs(maxScroll - prevMaxScroll) > 1 && phoneScrollRef.current.progress >= 0.99) {
      windowScrollActiveRef.current = true
    }
  }, [phoneScrollRef])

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

      const viewport = viewportRef.current
      const track = contentTrackRef.current
      const { progress, externalSeq } = phoneScrollRef.current
      const { maxScroll, pTop, sTop, certTop, cTop } = metricsRef.current

      if (viewport && track) {
        if (externalSeq !== lastExternalSeqRef.current) {
          lastExternalSeqRef.current = externalSeq
          windowScrollActiveRef.current = true
        }

        if (windowScrollActiveRef.current) {
          const targetY = Math.max(0, Math.min(maxScroll, progress * maxScroll))
          if (Math.abs(targetY - currentYRef.current) > 0.25) {
            const smooth = 1 - Math.exp(-14 * dt)
            currentYRef.current += (targetY - currentYRef.current) * smooth
            if (Math.abs(targetY - currentYRef.current) <= 0.25) {
              currentYRef.current = targetY
              windowScrollActiveRef.current = false
            }
            viewport.scrollTop = currentYRef.current
            lastProgrammaticScrollTopRef.current = viewport.scrollTop
          } else {
            currentYRef.current = targetY
            viewport.scrollTop = targetY
            lastProgrammaticScrollTopRef.current = viewport.scrollTop
            windowScrollActiveRef.current = false
          }
        }

        const y = currentYRef.current
        let nextSec = 'about'
        if (y + 220 >= cTop) nextSec = 'contact'
        else if (y + 220 >= certTop) nextSec = 'certificates'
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
      const { maxScroll, pTop, sTop, certTop, cTop } = metricsRef.current
      if (maxScroll <= 0) {
        onScrollToScreenRatio(0)
        return
      }
      const map = {
        about: 0,
        projects: pTop,
        skills: sTop,
        certificates: certTop,
        contact: cTop,
      }
      const offset = map[sectionId] ?? 0
      const ratio = Math.max(0, Math.min(1, offset / maxScroll))
      onScrollToScreenRatio(ratio)
    },
    [onScrollToScreenRatio],
  )

  const handleCloseLightbox = useCallback(() => setLightboxIdx(null), [])
  const handlePrevLightbox = useCallback(() => {
    setLightboxIdx((prev) =>
      prev === null ? null : (prev - 1 + CERTIFICATES.length) % CERTIFICATES.length,
    )
  }, [])
  const handleNextLightbox = useCallback(() => {
    setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % CERTIFICATES.length))
  }, [])

  const handleRootScroll = useCallback((e) => {
    if (e.currentTarget.scrollTop !== 0) {
      e.currentTarget.scrollTop = 0
    }
  }, [])

  const handleInnerUserInput = useCallback(() => {
    lastInnerInputAtRef.current = performance.now()
  }, [])

  const handleViewportScroll = useCallback(
    (e) => {
      const viewport = e.currentTarget
      const st = viewport.scrollTop
      const isDirectInnerInput = performance.now() - lastInnerInputAtRef.current < 220
      if (!isDirectInnerInput || Math.abs(st - lastProgrammaticScrollTopRef.current) <= 1.5) {
        return
      }
      windowScrollActiveRef.current = false
      currentYRef.current = st
      lastProgrammaticScrollTopRef.current = st
      const { maxScroll } = metricsRef.current
      if (maxScroll > 0) {
        onSyncInnerProgress?.(st / maxScroll)
      }
    },
    [onSyncInnerProgress],
  )

  return (
    <div
      onScroll={handleRootScroll}
      className="relative flex h-[800px] w-[375px] flex-col overflow-hidden rounded-[30px] bg-[#0B0B0C] text-white select-none"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      {/* Fixed Non-Scrolling Compact Mobile Header Pinned Flush to Top Edge */}
      <header className="relative z-40 flex h-[52px] shrink-0 items-center justify-between border-b border-[#1F1F22] bg-[#0B0B0C] px-5">
        <button
          type="button"
          onClick={() => handleNavigate('about')}
          className="flex min-h-[44px] cursor-pointer items-center gap-2 text-left"
        >
          <span className="h-2 w-2 shrink-0 bg-[#C6F432]" />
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
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-[#1F1F22] bg-[#0B0B0C] text-white transition-colors hover:border-[#C6F432] hover:text-[#C6F432]"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Dedicated Scrollable Viewport Body + Navigation Drawer Below Navbar */}
      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
        {menuOpen && (
          <nav
            aria-label="Mobile Navigation"
            className="absolute inset-0 z-50 flex flex-col justify-between bg-[#0B0B0C] p-5"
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

        <div
          ref={viewportRef}
          onScroll={handleViewportScroll}
          onWheel={handleInnerUserInput}
          onTouchMove={handleInnerUserInput}
          className="no-scrollbar min-h-0 w-full flex-1 touch-pan-y overflow-x-hidden overflow-y-auto"
        >
          <div ref={contentTrackRef} className="relative w-full">
            <div id="about">
              <IntroContent mobile phase="construct" onNavigate={handleNavigate} />
            </div>
            <div ref={projectsRef}>
              <ProjectsSection mobile phase="construct" onReposLoaded={handleReposLoaded} />
            </div>
            <div ref={skillsRef}>
              <SkillsSection mobile phase="construct" />
            </div>
            <div ref={certificatesRef}>
              <CertificatesSection
                mobile
                phase="construct"
                onInspectCertificate={setLightboxIdx}
              />
            </div>
            <div ref={contactRef}>
              <ContactSection mobile phase="construct" onScrollTop={onScrollToWindowTop} />
            </div>
          </div>
        </div>
      </div>

      <CertificateLightbox
        mobile
        activeIndex={lightboxIdx}
        onClose={handleCloseLightbox}
        onPrev={handlePrevLightbox}
        onNext={handleNextLightbox}
      />
    </div>
  )
}

export default memo(PhoneScreenPortfolio)
