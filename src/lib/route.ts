import { useEffect, useState } from 'react'
import type { Route, Side, Tab } from '../types'

/** 路由格式：#/work/<id>?v=v2&side=back&tab=render */
export function parseHash(hash = location.hash): Route {
  const m = hash.match(/^#\/work\/([^?]+)(?:\?(.*))?$/)
  if (!m) return {}
  const q = new URLSearchParams(m[2] || '')
  return {
    id: decodeURIComponent(m[1]),
    v: q.get('v') || undefined,
    side: (q.get('side') as Side) || undefined,
    tab: (q.get('tab') as Tab) || undefined,
  }
}

export function buildHash(r: Route) {
  if (!r.id) return '#/'
  const q = new URLSearchParams()
  if (r.v) q.set('v', r.v)
  if (r.side && r.side !== 'front') q.set('side', r.side)
  if (r.tab && r.tab !== 'ai') q.set('tab', r.tab)
  const qs = q.toString()
  return `#/work/${encodeURIComponent(r.id)}${qs ? `?${qs}` : ''}`
}

export const shareUrl = (r: Route) => `${location.origin}${location.pathname}${buildHash(r)}`

export function useRoute(): [Route, (r: Route, replace?: boolean) => void] {
  const [route, setRoute] = useState<Route>(() => parseHash())
  useEffect(() => {
    const on = () => setRoute(parseHash())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const go = (r: Route, replace = false) => {
    const h = buildHash(r)
    if (replace) history.replaceState(null, '', h)
    else history.pushState(null, '', h)
    setRoute(r)
  }
  return [route, go]
}
