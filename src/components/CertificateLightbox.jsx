import { memo, useEffect } from 'react'
import { ArrowLeft, ArrowRight, ExternalLink, ShieldCheck, X } from 'lucide-react'
import { CERTIFICATES } from '../data/certificates'

function CertificateLightbox({
  activeIndex,
  onClose,
  onPrev,
  onNext,
  mobile = false,
}) {
  const cert = activeIndex !== null ? CERTIFICATES[activeIndex] : null

  useEffect(() => {
    if (!cert) return undefined
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowLeft') onPrev()
      else if (e.key === 'ArrowRight') onNext()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [cert, onClose, onPrev, onNext])

  if (!cert) return null

  const counter = `${String(activeIndex + 1).padStart(2, '0')} / ${String(
    CERTIFICATES.length,
  ).padStart(2, '0')}`

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={cert.title}
      className="absolute inset-0 z-[80] flex flex-col bg-[#0B0B0C] text-white"
    >
      {/* Top Lightbox Toolbar */}
      <div
        className={`flex shrink-0 items-center justify-between gap-3 border-b border-[#1F1F22] bg-[#0B0B0C] ${
          mobile ? 'px-4 py-3' : 'px-6 py-3.5'
        }`}
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-[#C6F432] uppercase">
            <span>{counter}</span>
            <span className="text-white/30">/</span>
            <span className="truncate text-white/65">{cert.category}</span>
          </div>
          <h3
            className={`mt-0.5 truncate font-display font-bold text-white ${
              mobile ? 'text-sm' : 'text-base'
            }`}
          >
            {cert.title}
          </h3>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <a
            href={cert.fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1.5 border border-[#C6F432] bg-[#C6F432] font-mono text-[10px] font-semibold tracking-[0.12em] text-[#0B0B0C] uppercase transition-opacity hover:opacity-90 ${
              mobile ? 'min-h-[36px] px-2.5 py-1.5' : 'px-3 py-1.5 text-[11px]'
            }`}
          >
            <span>{mobile ? 'PDF' : 'Open PDF'}</span>
            <ExternalLink className="h-3 w-3" />
          </a>

          <button
            type="button"
            aria-label="Close certificate preview"
            onClick={onClose}
            className={`inline-flex cursor-pointer items-center justify-center border border-[#1F1F22] bg-[#0B0B0C] text-white transition-colors hover:border-[#C6F432] hover:text-[#C6F432] ${
              mobile ? 'h-9 w-9' : 'h-8 w-8'
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main Preview Image */}
      <div
        className={`relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-[#070709] ${
          mobile ? 'p-3' : 'p-6'
        }`}
      >
        <img
          src={cert.preview}
          alt={`${cert.title} full preview`}
          className="max-h-full max-w-full border border-[#1F1F22] object-contain"
        />
      </div>

      {/* Bottom Footer + Navigation */}
      <div
        className={`flex shrink-0 items-center justify-between gap-3 border-t border-[#1F1F22] bg-[#0B0B0C] ${
          mobile ? 'px-4 py-3' : 'px-6 py-3'
        }`}
      >
        <div className="min-w-0 flex-1">
          <p className="truncate font-mono text-[11px] text-white/75">{cert.issuer}</p>
          <div className="mt-0.5 flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-[0.14em] text-white/45 uppercase">
            <span>ISSUED {cert.date}</span>
            {cert.verifyUrl && (
              <a
                href={cert.verifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#C6F432] hover:underline"
              >
                <ShieldCheck className="h-3 w-3" />
                <span>Verify</span>
              </a>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            aria-label="Previous certificate in preview"
            onClick={onPrev}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-[#1F1F22] text-white transition-colors hover:border-[#C6F432] hover:text-[#C6F432]"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Next certificate in preview"
            onClick={onNext}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-[#1F1F22] text-white transition-colors hover:border-[#C6F432] hover:text-[#C6F432]"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default memo(CertificateLightbox)
