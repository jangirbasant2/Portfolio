import { forwardRef, memo, useEffect, useImperativeHandle, useRef } from 'react'

// Permanent parked coordinates cleanly outside the 1080x588 inner viewport (left/top/right/bottom)
const CURSOR_CONFIGS = [
  { id: 'ui', label: 'UI', variant: 'lime', home: { x: -135, y: 145 } },
  { id: 'layout', label: 'Layout', variant: 'white', home: { x: 470, y: -85 } },
  { id: 'dev', label: 'Dev', variant: 'lime-outline', home: { x: 1185, y: 175 } },
  { id: 'ai', label: 'AI', variant: 'lime', home: { x: 1185, y: 410 } },
  { id: 'build', label: 'Build', variant: 'white', home: { x: 520, y: 675 } },
]

const MAX_BOXES = 6
const MAX_PILLS = 6
const SETTLE_MS = 300

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v))
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

export function getProjectRowTargets(rowIdx) {
  const idxA = rowIdx * 2
  const idxB = idxA + 1
  const keys = [
    `project-card-${idxA}`,
    `project-img-${idxA}`,
    `project-tags-${idxA}`,
    `project-card-${idxB}`,
    `project-img-${idxB}`,
    `project-tags-${idxB}`,
  ]
  return rowIdx === 0 ? ['projects-header', ...keys] : keys
}

function getSectionChoreography(section) {
  if (section.startsWith('projects-row-')) {
    const rowIdx = Number(section.replace('projects-row-', '')) || 0
    const idxA = rowIdx * 2
    const idxB = idxA + 1
    const clicks = [
      { cursorIdx: 3, domKey: `project-img-${idxA}`, targetKey: `project-img-${idxA}`, tClick: 390 },
      { cursorIdx: 4, domKey: `project-img-${idxB}`, targetKey: `project-img-${idxB}`, tClick: 440 },
    ]
    if (rowIdx === 0) {
      clicks.unshift({
        cursorIdx: 3,
        domKey: 'projects-header',
        targetKey: 'projects-header',
        tClick: 170,
      })
    }
    return {
      allTargets: getProjectRowTargets(rowIdx),
      boxes: [
        { cursorIdx: 1, domKey: `project-card-${idxA}`, targetKey: `project-card-${idxA}`, tStart: 120, tEnd: 370 },
        { cursorIdx: 2, domKey: `project-card-${idxB}`, targetKey: `project-card-${idxB}`, tStart: 150, tEnd: 400 },
      ],
      clicks,
      drags: [
        {
          cursorIdx: 0,
          domKey: `project-tags-${idxA}`,
          targetKey: `project-tags-${idxA}`,
          pillLabel: rowIdx === 0 ? 'GitHub' : 'Open Source',
          fromSide: 'left',
          tPickup: 280,
          tDrop: 580,
        },
        {
          cursorIdx: 2,
          domKey: `project-tags-${idxB}`,
          targetKey: `project-tags-${idxB}`,
          pillLabel: 'Repo',
          fromSide: 'right',
          tPickup: 510,
          tDrop: 730,
        },
      ],
    }
  }

  switch (section) {
    case 'about':
      return {
        allTargets: ['intro-card', 'intro-type', 'intro-cta'],
        boxes: [
          { cursorIdx: 1, domKey: 'intro-card', targetKey: 'intro-card', tStart: 140, tEnd: 400 },
        ],
        clicks: [
          { cursorIdx: 3, domKey: 'intro-headline', targetKey: 'intro-type', tClick: 310 },
        ],
        drags: [
          {
            cursorIdx: 0,
            domKey: 'intro-cta',
            targetKey: 'intro-cta',
            pillLabel: 'Explore Projects',
            fromSide: 'left',
            tPickup: 240,
            tDrop: 560,
          },
        ],
      }

    case 'skills':
      return {
        allTargets: [
          'skills-header',
          'skill-group-0',
          'skill-group-1',
          'skill-group-2',
          'skill-pills-0',
          'skill-pills-1',
          'skill-pills-2',
        ],
        boxes: [
          { cursorIdx: 1, domKey: 'skill-group-0', targetKey: 'skill-group-0', tStart: 120, tEnd: 350 },
          { cursorIdx: 2, domKey: 'skill-group-1', targetKey: 'skill-group-1', tStart: 150, tEnd: 380 },
          { cursorIdx: 4, domKey: 'skill-group-2', targetKey: 'skill-group-2', tStart: 180, tEnd: 410 },
        ],
        clicks: [
          { cursorIdx: 3, domKey: 'skills-header', targetKey: 'skills-header', tClick: 190 },
        ],
        drags: [
          {
            cursorIdx: 0,
            domKey: 'skill-pills-0',
            targetKey: 'skill-pills-0',
            pillLabel: 'AutoCAD',
            fromSide: 'left',
            tPickup: 260,
            tDrop: 540,
          },
          {
            cursorIdx: 3,
            domKey: 'skill-pills-1',
            targetKey: 'skill-pills-1',
            pillLabel: 'AI Workflows',
            fromSide: 'right',
            tPickup: 330,
            tDrop: 600,
          },
          {
            cursorIdx: 2,
            domKey: 'skill-pills-2',
            targetKey: 'skill-pills-2',
            pillLabel: 'Antigravity',
            fromSide: 'right',
            tPickup: 410,
            tDrop: 660,
          },
        ],
      }

    case 'certificates':
      return {
        allTargets: ['cert-header', 'cert-meta', 'cert-deck'],
        boxes: [
          { cursorIdx: 1, domKey: 'cert-deck', targetKey: 'cert-deck', tStart: 120, tEnd: 370 },
        ],
        clicks: [
          { cursorIdx: 3, domKey: 'cert-header', targetKey: 'cert-header', tClick: 250 },
        ],
        drags: [
          {
            cursorIdx: 0,
            domKey: 'cert-meta',
            targetKey: 'cert-meta',
            pillLabel: 'Verified PDF',
            fromSide: 'left',
            tPickup: 280,
            tDrop: 580,
          },
        ],
      }

    case 'contact':
      return {
        allTargets: ['contact-header', 'contact-card', 'contact-actions'],
        boxes: [
          { cursorIdx: 1, domKey: 'contact-card', targetKey: 'contact-card', tStart: 130, tEnd: 380 },
        ],
        clicks: [
          { cursorIdx: 3, domKey: 'contact-header', targetKey: 'contact-header', tClick: 280 },
        ],
        drags: [
          {
            cursorIdx: 0,
            domKey: 'contact-actions',
            targetKey: 'contact-actions',
            pillLabel: 'champbasant@gmail.com',
            fromSide: 'right',
            tPickup: 290,
            tDrop: 600,
          },
        ],
      }

    default:
      return null
  }
}

