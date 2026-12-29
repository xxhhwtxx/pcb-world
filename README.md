# West·Trail · PCB 艺术馆 (PCB World)

展示个人艺术 PCB 作品的画廊网站：开场走线生长动画、系列主题色联动、多版本作品合并、三视图切换（AI 原图 / 制造效果图 / 嘉立创截图）、正反面切换、滚轮与双指缩放、分享链接与二维码、点赞计数、Gerber 与高清原图下载。

## 1. 本地预览

```powershell
cd D:\Antigravity\Projects\pcb-world
npm run dev
```

## 2. 以后怎么上传新作品（3 步）

### 第一步：放文件
在 `works/<作品英文id>/v1/` 下放入你有的文件（缺哪个网页会自动显示「待上传」，有背面才显示正反面按钮）：

```
works/
└─ dunhuang-apsara/
   ├─ v1/
   │  ├─ ai.png            # AI 生成原图（png/jpg/webp 均可）
   │  ├─ render.png        # 生成 PCB 文件后的制造效果图
   │  ├─ jlc.png           # 嘉立创 EDA 截图
   │  ├─ back-ai.png       # （可选）背面 AI 图
   │  ├─ back-render.png   # （可选）背面制造效果图
   │  ├─ back-jlc.png      # （可选）背面嘉立创截图
   │  ├─ gerber.zip        # （可选）Gerber 下单压缩包（任意 .zip 文件名均可）
   │  └─ hd.png            # （可选）单独的高清下载图；不放则默认提供 ai 或 render 原图下载
   └─ v2/                  # （可选）同一作品的第 2 个版本
```

### 第二步：登记到 `works/works.json`
在 `works/works.json` 的 `works` 数组里加一条：

```json
{
  "id": "dunhuang-apsara",
  "series": "china",
  "title": { "zh": "敦煌 · 飞天反弹琵琶", "en": "Dunhuang Flying Apsara" },
  "desc": { "zh": "石青蓝阻焊 + 沉金线描", "en": "Lapis blue soldermask with ENIG gold linework" },
  "mask": "blue",
  "size": "100 × 56.25 mm",
  "date": "2026-12-30",
  "tags": ["沉金", "敦煌"],
  "versions": ["v1"]
}
```

- **可用系列 `series`**（在 `src/data/series.ts` 里可自由增删或改主题色）：
  `china`（中华传统）、`world`（世界文化）、`city`（城市电路）、`stained-glass`（彩色玻璃）、`tattoo`（纹身 Flash）、`engraving`（雕版与科学版画）、`geometry`（几何与数学）、`mechanical`（机械与工程）、`myth`（神话与纹章）、`craft`（工艺纹样）、`curiosities`（珍奇柜）、`cosmos`（宇宙）、`festival`（节日与人生）。
- **可用阻焊 `mask`**：`red` `black` `matte-black` `purple` `blue` `green` `white` `yellow`。

### 第三步：生成网页素材
```powershell
npm run media
```
脚本会自动压缩生成 WebP 预览图、整理下载包并更新 `src/data/catalog.json`。之后 `git push` 即自动更新线上网站。

## 3. 以后怎么加 QQ / 抖音 / 二维码

打开 `src/data/site.ts`，在 `contacts` 数组里取消注释或新增即可（二维码图片放到 `public/contact/` 下）：

```ts
{ id: 'qq', icon: 'qq', label: { zh: 'QQ', en: 'QQ' }, value: '你的QQ号', qr: '/contact/qq.png' },
{ id: 'douyin', icon: 'douyin', label: { zh: '抖音', en: 'Douyin' }, value: '你的抖音号', href: 'https://v.douyin.com/xxx', qr: '/contact/douyin.png' },
```

## 4. 部署到微软 Azure（使用 $100 学生额度 + GitHub 学生免费域名）

1. 把本目录推到你的 GitHub（`https://github.com/xxhhwtxx/pcb-world`）。
2. 打开 Azure Portal → 新建 **Static Web Apps**：
   - **Plan type**：`Free`（免费）
   - **Source**：GitHub → 选 `pcb-world` 仓库、`main` 分支
   - **Build Presets**：`React`
   - **App location**：`/`
   - **Api location**：`api`
   - **Output location**：`dist`
3. **开启持久点赞计数**：在 Azure 新建一个 **Storage Account**（LRS 最便宜，每月几分钱），复制它的 `Connection string`，填到 Static Web App → **Environment variables** → 新增 `AZURE_STORAGE_CONNECTION_STRING`。
4. **（作品很多、总下载包超过 200 MB 时才需要）大文件走 Blob**：本地设置同一个 `AZURE_STORAGE_CONNECTION_STRING` 环境变量并执行 `npm i -D @azure/storage-blob`，再跑 `npm run media` 就会自动把 Gerber 和高清 PNG 上传到 Azure Blob 并把网页下载链接指向 Blob。
5. **绑定免费域名**：在 GitHub Student Developer Pack 领取免费域名（Namecheap `.me` 或 `.tech`），在 Static Web App → **Custom domains** 添加一条 CNAME 即可自动签发免费 HTTPS 证书。
