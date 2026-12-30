import type { L10n } from '../types'

export interface Series {
  id: string
  name: L10n
  accent: string
  rgb: string
}

export const SERIES: Series[] = [
  { id: 'signature', name: { zh: '主理人特辑', en: 'Signature' }, accent: '#ff7eb6', rgb: '255, 126, 182' },
  { id: 'china', name: { zh: '东方神韵', en: 'Chinese Heritage' }, accent: '#ef5350', rgb: '239, 83, 80' },
  { id: 'world', name: { zh: '世界文明', en: 'World Cultures' }, accent: '#38d9c0', rgb: '56, 217, 192' },
  { id: 'engraving', name: { zh: '雕版与博物', en: 'Engraving & Nature' }, accent: '#68b5ff', rgb: '104, 181, 255' },
  { id: 'geometry', name: { zh: '几何与幻觉', en: 'Geometry & Op Art' }, accent: '#f6cd5b', rgb: '246, 205, 91' },
  { id: 'mechanical', name: { zh: '精密机械', en: 'Horology & Blueprint' }, accent: '#7c9bff', rgb: '124, 155, 255' },
  { id: 'myth', name: { zh: '神秘学与星象', en: 'Arcana & Cosmos' }, accent: '#b784ff', rgb: '183, 132, 255' },
  { id: 'craft', name: { zh: '瑰丽织造', en: 'Ornament & Craft' }, accent: '#ff9b5e', rgb: '255, 155, 94' },
]

export const DEFAULT_ACCENT = '#e8c468'

export const seriesById = (id: string) => SERIES.find((s) => s.id === id)

export const MASK_COLORS: Record<string, { hex: string; name: L10n }> = {
  red: { hex: '#d32f2f', name: { zh: '宝石红阻焊', en: 'Ruby Red' } },
  black: { hex: '#18181c', name: { zh: '曜石黑阻焊', en: 'Obsidian Black' } },
  'matte-black': { hex: '#202026', name: { zh: '哑光黑阻焊', en: 'Matte Black' } },
  purple: { hex: '#7b3fb8', name: { zh: '帝王紫阻焊', en: 'Imperial Purple' } },
  blue: { hex: '#1e5cc8', name: { zh: '钴蓝阻焊', en: 'Cobalt Blue' } },
  green: { hex: '#138253', name: { zh: '祖母绿阻焊', en: 'Emerald Green' } },
  white: { hex: '#f4efe6', name: { zh: '象牙白阻焊', en: 'Ivory White' } },
  yellow: { hex: '#e8b923', name: { zh: '流金黄阻焊', en: 'Amber Gold' } },
}
