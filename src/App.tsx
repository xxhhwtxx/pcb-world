import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { AboutSection, FloatingContact } from './components/AboutContact'
import { HeroCarousel3D } from './components/HeroCarousel3D'
import { IntroAnimation } from './components/IntroAnimation'
import { WorkCard } from './components/WorkCard'
import { WorkModal } from './components/WorkModal'
import rawCatalog from './data/catalog.json'
import { DEFAULT_ACCENT, SERIES, seriesById } from './data/series'
import { SITE } from './data/site'
import { l, t } from './i18n'
import { IconClose, IconHeart, IconPlay, IconSearch } from './icons'
import { useLikes } from './lib/likes'
import { parseHash, useRoute } from './lib/route'
import type { Lang, Work } from './types'

const WORKS = rawCatalog as Work[]
const LANG_KEY = 'pcbw_lang'
const SEEN_KEY = 'pcbw_intro_v2'

function useColumnCount() {
  const calc = () => {
    if (typeof window === 'undefined') return 3
    if (window.innerWidth < 680) return 2
    if (window.innerWidth < 1120) return 3
    return 4
  }
  const [cols, setCols] = useState(calc)
  useEffect(() => {
    const onResize = () => setCols(calc())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return cols
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    const saved = localStorage.getItem(LANG_KEY)
    if (saved === 'zh' || saved === 'en') return saved
    return navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en'
  })

  const [route, setRoute] = useRoute()
  const [introState, setIntroState] = useState<{ open: boolean; fast: boolean }>(() => {
    if (parseHash().id) return { open: false, fast: true }
    const seen = localStorage.getItem(SEEN_KEY) === '1'
    return { open: true, fast: seen }
  })

  const [seriesFilter, setSeriesFilter] = useState<string>('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<'popular' | 'curated'>('popular')
  const [hoverAccent, setHoverAccent] = useState<string | null>(null)
  const colCount = useColumnCount()

  const { countOf, isLiked, toggle } = useLikes()

  const activeWork = useMemo(
    () => (route.id ? WORKS.find((w) => w.id === route.id) || null : null),
    [route.id],
  )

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

  /** 首屏 3D 环：优先展示 featured 的 10 件最惊艳代表作 */
  const heroWorks = useMemo(() => {
    const feat = WORKS.filter((w) => w.featured)
    return (feat.length >= 8 ? feat : WORKS).slice(0, 10)
  }, [])

  /** 实时高赞打样榜前 3 名 */
  const podiumWorks = useMemo(() => {
    return [...WORKS]
      .sort((a, b) => {
        const diff = countOf(b.id) - countOf(a.id)
        if (diff !== 0) return diff
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0)
      })
      .slice(0, 3)
  }, [countOf])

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

    if (sort === 'curated') return list
    return [...list].sort((a, b) => {
      const diff = countOf(b.id) - countOf(a.id)
      if (diff !== 0) return diff
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0)
    })
  }, [seriesFilter, query, sort, countOf])

  /** 按列轮询分配：既保持原始画幅比例不裁切（瀑布流），又保证从左到右的名次顺序与 iOS 兼容性 */
  const masonryCols = useMemo(() => {
    const buckets: { work: Work; index: number }[][] = Array.from({ length: colCount }, () => [])
    filtered.forEach((work, index) => {
      buckets[index % colCount].push({ work, index })
    })
    return buckets
  }, [filtered, colCount])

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
          <a href="#top" className="brand">
            <img src={SITE.avatar} alt="" width={30} height={30} className="brand-avatar" />
            <span className="brand-text">{SITE.author}</span>
          </a>

          <nav className="nav-actions">
            <a href="#gallery" className="nav-link">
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
              <IconPlay width={13} height={13} />
            </button>
            <button
              type="button"
              className="pill-btn lang-btn"
              onClick={() => setLang((cur) => (cur === 'zh' ? 'en' : 'zh'))}
            >
              {lang === 'zh' ? 'EN' : '中'}
            </button>
          </nav>
        </div>
      </header>

      <main id="top" className="page-shell">
        {/* First Viewport: Artistic Title + Uiverse 3D Rotating Masterpiece Ring */}
        <section className="hero-showcase">
          <div className="hero-copy">
            <h1 className="hero-title">{t(lang, 'heroTitle')}</h1>
            <p className="hero-sub">{t(lang, 'heroSub')}</p>
          </div>

          <HeroCarousel3D
            works={heroWorks}
            lang={lang}
            countOf={countOf}
            onOpen={(picked) => setRoute({ id: picked.id, v: picked.versions[0].id })}
          />
        </section>

        {/* Live Top-Voted Fabrication Leaderboard */}
        {podiumWorks.length > 0 && (
          <section className="podium-section" aria-label={t(lang, 'podiumTitle')}>
            <div className="podium-header">
              <h2 className="podium-heading">{t(lang, 'podiumTitle')}</h2>
              <span className="podium-note">{t(lang, 'podiumHint')}</span>
            </div>

            <div className="podium-strip">
              {podiumWorks.map((w, idx) => {
                const votes = countOf(w.id)
                const liked = isLiked(w.id)
                return (
                  <div key={w.id} className="podium-card">
                    <span className={`podium-rank rank-${idx + 1}`}>0{idx + 1}</span>
                    <button
                      type="button"
                      className="podium-thumb-btn"
                      onClick={() => setRoute({ id: w.id, v: w.versions[0].id })}
                    >
                      <img src={w.versions[0].thumb} alt={l(lang, w.title)} loading="lazy" />
                    </button>
                    <div className="podium-meta">
                      <button
                        type="button"
                        className="podium-name"
                        onClick={() => setRoute({ id: w.id, v: w.versions[0].id })}
                      >
                        {l(lang, w.title)}
                      </button>
                      <span className="podium-count">
                        {votes} {t(lang, 'votesUnit')}
                      </span>
                    </div>
                    <button
                      type="button"
                      className={`vote-pill ${liked ? 'is-liked' : ''}`}
                      onClick={() => toggle(w.id)}
                      aria-pressed={liked}
                    >
                      <IconHeart filled={liked} width={14} height={14} />
                      <span>{liked ? t(lang, 'votedBtn') : t(lang, 'voteBtn')}</span>
                    </button>
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {/* Gallery Wall */}
        <section id="gallery" className="gallery-section">
          <div className="filter-dock">
            <div className="series-scroll" role="tablist" aria-label={t(lang, 'series')}>
              <button
                type="button"
                role="tab"
                aria-selected={seriesFilter === 'all'}
                className={`series-pill ${seriesFilter === 'all' ? 'is-active' : ''}`}
                style={{ '--pill-color': DEFAULT_ACCENT } as CSSProperties}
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
                  style={{ '--pill-color': s.accent } as CSSProperties}
                  onClick={() => setSeriesFilter((cur) => (cur === s.id ? 'all' : s.id))}
                >
                  <i className="series-swatch" />
                  <span>{l(lang, s.name)}</span>
                  <span className="series-count">{s.count}</span>
                </button>
              ))}
            </div>

            <div className="controls-bar">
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

              <div className="sort-seg" role="group">
                <button
                  type="button"
                  className={`sort-btn ${sort === 'popular' ? 'is-active' : ''}`}
                  onClick={() => setSort('popular')}
                >
                  {t(lang, 'sortPopular')}
                </button>
                <button
                  type="button"
                  className={`sort-btn ${sort === 'curated' ? 'is-active' : ''}`}
                  onClick={() => setSort('curated')}
                >
                  {t(lang, 'sortNew')}
                </button>
              </div>
            </div>
          </div>

          {WORKS.length === 0 ? (
            <div className="empty-state">{t(lang, 'emptyCatalog')}</div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">{t(lang, 'empty')}</div>
          ) : (
            <div className="masonry-wall">
              {masonryCols.map((col, ci) => (
                <div key={ci} className="masonry-col">
                  {col.map(({ work, index }) => (
                    <WorkCard
                      key={work.id}
                      work={work}
                      rank={sort === 'popular' && seriesFilter === 'all' && !query ? index : undefined}
                      lang={lang}
                      likes={countOf(work.id)}
                      liked={isLiked(work.id)}
                      onOpen={(picked) => setRoute({ id: picked.id, v: picked.versions[0].id })}
                      onLike={toggle}
                      onHoverAccent={setHoverAccent}
                    />
                  ))}
                </div>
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
