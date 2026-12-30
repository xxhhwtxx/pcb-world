import type { CSSProperties } from 'react'
import { MASK_COLORS, seriesById } from '../data/series'
import { l, t } from '../i18n'
import { IconHeart } from '../icons'
import type { Lang, Work } from '../types'

interface Props {
  work: Work
  rank?: number
  lang: Lang
  likes: number
  liked: boolean
  onOpen: (work: Work) => void
  onLike: (id: string) => void
  onHoverAccent: (accent: string | null) => void
}

export function WorkCard({
  work,
  rank,
  lang,
  likes,
  liked,
  onOpen,
  onLike,
  onHoverAccent,
}: Props) {
  const ver = work.versions[0]
  const series = seriesById(work.series)
  const rgb = work.rgb || series?.rgb || '232, 196, 104'
  const accent = series?.accent || '#e8c468'
  const mask = MASK_COLORS[work.mask] || MASK_COLORS.black
  const hasPcb = work.versions.some(
    (v) =>
      Boolean(v.downloads.gerber) ||
      Boolean(v.sides.front?.render) ||
      Boolean(v.sides.front?.jlc) ||
      Boolean(v.sides.back),
  )

  return (
    <article
      className="art-card"
      style={
        {
          '--card-rgb': rgb,
          '--card-accent': accent,
        } as CSSProperties
      }
      onMouseEnter={() => onHoverAccent(accent)}
      onMouseLeave={() => onHoverAccent(null)}
    >
      <div
        className="art-thumb-wrap"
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
        <img
          src={ver.thumb}
          width={ver.thumbW}
          height={ver.thumbH}
          alt={l(lang, work.title)}
          loading="lazy"
          decoding="async"
          className="art-thumb"
        />

        <div className="art-overlay-top">
          {rank !== undefined && rank < 3 && likes > 0 && (
            <span className="art-chip art-chip-rank">TOP {rank + 1}</span>
          )}
          {hasPcb && <span className="art-chip art-chip-ready">{t(lang, 'fabricatedBadge')}</span>}
          {work.versions.length > 1 && (
            <span className="art-chip art-chip-ver">
              {work.versions.length} {t(lang, 'versions')}
            </span>
          )}
        </div>
      </div>

      <div className="art-foot">
        <div className="art-info">
          <button type="button" className="art-title" onClick={() => onOpen(work)}>
            {l(lang, work.title)}
          </button>
          <div className="art-sub">
            <i className="mask-dot" style={{ background: mask.hex }} title={l(lang, mask.name)} />
            <span>{series ? l(lang, series.name) : work.series}</span>
          </div>
        </div>

        <button
          type="button"
          className={`vote-pill ${liked ? 'is-liked' : ''}`}
          onClick={() => onLike(work.id)}
          aria-pressed={liked}
          aria-label={liked ? t(lang, 'liked') : t(lang, 'like')}
        >
          <IconHeart filled={liked} width={15} height={15} />
          <span>{likes > 0 ? likes : t(lang, 'voteBtn')}</span>
        </button>
      </div>
    </article>
  )
}
