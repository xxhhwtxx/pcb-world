import { useCallback, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { SITE } from '../data/site'
import { t } from '../i18n'
import type { Lang } from '../types'

interface Props {
  lang: Lang
  fast: boolean
  onDone: () => void
}

/** 45° 折角走线：从画布四边汇聚到中央 16:9 PCB 板框 (viewBox 1600x900, 板框 x=460..1140, y=258..642) */
const TRACES: { d: string; via: [number, number] }[] = [
  { d: 'M -20 140 H 210 L 320 250 H 430 L 460 280', via: [210, 140] },
  { d: 'M -20 310 H 160 L 240 390 H 460', via: [240, 390] },
  { d: 'M -20 590 H 190 L 270 510 H 460', via: [190, 590] },
  { d: 'M -20 770 H 230 L 350 650 H 440 L 460 630', via: [350, 650] },
  { d: 'M 1620 140 H 1390 L 1280 250 H 1170 L 1140 280', via: [1390, 140] },
  { d: 'M 1620 320 H 1420 L 1340 400 H 1140', via: [1340, 400] },
  { d: 'M 1620 580 H 1410 L 1330 500 H 1140', via: [1410, 580] },
  { d: 'M 1620 760 H 1360 L 1250 650 H 1160 L 1140 630', via: [1250, 650] },
  { d: 'M 520 -20 V 120 L 600 200 V 258', via: [600, 200] },
  { d: 'M 800 -20 V 258', via: [800, 150] },
  { d: 'M 1080 -20 V 120 L 1000 200 V 258', via: [1000, 200] },
  { d: 'M 540 920 V 780 L 620 700 V 642', via: [620, 700] },
  { d: 'M 800 920 V 642', via: [800, 750] },
  { d: 'M 1060 920 V 780 L 980 700 V 642', via: [980, 700] },
]

export function IntroAnimation({ lang, fast, onDone }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const doneRef = useRef(false)
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone

  const finish = useCallback(() => {
    if (doneRef.current) return
    doneRef.current = true
    onDoneRef.current()
  }, [])

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const id = window.setTimeout(finish, 350)
      return () => window.clearTimeout(id)
    }

    const ctx = gsap.context(() => {
      const paths = gsap.utils.toArray<SVGPathElement>('.intro-trace')
      paths.forEach((p) => {
        const len = p.getTotalLength()
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len })
      })
      const outline = el.querySelector<SVGRectElement>('.intro-board-outline')
      if (outline) {
        const len = outline.getTotalLength()
        gsap.set(outline, { strokeDasharray: len, strokeDashoffset: len })
      }

      const speed = fast ? 3.1 : 1
      const tl = gsap.timeline({ onComplete: finish })
      tl.timeScale(speed)

      tl.to('.intro-trace', {
        strokeDashoffset: 0,
        duration: 1.15,
        stagger: { each: 0.03, from: 'edges' },
        ease: 'power2.inOut',
      })
        .fromTo(
          '.intro-via',
          { scale: 0, opacity: 0, transformOrigin: '50% 50%' },
          { scale: 1, opacity: 1, duration: 0.35, stagger: 0.025, ease: 'back.out(2)' },
          0.35,
        )
        .to(
          '.intro-board-outline',
          { strokeDashoffset: 0, duration: 0.75, ease: 'power3.out' },
          0.75,
        )
        .fromTo(
          '.intro-board-fill',
          { opacity: 0 },
          { opacity: 1, duration: 0.55, ease: 'power2.out' },
          0.95,
        )
        .to(
          ['.intro-trace', '.intro-board-outline'],
          { stroke: '#f0d27a', duration: 0.55, ease: 'power1.out' },
          1.15,
        )
        .fromTo(
          '.intro-inner-frame',
          { opacity: 0, scale: 0.96, transformOrigin: '800px 450px' },
          { opacity: 1, scale: 1, duration: 0.5, ease: 'power2.out' },
          1.2,
        )
        .fromTo(
          '.intro-sheen',
          { attr: { x: 260 } },
          { attr: { x: 1220 }, duration: 0.95, ease: 'power2.inOut' },
          1.28,
        )
        .fromTo(
          '.intro-title',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: 'power3.out' },
          1.35,
        )
        .to(
          '.intro-stage',
          { scale: 3.35, duration: 0.95, ease: 'power3.in' },
          2.65,
        )
        .to(el, { opacity: 0, duration: 0.5, ease: 'power2.in' }, 3.05)
    }, el)

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') finish()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      ctx.revert()
    }
  }, [fast, finish])

  return (
    <div ref={rootRef} className="intro" role="dialog" aria-label={t(lang, 'welcome')}>
      <div className="intro-stage">
        <svg className="intro-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="pcb-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#c7973b" />
              <stop offset="50%" stopColor="#f6df98" />
              <stop offset="100%" stopColor="#b9872d" />
            </linearGradient>
            <linearGradient id="pcb-sheen" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#fff6d6" stopOpacity="0" />
              <stop offset="50%" stopColor="#fff6d6" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#fff6d6" stopOpacity="0" />
            </linearGradient>
            <clipPath id="pcb-clip">
              <rect x="460" y="258" width="680" height="384" rx="26" />
            </clipPath>
          </defs>

          {TRACES.map((tr, i) => (
            <g key={i}>
              <path className="intro-trace" d={tr.d} stroke="#b87333" strokeWidth="2.4" fill="none" />
              <g className="intro-via">
                <circle cx={tr.via[0]} cy={tr.via[1]} r="6.5" fill="#0b0a0e" stroke="#f0d27a" strokeWidth="2.3" />
                <circle cx={tr.via[0]} cy={tr.via[1]} r="2.2" fill="#0b0a0e" />
              </g>
            </g>
          ))}

          <rect
            className="intro-board-fill"
            x="460"
            y="258"
            width="680"
            height="384"
            rx="26"
            fill="#14111a"
          />
          <rect
            className="intro-board-outline"
            x="460"
            y="258"
            width="680"
            height="384"
            rx="26"
            fill="none"
            stroke="#b87333"
            strokeWidth="3.2"
          />

          <g className="intro-inner-frame">
            <rect
              x="478"
              y="276"
              width="644"
              height="348"
              rx="16"
              fill="none"
              stroke="url(#pcb-gold)"
              strokeWidth="1.4"
              strokeDasharray="10 5"
              opacity="0.78"
            />
            <path
              d="M500 320 H 560 L 582 342 H 640 M1100 320 H 1040 L 1018 342 H 960 M500 580 H 560 L 582 558 H 640 M1100 580 H 1040 L 1018 558 H 960"
              stroke="url(#pcb-gold)"
              strokeWidth="1.4"
              fill="none"
              opacity="0.55"
            />
            {[
              [498, 296],
              [1102, 296],
              [498, 604],
              [1102, 604],
            ].map(([cx, cy], idx) => (
              <g key={idx}>
                <circle cx={cx} cy={cy} r="7.5" fill="#0e0c13" stroke="#f0d27a" strokeWidth="2" />
                <circle cx={cx} cy={cy} r="3" fill="#0b0a0e" />
              </g>
            ))}
          </g>

          <g clipPath="url(#pcb-clip)">
            <rect
              className="intro-sheen"
              x="260"
              y="220"
              width="210"
              height="460"
              transform="skewX(-22)"
              fill="url(#pcb-sheen)"
            />
          </g>
        </svg>

        <div className="intro-copy">
          <p className="intro-title intro-main">{t(lang, 'welcome')}</p>
          <p className="intro-title intro-sub">{t(lang, 'welcomeSub')}</p>
          <p className="intro-title intro-author">{SITE.author}</p>
        </div>
      </div>

      <button type="button" className="intro-skip" onClick={finish}>
        {t(lang, 'skip')}
      </button>
    </div>
  )
}
