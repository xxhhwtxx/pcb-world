import { useCallback, useEffect, useState } from 'react'

const LIKED_KEY = 'pcbw_liked'

const readLiked = (): Set<string> => {
  try {
    return new Set(JSON.parse(localStorage.getItem(LIKED_KEY) || '[]'))
  } catch {
    return new Set()
  }
}

/**
 * 点赞：服务端计数走 Azure Functions（/api/likes）。
 * 本地开发或 API 不可用时自动降级为仅本机记录，页面不会报错。
 */
export function useLikes() {
  const [counts, setCounts] = useState<Record<string, number>>({})
  const [liked, setLiked] = useState<Set<string>>(readLiked)
  const [online, setOnline] = useState(false)

  useEffect(() => {
    fetch('/api/likes', { headers: { accept: 'application/json' } })
      .then((r) => (r.ok && r.headers.get('content-type')?.includes('json') ? r.json() : Promise.reject()))
      .then((d: Record<string, number>) => {
        setCounts(d)
        setOnline(true)
      })
      .catch(() => setOnline(false))
  }, [])

  const toggle = useCallback(
    (id: string) => {
      const wasLiked = liked.has(id)
      const delta = wasLiked ? -1 : 1
      const next = new Set(liked)
      if (wasLiked) next.delete(id)
      else next.add(id)
      setLiked(next)
      localStorage.setItem(LIKED_KEY, JSON.stringify([...next]))
      setCounts((c) => ({ ...c, [id]: Math.max(0, (c[id] || 0) + delta) }))
      if (online) {
        fetch(`/api/likes/${encodeURIComponent(id)}`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ delta }),
        })
          .then((r) => (r.ok ? r.json() : Promise.reject()))
          .then((d: { count: number }) => setCounts((c) => ({ ...c, [id]: d.count })))
          .catch(() => {})
      }
    },
    [liked, online],
  )

  /** 离线时只能显示本机是否点过 */
  const countOf = (id: string) => (online ? counts[id] || 0 : liked.has(id) ? 1 : 0)

  return { countOf, isLiked: (id: string) => liked.has(id), toggle }
}
