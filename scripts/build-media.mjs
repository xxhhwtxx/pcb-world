#!/usr/bin/env node
/**
 * PCB World 素材构建脚本 (v2)
 *
 * 支持两种素材来源（可混用）：
 * 1. works/<id>/<v1>/ 文件夹内放置 ai.* / render.* / jlc.* / back-*.* / *.zip / hd.png
 * 2. works/works.json 的版本对象中指定 files: { ai, render, jlc, backAi, backRender, backJlc, gerber, hd } 指向本机任意路径
 *    （若另一台机器没有原图路径，则自动复用已生成的 public/media/<id>/<v>/ WebP）
 */
import fs from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const ROOT = process.cwd()
const WORKS = path.join(ROOT, 'works')
const OUT_MEDIA = path.join(ROOT, 'public', 'media')
const OUT_DL = path.join(ROOT, 'public', 'downloads')
const CATALOG = path.join(ROOT, 'src', 'data', 'catalog.json')
const IMG_EXT = ['.png', '.jpg', '.jpeg', '.webp']
const SLOTS = {
  front: { ai: ['ai', 'ai'], render: ['render', 'render'], jlc: ['jlc', 'jlc'] },
  back: { ai: ['back-ai', 'backAi'], render: ['back-render', 'backRender'], jlc: ['back-jlc', 'backJlc'] },
}
const FULL_MAX = 1960
const THUMB_W = 640
const AUTHOR = 'West-Trail'

const rel = (p) => '/' + path.relative(path.join(ROOT, 'public'), p).split(path.sep).join('/')
const l10n = (v, fb = '') =>
  typeof v === 'string' ? { zh: v, en: v } : { zh: v?.zh ?? v?.en ?? fb, en: v?.en ?? v?.zh ?? fb }

async function listFiles(dir) {
  try {
    return (await fs.readdir(dir, { withFileTypes: true })).filter((d) => d.isFile()).map((d) => d.name)
  } catch {
    return []
  }
}

function findImage(files, base) {
  return files.find((f) => {
    const ext = path.extname(f).toLowerCase()
    return IMG_EXT.includes(ext) && path.basename(f, ext).toLowerCase() === base
  })
}

async function isFresh(src, out) {
  if (!existsSync(out)) return false
  const [a, b] = await Promise.all([fs.stat(src), fs.stat(out)])
  return b.mtimeMs >= a.mtimeMs
}

async function toWebp(src, out, { maxW, maxSide, quality }) {
  await fs.mkdir(path.dirname(out), { recursive: true })
  if (src && existsSync(src) && !(await isFresh(src, out))) {
    let img = sharp(src).rotate()
    if (maxSide) img = img.resize({ width: maxSide, height: maxSide, fit: 'inside', withoutEnlargement: true })
    if (maxW) img = img.resize({ width: maxW, withoutEnlargement: true })
    await img.webp({ quality, effort: 4 }).toFile(out)
  }
  if (!existsSync(out)) return null
  const m = await sharp(out).metadata()
  return { src: rel(out), w: m.width, h: m.height }
}

async function copyDownload(src, name, subdir) {
  const out = path.join(OUT_DL, subdir, name)
  await fs.mkdir(path.dirname(out), { recursive: true })
  if (!(await isFresh(src, out))) await fs.copyFile(src, out)
  return rel(out)
}

