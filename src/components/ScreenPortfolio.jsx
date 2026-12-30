import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import IntroContent from './IntroContent'
import ProjectsSection from './ProjectsSection'
import SkillsSection from './SkillsSection'
import ContactSection from './ContactSection'
import AgentCursors, { getProjectRowTargets } from './AgentCursors'
import { useTypingStore } from '../utils/typingStore'

const SCREEN_HEIGHT = 676
const HEADER_HEIGHT = 48
const VIEW_HEIGHT = SCREEN_HEIGHT - HEADER_HEIGHT

const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
]

const STATIC_TARGET_MAP = {
  about: ['intro-card', 'intro-type', 'intro-cta'],
  skills: [
    'skills-header',
    'skill-group-0',
    'skill-group-1',
    'skill-group-2',
    'skill-pills-0',
    'skill-pills-1',
    'skill-pills-2',
  ],
  contact: ['contact-header', 'contact-card', 'contact-actions'],
}

const INITIAL_TARGET_STATES = [
  ...STATIC_TARGET_MAP.about,
  ...getProjectRowTargets(0),
  ...getProjectRowTargets(1),
  ...getProjectRowTargets(2),
  ...getProjectRowTargets(3),
  ...STATIC_TARGET_MAP.skills,
  ...STATIC_TARGET_MAP.contact,
].reduce((acc, key) => {
  acc[key] = 'unbuilt'
  return acc
}, {})

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v))
}

function getRevealProgress(secTop, secH, scrollY) {
  const enteredPx = VIEW_HEIGHT - (secTop - scrollY)
  const denom = Math.max(180, Math.min(secH || 400, 420))
  return clamp(enteredPx / denom, 0, 1.5)
}

// Measure un-skewed layout coordinates in 1080x588 inner viewport track space without getBoundingClientRect()
function measureLayoutInRoot(el, rootEl) {
  let x = 0
  let y = 0
  let cur = el
  while (cur && cur !== rootEl) {
    x += cur.offsetLeft
    y += cur.offsetTop
    cur = cur.offsetParent
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight }
}

