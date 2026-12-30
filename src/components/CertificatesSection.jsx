import { memo, useCallback, useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Award,
  ExternalLink,
  Maximize2,
  MoveHorizontal,
  ShieldCheck,
} from 'lucide-react'
import TypewriterText from './TypewriterText'
import { CERTIFICATES } from '../data/certificates'

function getAnimClass(phase) {
  if (phase === 'construct') return 'build-assembled'
  if (phase === 'deconstruct') return 'build-deconstructed'
  return 'build-unbuilt'
}

const MAX_VISIBLE_BEHIND = 3

function CertificatesSection({
  phase = 'construct',
  headerPhase: headerPhaseProp,
  metaPhase: metaPhaseProp,
  deckPhase: deckPhaseProp,
  compact = false,
  mobile = false,
  onInspectCertificate,
}) {
  const [activeIdx, setActiveIdx] = useState(0)
  const total = CERTIFICATES.length
  const activeCert = CERTIFICATES[activeIdx]

  const headerPhase = headerPhaseProp ?? phase
  const metaPhase = metaPhaseProp ?? phase
  const deckPhase = deckPhaseProp ?? phase
  const headerConstructed = headerPhase === 'construct'

  const stageRef = useRef(null)
  const activeCardRef = useRef(null)
  const animTimerRef = useRef(0)

  const dragRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    dx: 0,
    dy: 0,
    scale: 1,
    lockedAxis: null,
  })

  useEffect(() => {
    return () => {
      if (animTimerRef.current) {
        window.clearTimeout(animTimerRef.current)
      }
    }
  }, [])

  const resetActiveTransform = useCallback((withSpring = true) => {
    const card = activeCardRef.current
    if (!card) return
    card.style.transition = withSpring
      ? 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 320ms ease'
      : 'none'
    card.style.transform = 'translate3d(0px, 0px, 0px) rotate(0deg)'
    card.style.opacity = '1'
  }, [])

  const stepDeck = useCallback(
    (delta) => {
      if (animTimerRef.current) {
        window.clearTimeout(animTimerRef.current)
        animTimerRef.current = 0
      }
      setActiveIdx((prev) => (prev + delta + total) % total)
      window.requestAnimationFrame(() => {
        resetActiveTransform(true)
      })
    },
    [total, resetActiveTransform],
  )

  const handlePrev = useCallback(() => stepDeck(-1), [stepDeck])
  const handleNext = useCallback(() => stepDeck(1), [stepDeck])

  const handlePointerDown = useCallback((e) => {
    if (e.button !== undefined && e.button !== 0) return
    if (e.target.closest('button, a')) return

    const stage = stageRef.current
    let scale = 1
    if (stage && stage.offsetWidth > 0) {
      const rectW = stage.getBoundingClientRect().width
      if (rectW > 0) scale = rectW / stage.offsetWidth
    }

    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      dx: 0,
      dy: 0,
      scale,
      lockedAxis: null,
    }

    if (activeCardRef.current) {
      activeCardRef.current.style.transition = 'none'
    }

    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      // Fallback safely when synthetic pointer capture is unavailable
    }
  }, [])

  const handlePointerMove = useCallback((e) => {
    const drag = dragRef.current
    if (!drag.active || drag.pointerId !== e.pointerId) return

    const rawDx = (e.clientX - drag.startX) / drag.scale
    const rawDy = (e.clientY - drag.startY) / drag.scale
    drag.dx = rawDx
    drag.dy = rawDy

    if (!drag.lockedAxis) {
      if (Math.abs(rawDx) > 7 && Math.abs(rawDx) >= Math.abs(rawDy) * 0.85) {
        drag.lockedAxis = 'x'
      } else if (Math.abs(rawDy) > 10 && Math.abs(rawDy) > Math.abs(rawDx)) {
        drag.lockedAxis = 'y'
        drag.active = false
        resetActiveTransform(true)
        return
      }
    }

    if (drag.lockedAxis === 'x' && activeCardRef.current) {
      const clampedDx = Math.max(-240, Math.min(240, rawDx))
      const tilt = clampedDx * 0.045
      const liftY = Math.abs(clampedDx) * 0.04
      activeCardRef.current.style.transform = `translate3d(${clampedDx}px, ${liftY}px, 0) rotate(${tilt}deg)`
    }
  }, [resetActiveTransform])

  const finishDrag = useCallback(
    (e, isCancel = false) => {
      const drag = dragRef.current
      if (!drag.active || drag.pointerId !== e.pointerId) return
      drag.active = false

      const { dx, dy, lockedAxis } = drag
      const threshold = mobile ? 48 : 65

      if (!isCancel && lockedAxis === 'x' && Math.abs(dx) >= threshold) {
        const direction = dx < 0 ? 1 : -1
        const exitX = dx < 0 ? -280 : 280
        const card = activeCardRef.current
        if (card) {
          card.style.transition = 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease'
          card.style.transform = `translate3d(${exitX}px, 14px, 0) rotate(${
            direction * -10
          }deg)`
          card.style.opacity = '0'
        }
        animTimerRef.current = window.setTimeout(() => {
          stepDeck(direction)
        }, 170)
        return
      }

      resetActiveTransform(true)

      // Tap / clean click without drag -> open lightbox
      if (!isCancel && Math.abs(dx) < 6 && Math.abs(dy) < 6) {
        onInspectCertificate?.(activeIdx)
      }
    },
    [mobile, stepDeck, resetActiveTransform, onInspectCertificate, activeIdx],
  )

  const formattedCounter = `${String(activeIdx + 1).padStart(2, '0')} / ${String(total).padStart(
    2,
    '0',
  )}`

  return (
    <section
      id="certificates"
      className={`scroll-mt-16 border-t border-[#1F1F22] bg-[#0B0B0C] ${
        mobile ? 'py-8' : compact ? 'py-12' : 'py-20 md:py-28'
      }`}
    >
      <div className={`mx-auto max-w-6xl ${mobile ? 'px-4' : compact ? 'px-7' : 'px-6 md:px-10'}`}>
        {/* Section Header */}
        <div
          data-cursor-target="cert-header"
          className={`flex justify-between border-b border-[#1F1F22] ${
            mobile
              ? 'mb-5 flex-col items-start gap-2.5 pb-4'
              : compact
                ? 'mb-8 flex-row items-end gap-6 pb-5'
                : 'mb-10 flex-col gap-6 pb-6 md:flex-row md:items-end'
          }`}
        >
          <div className={getAnimClass(headerPhase)}>
            <p className="font-mono text-xs tracking-[0.2em] text-[#C6F432] uppercase">
              <TypewriterText
                text="03 / CREDENTIALS"
                active={headerConstructed}
                speed={16}
                delay={20}
                showCursor={false}
              />
            </p>
            <h2
              className={`font-display font-bold tracking-tight text-white ${
                mobile ? 'mt-2 text-2xl' : 'mt-3 text-3xl sm:text-4xl md:text-5xl'
              }`}
            >
              <TypewriterText
                text="Certificates"
                active={headerConstructed}
                speed={26}
                delay={220}
              />
            </h2>
          </div>

          <div
            className={`flex items-center gap-3 ${
              mobile ? 'w-full justify-between' : ''
            } ${getAnimClass(headerPhase)}`}
          >
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] text-white/50 uppercase sm:text-[11px]">
              <MoveHorizontal className="h-3.5 w-3.5 text-[#C6F432]" />
              <span>{mobile ? 'Swipe Card or Tap' : 'Drag Stack or Inspect'}</span>
            </span>
            <span className="border border-[#1F1F22] px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-white/60 uppercase sm:text-[11px]">
              {total} PDF ARCHIVE
            </span>
          </div>
        </div>

        {/* Main Content: 2-Column Editorial Layout on Desktop, Clean Stack on Mobile */}
        <div
          className={
            mobile
              ? 'flex flex-col gap-5'
              : compact
                ? 'grid grid-cols-[minmax(0,1fr)_520px] items-center gap-8'
                : 'grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1fr)_540px]'
          }
        >
          {/* Left / Bottom Metadata & Deck Controls */}
          <div
            data-cursor-target="cert-meta"
            className={`${
              mobile ? 'order-2' : compact ? 'order-1' : 'order-2 lg:order-1'
            } ${getAnimClass(metaPhase)}`}
          >
            <div className={`border border-[#1F1F22] bg-[#0B0B0C] ${mobile ? 'p-4' : 'p-6'}`}>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1F1F22] pb-3.5">
                <span className="inline-flex items-center gap-1.5 border border-[#C6F432]/50 px-2.5 py-0.5 font-mono text-[10px] tracking-[0.14em] text-[#C6F432] uppercase">
                  <Award className="h-3 w-3" />
                  <span>{activeCert.category}</span>
                </span>
                <span className="flex items-center gap-2 font-mono text-[10px] tracking-[0.14em] text-white/50 uppercase">
                  <span>{activeCert.date}</span>
                  <span className="text-white/25">/</span>
                  <span>{activeCert.orientation.toUpperCase()}</span>
                </span>
              </div>

              <h3
                className={`font-display font-bold tracking-tight text-white ${
                  mobile ? 'mt-3.5 text-lg leading-snug' : 'mt-4 text-2xl leading-snug'
                }`}
              >
                {activeCert.title}
              </h3>

              <p className="mt-1.5 font-mono text-[11px] tracking-[0.06em] text-[#C6F432]/90">
                {activeCert.issuer}
              </p>

              <p
                className={`leading-relaxed text-white/68 ${
                  mobile ? 'mt-2.5 text-[13px]' : 'mt-3 text-sm'
                }`}
              >
                {activeCert.summary}
              </p>

              {/* Card Navigation & Inspect Actions */}
              <div
                className={`mt-5 flex flex-col gap-3 border-t border-[#1F1F22] pt-4 ${
                  mobile ? '' : 'sm:flex-row sm:items-center sm:justify-between'
                }`}
              >
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous certificate"
                    onClick={handlePrev}
                    className={`inline-flex cursor-pointer items-center justify-center border border-[#1F1F22] bg-[#0B0B0C] text-white transition-colors hover:border-[#C6F432] hover:text-[#C6F432] ${
                      mobile ? 'h-11 flex-1' : 'h-10 w-10'
                    }`}
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>

                  <span className="px-2 font-mono text-xs tracking-[0.14em] text-white/75">
                    {formattedCounter}
                  </span>

                  <button
                    type="button"
                    aria-label="Next certificate"
                    onClick={handleNext}
                    className={`inline-flex cursor-pointer items-center justify-center border border-[#1F1F22] bg-[#0B0B0C] text-white transition-colors hover:border-[#C6F432] hover:text-[#C6F432] ${
                      mobile ? 'h-11 flex-1' : 'h-10 w-10'
                    }`}
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

                <div className={`flex items-center gap-2 ${mobile ? 'w-full' : ''}`}>
                  <button
                    type="button"
                    onClick={() => onInspectCertificate?.(activeIdx)}
                    className={`inline-flex cursor-pointer items-center justify-center gap-1.5 bg-[#C6F432] px-4 font-mono text-[11px] font-semibold tracking-[0.12em] text-[#0B0B0C] uppercase transition-colors hover:bg-[#d6ff52] active:scale-[0.99] ${
                      mobile ? 'min-h-[44px] flex-1' : 'h-10'
                    }`}
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span>Expand</span>
                  </button>

                  <a
                    href={activeCert.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center justify-center gap-1.5 border border-[#1F1F22] px-3.5 font-mono text-[11px] tracking-[0.12em] text-white/85 uppercase transition-colors hover:border-[#C6F432] hover:text-[#C6F432] ${
                      mobile ? 'min-h-[44px] px-4' : 'h-10'
                    }`}
                  >
                    <span>PDF</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              {activeCert.verifyUrl && (
                <div className="mt-3 flex items-center gap-1.5 font-mono text-[10px] tracking-[0.12em] text-white/50 uppercase">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#C6F432]" />
                  <a
                    href={activeCert.verifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="truncate transition-colors hover:text-[#C6F432]"
                  >
                    Verify Credential &rarr;
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Right / Top Swipeable Interactive Card Deck */}
          <div
            data-cursor-target="cert-deck"
            className={`${
              mobile ? 'order-1' : compact ? 'order-2' : 'order-1 lg:order-2'
            } ${getAnimClass(deckPhase)}`}
          >
            <div
              ref={stageRef}
              className={`relative w-full select-none ${
                mobile ? 'h-[264px] pr-3 pb-3' : compact ? 'h-[358px] pr-6 pb-4' : 'h-[368px] pr-6 pb-4'
              }`}
            >
              {CERTIFICATES.map((cert, idx) => {
                const depth = (idx - activeIdx + total) % total
                if (depth > MAX_VISIBLE_BEHIND) return null

                const isTop = depth === 0
                const offsetX = mobile ? depth * 7 : depth * 12
                const offsetY = mobile ? depth * 5 : depth * 8
                const scale = 1 - depth * 0.04
                const rotDeg = depth * (mobile ? 1.5 : 2.1)
                const opacity = isTop ? 1 : Math.max(0.28, 1 - depth * 0.24)
                const zIndex = MAX_VISIBLE_BEHIND + 2 - depth

                return (
                  <div
                    key={cert.id}
                    ref={isTop ? activeCardRef : undefined}
                    onPointerDown={isTop ? handlePointerDown : undefined}
                    onPointerMove={isTop ? handlePointerMove : undefined}
                    onPointerUp={isTop ? (e) => finishDrag(e, false) : undefined}
                    onPointerCancel={isTop ? (e) => finishDrag(e, true) : undefined}
                    onClick={
                      !isTop
                        ? () => {
                            setActiveIdx(idx)
                          }
                        : undefined
                    }
                    style={{
                      zIndex,
                      opacity,
                      transform: `translate3d(${offsetX}px, ${offsetY}px, 0) scale(${scale}) rotate(${rotDeg}deg)`,
                      transition:
                        'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 320ms ease',
                    }}
                    className={`absolute inset-0 flex flex-col justify-between border bg-[#0E0E12] will-change-transform ${
                      mobile ? 'mr-3 mb-3 p-2.5' : 'mr-6 mb-4 p-3'
                    } ${
                      isTop
                        ? 'cursor-grab touch-pan-y border-[#C6F432]/70 active:cursor-grabbing'
                        : 'cursor-pointer border-[#1F1F22] hover:border-[#C6F432]/40'
                    }`}
                  >
                    {/* Card Top Strip */}
                    <div className="mb-2 flex items-center justify-between gap-2 px-0.5 font-mono text-[10px] tracking-[0.14em] uppercase">
                      <span className="truncate text-[#C6F432]">
                        CERT_{String(idx + 1).padStart(2, '0')} // {cert.format}
                      </span>
                      <span className="shrink-0 text-white/45">{cert.date}</span>
                    </div>

                    {/* Adaptive Aspect Matting (handles Landscape 1.41 & Portrait 0.75 cleanly) */}
                    <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden border border-[#1F1F22] bg-[#070709] p-2">
                      <img
                        src={cert.preview}
                        alt={cert.title}
                        decoding="async"
                        draggable={false}
                        className="pointer-events-none max-h-full max-w-full object-contain select-none"
                      />

                      {isTop && (
                        <button
                          type="button"
                          aria-label={`Inspect ${cert.title}`}
                          onClick={(e) => {
                            e.stopPropagation()
                            onInspectCertificate?.(idx)
                          }}
                          className="absolute right-2 bottom-2 inline-flex cursor-pointer items-center gap-1 border border-[#1F1F22] bg-[#0B0B0C] px-2 py-1 font-mono text-[9px] tracking-[0.12em] text-white/85 uppercase transition-colors hover:border-[#C6F432] hover:text-[#C6F432]"
                        >
                          <Maximize2 className="h-3 w-3" />
                          <span>Inspect</span>
                        </button>
                      )}
                    </div>

                    {/* Card Bottom Caption */}
                    <div className="mt-2 flex items-center justify-between gap-2 px-0.5">
                      <span className="truncate font-display text-xs font-semibold text-white">
                        {cert.title}
                      </span>
                      <span className="shrink-0 font-mono text-[10px] text-white/45 uppercase">
                        {cert.orientation}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Subtle Dot / Segment Progress Indicators */}
            <div className="mt-1 flex items-center justify-center gap-1.5">
              {CERTIFICATES.map((cert, idx) => (
                <button
                  key={cert.id}
                  type="button"
                  aria-label={`Show certificate ${idx + 1}: ${cert.title}`}
                  onClick={() => setActiveIdx(idx)}
                  className={`h-1.5 cursor-pointer transition-all ${
                    idx === activeIdx ? 'w-6 bg-[#C6F432]' : 'w-2 bg-[#1F1F22] hover:bg-white/35'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default memo(CertificatesSection)
