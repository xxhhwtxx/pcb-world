import { useEffect, useMemo, useState } from 'react'
import { AboutSection, FloatingContact } from './components/AboutContact'
import { IntroAnimation } from './components/IntroAnimation'
import { WorkCard } from './components/WorkCard'
import { WorkModal } from './components/WorkModal'
import rawCatalog from './data/catalog.json'
import { DEFAULT_ACCENT, SERIES, seriesById } from './data/series'
import { SITE } from './data/site'
import { l, t } from './i18n'
import { IconClose, IconPlay, IconSearch } from './icons'
import { useLikes } from './lib/likes'
import { parseHash, useRoute } from './lib/route'
import type { Lang, Work } from './types'

const WORKS = rawCatalog as Work[]
const LANG_KEY = 'pcbw_lang'
const SEEN_KEY = 'pcbw_intro_seen'

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    const saved = localStorage.getItem(LANG_KEY)
    if (saved === 'zh' || saved === 'en') return saved
    return navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en'
  })

  const [route, setRoute] = useRoute()
  const [introState, setIntroState] = useState<{ open: boolean; fast: boolean }>(() => {
    // 直接通过分享链接打开某个作品时跳过开场，直达作品大图
    if (parseHash().id) return { open: false, fast: true }
    const seen = localStorage.getItem(SEEN_KEY) === '1'
    return { open: true, fast: seen }
  })

  const [seriesFilter, setSeriesFilter] = useState<string>('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<'new' | 'popular'>('new')
  const [hoverAccent, setHoverAccent] = useState<string | null>(null)

  const { countOf, isLiked, toggle } = useLikes()

  const activeWork = useMemo(
    () => (route.id ? WORKS.find((w) => w.id === route.id) || null : null),
    [route.id],
  )

  /** 页面强调色：详情作品系列 > 当前选中系列 > 悬停卡片系列 > 默认沉金 */
  const activeAccent = useMemo(() => {
    if (activeWork) return seriesById(activeWork.series)?.accent || DEFAULT_ACCENT
    if (seriesFilter !== 'all') return seriesById(seriesFilter)?.accent || DEFAULT_ACCENT
    if (hoverAccent) return hoverAccent
    return DEFAULT_ACCENT
  }, [activeWork, seriesFilter, hoverAccent])

  useEffect(() => {
    document.documentElement.style.setProperty('--accent', activeAccent)
  }, [activeAccent])

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
    localStorage.setItem(LANG_KEY, lang)
  }, [lang])

  /** 只在筛选栏显示当前已有作品的系列（新增某系列作品后会自动出现） */
  const activeSeries = useMemo(() => {
    const counts = new Map<string, number>()
    for (const w of WORKS) counts.set(w.series, (counts.get(w.series) || 0) + 1)
    return SERIES.filter((s) => (counts.get(s.id) || 0) > 0).map((s) => ({
      ...s,
      count: counts.get(s.id) || 0,
    }))
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = WORKS.filter((w) => {
      if (seriesFilter !== 'all' && w.series !== seriesFilter) return false
      if (!q) return true
      const s = seriesById(w.series)
      const hay = [
        w.title.zh,
        w.title.en,
        w.desc.zh,
        w.desc.en,
        w.mask,
        s?.name.zh || '',
        s?.name.en || '',
        ...w.tags,
      ]
        .join(' ')
        .toLowerCase()
      return hay.includes(q)
    })

    return [...list].sort((a, b) => {
      if (sort === 'popular') {
        const diff = countOf(b.id) - countOf(a.id)
        if (diff !== 0) return diff
      }
      return b.date.localeCompare(a.date)
    })
  }, [seriesFilter, query, sort, countOf])

  const totalVersions = useMemo(
    () => WORKS.reduce((sum, w) => sum + w.versions.length, 0),
    [],
  )

  return (
    <>
      {introState.open && (
        <IntroAnimation
          lang={lang}
          fast={introState.fast}
          onDone={() => {
            localStorage.setItem(SEEN_KEY, '1')
            setIntroState({ open: false, fast: true })
          }}
        />
      )}

      <header className="topbar">
        <div className="topbar-inner">
          <a href="#works" className="brand">
            <span className="brand-mark" aria-hidden>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <rect x="2.5" y="4.5" width="19" height="15" rx="3.5" stroke="currentColor" strokeWidth="1.7" />
                <path d="M6.5 9.5h4l2.5 2.5h4.5M6.5 15h4.5l2.5-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                <circle cx="13.5" cy="12" r="1.7" fill="currentColor" />
              </svg>
            </span>
            <span className="brand-text">
              {SITE.author}
              <span className="brand-sep">·</span>
              {t(lang, 'siteName')}
            </span>
          </a>

          <nav className="nav-actions">
            <a href="#works" className="nav-link">
              {t(lang, 'navWorks')}
            </a>
            <a href="#about" className="nav-link">
              {t(lang, 'navAbout')}
            </a>
            <button
              type="button"
              className="pill-btn"
              onClick={() => setIntroState({ open: true, fast: false })}
              title={t(lang, 'welcome')}
              aria-label={t(lang, 'welcome')}
            >
              <IconPlay width={14} height={14} />
            </button>
            <button
              type="button"
              className="pill-btn lang-btn"
              onClick={() => setLang((cur) => (cur === 'zh' ? 'en' : 'zh'))}
            >
              {lang === 'zh' ? 'EN' : '中文'}
            </button>
          </nav>
        </div>
      </header>

      <main className="page-shell">
        <section className="hero">
          <div>
            <h1 className="hero-title">{t(lang, 'heroTitle')}</h1>
            <p className="hero-sub">{t(lang, 'heroSub')}</p>
          </div>

          <svg className="hero-trace" viewBox="0 0 240 92" fill="none" aria-hidden>
            <path
              d="M6 20H72L96 44H174L194 24H232M24 68H86L110 44M132 72H184L204 52H232"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle cx="6" cy="20" r="3.5" fill="currentColor" />
            <circle cx="24" cy="68" r="3.5" stroke="currentColor" strokeWidth="1.6" fill="#0b0a0e" />
            <circle cx="132" cy="72" r="3.5" fill="currentColor" />
            <circle cx="232" cy="24" r="4" stroke="currentColor" strokeWidth="1.6" fill="#0b0a0e" />
            <circle cx="232" cy="52" r="3.5" fill="currentColor" />
          </svg>
        </section>

        <section id="works">
          <div className="toolbar">
            <div className="series-bar" role="tablist" aria-label={t(lang, 'series')}>
              <button
                type="button"
                role="tab"
                aria-selected={seriesFilter === 'all'}
                className={`series-pill ${seriesFilter === 'all' ? 'is-active' : ''}`}
                style={{ '--pill-color': DEFAULT_ACCENT } as React.CSSProperties}
                onClick={() => setSeriesFilter('all')}
              >
                <span>{t(lang, 'all')}</span>
                <span className="series-count">{WORKS.length}</span>
              </button>

              {activeSeries.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={seriesFilter === s.id}
                  className={`series-pill ${seriesFilter === s.id ? 'is-active' : ''}`}
                  style={{ '--pill-color': s.accent } as React.CSSProperties}
                  onClick={() => setSeriesFilter((cur) => (cur === s.id ? 'all' : s.id))}
                >
                  <i className="series-swatch" />
                  <span>{l(lang, s.name)}</span>
                  <span className="series-count">{s.count}</span>
                </button>
              ))}
            </div>

            <div className="controls-right">
              <div className="search-box">
                <IconSearch width={15} height={15} />
                <input
                  type="search"
                  className="search-input"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t(lang, 'search')}
                  aria-label={t(lang, 'search')}
                />
                {query && (
                  <button
                    type="button"
                    className="search-clear"
                    onClick={() => setQuery('')}
                    aria-label={t(lang, 'close')}
                  >
                    <IconClose width={14} height={14} />
                  </button>
                )}
              </div>

              <select
                className="sort-select"
                value={sort}
                onChange={(e) => setSort(e.target.value as 'new' | 'popular')}
                aria-label="Sort"
              >
                <option value="new">{t(lang, 'sortNew')}</option>
                <option value="popular">{t(lang, 'sortPopular')}</option>
              </select>
            </div>
          </div>

          {WORKS.length === 0 ? (
            <div className="empty-state">{t(lang, 'emptyCatalog')}</div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">{t(lang, 'empty')}</div>
          ) : (
            <div className="works-grid">
              {filtered.map((w) => (
                <WorkCard
                  key={w.id}
                  work={w}
                  lang={lang}
                  likes={countOf(w.id)}
                  liked={isLiked(w.id)}
                  onOpen={(picked) => setRoute({ id: picked.id, v: picked.versions[0].id })}
                  onLike={toggle}
                  onHoverAccent={setHoverAccent}
                />
              ))}
            </div>
          )}
        </section>

        <AboutSection lang={lang} workCount={WORKS.length} versionCount={totalVersions} />
      </main>

      <FloatingContact lang={lang} />

      {activeWork && (
        <WorkModal
          work={activeWork}
          route={route}
          lang={lang}
          likes={countOf(activeWork.id)}
          liked={isLiked(activeWork.id)}
          onRoute={setRoute}
          onClose={() => setRoute({})}
          onLike={toggle}
          onPickTag={(tag) => setQuery(tag)}
        />
      )}
    </>
  )
}
