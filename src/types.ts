export type Lang = 'zh' | 'en'
export type L10n = { zh: string; en: string }
export type Side = 'front' | 'back'
export type Tab = 'ai' | 'render' | 'jlc'

export const TABS: Tab[] = ['ai', 'render', 'jlc']

export interface Shot {
  src: string
  w: number
  h: number
}

export interface Version {
  id: string
  label: L10n
  thumb: string
  thumbW: number
  thumbH: number
  sides: Partial<Record<Side, Partial<Record<Tab, Shot>>>>
  downloads: { gerber?: string; png?: string }
}

export interface Work {
  id: string
  series: string
  title: L10n
  desc: L10n
  mask: string
  /** 用于 3D 环与卡片光晕的 RGB 三元组，例如 "182, 124, 255" */
  rgb?: string
  /** 是否入选首屏 3D 旋转精选环 */
  featured?: boolean
  size?: string
  date: string
  tags: string[]
  versions: Version[]
}

export interface Route {
  id?: string
  v?: string
  side?: Side
  tab?: Tab
}
