#!/usr/bin/env node
/**
 * PCB World 素材构建脚本
 *
 *   npm run media            读取 works/works.json + works/<作品>/<版本>/ 下的文件，
 *                            生成网页用 WebP 大图/缩略图、准备下载文件，输出 src/data/catalog.json
 *
 * 每个版本文件夹里可放（扩展名 png/jpg/jpeg/webp 均可，缺哪个网页就显示“待上传”）：
 *   ai.*            AI 生成图（正面）           back-ai.*      AI 生成图（背面）
 *   render.*        生成 PCB 文件后的效果图      back-render.*  效果图（背面）
 *   jlc.*           嘉立创 EDA 截图             back-jlc.*     嘉立创截图（背面）
 *   *.zip           Gerber 压缩包（供下载）
 *   hd.png          高清原图（供下载；没有则用 ai.* 原文件）
 *
 * 下载文件默认复制到 public/downloads/。
 * 设置环境变量 AZURE_STORAGE_CONNECTION_STRING 后会改为上传到 Azure Blob（容器 downloads），
 * 避免超过 Static Web Apps 免费层 250MB 的容量限制。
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
const SLOTS = { front: { ai: 'ai', render: 'render', jlc: 'jlc' }, back: { ai: 'back-ai', render: 'back-render', jlc: 'back-jlc' } }
const FULL_MAX = 2600
const THUMB_W = 960
const AUTHOR = 'West-Trail'

const log = (...a) => console.log('  ', ...a)
const rel = (p) => '/' + path.relative(path.join(ROOT, 'public'), p).split(path.sep).join('/')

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
    return IMG_EXT.includes(ext) && path.basename(f, path.extname(f)).toLowerCase() === base
  })
}

async function isFresh(src, out) {
  if (!existsSync(out)) return false
  const [a, b] = await Promise.all([fs.stat(src), fs.stat(out)])
  return b.mtimeMs >= a.mtimeMs
}

async function toWebp(src, out, { maxW, maxSide, quality }) {
  await fs.mkdir(path.dirname(out), { recursive: true })
  if (!(await isFresh(src, out))) {
    let img = sharp(src).rotate()
    if (maxSide) img = img.resize({ width: maxSide, height: maxSide, fit: 'inside', withoutEnlargement: true })
    if (maxW) img = img.resize({ width: maxW, withoutEnlargement: true })
    await img.webp({ quality, effort: 5 }).toFile(out)
  }
  const m = await sharp(out).metadata()
  return { src: rel(out), w: m.width, h: m.height }
}

/* ---------- 下载文件：本地 or Azure Blob ---------- */
let blob = null
async function getBlob() {
  if (blob !== null) return blob
  const conn = process.env.AZURE_STORAGE_CONNECTION_STRING
  if (!conn) return (blob = false)
  const { BlobServiceClient } = await import('@azure/storage-blob').catch(() => {
    console.error('请先安装：npm i -D @azure/storage-blob')
    process.exit(1)
  })
  const container = BlobServiceClient.fromConnectionString(conn).getContainerClient(process.env.AZURE_STORAGE_CONTAINER || 'downloads')
  await container.createIfNotExists({ access: 'blob' })
  return (blob = container)
}

async function publishDownload(src, name, subdir) {
  const container = await getBlob()
  if (container) {
    const client = container.getBlockBlobClient(`${subdir}/${name}`)
    const size = (await fs.stat(src)).size
    const props = await client.getProperties().catch(() => null)
    if (!props || props.contentLength !== size) {
      log('↑ 上传', `${subdir}/${name}`)
      await client.uploadFile(src, {
        blobHTTPHeaders: { blobContentDisposition: `attachment; filename="${name}"` },
      })
    }
    return client.url
  }
  const out = path.join(OUT_DL, subdir, name)
  await fs.mkdir(path.dirname(out), { recursive: true })
  if (!(await isFresh(src, out))) await fs.copyFile(src, out)
  return rel(out)
}

/* ---------- 主流程 ---------- */
const l10n = (v, fallback = '') => (typeof v === 'string' ? { zh: v, en: v } : { zh: v?.zh ?? v?.en ?? fallback, en: v?.en ?? v?.zh ?? fallback })