function ScreenPortfolio({
  screenScrollRef,
  onScrollToScreenRatio,
  onScrollToWindowTop,
}) {
  const screenRootRef = useRef(null)
  const viewportRef = useRef(null)
  const contentTrackRef = useRef(null)
  const agentCursorsRef = useRef(null)

  const aboutRef = useRef(null)
  const projectsRef = useRef(null)
  const skillsRef = useRef(null)
  const contactRef = useRef(null)

  // Direct refs for typing status badge so typing never re-renders ScreenPortfolio
  const typingDotRef = useRef(null)
  const typingBadgeRef = useRef(null)

  const currentYRef = useRef(0)
  const cachedTargetsRef = useRef({})
  const cachedMetricsRef = useRef({
    maxScroll: 0,
    pTop: 9999,
    sTop: 9999,
    sH: 420,
    cTop: 9999,
    cH: 420,
    rows: [{ top: 9999, height: 420 }],
  })

  // Explicit 4-state section machine: 'hidden' | 'constructing' | 'visible' | 'deconstructing'
  const sectionStatesRef = useRef({
    about: 'hidden',
    'projects-row-0': 'hidden',
    skills: 'hidden',
    contact: 'hidden',
  })
  const phasesRef = useRef({
    about: 'unbuilt',
    'projects-row-0': 'unbuilt',
    skills: 'unbuilt',
    contact: 'unbuilt',
  })
  const openHystRef = useRef(false)
  const activeSectionRef = useRef('about')

  const [phases, setPhases] = useState(phasesRef.current)
  const [targetStates, setTargetStates] = useState(INITIAL_TARGET_STATES)
  const [activeSection, setActiveSection] = useState('about')

  const measureAndCacheLayout = useCallback(() => {
    const viewport = viewportRef.current
    const track = contentTrackRef.current
    if (!viewport || !track) return

    if (viewport.scrollTop !== 0) {
      viewport.scrollTop = 0
    }

    const targets = {}
    track.querySelectorAll('[data-cursor-target]').forEach((node) => {
      const key = node.getAttribute('data-cursor-target')
      if (key) targets[key] = measureLayoutInRoot(node, track)
    })
    cachedTargetsRef.current = targets

    const pTop = projectsRef.current?.offsetTop ?? 9999
    const pH = projectsRef.current?.offsetHeight ?? 420
    const sTop = skillsRef.current?.offsetTop ?? 9999
    const sH = skillsRef.current?.offsetHeight ?? 420
    const cTop = contactRef.current?.offsetTop ?? 9999
    const cH = contactRef.current?.offsetHeight ?? 420

    const cardCount = projectsRef.current
      ? projectsRef.current.querySelectorAll('[data-cursor-target^="project-card-"]').length
      : 0
    const rowCount = Math.max(1, Math.ceil(cardCount / 2))
    const rows = []
    for (let r = 0; r < rowCount; r++) {
      const anchor = targets[`project-card-${r * 2}`]
      rows.push({
        top: r === 0 ? pTop : anchor ? anchor.y : pTop + r * 440,
        height: anchor ? anchor.h + 40 : Math.min(440, pH),
      })
    }

    cachedMetricsRef.current = {
      maxScroll: Math.max(0, track.scrollHeight - VIEW_HEIGHT),
      pTop,
      sTop,
      sH,
      cTop,
      cH,
      rows,
    }
  }, [])

  // Subscribe to typing streams via DOM refs only (zero React re-renders)
  useEffect(() => {
    const syncBadge = () => {
      const active = useTypingStore.getState?.().activeStreams > 0 || false
      if (typingDotRef.current) {
        typingDotRef.current.className = `h-2 w-2 rounded-full bg-[#C6F432] ${
          active ? 'animate-ping' : ''
        }`
      }
      if (typingBadgeRef.current) {
        typingBadgeRef.current.textContent = active ? 'LIVE_TYPING' : 'AGENT_OS'
        typingBadgeRef.current.className = `border px-2 py-0.5 font-mono text-[10px] tracking-[0.16em] uppercase transition-colors ${
          active ? 'border-[#C6F432] text-[#C6F432]' : 'border-[#1F1F22] text-white/45'
        }`
      }
    }

    syncBadge()
    return useTypingStore.subscribe(syncBadge)
  }, [])

  useEffect(() => {
    measureAndCacheLayout()
    let resizeTimer = 0
    let roRaf = 0

    const handleResize = () => {
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(measureAndCacheLayout, 150)
    }

    let observer = null
    if (typeof ResizeObserver !== 'undefined' && contentTrackRef.current) {
      observer = new ResizeObserver(() => {
        window.cancelAnimationFrame(roRaf)
        roRaf = window.requestAnimationFrame(measureAndCacheLayout)
      })
      observer.observe(contentTrackRef.current)
    }

    window.addEventListener('resize', handleResize, { passive: true })
    return () => {
      window.clearTimeout(resizeTimer)
      window.cancelAnimationFrame(roRaf)
      observer?.disconnect()
      window.removeEventListener('resize', handleResize)
    }
  }, [measureAndCacheLayout])

  const handleSetTargetState = useCallback((key, value) => {
    setTargetStates((prev) => {
      if (prev[key] === value) return prev
      return { ...prev, [key]: value }
    })
  }, [])

  const handleSectionComplete = useCallback((section, mode, keys) => {
    const curState = sectionStatesRef.current[section]
    if (mode === 'construct' && curState === 'constructing') {
      sectionStatesRef.current[section] = 'visible'
    } else if (mode === 'deconstruct' && curState === 'deconstructing') {
      sectionStatesRef.current[section] = 'hidden'
    }

    if (!keys || keys.length === 0) return
    setTargetStates((prev) => {
      let modified = false
      const next = { ...prev }
      for (const k of keys) {
        if (next[k] !== mode) {
          next[k] = mode
          modified = true
        }
      }
      return modified ? next : prev
    })
  }, [])

  const handleReposLoaded = useCallback(
    (loadedRepos) => {
      const totalCards = Array.isArray(loadedRepos) ? loadedRepos.length : 0
      const rowCount = Math.max(1, Math.ceil(totalCards / 2))
      setPhases((prev) => {
        let changed = false
        const next = { ...prev }
        for (let r = 0; r < rowCount; r++) {
          const key = `projects-row-${r}`
          if (!sectionStatesRef.current[key]) {
            sectionStatesRef.current[key] = 'hidden'
          }
          if (!next[key]) {
            next[key] = 'unbuilt'
            changed = true
          }
        }
        phasesRef.current = changed ? next : prev
        return changed ? next : prev
      })

      window.requestAnimationFrame(() => {
        measureAndCacheLayout()
      })
    },
    [measureAndCacheLayout],
  )

  useEffect(() => {
    let rafId = 0
    let lastNow = performance.now()

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000))
      lastNow = now
      const track = contentTrackRef.current
      const { progress, isScreenOpen, openT } = screenScrollRef.current
      const metrics = cachedMetricsRef.current

      if (track) {
        const maxScroll = metrics.maxScroll
        const targetY = progress * maxScroll
        if (Math.abs(targetY - currentYRef.current) > 0.25) {
          const smooth = 1 - Math.exp(-12 * dt)
          currentYRef.current += (targetY - currentYRef.current) * smooth
          if (Math.abs(targetY - currentYRef.current) <= 0.25) {
            currentYRef.current = targetY
          }
          track.style.transform = `translate3d(0, ${-currentYRef.current}px, 0)`
        }

        const y = currentYRef.current
        const { pTop, sTop, sH, cTop, cH, rows } = metrics

        // Hysteresis on lid opening (construct >= 0.65, deconstruct <= 0.30)
        const normalizedOpenT = openT ?? (isScreenOpen ? 1 : 0)
        if (!openHystRef.current && isScreenOpen && normalizedOpenT >= 0.65) {
          openHystRef.current = true
        } else if (openHystRef.current && normalizedOpenT <= 0.3) {
          openHystRef.current = false
        }
        const screenReady = openHystRef.current

        const nextPhases = { ...phasesRef.current }
        let phasesChanged = false
        const transitions = []

        const evaluateSection = (id, constructCond, deconstructCond) => {
          const curState = sectionStatesRef.current[id] || 'hidden'
          if (constructCond) {
            // Ignore duplicate downward triggers when already 'constructing' or 'visible'
            if (curState === 'hidden' || curState === 'deconstructing') {
              sectionStatesRef.current[id] = 'constructing'
              if (nextPhases[id] !== 'construct') {
                nextPhases[id] = 'construct'
                phasesChanged = true
              }
              transitions.push({ section: id, mode: 'construct' })
            }
          } else if (deconstructCond) {
            // Ignore duplicate upward triggers when already 'deconstructing' or 'hidden'
            if (curState === 'visible' || curState === 'constructing') {
              sectionStatesRef.current[id] = 'deconstructing'
              if (nextPhases[id] !== 'deconstruct') {
                nextPhases[id] = 'deconstruct'
                phasesChanged = true
              }
              transitions.push({ section: id, mode: 'deconstruct' })
            }
          }
        }

        evaluateSection('about', screenReady, !screenReady)

        // Dead-zone hysteresis (construct >= 0.35, deconstruct <= 0.15)
        for (let r = 0; r < rows.length; r++) {
          const rowKey = `projects-row-${r}`
          const reveal = getRevealProgress(rows[r].top, rows[r].height, y)
          evaluateSection(rowKey, screenReady && reveal >= 0.35, !screenReady || reveal <= 0.15)
        }

        const skillsReveal = getRevealProgress(sTop, sH, y)
        evaluateSection(
          'skills',
          screenReady && skillsReveal >= 0.35,
          !screenReady || skillsReveal <= 0.15,
        )

        const contactReveal = getRevealProgress(cTop, cH, y)
        evaluateSection(
          'contact',
          screenReady && contactReveal >= 0.35,
          !screenReady || contactReveal <= 0.15,
        )

        if (phasesChanged) {
          phasesRef.current = nextPhases
          setPhases(nextPhases)
        }

        if (transitions.length > 0 && agentCursorsRef.current) {
          transitions.forEach((tr) => {
            agentCursorsRef.current.enqueue(tr.section, tr.mode)
          })
        }

        let currentSec = 'about'
        if (y + 240 >= cTop) currentSec = 'contact'
        else if (y + 240 >= sTop) currentSec = 'skills'
        else if (y + 240 >= pTop) currentSec = 'projects'

        if (currentSec !== activeSectionRef.current) {
          activeSectionRef.current = currentSec
          setActiveSection(currentSec)
        }
      }

      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [screenScrollRef])

  // Memoize per-section slices so unrelated memoized sections skip re-renders completely
  const projectTargetSlice = useMemo(() => {
    const out = {}
    Object.keys(targetStates).forEach((k) => {
      if (k.startsWith('project-')) out[k] = targetStates[k]
    })
    return out
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    targetStates['projects-header'],
    targetStates['project-card-0'],
    targetStates['project-img-0'],
    targetStates['project-tags-0'],
    targetStates['project-card-1'],
    targetStates['project-img-1'],
    targetStates['project-tags-1'],
    targetStates['project-card-2'],
    targetStates['project-img-2'],
    targetStates['project-tags-2'],
    targetStates['project-card-3'],
    targetStates['project-img-3'],
    targetStates['project-tags-3'],
    targetStates['project-card-4'],
    targetStates['project-img-4'],
    targetStates['project-tags-4'],
    targetStates['project-card-5'],
    targetStates['project-img-5'],
    targetStates['project-tags-5'],
    targetStates['project-card-6'],
    targetStates['project-img-6'],
    targetStates['project-tags-6'],
    targetStates['project-card-7'],
    targetStates['project-img-7'],
    targetStates['project-tags-7'],
  ])

  const projectRowPhasesSlice = useMemo(() => {
    const out = {}
    Object.keys(phases).forEach((k) => {
      if (k.startsWith('projects-row-')) out[k] = phases[k]
    })
    return out
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    phases['projects-row-0'],
    phases['projects-row-1'],
    phases['projects-row-2'],
    phases['projects-row-3'],
  ])

  const handleNavigate = useCallback(
    (sectionId) => {
      const { maxScroll, pTop, sTop, cTop } = cachedMetricsRef.current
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
      ref={screenRootRef}
      className="relative h-[676px] w-[1080px] overflow-hidden border border-[#1F1F22] bg-[#0B0B0C] text-white select-none"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      {/* Top In-Screen Editorial Navbar */}
      <header className="relative z-40 flex h-[48px] items-center justify-between border-b border-[#1F1F22] bg-[#0B0B0C]/98 px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleNavigate('about')}
            className="flex cursor-pointer items-center gap-2.5 text-left"
          >
            <span ref={typingDotRef} className="h-2 w-2 rounded-full bg-[#C6F432]" />
            <span className="font-display text-sm font-bold tracking-[0.12em] text-white uppercase">
              BASANT JANGIR
            </span>
          </button>

          <span
            ref={typingBadgeRef}
            className="border border-[#1F1F22] px-2 py-0.5 font-mono text-[10px] tracking-[0.16em] text-white/45 uppercase transition-colors"
          >
            AGENT_OS
          </span>
        </div>

        <nav aria-label="Laptop Screen Navigation" className="flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`relative cursor-pointer font-mono text-xs tracking-[0.14em] uppercase transition-colors ${
                  isActive ? 'text-[#C6F432]' : 'text-white/70 hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute right-0 -bottom-1.5 left-0 h-[1.5px] bg-[#C6F432]" />
                )}
              </button>
            )
          })}

          <a
            href="https://github.com/JangirBasant2"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 border border-[#1F1F22] px-3 py-1 font-mono text-[11px] tracking-[0.14em] text-white/80 uppercase transition-colors hover:border-[#C6F432] hover:text-[#C6F432]"
          >
            GitHub
            <ArrowUpRight className="h-3 w-3" />
          </a>
        </nav>
      </header>

      {/* Scrolling Inner Viewport Container: strict position: relative & overflow: hidden for cursor clipping */}
      <div
        ref={viewportRef}
        onScroll={handleViewportScroll}
        className="relative h-[628px] w-full overflow-hidden"
      >
        <div ref={contentTrackRef} className="relative w-full will-change-transform">
          <div ref={aboutRef}>
            <IntroContent
              phase={phases.about}
              cardPhase={targetStates['intro-card']}
              typePhase={targetStates['intro-type']}
              ctaPhase={targetStates['intro-cta']}
              compact
              onNavigate={handleNavigate}
            />
          </div>
          <div ref={projectsRef}>
            <ProjectsSection
              phase={phases['projects-row-0']}
              headerPhase={targetStates['projects-header']}
              rowPhases={projectRowPhasesSlice}
              targetStates={projectTargetSlice}
              compact
              onReposLoaded={handleReposLoaded}
            />
          </div>
          <div ref={skillsRef}>
            <SkillsSection
              phase={phases.skills}
              headerPhase={targetStates['skills-header']}
              g0Phase={targetStates['skill-group-0']}
              p0Phase={targetStates['skill-pills-0']}
              g1Phase={targetStates['skill-group-1']}
              p1Phase={targetStates['skill-pills-1']}
              g2Phase={targetStates['skill-group-2']}
              p2Phase={targetStates['skill-pills-2']}
              compact
            />
          </div>
          <div ref={contactRef}>
            <ContactSection
              phase={phases.contact}
              cardPhase={targetStates['contact-card']}
              headerPhase={targetStates['contact-header']}
              actionsPhase={targetStates['contact-actions']}
              compact
              onScrollTop={onScrollToWindowTop}
            />
          </div>
        </div>

        {/* Persistent GPU Multi-Cursors entering/exiting strictly from off-screen parked positions */}
        <AgentCursors
          ref={agentCursorsRef}
          cachedTargetsRef={cachedTargetsRef}
          scrollYRef={currentYRef}
          onSetTargetState={handleSetTargetState}
          onSectionComplete={handleSectionComplete}
        />
      </div>
    </div>
  )
}

export default memo(ScreenPortfolio)
