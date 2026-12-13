import { ArrowUpRight } from 'lucide-react'

const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
]

export default function Navbar({ visible, activeSection, onNavigate }) {
  return (
    <header
      className={`fixed top-0 right-0 left-0 z-40 border-b border-[#1F1F22] bg-[#0B0B0C]/98 transition-[transform,opacity] duration-300 ${
        visible
          ? 'translate-y-0 opacity-100'
          : 'pointer-events-none -translate-y-4 opacity-0'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 md:px-10">
        <button
          type="button"
          onClick={() => onNavigate('about')}
          className="group flex shrink-0 cursor-pointer items-center gap-2 text-left whitespace-nowrap sm:gap-2.5"
        >
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#C6F432] transition-transform group-hover:scale-125" />
          <span className="font-display text-xs font-bold tracking-[0.1em] text-white uppercase sm:text-sm sm:tracking-[0.12em]">
            BASANT<span className="hidden sm:inline"> JANGIR</span>
          </span>
        </button>

        <nav aria-label="Primary Navigation" className="flex items-center gap-3.5 sm:gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative cursor-pointer font-mono text-[11px] tracking-[0.08em] uppercase transition-colors sm:text-xs sm:tracking-[0.14em] ${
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
            className="hidden items-center gap-1 border border-[#1F1F22] px-3 py-1.5 font-mono text-[11px] tracking-[0.14em] text-white/80 uppercase transition-colors hover:border-[#C6F432] hover:text-[#C6F432] md:inline-flex"
          >
            GitHub
            <ArrowUpRight className="h-3 w-3" />
          </a>
        </nav>
      </div>
    </header>
  )
}
