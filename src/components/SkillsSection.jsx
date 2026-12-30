import { memo } from 'react'
import TypewriterText from './TypewriterText'

const SKILL_GROUPS = [
  {
    index: '01',
    category: 'Engineering & Design',
    items: [
      'AutoCAD',
      'MATLAB',
      'Engineering Mechanics',
      'Thermodynamics',
      'Material Science',
    ],
  },
  {
    index: '02',
    category: 'Software & AI',
    items: [
      'Web Development (HTML/CSS/JS)',
      'AI Workflows & Automation',
      'Prompt Engineering',
      'Git & GitHub',
    ],
  },
  {
    index: '03',
    category: 'Tools & Platforms',
    items: ['Windows PowerShell', 'VS Code', 'Antigravity', 'NotebookLM'],
  },
]

function getAnimClass(phase) {
  if (phase === 'construct') return 'build-assembled'
  if (phase === 'deconstruct') return 'build-deconstructed'
  return 'build-unbuilt'
}

const SkillGroupCard = memo(function SkillGroupCard({
  group,
  gIdx,
  boxPhase,
  pillsPhase,
}) {
  return (
    <div data-cursor-target={`skill-group-${gIdx}`} className="h-full">
      <div
        className={`flex h-full flex-col justify-between border border-[#1F1F22] bg-[#0B0B0C] p-6 md:p-7 ${getAnimClass(
          boxPhase,
        )}`}
      >
        <div>
          <div className="flex items-center justify-between border-b border-[#1F1F22] pb-4">
            <span className="font-mono text-xs tracking-[0.18em] text-[#C6F432]">
              {group.index}
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#1F1F22]" />
          </div>

          <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-white">
            {group.category}
          </h3>

          <div
            data-cursor-target={`skill-pills-${gIdx}`}
            className="mt-5 flex flex-wrap gap-2"
          >
            {group.items.map((skill, sIdx) => (
              <span
                key={skill}
                className={`rounded-full border border-[#1F1F22] bg-[#0B0B0C] px-3 py-1.5 font-mono text-xs text-white/80 transition-colors duration-150 hover:border-[#C6F432] hover:text-[#C6F432] ${getAnimClass(
                  pillsPhase,
                )}`}
                style={
                  pillsPhase === 'construct'
                    ? { '--build-delay': `${sIdx * 45}ms` }
                    : pillsPhase === 'deconstruct'
                      ? { '--build-delay': `${(group.items.length - 1 - sIdx) * 30}ms` }
                      : undefined
                }
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
})

function SkillsSection({
  phase = 'construct',
  headerPhase: headerPhaseProp,
  g0Phase,
  p0Phase,
  g1Phase,
  p1Phase,
  g2Phase,
  p2Phase,
  compact = false,
}) {
  const headerPhase = headerPhaseProp ?? phase
  const headerConstructed = headerPhase === 'construct'
  const boxPhases = [g0Phase ?? phase, g1Phase ?? phase, g2Phase ?? phase]
  const pillPhases = [p0Phase ?? phase, p1Phase ?? phase, p2Phase ?? phase]

  return (
    <section
      id="skills"
      className={`scroll-mt-16 border-t border-[#1F1F22] bg-[#0B0B0C] ${
        compact ? 'py-14' : 'py-20 md:py-28'
      }`}
    >
      <div className={`mx-auto max-w-6xl ${compact ? 'px-6' : 'px-6 md:px-10'}`}>
        <div
          data-cursor-target="skills-header"
          className={`mb-10 border-b border-[#1F1F22] pb-6 ${getAnimClass(headerPhase)}`}
        >
          <p className="font-mono text-xs tracking-[0.2em] text-[#C6F432] uppercase">
            <TypewriterText
              text="// 02 • CAPABILITIES"
              active={headerConstructed}
              speed={16}
              delay={20}
              showCursor={false}
            />
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl">
            <TypewriterText
              text="Skills & Stack"
              active={headerConstructed}
              speed={24}
              delay={240}
            />
          </h2>
        </div>

        <div className={compact ? 'grid grid-cols-3 gap-6' : 'grid grid-cols-1 gap-6 md:grid-cols-3'}>
          {SKILL_GROUPS.map((group, gIdx) => (
            <SkillGroupCard
              key={group.index}
              group={group}
              gIdx={gIdx}
              boxPhase={boxPhases[gIdx]}
              pillsPhase={pillPhases[gIdx]}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export default memo(SkillsSection)
