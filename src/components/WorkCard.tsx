import { useRef, type CSSProperties, type MouseEvent } from 'react'
import { DEFAULT_ACCENT, MASK_COLORS, seriesById } from '../data/series'
import { l, t } from '../i18n'
import { IconHeart } from '../icons'
import type { Lang, Work } from '../types'

interface Props {
  work: Work
  lang: Lang
  likes: number
  liked: boolean
  onOpen: (work: Work) => void
  onLike: (id: string) => void
  onHoverAccent: (accent: string | null) => void
}

export function WorkCard({ work, lang, likes, liked, onOpen, onLike, onHoverAccent }: Props) {
  const cardRef = useRef<HTMLElement>(null)
  const ver = work.versions[0]
  const series = seriesById(work.series)
  const accent = series?.accent || DEFAULT_ACCENT
  const mask = MASK_COLORS[work.mask] || MASK_COLORS.black
  const hasBack = work.versions.some((v) => v.sides.back && Object.keys(v.sides.back).length > 0)
  const readyCount = (['ai', 'render', 'jlc'] as const).filter((k) => ver.sides.front?.[k] || ver.sides.back?.[k]).length

  const onMove = (e: MouseEvent<HTMLElement>) => {
    const el = cardRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`)
    el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`)
    el.style.setProperty('--rx', `${((0.5 - py) * 7).toFixed(2)}deg`)
    el.style.setProperty('--ry', `${((px - 0.5) * 9).toFixed(2)}deg`)
  }

  const onLeave = () => {
    const el = cardRef.current
    if (el) {
      el.style.setProperty('--rx', '0deg')
      el.style.setProperty('--ry', '0deg')
    }
    onHoverAccent(null)
  }

  return (
    <article
      ref={cardRef}
      className="work-card"
      style={{ '--card-accent': accent } as CSSProperties}
      onMouseEnter={() => onHoverAccent(accent)}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      <div
        className="work-stage"
        role="button"
        tabIndex={0}
        aria-label={l(lang, work.title)}
        onClick={() => onOpen(work)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onOpen(work)
          }
        }}
      >
        <div className="work-frame">
          <img
            src={ver.thumb}
            width={ver.thumbW}
            height={ver.thumbH}
            alt={l(lang, work.title)}
            loading="lazy"
            decoding="async"
          />
          <span className="work-sheen" aria-hidden />
        </div>

        <div className="work-badges">
          {work.versions.length > 1 && (
            <span className="badge badge-versions">
              {work.versions.length} {t(lang, 'versions')}
            </span>
          )}
          {hasBack && <span className="badge">{lang === 'zh' ? '正反双面' : '2-sided'}</span>}
          <span className="badge badge-views" title={lang === 'zh' ? '已上传视图数' : 'Uploaded views'}>
            {readyCount}/3
          </span>
        </div>
      </div>

      <div className="work-body">
        <div className="work-head">
          <button type="button" className="work-title-btn" onClick={() => onOpen(work)}>
            {l(lang, work.title)}
          </button>
          <button
            type="button"
            className={`like-chip ${liked ? 'is-liked' : ''}`}
            onClick={() => onLike(work.id)}
            aria-pressed={liked}
            aria-label={liked ? t(lang, 'liked') : t(lang, 'like')}
          >
            <IconHeart filled={liked} width={16} height={16} />
            {likes > 0 && <span>{likes}</span>}
          </button>
        </div>

        <p className="work-desc">{l(lang, work.desc)}</p>

        <div className="work-meta">
          {series && <span className="series-tag">{l(lang, series.name)}</span>}
          <span className="mask-tag" title={l(lang, mask.name)}>
            <i className="mask-dot" style={{ background: mask.hex }} />
            {l(lang, mask.name)}
          </span>
          {work.size && <span className="size-tag">{work.size}</span>}
        </div>
      </div>
    </article>
  )
}
