import { memo } from 'react'
import { ArrowDownRight, Terminal } from 'lucide-react'
import TypewriterText from './TypewriterText'

function getAnimClass(phase) {
  if (phase === 'construct') return 'build-assembled'
  if (phase === 'deconstruct') return 'build-deconstructed'
  return 'build-unbuilt'
}

function IntroContent({
  onNavigate,
  phase = 'construct',
  cardPhase: cardPhaseProp,
  typePhase: typePhaseProp,
  ctaPhase: ctaPhaseProp,
  compact = false,
  mobile = false,
}) {
  const cardPhase = cardPhaseProp ?? phase
  const typePhase = typePhaseProp ?? phase
  const ctaPhase = ctaPhaseProp ?? phase

  const isTypingActive = typePhase === 'construct'

  return (
    <div
      className={`mx-auto flex w-full max-w-6xl flex-col justify-center ${
        mobile
          ? 'px-4 py-5'
          : compact
            ? 'min-h-[612px] px-6 pt-8 pb-8'
            : 'px-6 pt-20 pb-12 md:px-10 md:pt-24'
      }`}
    >
      <div data-cursor-target="intro-card">
        <div
          className={`border border-[#1F1F22] bg-[#0B0B0C] ${
            mobile ? 'p-5' : compact ? 'p-8' : 'p-7 sm:p-10 md:p-14'
          } ${getAnimClass(cardPhase)}`}
        >
          <div
            className={`flex flex-wrap items-center justify-between gap-2 border-b border-[#1F1F22] ${
              mobile ? 'pb-3.5' : 'gap-4 pb-5'
            }`}
          >
            <div
              className={`flex items-center gap-2 font-mono tracking-[0.18em] text-[#C6F432] uppercase ${
                mobile ? 'text-[10px]' : 'gap-2.5 text-xs tracking-[0.2em]'
              }`}
            >
              <Terminal className="h-3.5 w-3.5 shrink-0" />
              <TypewriterText
                text={mobile ? '// ABOUT' : '// ABOUT • PROFILE'}
                active={isTypingActive}
                speed={15}
                delay={20}
                showCursor={false}
              />
            </div>
            <span
              className={`font-mono tracking-[0.14em] text-white/50 uppercase ${
                mobile ? 'text-[10px]' : 'text-xs tracking-[0.16em]'
              }`}
            >
              SYS_STATUS: ACTIVE
            </span>
          </div>

          <div
            data-cursor-target="intro-headline"
            className={mobile ? 'mt-5' : compact ? 'mt-7' : 'mt-8 md:mt-10'}
          >
            <h1
              className={`font-display font-bold tracking-tight text-white ${
                mobile
                  ? 'text-[30px] leading-[1.08]'
                  : compact
                    ? 'text-5xl'
                    : 'text-4xl sm:text-5xl md:text-7xl'
              }`}
            >
              <TypewriterText
                text="BASANT Jangir"
                active={isTypingActive}
                speed={26}
                delay={140}
              />
            </h1>

            <p
              className={`max-w-3xl font-display leading-snug font-medium text-white/90 ${
                mobile
                  ? 'mt-3 text-[17px]'
                  : compact
                    ? 'mt-4 text-2xl'
                    : 'mt-4 text-xl sm:text-2xl md:text-[28px]'
              }`}
            >
              <TypewriterText
                text="Mechanical Engineering Student & Tech Builder — "
                active={isTypingActive}
                speed={14}
                delay={460}
                showCursor={false}
              />
              <TypewriterText
                text="Designing Systems, CAD, & AI Workflows."
                active={isTypingActive}
                speed={14}
                delay={1120}
                className="text-[#C6F432]"
              />
            </p>

            <p
              className={`max-w-2xl leading-relaxed text-white/70 ${
                mobile ? 'mt-3.5 text-[13px]' : compact ? 'mt-5 text-sm' : 'mt-5 text-base md:text-lg'
              }`}
            >
              <TypewriterText
                text="I bridge mechanical engineering fundamentals with modern software and AI automation. From engineering design and analysis to building custom web tools and desktop assistants, I focus on practical, high-leverage systems that actually work."
                active={isTypingActive}
                speed={10}
                delay={1680}
                showCursor={false}
              />
            </p>
          </div>

          <div
            data-cursor-target="intro-cta"
            className={`border-t border-[#1F1F22] ${
              mobile ? 'mt-5 pt-4' : compact ? 'mt-7 pt-6' : 'mt-10 pt-8'
            }`}
          >
            <div
              className={`${
                mobile ? 'flex flex-col gap-2.5' : 'flex flex-wrap items-center gap-4'
              } ${getAnimClass(ctaPhase)}`}
            >
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className={`inline-flex cursor-pointer items-center justify-center gap-2 bg-[#C6F432] font-mono text-xs font-semibold tracking-[0.16em] text-[#0B0B0C] uppercase transition-transform hover:-translate-y-0.5 ${
                  mobile ? 'min-h-[44px] w-full px-4 py-3' : 'px-6 py-3'
                }`}
              >
                <span>Explore Projects</span>
                <ArrowDownRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className={`inline-flex cursor-pointer items-center justify-center gap-2 border border-[#1F1F22] bg-transparent font-mono text-xs tracking-[0.16em] text-white uppercase transition-colors hover:border-[#C6F432] hover:text-[#C6F432] ${
                  mobile ? 'min-h-[44px] w-full px-4 py-3' : 'px-6 py-3'
                }`}
              >
                <span>Contact Me</span>
              </button>

              {/*
                Resume Download Button Placeholder:
                Uncomment and update href="/resume.pdf" once your PDF resume is placed in public/
                <a
                  href="/resume.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-[#1F1F22] px-6 py-3 font-mono text-xs tracking-[0.16em] text-white/80 uppercase transition-colors hover:border-[#C6F432] hover:text-[#C6F432]"
                >
                  Download Resume
                </a>
              */}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default memo(IntroContent)