async function main() {
  const manifestPath = path.join(WORKS, 'works.json')
  if (!existsSync(manifestPath)) {
    console.error('找不到 works/works.json')
    process.exit(1)
  }
  const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'))
  const catalog = []

  for (const w of manifest.works) {
    if (!/^[a-z0-9-]+$/.test(w.id)) throw new Error(`作品 id 只能用小写字母、数字和 -：${w.id}`)
    console.log(`▸ ${w.id}`)
    const workDir = path.join(WORKS, w.id)
    let versions = w.versions
    if (!versions?.length) {
      const subs = (await fs.readdir(workDir, { withFileTypes: true }).catch(() => [])).filter((d) => d.isDirectory()).map((d) => d.name).sort()
      versions = subs.length ? subs : ['.']
    }

    const outVersions = []
    for (const [i, vRaw] of versions.entries()) {
      const v = typeof vRaw === 'string' ? { id: vRaw } : vRaw
      const vid = v.id === '.' ? 'v1' : v.id
      const vDir = v.id === '.' ? workDir : path.join(workDir, v.id)
      const files = await listFiles(vDir)
      if (!files.length) {
        log(`⚠ ${vid} 文件夹为空，跳过`)
        continue
      }
      const mediaDir = path.join(OUT_MEDIA, w.id, vid)
      const sides = {}
      for (const [side, tabs] of Object.entries(SLOTS)) {
        for (const [tab, base] of Object.entries(tabs)) {
          const f = findImage(files, base)
          if (!f) continue
          sides[side] ??= {}
          sides[side][tab] = await toWebp(path.join(vDir, f), path.join(mediaDir, `${base}.webp`), { maxSide: FULL_MAX, quality: 88 })
        }
      }
      const thumbSrcName = ['ai', 'render', 'jlc', 'back-ai', 'back-render', 'back-jlc'].map((b) => findImage(files, b)).find(Boolean)
      if (!thumbSrcName) {
        log(`⚠ ${vid} 没有任何图片，跳过`)
        continue
      }
      const thumb = await toWebp(path.join(vDir, thumbSrcName), path.join(mediaDir, 'thumb.webp'), { maxW: THUMB_W, quality: 80 })

      const downloads = {}
      const zip = files.find((f) => f.toLowerCase().endsWith('.zip'))
      if (zip) downloads.gerber = await publishDownload(path.join(vDir, zip), `${AUTHOR}_${w.id}_${vid}_gerber.zip`, `${w.id}/${vid}`)
      const hd =
        files.find((f) => f.toLowerCase() === 'hd.png') ||
        findImage(files, 'ai') ||
        findImage(files, 'render')
      if (hd) downloads.png = await publishDownload(path.join(vDir, hd), `${AUTHOR}_${w.id}_${vid}${path.extname(hd).toLowerCase()}`, `${w.id}/${vid}`)

      outVersions.push({
        id: vid,
        label: l10n(v.label, versions.length > 1 ? `V${i + 1}` : ''),
        thumb: thumb.src,
        thumbW: thumb.w,
        thumbH: thumb.h,
        sides,
        downloads,
      })
      log(`✓ ${vid}  ${Object.entries(sides).map(([s, t]) => `${s}:${Object.keys(t).join('/')}`).join('  ')}  ${Object.keys(downloads).join('+') || '无下载'}`)
    }
    if (!outVersions.length) {
      log('⚠ 没有可用版本，整件作品跳过')
      continue
    }
    catalog.push({
      id: w.id,
      series: w.series,
      title: l10n(w.title, w.id),
      desc: l10n(w.desc),
      mask: w.mask || 'black',
      size: w.size,
      date: w.date || new Date().toISOString().slice(0, 10),
      tags: w.tags || [],
      versions: outVersions,
    })
  }

  await fs.mkdir(path.dirname(CATALOG), { recursive: true })
  await fs.writeFile(CATALOG, JSON.stringify(catalog, null, 2) + '\n')
  console.log(`\n完成：${catalog.length} 件作品，${catalog.reduce((n, w) => n + w.versions.length, 0)} 个版本 → src/data/catalog.json`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
