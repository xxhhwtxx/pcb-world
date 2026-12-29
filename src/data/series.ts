import type { L10n } from '../types'

export interface Series {
  id: string
  name: L10n
  /** 页面强调色：选中这个系列或打开该系列作品时，整站主色会过渡到它 */
  accent: string
}

/** 系列分类（来自之前 Nano Banana 提示词的主题）。顺序即筛选栏顺序，可自由增删。 */
export const SERIES: Series[] = [
  { id: 'china', name: { zh: '中华传统', en: 'Chinese Heritage' }, accent: '#e2483d' },
  { id: 'world', name: { zh: '世界文化', en: 'World Cultures' }, accent: '#2fb5a5' },
  { id: 'city', name: { zh: '城市电路', en: 'City as Circuit' }, accent: '#d9b25f' },
  { id: 'stained-glass', name: { zh: '彩色玻璃', en: 'Stained Glass' }, accent: '#b27cff' },
  { id: 'tattoo', name: { zh: '纹身 Flash', en: 'Tattoo Flash' }, accent: '#f0c56a' },
  { id: 'engraving', name: { zh: '雕版与科学版画', en: 'Engraving & Science' }, accent: '#8fb4ff' },
  { id: 'geometry', name: { zh: '几何与数学', en: 'Geometry & Math' }, accent: '#f5cf5a' },
  { id: 'mechanical', name: { zh: '机械与工程', en: 'Mechanical' }, accent: '#5b8cff' },
  { id: 'myth', name: { zh: '神话与纹章', en: 'Myth & Heraldry' }, accent: '#d4573f' },
  { id: 'craft', name: { zh: '工艺纹样', en: 'Craft & Ornament' }, accent: '#46b3e6' },
  { id: 'curiosities', name: { zh: '珍奇柜', en: 'Cabinet of Curiosities' }, accent: '#3ccf7c' },
  { id: 'cosmos', name: { zh: '宇宙', en: 'Cosmos' }, accent: '#7f8cff' },
  { id: 'festival', name: { zh: '节日与人生', en: 'Festivals' }, accent: '#ff6b6b' },
]

export const DEFAULT_ACCENT = '#d4af37'

export const seriesById = (id: string) => SERIES.find((s) => s.id === id)

/** 阻焊颜色 → 卡片上的小圆点颜色 */
export const MASK_COLORS: Record<string, { hex: string; name: L10n }> = {
  red: { hex: '#c8102e', name: { zh: '红色阻焊', en: 'Red mask' } },
  black: { hex: '#141414', name: { zh: '黑色阻焊', en: 'Black mask' } },
  'matte-black': { hex: '#1d1d1f', name: { zh: '哑光黑阻焊', en: 'Matte black mask' } },
  purple: { hex: '#6a2c91', name: { zh: '紫色阻焊', en: 'Purple mask' } },
  blue: { hex: '#1f4fa8', name: { zh: '蓝色阻焊', en: 'Blue mask' } },
  green: { hex: '#0f6b3a', name: { zh: '绿色阻焊', en: 'Green mask' } },
  white: { hex: '#f3f0e8', name: { zh: '白色阻焊', en: 'White mask' } },
  yellow: { hex: '#e8b923', name: { zh: '黄色阻焊', en: 'Yellow mask' } },
}
