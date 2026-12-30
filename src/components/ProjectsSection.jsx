import { memo, useEffect, useMemo, useState } from 'react'
import {
  ArrowUpRight,
  ExternalLink,
  FolderGit2,
  GitFork,
  Star,
} from 'lucide-react'
import TypewriterText from './TypewriterText'

const GITHUB_USER = 'JangirBasant2'
const GITHUB_API_URL = `https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=100`
const GITHUB_PROFILE_URL = `https://github.com/${GITHUB_USER}`
const EXCLUDED_REPOS = ['Nikita_birthdy_web']
const EXCLUDED_REPO_SET = new Set(EXCLUDED_REPOS.map((name) => name.toLowerCase()))

const IGNORED_IMAGE_PATTERNS = [
  'shields.io',
  'badge',
  'komarev',
  'github-readme-stats',
  'streak-stats',
  'badgen.net',
  'travis-ci',
  'codecov.io',
  '.svg',
]

function normalizeHomepageUrl(url) {
  if (!url || typeof url !== 'string') return null
  const trimmed = url.trim()
  if (!trimmed) return null
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

function formatRepoTitle(name) {
  return String(name || '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function formatUpdatedLabel(isoDate) {
  if (!isoDate) return null
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return null
  const formatted = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
  })
    .format(date)
    .toUpperCase()
  return `UPDATED ${formatted}`
}

function isIgnoredBadgeOrIcon(url) {
  const lower = String(url || '').toLowerCase()
  if (!lower || lower.startsWith('data:')) return true
  return IGNORED_IMAGE_PATTERNS.some((pattern) => lower.includes(pattern))
}

function resolveReadmeImageUrl(rawUrl, repoName, branch) {
  if (!rawUrl) return null
  const cleaned = rawUrl
    .trim()
    .replace(/^<|>$/g, '')
    .split(/\s+/)[0]
    .replace(/^["']|["']$/g, '')

  if (!cleaned || isIgnoredBadgeOrIcon(cleaned)) return null

  if (/^https?:\/\//i.test(cleaned)) {
    return cleaned
  }
  if (cleaned.startsWith('//')) {
    return `https:${cleaned}`
  }

  const cleanRelativePath = cleaned.replace(/^\.?\//, '').replace(/^\/+/, '')
  if (!cleanRelativePath) return null
  return `https://raw.githubusercontent.com/${GITHUB_USER}/${repoName}/${branch}/${cleanRelativePath}`
}

function extractReadmeScreenshot(markdown, repoName, branch) {
  if (!markdown) return null
  const regex = /!\[[^\]]*\]\(([^)]+)\)|<img[^>]+src=["']([^"']+)["']/gi
  let match = regex.exec(markdown)
  while (match !== null) {
    const candidate = match[1] || match[2]
    const resolved = resolveReadmeImageUrl(candidate, repoName, branch)
    if (resolved) return resolved
    match = regex.exec(markdown)
  }
  return null
}

async function fetchRepoReadmeScreenshot(repo, signal) {
  const branch = repo.default_branch || 'main'
  const rawReadmeUrl = `https://raw.githubusercontent.com/${GITHUB_USER}/${repo.name}/${branch}/README.md`
  try {
    const res = await fetch(rawReadmeUrl, { cache: 'no-store', signal })
    if (!res.ok) return null
    const text = await res.text()
    return extractReadmeScreenshot(text, repo.name, branch)
  } catch {
    return null
  }
}

function getAnimClass(phase) {
  if (phase === 'construct') return 'build-assembled'
  if (phase === 'deconstruct') return 'build-deconstructed'
  return 'build-unbuilt'
}

function getImageRevealClass(phase) {
  if (phase === 'construct') return 'img-reveal-construct'
  if (phase === 'deconstruct') return 'img-reveal-deconstruct'
  return 'img-reveal-unbuilt'
}

const ProjectPreviewImage = memo(function ProjectPreviewImage({
  title,
  localSrc,
  readmeSrc,
  repoName,
  revealPhase,
}) {
  const candidates = useMemo(() => {
    const list = []
    if (localSrc) list.push(localSrc)
    if (readmeSrc) list.push(readmeSrc)
    if (repoName) {
      list.push(`https://opengraph.githubassets.com/1/${GITHUB_USER}/${repoName}`)
    }
    return list
  }, [localSrc, readmeSrc, repoName])

  const [attemptIdx, setAttemptIdx] = useState(0)

  useEffect(() => {
    setAttemptIdx(0)
  }, [localSrc, readmeSrc, repoName])

  const activeSrc = attemptIdx < candidates.length ? candidates[attemptIdx] : null
  const revealClass = getImageRevealClass(revealPhase)

  const handleImgError = () => {
    setAttemptIdx((prev) => prev + 1)
  }

  return (
    <div className="relative aspect-video w-full overflow-hidden border border-[#1F1F22] bg-[#0B0B0C]">
      <div className={`relative h-full w-full ${revealClass}`}>
        {activeSrc ? (
          <img
            src={activeSrc}
            alt={`${title} preview`}
            loading="lazy"
            decoding="async"
            onError={handleImgError}
            className="h-full w-full object-cover object-center transition-transform duration-500 ease-out will-change-transform group-hover:scale-105"
          />
        ) : (
          <div className="relative flex h-full w-full flex-col justify-between border border-[#C6F432]/30 bg-[#0B0B0C] p-4 transition-transform duration-500 ease-out will-change-transform group-hover:scale-105">
            <span className="absolute top-0 right-0 h-3.5 w-3.5 border-t-2 border-r-2 border-[#C6F432]" />
            <span className="absolute bottom-0 left-0 h-3.5 w-3.5 border-b-2 border-l-2 border-[#C6F432]" />

            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C6F432]" />
              <span className="font-mono text-[10px] tracking-[0.16em] text-white/45 uppercase">
                PREVIEW // 16:9
              </span>
            </div>

            <p className="font-display text-lg font-bold tracking-tight text-white sm:text-xl">
              {title}
            </p>

            <div className="h-[2px] w-12 bg-[#C6F432]" />
          </div>
        )}
      </div>

      {revealPhase === 'construct' && (
        <div
          aria-hidden="true"
          className="scanline-sweep-track pointer-events-none absolute inset-0 overflow-hidden"
        >
          <span className="block h-full w-[2px] bg-[#C6F432]" />
        </div>
      )}
    </div>
  )
})

