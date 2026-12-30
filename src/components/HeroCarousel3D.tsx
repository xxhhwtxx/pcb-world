/*
 * From Uiverse.io by ilkhoeri - https://uiverse.io/ilkhoeri/swift-panda-38
 * MIT License, Copyright (c) ilkhoeri (ilkhoeri)
 */
import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { l } from '../i18n'
import { IconHeart } from '../icons'
import type { Lang, Work } from '../types'

/** 10 张代表作在 3D 环上的霓虹玻璃发光边框 RGB（与 swift-panda-38 原版一致的光谱过渡） */
const RING_COLORS = [
  '142, 249, 252',
  '142, 252, 204',
  '142, 252, 157',
  '215, 252, 142',
  '252, 232, 130',
  '252, 188, 122',
  '252, 132, 148',
  '252, 142, 239',
  '196, 142, 252',
  '142, 202, 252',
]

interface Props {
  works: Work[]
  lang: Lang
  countOf: (id: string) => number
  onOpen: (work: Work) => void
}

export function HeroCarousel3D({ works, lang, countOf, onOpen }: Props) {
  const items = works.slice(0, 10)
  const quantity = items.length
  const [dragDeg, setDragDeg] = useState(0)
  const [dragging, setDragging] = useState(false)
  const dragStart = useRef<{ x: number; base: number; moved: boolean } | null>(null)

  if (quantity === 0) return null

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    dragStart.current = { x: e.clientX, base: dragDeg, moved: false }
    setDragging(true)
  }

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = dragStart.current
    if (!s) return
    const dx = e.clientX - s.x
    if (Math.abs(dx) > 6) s.moved = true
    setDragDeg(s.base + dx * 0.42)
  }

  const onPointerUp = () => {
    setDragging(false)
    window.setTimeout(() => {
      dragStart.current = null
    }, 0)
  }

  return (
    <div
      className="ring3d-wrapper"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <div className="ring3d-glow" aria-hidden />
      <div
        className={`ring3d-inner ${dragging ? 'is-paused' : ''}`}
        style={
          {
            '--quantity': quantity,
            '--drag-deg': `${dragDeg.toFixed(1)}deg`,
          } as CSSProperties
        }
      >
        {items.map((w, index) => {
          const ver = w.versions[0]
          const rgb = w.rgb || RING_COLORS[index % RING_COLORS.length]
          const votes = countOf(w.id)
          return (
            <button
              key={w.id}
              type="button"
              className="ring3d-card"
              style={
                {
                  '--index': index,
                  '--color-card': rgb,
                } as CSSProperties
              }
              onClick={() => {
                if (dragStart.current?.moved) return
                onOpen(w)
              }}
              aria-label={l(lang, w.title)}
            >
              <div className="ring3d-img">
                <img
                  src={ver.thumb}
                  width={ver.thumbW}
                  height={ver.thumbH}
                  alt={l(lang, w.title)}
                  draggable={false}
                />
                <span className="ring3d-tint" aria-hidden />
                <span className="ring3d-caption">
                  <span className="ring3d-name">{l(lang, w.title)}</span>
                  {votes > 0 && (
                    <span className="ring3d-votes">
                      <IconHeart filled width={11} height={11} />
                      {votes}
                    </span>
                  )}
                </span>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
