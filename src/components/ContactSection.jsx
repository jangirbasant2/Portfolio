import { memo, useEffect, useRef, useState } from 'react'
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  Mail,
  MessageSquare,
  Phone,
} from 'lucide-react'
import TypewriterText from './TypewriterText'

const EMAIL = 'champbasant@gmail.com'

const SOCIAL_LINKS = [
  {
    label: 'WhatsApp',
    value: '+91 9983351356',
    href: 'https://wa.me/919983351356',
    icon: MessageSquare,
  },
  {
    label: 'GitHub',
    value: 'JangirBasant2',
    href: 'https://github.com/JangirBasant2',
    icon: ArrowUpRight,
  },
  {
    label: 'LinkedIn',
    value: 'basant-jangir',
    href: 'https://www.linkedin.com/in/basant-jangir-508862377',
    icon: ArrowUpRight,
  },
  {
    label: 'Instagram',
    value: '@cbj0_7',
    href: 'https://www.instagram.com/cbj0_7',
    icon: ArrowUpRight,
  },
]

function getAnimClass(phase) {
  if (phase === 'construct') return 'build-assembled'
  if (phase === 'deconstruct') return 'build-deconstructed'
  return 'build-unbuilt'
}

function ContactSection({
  onScrollTop,
  phase = 'construct',
  cardPhase: cardPhaseProp,
  headerPhase: headerPhaseProp,
  actionsPhase: actionsPhaseProp,
  compact = false,
  mobile = false,
}) {
  const [copied, setCopied] = useState(false)
  const copyTimerRef = useRef(null)

  const cardPhase = cardPhaseProp ?? phase
  const headerPhase = headerPhaseProp ?? phase
  const actionsPhase = actionsPhaseProp ?? phase
  const isConstructed = headerPhase === 'construct'

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setCopied(true)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = EMAIL
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopied(true)
    }
    if (copyTimerRef.current) {
      window.clearTimeout(copyTimerRef.current)
    }
    copyTimerRef.current = window.setTimeout(() => {
      copyTimerRef.current = null
      setCopied(false)
    }, 2200)
  }

  return (
    <footer
      id="contact"
      className={`scroll-mt-16 border-t border-[#1F1F22] bg-[#0B0B0C] ${
        mobile ? 'pt-7 pb-12' : compact ? 'pt-10 pb-10' : 'pt-20 pb-12 md:pt-28'
      }`}
    >
      <div className={`mx-auto max-w-6xl ${mobile ? 'px-4' : compact ? 'px-7' : 'px-6 md:px-10'}`}>
        <div data-cursor-target="contact-card">
          <div
            className={`border border-[#1F1F22] bg-[#0B0B0C] ${
              mobile ? 'p-5' : compact ? 'p-8' : 'p-7 sm:p-10 md:p-14'
            } ${getAnimClass(cardPhase)}`}
          >
            <div data-cursor-target="contact-header">
              <p className="font-mono text-xs tracking-[0.2em] text-[#C6F432] uppercase">
                <TypewriterText
                  text="04 / CONTACT"
                  active={isConstructed}
                  speed={16}
                  delay={20}
                  showCursor={false}
                />
              </p>

              <div
                className={
                  mobile
                    ? 'mt-3 flex flex-col gap-5'
                    : compact
                      ? 'mt-4 flex flex-row items-end justify-between gap-8'
                      : 'mt-4 flex flex-col gap-8 md:flex-row md:items-end md:justify-between'
                }
              >
                <div className="min-w-0 flex-1">
                  <h2
                    className={`font-display font-bold tracking-tight text-white ${
                      mobile ? 'text-2xl leading-tight' : 'text-3xl sm:text-4xl md:text-5xl'
                    }`}
                  >
                    <TypewriterText
                      text="Let's build something practical."
                      active={isConstructed}
                      speed={22}
                      delay={240}
                    />
                  </h2>
                  <p
                    className={`max-w-xl leading-relaxed text-white/68 ${
                      mobile ? 'mt-3 text-[13px]' : 'mt-4 text-sm sm:text-base'
                    }`}
                  >
                    Open to engineering collaborations, CAD/technical projects, and practical AI
                    automation systems.
                  </p>
                </div>

                <div
                  data-cursor-target="contact-actions"
                  className={`${
                    mobile
                      ? 'grid w-full grid-cols-1 gap-2.5'
                      : compact
                        ? 'grid w-fit shrink-0 grid-cols-1 gap-3'
                        : 'grid w-full shrink-0 grid-cols-1 gap-3 sm:w-fit'
                  } ${getAnimClass(actionsPhase)}`}
                >
                  <a
                    href={`mailto:${EMAIL}`}
                    className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#C6F432] font-mono font-semibold tracking-[0.12em] whitespace-nowrap text-[#0B0B0C] uppercase transition-colors hover:bg-[#d6ff52] active:scale-[0.99] ${
                      mobile ? 'px-4 py-3 text-[11px]' : 'px-5 py-3 text-xs tracking-[0.14em]'
                    }`}
                  >
                    <Mail className="h-4 w-4 shrink-0" />
                    <span>{EMAIL}</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className={`inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 border border-[#1F1F22] bg-[#0B0B0C] font-mono tracking-[0.12em] whitespace-nowrap text-white uppercase transition-colors hover:border-[#C6F432] hover:text-[#C6F432] ${
                      mobile ? 'px-4 py-3 text-[11px]' : 'px-5 py-3 text-xs tracking-[0.14em]'
                    }`}
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#C6F432]" />
                        <span className="text-[#C6F432]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 shrink-0" />
                        <span>Copy Email</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div
              className={`border-t border-[#1F1F22] ${
                mobile
                  ? 'mt-6 grid grid-cols-2 gap-2.5 pt-5'
                  : compact
                    ? 'mt-8 grid grid-cols-5 gap-3.5 pt-7'
                    : 'mt-10 grid grid-cols-1 gap-4 pt-8 sm:grid-cols-2 lg:grid-cols-5'
              }`}
            >
              <a
                href="tel:+919983351356"
                className={`group flex flex-col justify-between border border-[#1F1F22] transition-colors hover:border-[#C6F432] ${
                  mobile ? 'col-span-2 p-3.5' : 'p-4'
                } ${getAnimClass(actionsPhase)}`}
              >
                <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-white/50 uppercase sm:text-[11px]">
                  <span>Phone</span>
                  <Phone className="h-3.5 w-3.5 text-white/40 transition-colors group-hover:text-[#C6F432]" />
                </div>
                <span className="mt-2.5 font-mono text-xs text-white transition-colors group-hover:text-[#C6F432]">
                  +91 9983351356
                </span>
              </a>

              {SOCIAL_LINKS.map((link, idx) => {
                const Icon = link.icon
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`group flex flex-col justify-between border border-[#1F1F22] transition-colors hover:border-[#C6F432] ${
                      mobile ? 'min-w-0 p-3' : 'p-4'
                    } ${getAnimClass(actionsPhase)}`}
                    style={
                      actionsPhase === 'construct'
                        ? { '--build-delay': `${idx * 55}ms` }
                        : actionsPhase === 'deconstruct'
                          ? { '--build-delay': `${(SOCIAL_LINKS.length - 1 - idx) * 40}ms` }
                          : undefined
                    }
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.14em] text-white/50 uppercase sm:text-[11px] sm:tracking-[0.16em]">
                      <span>{link.label}</span>
                      <Icon className="h-3.5 w-3.5 shrink-0 text-white/40 transition-colors group-hover:text-[#C6F432]" />
                    </div>
                    <span className="mt-2.5 truncate font-mono text-[11px] text-white transition-colors group-hover:text-[#C6F432] sm:text-xs">
                      {link.value}
                    </span>
                  </a>
                )
              })}
            </div>
          </div>
        </div>

        <div
          className={`flex border-t border-[#1F1F22] ${
            mobile
              ? 'mt-6 flex-col items-start gap-3 pt-4'
              : compact
                ? 'mt-7 flex-row items-center justify-between gap-4 pt-5'
                : 'mt-8 flex-col items-start justify-between gap-4 pt-6 sm:flex-row sm:items-center'
          }`}
        >
          <p className="font-mono text-[11px] tracking-[0.12em] text-white/45 uppercase sm:text-xs sm:tracking-[0.14em]">
            &copy; {new Date().getFullYear()} BASANT JANGIR. ALL RIGHTS RESERVED.
          </p>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              onScrollTop?.(e)
            }}
            className="pointer-events-auto relative z-30 inline-flex min-h-[40px] cursor-pointer items-center gap-2 px-1 py-1.5 font-mono text-xs tracking-[0.16em] text-white/60 uppercase transition-colors hover:text-[#C6F432]"
          >
            <span>Back to Top</span>
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </footer>
  )
}

export default memo(ContactSection)