async function buildVersion(w, vRaw, i, totalVers) {
  const v = typeof vRaw === 'string' ? { id: vRaw } : vRaw
  const vid = v.id === '.' ? 'v1' : v.id
  const vDir = v.id === '.' ? path.join(WORKS, w.id) : path.join(WORKS, w.id, v.id)
  const dirFiles = await listFiles(vDir)
  const mediaDir = path.join(OUT_MEDIA, w.id, vid)

  const sides = {}
  let firstSrc = null

  for (const [side, tabs] of Object.entries(SLOTS)) {
    for (const [tab, [baseName, jsonKey]] of Object.entries(tabs)) {
      const localFile = findImage(dirFiles, baseName)
      const srcPath = localFile ? path.join(vDir, localFile) : v.files?.[jsonKey]
      const outPath = path.join(mediaDir, `${baseName}.webp`)
      if (!srcPath && !existsSync(outPath)) continue
      const shot = await toWebp(srcPath, outPath, { maxSide: FULL_MAX, quality: 84 })
      if (!shot) continue
      sides[side] ??= {}
      sides[side][tab] = shot
      if (!firstSrc && srcPath && existsSync(srcPath)) firstSrc = srcPath
    }
  }

  const thumbOut = path.join(mediaDir, 'thumb.webp')
  const fallbackWebp =
    sides.front?.ai?.src || sides.front?.render?.src || sides.front?.jlc?.src || sides.back?.ai?.src
  if (!firstSrc && !existsSync(thumbOut) && !fallbackWebp) return null

  const thumb = await toWebp(
    firstSrc || (fallbackWebp ? path.join(ROOT, 'public', fallbackWebp) : null),
    thumbOut,
    { maxW: THUMB_W, quality: 78 },
  )
  if (!thumb) return null

  const downloads = {}
  const zipName = dirFiles.find((f) => f.toLowerCase().endsWith('.zip'))
  const zipSrc = zipName ? path.join(vDir, zipName) : v.files?.gerber
  if (zipSrc && existsSync(zipSrc)) {
    downloads.gerber = await copyDownload(zipSrc, `${AUTHOR}_${w.id}_${vid}_gerber.zip`, `${w.id}/${vid}`)
  }

  const hdLocal = dirFiles.find((f) => f.toLowerCase() === 'hd.png')
  const hdSrc = hdLocal ? path.join(vDir, hdLocal) : v.files?.hd
  if (hdSrc && existsSync(hdSrc)) {
    downloads.png = await copyDownload(
      hdSrc,
      `${AUTHOR}_${w.id}_${vid}${path.extname(hdSrc).toLowerCase()}`,
      `${w.id}/${vid}`,
    )
  }

  return {
    id: vid,
    label: l10n(v.label, totalVers > 1 ? `V${i + 1}` : ''),
    thumb: thumb.src,
    thumbW: thumb.w,
    thumbH: thumb.h,
    sides,
    downloads,
  }
}

async function runPool(items, limit, worker) {
  const results = new Array(items.length)
  let next = 0
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const idx = next++
        results[idx] = await worker(items[idx], idx)
      }
    }),
  )
  return results
}

async function main() {
  const manifestPath = path.join(WORKS, 'works.json')
  const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'))

  const builtWorks = await runPool(manifest.works, 6, async (w) => {
    if (!/^[a-z0-9-]+$/.test(w.id)) throw new Error(`作品 id 仅限小写字母、数字和 -：${w.id}`)
    const workDir = path.join(WORKS, w.id)
    let versions = w.versions
    if (!versions?.length) {
      const subs = (await fs.readdir(workDir, { withFileTypes: true }).catch(() => []))
        .filter((d) => d.isDirectory())
        .map((d) => d.name)
        .sort()
      versions = subs.length ? subs : ['.']
    }
    const outVers = (
      await Promise.all(versions.map((v, i) => buildVersion(w, v, i, versions.length)))
    ).filter(Boolean)
    if (!outVers.length) return null
    return {
      id: w.id,
      series: w.series,
      title: l10n(w.title, w.id),
      desc: l10n(w.desc),
      mask: w.mask || 'black',
      rgb: w.rgb,
      featured: Boolean(w.featured),
      size: w.size,
      date: w.date || '2026-12-29',
      tags: w.tags || [],
      versions: outVers,
    }
  })

  const catalog = builtWorks.filter(Boolean)
  await fs.mkdir(path.dirname(CATALOG), { recursive: true })
  await fs.writeFile(CATALOG, JSON.stringify(catalog, null, 2) + '\n')
  console.log(
    `完成：${catalog.length} 件作品，${catalog.reduce((n, w) => n + w.versions.length, 0)} 个版本 → src/data/catalog.json`,
  )
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