function getCursorFinishTime(plan, isDeconstruct) {
  const endTimes = new Array(CURSOR_CONFIGS.length).fill(0)
  if (!isDeconstruct) {
    plan.boxes.forEach((b) => {
      endTimes[b.cursorIdx] = Math.max(endTimes[b.cursorIdx], b.tEnd)
    })
    plan.clicks.forEach((c) => {
      endTimes[c.cursorIdx] = Math.max(endTimes[c.cursorIdx], c.tClick)
    })
    plan.drags.forEach((d) => {
      endTimes[d.cursorIdx] = Math.max(endTimes[d.cursorIdx], d.tDrop)
    })
  } else {
    plan.clicks.forEach((c) => {
      endTimes[c.cursorIdx] = Math.max(endTimes[c.cursorIdx], 260)
    })
    plan.drags.forEach((d) => {
      endTimes[d.cursorIdx] = Math.max(endTimes[d.cursorIdx], 440)
    })
    plan.boxes.forEach((b) => {
      endTimes[b.cursorIdx] = Math.max(endTimes[b.cursorIdx], 480)
    })
  }
  return endTimes
}

const AgentCursors = forwardRef(function AgentCursors(
  { cachedTargetsRef, scrollYRef, onSetTargetState, onSectionComplete },
  ref,
) {
  const overlayRef = useRef(null)
  const cursorRefs = useRef([])
  const rippleRefs = useRef([])
  const boxRefs = useRef([])
  const boxDimRefs = useRef([])
  const pillRefs = useRef([])
  const pillLabelRefs = useRef([])

  // Persistent cursor & multi-section choreography engine state (0 React re-renders)
  const liveCursorsRef = useRef(
    CURSOR_CONFIGS.map((c) => ({ x: c.home.x, y: c.home.y })),
  )
  const jobsRef = useRef(new Map())
  const rafIdRef = useRef(0)
  const lastNowRef = useRef(0)

  const callbacksRef = useRef({ onSetTargetState, onSectionComplete })
  callbacksRef.current = { onSetTargetState, onSectionComplete }

  useImperativeHandle(
    ref,
    () => {
      const getTargetBox = (domKey) => {
        const cached = cachedTargetsRef.current?.[domKey]
        if (!cached) return null
        const scrollY = scrollYRef.current || 0
        const y = cached.y - scrollY
        return {
          x: cached.x,
          y,
          w: cached.w,
          h: cached.h,
          cx: cached.x + cached.w / 2,
          cy: y + cached.h / 2,
          rx: cached.x + cached.w,
          by: y + cached.h,
        }
      }

      const triggerRipple = (idx) => {
        const el = rippleRefs.current[idx]
        if (!el) return
        el.animate(
          [
            { transform: 'scale(0.35)', opacity: 0.95 },
            { transform: 'scale(2.3)', opacity: 0 },
          ],
          { duration: 360, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
        )
      }

      const stepFrame = (now) => {
        const prevNow = lastNowRef.current || now
        const dt = Math.min(0.05, Math.max(0.001, (now - prevNow) / 1000))
        lastNowRef.current = now

        const jobs = jobsRef.current
        const live = liveCursorsRef.current

        // Default each cursor smoothly back to its off-screen parked home coordinate
        const desired = CURSOR_CONFIGS.map((c) => ({
          x: c.home.x,
          y: c.home.y,
          speed: 10,
          active: false,
        }))

        let boxSlot = 0
        let pillSlot = 0
        const completedJobs = []

        jobs.forEach((job) => {
          const elapsed = now - job.startTime
          const { plan, isDeconstruct, cursorFinishMs, totalDuration } = job

          const claimDesired = (cursorIdx, x, y, speed) => {
            if (elapsed <= cursorFinishMs[cursorIdx] + SETTLE_MS) {
              desired[cursorIdx] = { x, y, speed, active: true }
            }
          }

          if (!isDeconstruct) {
            // Boxes (Action A)
            plan.boxes.forEach((boxStep) => {
              const r = getTargetBox(boxStep.domKey)
              if (!r) return
              const startX = clamp(r.x + 2, 16, 1040)
              const startY = clamp(r.y + 2, 8, 598)
              const endX = clamp(r.rx - 2, 24, 1054)
              const endY = clamp(r.by - 2, 16, 614)
              const fullW = Math.max(16, endX - startX)
              const fullH = Math.max(16, endY - startY)

              if (elapsed < boxStep.tStart) {
                claimDesired(boxStep.cursorIdx, startX, startY, 22)
              } else if (elapsed <= boxStep.tEnd) {
                const rKey = `box-start-${boxStep.targetKey}`
                if (!job.firedRipples.has(rKey)) {
                  job.firedRipples.add(rKey)
                  triggerRipple(boxStep.cursorIdx)
                }
                const t = easeInOutCubic(
                  clamp((elapsed - boxStep.tStart) / (boxStep.tEnd - boxStep.tStart), 0, 1),
                )
                const curX = startX + fullW * t
                const curY = startY + fullH * t
                claimDesired(boxStep.cursorIdx, curX, curY, 34)

                if (boxSlot < MAX_BOXES) {
                  const boxEl = boxRefs.current[boxSlot]
                  const dimEl = boxDimRefs.current[boxSlot]
                  if (boxEl) {
                    const s = Math.max(0.06, t)
                    boxEl.style.width = `${fullW}px`
                    boxEl.style.height = `${fullH}px`
                    boxEl.style.opacity = '1'
                    boxEl.style.transform = `translate3d(${startX}px, ${startY}px, 0) scale(${s}, ${s})`
                    if (dimEl) {
                      dimEl.textContent = `${Math.round(fullW * t)} × ${Math.round(fullH * t)}`
                    }
                    boxSlot += 1
                  }
                }
              } else {
                if (!job.activated.has(boxStep.targetKey)) {
                  job.activated.add(boxStep.targetKey)
                  callbacksRef.current.onSetTargetState(boxStep.targetKey, 'construct')
                }
                claimDesired(boxStep.cursorIdx, endX, endY, 18)
              }
            })

            // Clicks (Action C) - assign chronologically per cursor without overwriting prior active click
            plan.clicks.forEach((clickStep, idx) => {
              const r = getTargetBox(clickStep.domKey)
              if (!r) return
              const tx = clamp(r.x + Math.min(r.w * 0.35, 110), 28, 1020)
              const ty = clamp(r.y + Math.min(r.h * 0.35, 50), 14, 604)

              // Check if an earlier click in this same job on the same cursor hasn't finished yet
              const blockedByEarlier = plan.clicks.some(
                (other, oIdx) =>
                  oIdx < idx &&
                  other.cursorIdx === clickStep.cursorIdx &&
                  elapsed < other.tClick + 50,
              )
              if (blockedByEarlier) return

              if (elapsed < clickStep.tClick) {
                claimDesired(clickStep.cursorIdx, tx, ty, 20)
              } else {
                const rKey = `click-${clickStep.targetKey}`
                if (!job.firedRipples.has(rKey)) {
                  job.firedRipples.add(rKey)
                  triggerRipple(clickStep.cursorIdx)
                }
                if (!job.activated.has(clickStep.targetKey)) {
                  job.activated.add(clickStep.targetKey)
                  callbacksRef.current.onSetTargetState(clickStep.targetKey, 'construct')
                }
                claimDesired(clickStep.cursorIdx, tx, ty, 18)
              }
            })

            // Drag & Drop Pills (Action B)
            plan.drags.forEach((dragStep) => {
              const r = getTargetBox(dragStep.domKey)
              if (!r) return
              const dropX = clamp(r.cx, 60, 990)
              const dropY = clamp(r.cy, 20, 600)
              const pickupX = dragStep.fromSide === 'left' ? -95 : 1145
              const pickupY = dropY

              // If cursor was busy with an earlier box step, wait until box finishes before gliding to pickup
              const busyWithBox = plan.boxes.some(
                (b) => b.cursorIdx === dragStep.cursorIdx && elapsed < b.tEnd,
              )
              if (busyWithBox) return

              if (elapsed < dragStep.tPickup) {
                claimDesired(dragStep.cursorIdx, pickupX, pickupY, 22)
              } else if (elapsed <= dragStep.tDrop) {
                const rKey = `drag-grab-${dragStep.targetKey}`
                if (!job.firedRipples.has(rKey)) {
                  job.firedRipples.add(rKey)
                  triggerRipple(dragStep.cursorIdx)
                }
                const t = easeInOutCubic(
                  clamp((elapsed - dragStep.tPickup) / (dragStep.tDrop - dragStep.tPickup), 0, 1),
                )
                const curX = pickupX + (dropX - pickupX) * t
                const curY = pickupY + (dropY - pickupY) * t
                claimDesired(dragStep.cursorIdx, curX, curY, 32)

                if (pillSlot < MAX_PILLS) {
                  const pillEl = pillRefs.current[pillSlot]
                  const labelEl = pillLabelRefs.current[pillSlot]
                  if (pillEl) {
                    if (labelEl) labelEl.textContent = dragStep.pillLabel
                    pillEl.style.opacity = '1'
                    pillEl.style.transform = `translate3d(${curX - 16}px, ${curY + 16}px, 0)`
                    pillSlot += 1
                  }
                }
              } else {
                const rKey = `drag-drop-${dragStep.targetKey}`
                if (!job.firedRipples.has(rKey)) {
                  job.firedRipples.add(rKey)
                  triggerRipple(dragStep.cursorIdx)
                }
                if (!job.activated.has(dragStep.targetKey)) {
                  job.activated.add(dragStep.targetKey)
                  callbacksRef.current.onSetTargetState(dragStep.targetKey, 'construct')
                }
                claimDesired(dragStep.cursorIdx, dropX, dropY, 18)
              }
            })
          } else {
            // DECONSTRUCT: glide smoothly in from wherever cursor is, collapse, settle 300ms, exit off-screen
            plan.clicks.forEach((clickStep, idx) => {
              const r = getTargetBox(clickStep.domKey)
              if (!r) return
              const tx = clamp(r.x + 60, 28, 1020)
              const ty = clamp(r.y + 30, 14, 604)
              const blockedByEarlier = plan.clicks.some(
                (other, oIdx) =>
                  oIdx < idx &&
                  other.cursorIdx === clickStep.cursorIdx &&
                  elapsed < 220,
              )
              if (blockedByEarlier) return

              if (elapsed < 160) {
                claimDesired(clickStep.cursorIdx, tx, ty, 22)
              } else {
                const rKey = `dec-click-${clickStep.targetKey}`
                if (!job.firedRipples.has(rKey)) {
                  job.firedRipples.add(rKey)
                  triggerRipple(clickStep.cursorIdx)
                }
                if (!job.activated.has(clickStep.targetKey)) {
                  job.activated.add(clickStep.targetKey)
                  callbacksRef.current.onSetTargetState(clickStep.targetKey, 'deconstruct')
                }
                claimDesired(clickStep.cursorIdx, tx, ty, 18)
              }
            })

            plan.drags.forEach((dragStep) => {
              const r = getTargetBox(dragStep.domKey)
              if (!r) return
              const startX = clamp(r.cx, 60, 990)
              const startY = clamp(r.cy, 20, 600)
              const sweepX = dragStep.fromSide === 'left' ? -95 : 1145

              if (elapsed < 150) {
                claimDesired(dragStep.cursorIdx, startX, startY, 22)
              } else if (elapsed < 440) {
                const rKey = `dec-grab-${dragStep.targetKey}`
                if (!job.firedRipples.has(rKey)) {
                  job.firedRipples.add(rKey)
                  triggerRipple(dragStep.cursorIdx)
                }
                if (!job.activated.has(dragStep.targetKey)) {
                  job.activated.add(dragStep.targetKey)
                  callbacksRef.current.onSetTargetState(dragStep.targetKey, 'deconstruct')
                }
                const t = easeInOutCubic(clamp((elapsed - 150) / 290, 0, 1))
                const curX = startX + (sweepX - startX) * t
                claimDesired(dragStep.cursorIdx, curX, startY, 32)

                if (pillSlot < MAX_PILLS) {
                  const pillEl = pillRefs.current[pillSlot]
                  const labelEl = pillLabelRefs.current[pillSlot]
                  if (pillEl) {
                    if (labelEl) labelEl.textContent = dragStep.pillLabel
                    pillEl.style.opacity = '1'
                    pillEl.style.transform = `translate3d(${curX - 16}px, ${startY + 16}px, 0)`
                    pillSlot += 1
                  }
                }
              } else {
                claimDesired(dragStep.cursorIdx, sweepX, startY, 16)
              }
            })

            plan.boxes.forEach((boxStep) => {
              const r = getTargetBox(boxStep.domKey)
              if (!r) return
              const startX = clamp(r.x + 2, 16, 1040)
              const startY = clamp(r.y + 2, 8, 598)
              const endX = clamp(r.rx - 2, 24, 1054)
              const endY = clamp(r.by - 2, 16, 614)
              const fullW = Math.max(16, endX - startX)
              const fullH = Math.max(16, endY - startY)

              if (elapsed < 150) {
                claimDesired(boxStep.cursorIdx, endX, endY, 22)
              } else if (elapsed < 480) {
                const rKey = `dec-box-${boxStep.targetKey}`
                if (!job.firedRipples.has(rKey)) {
                  job.firedRipples.add(rKey)
                  triggerRipple(boxStep.cursorIdx)
                }
                if (!job.activated.has(boxStep.targetKey)) {
                  job.activated.add(boxStep.targetKey)
                  callbacksRef.current.onSetTargetState(boxStep.targetKey, 'deconstruct')
                }
                const t = easeInOutCubic(clamp((elapsed - 150) / 330, 0, 1))
                const s = Math.max(0.06, 1 - t)
                const curX = startX + fullW * s
                const curY = startY + fullH * s
                claimDesired(boxStep.cursorIdx, curX, curY, 34)

                if (boxSlot < MAX_BOXES) {
                  const boxEl = boxRefs.current[boxSlot]
                  const dimEl = boxDimRefs.current[boxSlot]
                  if (boxEl) {
                    boxEl.style.width = `${fullW}px`
                    boxEl.style.height = `${fullH}px`
                    boxEl.style.opacity = '1'
                    boxEl.style.transform = `translate3d(${startX}px, ${startY}px, 0) scale(${s}, ${s})`
                    if (dimEl) {
                      dimEl.textContent = `${Math.round(fullW * s)} × ${Math.round(fullH * s)}`
                    }
                    boxSlot += 1
                  }
                }
              } else {
                claimDesired(boxStep.cursorIdx, startX, startY, 18)
              }
            })

            if (elapsed >= 340) {
              plan.allTargets.forEach((tKey) => {
                if (!job.activated.has(tKey)) {
                  job.activated.add(tKey)
                  callbacksRef.current.onSetTargetState(tKey, 'deconstruct')
                }
              })
            }
          }

          if (elapsed >= totalDuration) {
            completedJobs.push(job)
          }
        })

        // Hide remaining unused box & pill slots cleanly (cursors themselves NEVER fade/hide!)
        for (let i = boxSlot; i < MAX_BOXES; i++) {
          if (boxRefs.current[i]) boxRefs.current[i].style.opacity = '0'
        }
        for (let i = pillSlot; i < MAX_PILLS; i++) {
          if (pillRefs.current[i]) pillRefs.current[i].style.opacity = '0'
        }

        // Complete finished section jobs and transition state machine to 'visible' / 'hidden'
        for (const job of completedJobs) {
          jobs.delete(job.section)
          callbacksRef.current.onSectionComplete(
            job.section,
            job.mode,
            job.plan.allTargets,
          )
        }

        // Smoothly glide every cursor toward its desired target (ease-out exponential lerp, zero snapping)
        let allAtHome = jobs.size === 0
        for (let i = 0; i < CURSOR_CONFIGS.length; i++) {
          const cur = live[i]
          const tgt = desired[i]
          const factor = 1 - Math.exp(-tgt.speed * dt)
          cur.x += (tgt.x - cur.x) * factor
          cur.y += (tgt.y - cur.y) * factor

          const dist = Math.hypot(tgt.x - cur.x, tgt.y - cur.y)
          if (dist < 0.35) {
            cur.x = tgt.x
            cur.y = tgt.y
          } else if (jobs.size === 0) {
            allAtHome = false
          }

          const cEl = cursorRefs.current[i]
          if (cEl) {
            cEl.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0)`
          }
        }

        if (!allAtHome) {
          rafIdRef.current = window.requestAnimationFrame(stepFrame)
        } else {
          rafIdRef.current = 0
          lastNowRef.current = 0
        }
      }

      const startLoop = () => {
        if (!rafIdRef.current) {
          lastNowRef.current = performance.now()
          rafIdRef.current = window.requestAnimationFrame(stepFrame)
        }
      }

      return {
        enqueue(section, mode) {
          const plan = getSectionChoreography(section)
          if (!plan) return

          const isDeconstruct = mode === 'deconstruct'
          const cursorFinishMs = getCursorFinishTime(plan, isDeconstruct)
          const maxActionEnd = Math.max(...cursorFinishMs)
          const totalDuration = maxActionEnd + SETTLE_MS

          jobsRef.current.set(section, {
            section,
            mode,
            isDeconstruct,
            plan,
            startTime: performance.now(),
            activated: new Set(),
            firedRipples: new Set(),
            cursorFinishMs,
            totalDuration,
          })

          startLoop()
        },
        dispose() {
          if (rafIdRef.current) {
            window.cancelAnimationFrame(rafIdRef.current)
            rafIdRef.current = 0
          }
          jobsRef.current.clear()
        },
      }
    },
    [cachedTargetsRef, scrollYRef],
  )

  useEffect(() => {
    const jobs = jobsRef.current
    return () => {
      if (rafIdRef.current) {
        window.cancelAnimationFrame(rafIdRef.current)
        rafIdRef.current = 0
      }
      jobs.clear()
    }
  }, [])

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-50 overflow-hidden"
    >
      {/* Pre-mounted Selection Boxes (composite transform: translate3d + scale only) */}
      {Array.from({ length: MAX_BOXES }).map((_, idx) => (
        <div
          key={`box-${idx}`}
          ref={(el) => {
            boxRefs.current[idx] = el
          }}
          className="absolute top-0 left-0 origin-top-left border border-dashed border-[#C6F432] bg-[#C6F432]/[0.04] will-change-transform"
          style={{ opacity: 0 }}
        >
          <span className="absolute -top-1 -left-1 h-2 w-2 border border-[#C6F432] bg-[#0B0B0C]" />
          <span className="absolute -top-1 -right-1 h-2 w-2 border border-[#C6F432] bg-[#0B0B0C]" />
          <span className="absolute -bottom-1 -left-1 h-2 w-2 border border-[#C6F432] bg-[#0B0B0C]" />
          <span className="absolute -right-1 -bottom-1 h-2 w-2 border border-[#C6F432] bg-[#0B0B0C]" />
          <span
            ref={(el) => {
              boxDimRefs.current[idx] = el
            }}
            className="absolute right-0 -bottom-6 bg-[#C6F432] px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[#0B0B0C]"
          />
        </div>
      ))}

      {/* Pre-mounted Carried Pills (no box-shadow inside 3D Html) */}
      {Array.from({ length: MAX_PILLS }).map((_, idx) => (
        <div
          key={`pill-${idx}`}
          ref={(el) => {
            pillRefs.current[idx] = el
          }}
          className="absolute top-0 left-0 rounded-full border border-[#C6F432] bg-[#0B0B0C] px-3 py-1 font-mono text-[11px] font-medium text-[#C6F432] will-change-transform"
          style={{ opacity: 0 }}
        >
          <span
            ref={(el) => {
              pillLabelRefs.current[idx] = el
            }}
          />
        </div>
      ))}

      {/* Pre-mounted 5 Coordinated Cursors (always opacity 1, parked off-screen behind overflow-hidden) */}
      {CURSOR_CONFIGS.map((cursor, idx) => {
        const isLime = cursor.variant === 'lime'
        const isWhite = cursor.variant === 'white'

        useEffect(() => {
    const jobs = jobsRef.current
    return () => {
      if (rafIdRef.current) {
        window.cancelAnimationFrame(rafIdRef.current)
        rafIdRef.current = 0
      }
      jobs.clear()
    }
  }, [])

  return (
          <div
            key={cursor.id}
            ref={(el) => {
              cursorRefs.current[idx] = el
            }}
            className="absolute top-0 left-0 will-change-transform"
            style={{
              transform: `translate3d(${cursor.home.x}px, ${cursor.home.y}px, 0)`,
            }}
          >
            <span
              ref={(el) => {
                rippleRefs.current[idx] = el
              }}
              className="pointer-events-none absolute -top-2.5 -left-2.5 h-6 w-6 rounded-full border border-[#C6F432]"
              style={{ opacity: 0 }}
            />

            <svg width="17" height="17" viewBox="0 0 18 18" fill="none">
              <path
                d="M2.2 1.8L15.4 7.4L9.2 9.4L7.1 15.5L2.2 1.8Z"
                fill={isLime ? '#C6F432' : isWhite ? '#FFFFFF' : '#0B0B0C'}
                stroke={isWhite ? '#0B0B0C' : '#C6F432'}
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </svg>

            <span
              className={`ml-3 -mt-1 inline-block rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider uppercase ${
                isLime
                  ? 'bg-[#C6F432] text-[#0B0B0C]'
                  : isWhite
                    ? 'border border-[#1F1F22] bg-[#FFFFFF] text-[#0B0B0C]'
                    : 'border border-[#C6F432] bg-[#0B0B0C] text-[#C6F432]'
              }`}
            >
              {cursor.label}
            </span>
          </div>
        )
      })}
    </div>
  )
})

export default memo(AgentCursors)
