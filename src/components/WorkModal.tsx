import { useEffect, useRef, useState, type TouchEvent } from 'react'
import QRCode from 'qrcode'
import { TransformComponent, TransformWrapper } from 'react-zoom-pan-pinch'
import { MASK_COLORS, seriesById } from '../data/series'
import { SITE } from '../data/site'
import { l, t } from '../i18n'
import {
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconClose,
  IconCopy,
  IconDownload,
  IconFlip,
  IconHeart,
  IconReset,
  IconShare,
  IconZoomIn,
  IconZoomOut,
} from '../icons'
import { shareUrl } from '../lib/route'
import { TABS, type Lang, type Route, type Side, type Tab, type Version, type Work } from '../types'

interface Props {
  work: Work
  route: Route
  lang: Lang
  likes: number
  liked: boolean
  onRoute: (r: Route, replace?: boolean) => void
  onClose: () => void
  onLike: (id: string) => void
  onPickTag: (tag: string) => void
}

const firstReadyTab = (ver: Version, side: Side): Tab =>
  TABS.find((k) => Boolean(ver.sides[side]?.[k])) || 'ai'

/** 将 2200px WebP 高清画稿无损导出为真实 PNG 文件下载，无需在服务器重复存储百兆 PNG */
async function downloadAsPng(srcUrl: string, filename: string) {
  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.src = srcUrl
  await img.decode()
  const canvas = document.createElement('canvas')
  canvas.width = img.naturalWidth
  canvas.height = img.naturalHeight
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('no 2d ctx')
  ctx.drawImage(img, 0, 0)
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/png'))
  if (!blob) throw new Error('toBlob failed')
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 5000)
}

