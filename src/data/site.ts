import type { L10n } from '../types'

export interface Contact {
  id: string
  label: L10n
  /** 显示的账号文字，例如 QQ 号 */
  value: string
  /** 点击跳转的链接（没有就只复制 value） */
  href?: string
  /** 二维码图片（放在 public/ 下），例如 '/contact/qq.png' */
  qr?: string
  icon: 'github' | 'qq' | 'douyin' | 'mail' | 'link'
}

export const SITE = {
  author: 'West·Trail',
  avatar: '/avatar.webp',
  bio: {
    zh: '用电路讲故事的 PCB 艺术创作者。把沉金、阻焊与走线当作画笔和颜料，把世界各地的文化与艺术蚀刻进一块块电路板。',
    en: 'A PCB artist who tells stories with circuits — using ENIG gold, soldermask and copper traces as brush and paint to etch the world’s cultures into circuit boards.',
  } satisfies L10n,
  license: {
    name: 'CC BY-NC 4.0',
    url: 'https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hans',
    text: {
      zh: '可自由下载与打样，需署名 West·Trail，禁止商用',
      en: 'Free to download & fabricate · Credit West·Trail · Non-commercial',
    } satisfies L10n,
  },
  /**
   * 联系方式。以后想加 QQ / 抖音，按下面注释的格式加进数组即可：
   * { id: 'qq', icon: 'qq', label: { zh: 'QQ', en: 'QQ' }, value: '123456789', qr: '/contact/qq.png' },
   * { id: 'douyin', icon: 'douyin', label: { zh: '抖音', en: 'Douyin' }, value: '抖音号', href: 'https://v.douyin.com/xxx', qr: '/contact/douyin.png' },
   */
  contacts: [
    {
      id: 'github',
      icon: 'github',
      label: { zh: 'GitHub', en: 'GitHub' },
      value: 'xxhhwtxx',
      href: 'https://github.com/xxhhwtxx',
    },
  ] as Contact[],
}