const ProjectCard = memo(function ProjectCard({
  repo,
  idx,
  cardPhase,
  imgPhase,
  tagsPhase,
  mobile = false,
}) {
  const cardKey = `project-card-${idx}`
  const imgKey = `project-img-${idx}`
  const tagsKey = `project-tags-${idx}`

  const formattedTitle = useMemo(() => formatRepoTitle(repo.name), [repo.name])
  const liveDemoUrl = useMemo(() => normalizeHomepageUrl(repo.homepage), [repo.homepage])
  const updatedLabel = useMemo(() => formatUpdatedLabel(repo.updated_at), [repo.updated_at])

  const pillTags = useMemo(() => {
    const seen = new Set()
    const list = []
    if (repo.language) {
      seen.add(repo.language.toLowerCase())
      list.push({ label: repo.language, accent: true })
    }
    if (Array.isArray(repo.topics)) {
      repo.topics.slice(0, 4).forEach((topic) => {
        if (!seen.has(topic.toLowerCase())) {
          seen.add(topic.toLowerCase())
          list.push({ label: topic, accent: false })
        }
      })
    }
    return list
  }, [repo.language, repo.topics])

  const localSrc = `/images/projects/${String(repo.name || '').toLowerCase()}.png`

  return (
    <div data-cursor-target={cardKey} className="h-full">
      <article
        className={`group flex h-full flex-col justify-between border border-[#1F1F22] bg-[#0B0B0C] transition-colors duration-200 hover:border-[#C6F432] ${
          mobile ? 'p-4' : 'p-5'
        } ${getAnimClass(cardPhase)}`}
      >
        <div>
          <div data-cursor-target={imgKey}>
            <ProjectPreviewImage
              title={formattedTitle}
              localSrc={localSrc}
              readmeSrc={repo.readmeImage}
              repoName={repo.name}
              revealPhase={imgPhase}
            />
          </div>

          <div className="mt-4 flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] tracking-[0.16em] text-white/50 uppercase">
              {updatedLabel || `GITHUB // ${String(idx + 1).padStart(2, '0')}`}
            </span>
            <div className="flex items-center gap-3 font-mono text-[11px] text-white/50">
              {repo.stargazers_count > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Star className="h-3 w-3 text-[#C6F432]" />
                  {repo.stargazers_count}
                </span>
              )}
              {repo.forks_count > 0 && (
                <span className="inline-flex items-center gap-1">
                  <GitFork className="h-3 w-3" />
                  {repo.forks_count}
                </span>
              )}
              <FolderGit2 className="h-3.5 w-3.5 text-white/40 transition-colors group-hover:text-[#C6F432]" />
            </div>
          </div>

          <h3
            className={`font-display font-bold tracking-tight text-white transition-colors group-hover:text-[#C6F432] ${
              mobile ? 'mt-3 text-lg' : 'mt-3.5 text-xl'
            }`}
          >
            {formattedTitle}
          </h3>

          <p
            className={`line-clamp-3 leading-relaxed text-white/68 ${
              mobile ? 'mt-2 text-[13px]' : 'mt-2.5 text-sm'
            }`}
          >
            {repo.description?.trim() || 'Open-source project on GitHub'}
          </p>

          {pillTags.length > 0 && (
            <div data-cursor-target={tagsKey} className="mt-4 flex flex-wrap gap-2">
              {pillTags.map((tag) => (
                <span
                  key={tag.label}
                  className={`border px-2.5 py-1 font-mono text-[11px] tracking-wide ${
                    tag.accent
                      ? 'border-[#C6F432]/60 text-[#C6F432]'
                      : 'border-[#1F1F22] text-white/80'
                  } ${getAnimClass(tagsPhase)}`}
                >
                  {tag.label}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between gap-4 border-t border-[#1F1F22] pt-4">
          <a
            href={repo.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-mono text-xs tracking-[0.12em] text-white/85 uppercase transition-colors hover:text-[#C6F432]"
          >
            <span>GitHub</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>

          {liveDemoUrl && (
            <a
              href={liveDemoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-[#C6F432] px-3 py-1.5 font-mono text-[11px] font-semibold tracking-[0.12em] text-[#0B0B0C] uppercase transition-transform hover:-translate-y-0.5"
            >
              <span>Live Demo</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </article>
    </div>
  )
})

function ProjectSkeletonGrid() {
  return (
    <>
      {Array.from({ length: 2 }).map((_, idx) => (
        <div
          key={idx}
          className="flex min-h-[300px] animate-pulse flex-col justify-between border border-[#1F1F22] bg-[#0B0B0C] p-5"
        >
          <div className="aspect-video w-full bg-[#1F1F22]" />
          <div className="mt-4 h-6 w-3/4 bg-[#1F1F22]" />
          <div className="mt-3 h-4 w-full bg-[#1F1F22]" />
          <div className="mt-5 h-4 w-1/2 bg-[#1F1F22]" />
        </div>
      ))}
    </>
  )
}

function ProjectsSection({
  phase = 'construct',
  headerPhase: headerPhaseProp,
  rowPhases = null,
  targetStates = null,
  compact = false,
  mobile = false,
  onReposLoaded,
}) {
  const [repos, setRepos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const headerPhase = headerPhaseProp ?? targetStates?.['projects-header'] ?? phase
  const headerConstructed = headerPhase === 'construct'
  const headerAnim = getAnimClass(headerPhase)

  useEffect(() => {
    const controller = new AbortController()

    async function fetchRepos() {
      try {
        setLoading(true)
        setError(false)
        const res = await fetch(GITHUB_API_URL, {
          cache: 'no-store',
          signal: controller.signal,
          headers: { Accept: 'application/vnd.github+json' },
        })
        if (!res.ok) {
          throw new Error(`GitHub API returned ${res.status}`)
        }
        const data = await res.json()
        if (!Array.isArray(data)) {
          throw new Error('Unexpected GitHub API payload')
        }

        const filtered = data.filter((repo) => {
          const repoNameLower = String(repo.name || '').toLowerCase()
          const repoUrlLower = String(repo.html_url || '').toLowerCase()
          const isExcluded =
            EXCLUDED_REPO_SET.has(repoNameLower) ||
            EXCLUDED_REPOS.some((excluded) => repoUrlLower.endsWith(`/${excluded.toLowerCase()}`))
          return (
            !repo.fork &&
            repoNameLower !== GITHUB_USER.toLowerCase() &&
            !isExcluded
          )
        })

        const sorted = [...filtered].sort((a, b) => {
          const aPriority =
            (normalizeHomepageUrl(a.homepage) ? 2 : 0) +
            (a.stargazers_count > 0 ? 1 : 0)
          const bPriority =
            (normalizeHomepageUrl(b.homepage) ? 2 : 0) +
            (b.stargazers_count > 0 ? 1 : 0)
          if (bPriority !== aPriority) return bPriority - aPriority
          return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
        })

        const enriched = await Promise.all(
          sorted.map(async (repo) => ({
            ...repo,
            readmeImage: await fetchRepoReadmeScreenshot(repo, controller.signal),
          })),
        )

        if (!controller.signal.aborted) {
          setRepos(enriched)
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(true)
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchRepos()
    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (!loading && !error) {
      onReposLoaded?.(repos)
    }
  }, [loading, error, repos, onReposLoaded])

  const repoCountLabel = useMemo(() => {
    if (loading) return 'SYNCING GITHUB...'
    if (error) return 'GITHUB SYNC PAUSED'
    return `${repos.length} PUBLIC REPO${repos.length === 1 ? '' : 'S'} SYNCED`
  }, [loading, error, repos.length])

  return (
    <section
      id="projects"
      className={`scroll-mt-16 border-t border-[#1F1F22] bg-[#0B0B0C] ${
        mobile ? 'py-8' : compact ? 'py-14' : 'py-20 md:py-28'
      }`}
    >
      <div className={`mx-auto max-w-6xl ${mobile ? 'px-4' : compact ? 'px-6' : 'px-6 md:px-10'}`}>
        <div
          data-cursor-target="projects-header"
          className={`flex justify-between border-b border-[#1F1F22] ${
            mobile
              ? 'mb-6 flex-col items-start gap-3 pb-4'
              : compact
                ? 'mb-10 flex-row items-end gap-6 pb-6'
                : 'mb-10 flex-col gap-6 pb-6 md:flex-row md:items-end'
          }`}
        >
          <div className={headerAnim}>
            <p className="font-mono text-xs tracking-[0.2em] text-[#C6F432] uppercase">
              <TypewriterText
                text="// 01 • SELECTED WORK"
                active={headerConstructed}
                speed={16}
                delay={30}
                showCursor={false}
              />
            </p>
            <h2
              className={`font-display font-bold tracking-tight text-white ${
                mobile ? 'mt-2 text-2xl' : 'mt-3 text-3xl sm:text-4xl md:text-5xl'
              }`}
            >
              <TypewriterText text="Projects" active={headerConstructed} speed={28} delay={220} />
            </h2>
          </div>

          <div
            className={`flex flex-wrap items-center gap-3 ${
              mobile ? 'w-full justify-between' : ''
            } ${headerAnim}`}
          >
            <span className="font-mono text-[10px] tracking-[0.14em] text-white/45 uppercase sm:text-[11px]">
              {repoCountLabel}
            </span>
            <a
              href={GITHUB_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex w-fit items-center gap-2 border border-[#1F1F22] font-mono tracking-[0.14em] text-white/80 uppercase transition-colors hover:border-[#C6F432] hover:text-[#C6F432] ${
                mobile ? 'min-h-[38px] px-3 py-1.5 text-[10px]' : 'px-4 py-2 text-xs'
              }`}
            >
              <span>github.com/{GITHUB_USER}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Unified 2-Column Grid (1-Column on Mobile Phone View) */}
        <div
          className={
            mobile
              ? 'grid grid-cols-1 gap-4'
              : compact
                ? 'grid grid-cols-2 gap-5'
                : 'grid grid-cols-1 gap-5 md:grid-cols-2'
          }
        >
          {loading && <ProjectSkeletonGrid />}

          {!loading &&
            !error &&
            repos.map((repo, idx) => {
              const rowIdx = Math.floor(idx / 2)
              const fallbackRowPhase = rowPhases?.[`projects-row-${rowIdx}`] ?? phase
              return (
                <ProjectCard
                  key={repo.id}
                  repo={repo}
                  idx={idx}
                  mobile={mobile}
                  cardPhase={targetStates?.[`project-card-${idx}`] ?? fallbackRowPhase}
                  imgPhase={targetStates?.[`project-img-${idx}`] ?? fallbackRowPhase}
                  tagsPhase={targetStates?.[`project-tags-${idx}`] ?? fallbackRowPhase}
                />
              )
            })}
        </div>

        {!loading && error && (
          <div className={`mt-5 border border-[#1F1F22] bg-[#0B0B0C] p-6 ${headerAnim}`}>
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <p className="font-mono text-xs tracking-[0.12em] text-white/65">
                // Public GitHub feed temporarily rate-limited — view all repositories directly on
                GitHub.
              </p>
              <a
                href={GITHUB_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-2 border border-[#1F1F22] px-4 py-2 font-mono text-xs tracking-[0.14em] text-[#C6F432] uppercase transition-colors hover:border-[#C6F432]"
              >
                <span>Open GitHub</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

export default memo(ProjectsSection)
