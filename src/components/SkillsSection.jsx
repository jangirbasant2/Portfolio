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
  mobile = false,
}) {
  return (
    <div data-cursor-target={`skill-group-${gIdx}`} className="h-full">
      <div
        className={`flex h-full flex-col justify-between border border-[#1F1F22] bg-[#0B0B0C] ${
          mobile ? 'p-4' : 'p-6 md:p-7'
        } ${getAnimClass(boxPhase)}`}
      >
        <div>
          <div className={`flex items-center justify-between border-b border-[#1F1F22] ${mobile ? 'pb-3' : 'pb-4'}`}>
            <span className="font-mono text-xs tracking-[0.18em] text-[#C6F432]">
              {group.index}
            </span>
            <span className="font-mono text-[10px] tracking-[0.16em] text-white/40 uppercase">
              {group.items.length} TOOLS
            </span>
          </div>

          <h3
            className={`font-display font-bold tracking-tight text-white ${
              mobile ? 'mt-4 text-lg' : 'mt-5 text-xl'
            }`}
          >
            {group.category}
          </h3>

          <div
            data-cursor-target={`skill-pills-${gIdx}`}
            className={`flex flex-wrap gap-2 ${mobile ? 'mt-3.5' : 'mt-5'}`}
          >
            {group.items.map((skill, sIdx) => (
              <span
                key={skill}
                className={`rounded-full border border-[#1F1F22] bg-[#0B0B0C] font-mono text-white/80 transition-colors duration-150 hover:border-[#C6F432] hover:text-[#C6F432] ${
                  mobile ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
                } ${getAnimClass(pillsPhase)}`}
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
  mobile = false,
}) {
  const headerPhase = headerPhaseProp ?? phase
  const headerConstructed = headerPhase === 'construct'
  const boxPhases = [g0Phase ?? phase, g1Phase ?? phase, g2Phase ?? phase]
  const pillPhases = [p0Phase ?? phase, p1Phase ?? phase, p2Phase ?? phase]

  return (
    <section
      id="skills"
      className={`scroll-mt-16 border-t border-[#1F1F22] bg-[#0B0B0C] ${
        mobile ? 'py-8' : compact ? 'pt-12 pb-12' : 'py-20 md:py-28'
      }`}
    >
      <div className={`mx-auto max-w-6xl ${mobile ? 'px-4' : compact ? 'px-7' : 'px-6 md:px-10'}`}>
        <div
          data-cursor-target="skills-header"
          className={`border-b border-[#1F1F22] ${mobile ? 'mb-6 pb-4' : 'mb-10 pb-6'} ${getAnimClass(
            headerPhase,
          )}`}
        >
          <p className="font-mono text-xs tracking-[0.2em] text-[#C6F432] uppercase">
            <TypewriterText
              text="02 / CAPABILITIES"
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
              text="Skills & Stack"
              active={headerConstructed}
              speed={24}
              delay={240}
            />
          </h2>
        </div>

        <div
          className={
            mobile
              ? 'grid grid-cols-1 gap-4'
              : compact
                ? 'grid grid-cols-3 gap-6'
                : 'grid grid-cols-1 gap-6 md:grid-cols-3'
          }
        >
          {SKILL_GROUPS.map((group, gIdx) => (
            <SkillGroupCard
              key={group.index}
              group={group}
              gIdx={gIdx}
              mobile={mobile}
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