export function WorkModal({
  work,
  route,
  lang,
  likes,
  liked,
  onRoute,
  onClose,
  onLike,
  onPickTag,
}: Props) {
  const ver = work.versions.find((v) => v.id === route.v) || work.versions[0]
  const hasBack = Boolean(ver.sides.back && Object.keys(ver.sides.back).length > 0)
  const side: Side = route.side === 'back' && hasBack ? 'back' : 'front'
  const tab: Tab = route.tab && TABS.includes(route.tab) ? route.tab : firstReadyTab(ver, side)
  const shot = ver.sides[side]?.[tab]
  const fallbackShot =
    shot || ver.sides.front?.ai || ver.sides.front?.render || ver.sides.front?.jlc

  const shotKey = `${work.id}-${ver.id}-${side}-${tab}`
  const [zoom, setZoom] = useState({ key: shotKey, scale: 1 })
  const scale = zoom.key === shotKey ? zoom.scale : 1
  const [shareOpen, setShareOpen] = useState(false)
  const [qrUrl, setQrUrl] = useState('')
  const [copied, setCopied] = useState(false)
  const [exporting, setExporting] = useState(false)
  const swipeX = useRef<number | null>(null)

  const currentRoute: Route = { id: work.id, v: ver.id, side, tab }
  const fullShareUrl = shareUrl(currentRoute)

  const hasPcbFiles =
    Boolean(ver.downloads.gerber) ||
    Boolean(ver.sides.front?.render) ||
    Boolean(ver.sides.front?.jlc)

  useEffect(() => {
    if (!shareOpen) return
    QRCode.toDataURL(fullShareUrl, {
      width: 240,
      margin: 1,
      color: { dark: '#0d0c14', light: '#f7f1e3' },
    })
      .then(setQrUrl)
      .catch(() => setQrUrl(''))
  }, [shareOpen, fullShareUrl])

  const stepTab = (dir: -1 | 1) => {
    const idx = (TABS.indexOf(tab) + dir + TABS.length) % TABS.length
    onRoute({ ...currentRoute, tab: TABS[idx] }, true)
  }

  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowLeft') stepTab(-1)
      else if (e.key === 'ArrowRight') stepTab(1)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  })

  const onTouchStart = (e: TouchEvent) => {
    if (scale > 1.05 || e.touches.length !== 1) {
      swipeX.current = null
      return
    }
    swipeX.current = e.touches[0].clientX
  }

  const onTouchEnd = (e: TouchEvent) => {
    if (swipeX.current === null || e.changedTouches.length !== 1) return
    const dx = e.changedTouches[0].clientX - swipeX.current
    swipeX.current = null
    if (Math.abs(dx) > 54) stepTab(dx < 0 ? 1 : -1)
  }

  const selectVersion = (next: Version) => {
    const nextHasBack = Boolean(next.sides.back && Object.keys(next.sides.back).length > 0)
    const nextSide: Side = side === 'back' && nextHasBack ? 'back' : 'front'
    const nextTab: Tab = next.sides[nextSide]?.[tab] ? tab : firstReadyTab(next, nextSide)
    onRoute({ id: work.id, v: next.id, side: nextSide, tab: nextTab }, true)
  }

  const toggleSide = () => {
    const nextSide: Side = side === 'front' ? 'back' : 'front'
    const nextTab: Tab = ver.sides[nextSide]?.[tab] ? tab : firstReadyTab(ver, nextSide)
    onRoute({ ...currentRoute, side: nextSide, tab: nextTab }, true)
  }

  const copyShare = () => {
    navigator.clipboard?.writeText(fullShareUrl)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  const handleSavePng = async () => {
    if (ver.downloads.png) {
      const a = document.createElement('a')
      a.href = ver.downloads.png
      a.download = ''
      a.click()
      return
    }
    if (!fallbackShot || exporting) return
    setExporting(true)
    try {
      await downloadAsPng(fallbackShot.src, `West-Trail_${work.id}_${ver.id}.png`)
    } finally {
      setExporting(false)
    }
  }

  const series = seriesById(work.series)
  const mask = MASK_COLORS[work.mask] || MASK_COLORS.black

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={l(lang, work.title)}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left / Top: 3-Part Interactive Darkroom */}
        <div className="viewer-col">
          <div className="viewer-topbar">
            <div className="tab-group" role="tablist">
              {TABS.map((k) => {
                const exists = Boolean(ver.sides[side]?.[k])
                return (
                  <button
                    key={k}
                    type="button"
                    role="tab"
                    aria-selected={tab === k}
                    className={`tab-btn ${tab === k ? 'is-active' : ''}`}
                    onClick={() => onRoute({ ...currentRoute, tab: k }, true)}
                  >
                    <i className={`tab-dot ${exists ? '' : 'is-missing'}`} />
                    {t(lang, `tab_${k}`)}
                  </button>
                )
              })}
            </div>

            <div className="viewer-top-right">
              {hasBack && (
                <button type="button" className="side-switch" onClick={toggleSide}>
                  <IconFlip width={14} height={14} />
                  <span>{side === 'front' ? t(lang, 'front') : t(lang, 'back')}</span>
                </button>
              )}
              <button
                type="button"
                className="icon-btn mobile-close-btn"
                onClick={onClose}
                aria-label={t(lang, 'close')}
              >
                <IconClose width={18} height={18} />
              </button>
            </div>
          </div>

          {shot ? (
            <TransformWrapper
              key={shotKey}
              minScale={1}
              maxScale={8}
              centerOnInit
              wheel={{ step: 0.18 }}
              doubleClick={{ mode: 'toggle', step: 2.4 }}
              onTransform={(_, state) => setZoom({ key: shotKey, scale: state.scale })}
            >
              {({ zoomIn, zoomOut, resetTransform }) => (
                <>
                  <div className="viewer-canvas" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
                    <button
                      type="button"
                      className="nav-arrow nav-prev"
                      onClick={() => stepTab(-1)}
                      aria-label="Previous view"
                    >
                      <IconChevronLeft width={18} height={18} />
                    </button>

                    <TransformComponent wrapperClass="zoom-wrap" contentClass="zoom-content">
                      <img
                        src={shot.src}
                        width={shot.w}
                        height={shot.h}
                        alt={`${l(lang, work.title)} — ${t(lang, `tab_${tab}`)}`}
                        className="viewer-img"
                        draggable={false}
                      />
                    </TransformComponent>

                    <button
                      type="button"
                      className="nav-arrow nav-next"
                      onClick={() => stepTab(1)}
                      aria-label="Next view"
                    >
                      <IconChevronRight width={18} height={18} />
                    </button>
                  </div>

                  <div className="zoom-hud">
                    <span className="zoom-hint">{t(lang, 'zoomHint')}</span>
                    <div className="zoom-controls">
                      <button type="button" className="icon-btn" onClick={() => zoomOut(0.4)} aria-label="Zoom out">
                        <IconZoomOut width={15} height={15} />
                      </button>
                      <span className="zoom-pct">{Math.round(scale * 100)}%</span>
                      <button type="button" className="icon-btn" onClick={() => zoomIn(0.4)} aria-label="Zoom in">
                        <IconZoomIn width={15} height={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => resetTransform()}
                        title={t(lang, 'reset')}
                        aria-label={t(lang, 'reset')}
                      >
                        <IconReset width={14} height={14} />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </TransformWrapper>
          ) : (
            <div className="viewer-canvas" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
              <button
                type="button"
                className="nav-arrow nav-prev"
                onClick={() => stepTab(-1)}
                aria-label="Previous view"
              >
                <IconChevronLeft width={18} height={18} />
              </button>

              <div className="pending-card">
                <svg width="52" height="36" viewBox="0 0 52 36" fill="none" aria-hidden>
                  <rect x="2" y="2" width="48" height="32" rx="6" stroke="currentColor" strokeWidth="1.6" />
                  <path d="M10 12h10l5 5h12l5-5M10 24h12l5-5h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  <circle cx="25" cy="17" r="2.5" fill="currentColor" />
                </svg>
                <p className="pending-title">{t(lang, 'pendingVoteTitle')}</p>
                <p className="pending-sub">{t(lang, 'pendingVoteSub')}</p>
                <button
                  type="button"
                  className={`vote-cta-inline ${liked ? 'is-liked' : ''}`}
                  onClick={() => onLike(work.id)}
                >
                  <IconHeart filled={liked} width={16} height={16} />
                  <span>
                    {liked ? t(lang, 'liked') : t(lang, 'voteBtn')}
                    {likes > 0 ? ` · ${likes}` : ''}
                  </span>
                </button>
              </div>

              <button
                type="button"
                className="nav-arrow nav-next"
                onClick={() => stepTab(1)}
                aria-label="Next view"
              >
                <IconChevronRight width={18} height={18} />
              </button>
            </div>
          )}
        </div>

        {/* Right / Bottom: Editions, Specs, Vote & Downloads */}
        <div className="info-col">
          <div className="info-top">
            <div>
              {series && <span className="series-tag">{l(lang, series.name)}</span>}
              <h2 className="info-title">{l(lang, work.title)}</h2>
            </div>
            <button
              type="button"
              className="icon-btn desktop-close-btn"
              onClick={onClose}
              aria-label={t(lang, 'close')}
            >
              <IconClose width={18} height={18} />
            </button>
          </div>

          {work.versions.length > 1 && (
            <div>
              <p className="block-label">
                {t(lang, 'version')} ({work.versions.length})
              </p>
              <div className="ver-strip">
                {work.versions.map((v, i) => (
                  <button
                    key={v.id}
                    type="button"
                    className={`ver-item ${v.id === ver.id ? 'is-active' : ''}`}
                    onClick={() => selectVersion(v)}
                  >
                    <img src={v.thumb} alt={l(lang, v.label) || `V${i + 1}`} loading="lazy" />
                    <span>{l(lang, v.label) || `V${i + 1}`}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <p className="info-desc">{l(lang, work.desc)}</p>

          {work.tags.length > 0 && (
            <div className="tag-row">
              {work.tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className="tag-chip"
                  onClick={() => {
                    onPickTag(tag)
                    onClose()
                  }}
                >
                  #{tag}
                </button>
              ))}
            </div>
          )}

          <div className="specs-grid">
            <div className="spec-cell">
              <span>{t(lang, 'mask')}</span>
              <strong>
                <i className="mask-dot" style={{ background: mask.hex }} />
                {l(lang, mask.name)}
              </strong>
            </div>
            <div className="spec-cell">
              <span>{t(lang, 'status')}</span>
              <strong>{hasPcbFiles ? t(lang, 'fabricatedBadge') : t(lang, 'votingBadge')}</strong>
            </div>
            <div className="spec-cell">
              <span>{t(lang, 'series')}</span>
              <strong>{series ? l(lang, series.name) : work.series}</strong>
            </div>
            <div className="spec-cell">
              <span>{t(lang, 'size')}</span>
              <strong className="spec-mono">{work.size || '100 × 56.25 mm'}</strong>
            </div>
          </div>

          <div className="action-row desktop-actions">
            <button
              type="button"
              className={`act-btn act-vote ${liked ? 'is-liked' : ''}`}
              onClick={() => onLike(work.id)}
              aria-pressed={liked}
            >
              <IconHeart filled={liked} width={17} height={17} />
              <span>{liked ? t(lang, 'liked') : t(lang, 'voteBtn')}</span>
              {likes > 0 && <span>· {likes}</span>}
            </button>

            <button
              type="button"
              className="act-btn"
              onClick={() => setShareOpen((v) => !v)}
              aria-expanded={shareOpen}
            >
              <IconShare width={17} height={17} />
              <span>{t(lang, 'share')}</span>
            </button>
          </div>

          {shareOpen && (
            <div className="share-panel">
              {qrUrl && <img src={qrUrl} alt="QR Code" className="share-qr" />}
              <div className="share-right">
                <p>{t(lang, 'scanQr')}</p>
                <span className="share-url">{fullShareUrl}</span>
                <button type="button" className="act-btn" onClick={copyShare}>
                  {copied ? <IconCheck width={15} height={15} /> : <IconCopy width={15} height={15} />}
                  <span>{copied ? t(lang, 'copied') : t(lang, 'copyLink')}</span>
                </button>
              </div>
            </div>
          )}

          <div>
            <p className="block-label">{t(lang, 'download')}</p>
            <div className="dl-stack">
              {ver.downloads.gerber ? (
                <a className="dl-btn" href={ver.downloads.gerber} download>
                  <div className="dl-text">
                    <strong>{t(lang, 'dlGerber')}</strong>
                    <small>{t(lang, 'dlGerberSub')}</small>
                  </div>
                  <IconDownload width={19} height={19} />
                </a>
              ) : (
                <div className="dl-btn is-disabled" aria-disabled="true">
                  <div className="dl-text">
                    <strong>{t(lang, 'dlGerberPending')}</strong>
                    <small>{t(lang, 'dlGerberSub')}</small>
                  </div>
                  <IconDownload width={19} height={19} />
                </div>
              )}

              <button
                type="button"
                className="dl-btn is-secondary"
                onClick={handleSavePng}
                disabled={exporting || !fallbackShot}
              >
                <div className="dl-text">
                  <strong>{exporting ? t(lang, 'dlPngBusy') : t(lang, 'dlPng')}</strong>
                  <small>{t(lang, 'dlPngSub')}</small>
                </div>
                <IconDownload width={19} height={19} />
              </button>
            </div>

            <p className="license-note">
              <a href={SITE.license.url} target="_blank" rel="noreferrer">
                {SITE.license.name}
              </a>{' '}
              · {l(lang, SITE.license.text)}
            </p>
          </div>
        </div>

        {/* Mobile Sticky Thumb Vote Bar */}
        <div className="mobile-vote-bar">
          <button
            type="button"
            className={`act-btn act-vote ${liked ? 'is-liked' : ''}`}
            onClick={() => onLike(work.id)}
            aria-pressed={liked}
          >
            <IconHeart filled={liked} width={17} height={17} />
            <span>
              {liked ? t(lang, 'liked') : t(lang, 'voteBtn')}
              {likes > 0 ? ` (${likes})` : ''}
            </span>
          </button>
          <button type="button" className="act-btn mobile-bar-sub" onClick={() => setShareOpen((v) => !v)}>
            <IconShare width={17} height={17} />
          </button>
          <button
            type="button"
            className="act-btn mobile-bar-sub"
            onClick={handleSavePng}
            disabled={exporting || !fallbackShot}
            aria-label={t(lang, 'dlPng')}
          >
            <IconDownload width={17} height={17} />
          </button>
        </div>
      </div>
    </div>
  )
}
