#!/usr/bin/env node
/**
 * 清理旧占位图，并将 C:\Users\28107\Downloads 中今天生成的全部真实 PCB 艺术作品 + 指定 6 张特辑写入 works/works.json
 */
import fs from 'node:fs/promises'
import path from 'node:path'

const DL = 'C:/Users/28107/Downloads'
const ROOT = process.cwd()

const allDl = await fs.readdir(DL)
const matchPrefix = (prefix) =>
  allDl
    .filter((f) => f.startsWith(prefix) && /\.(jpg|jpeg|png|webp)$/i.test(f) && !f.includes(' (1)'))
    .sort()
    .map((f) => path.join(DL, f))

const byHashes = (hashes) =>
  hashes
    .map((h) => allDl.find((f) => f.includes(h) && !f.includes(' (1)')))
    .filter(Boolean)
    .map((f) => path.join(DL, f))

const autoVers = (paths) =>
  paths.map((p, i) => ({
    id: `v${i + 1}`,
    label: { zh: `版本 ${i + 1}`, en: `Edition ${i + 1}` },
    files: { ai: p },
  }))

const works = [
  /* ==================== 1. 主理人特辑 Signature ==================== */
  {
    id: 'west-trail-sakura',
    series: 'signature',
    featured: true,
    rgb: '110, 235, 180',
    mask: 'white',
    size: '100 × 56.25 mm',
    title: { zh: 'West·Trail · 樱吹雪与双猫线稿', en: 'West·Trail · Sakura & Twin Cats Lineart' },
    desc: {
      zh: '主理人专属签名人物线稿，象牙白阻焊配祖母绿/沉金极细丝印与铜线表现樱花与猫咪细节。',
      en: 'Signature West·Trail character lineart with cherry blossoms and chibi cats, designed for ivory white soldermask and fine gold/emerald etching.',
    },
    tags: ['West·Trail', '线稿', '白阻焊', '人像'],
    versions: [{ id: 'v1', label: { zh: '原稿', en: 'Original' }, files: { ai: `${DL}/west·trail线稿.webp` } }],
  },
  {
    id: 'ram-2027-master',
    series: 'signature',
    featured: true,
    rgb: '252, 110, 115',
    mask: 'red',
    size: '100 × 56.25 mm',
    title: { zh: '丁未羊年 · 鎏金盘角瑞羊礼牌', en: 'Year of the Goat 2027 · Gilt Ram Plaque' },
    desc: {
      zh: '宝石红阻焊 + 铜层暗纹沟槽 + 24K 沉金三色调工艺代表作，盘角羊首居中，牡丹祥云与瑞兽环绕，含实物效果图与多版正反设计。',
      en: 'Flagship three-tone ruby soldermask + under-mask etched traces + ENIG gold ram plaque, complete with 3D fabrication preview and alternate editions.',
    },
    tags: ['沉金', '已出效果图', '双面', '生肖'],
    versions: [
      {
        id: 'v1',
        label: { zh: '定稿 + 实物效果', en: 'Master + Render' },
        files: {
          ai: `${DL}/Convert_the_uploaded_reference_image_f4211a57.jpg`,
          render: `${DL}/3d2d43fe.jpg`,
        },
      },
      {
        id: 'v2',
        label: { zh: '吉羊纳福 · 正反双面', en: 'Auspicious · 2-Sided' },
        files: {
          ai: `${DL}/帮我设计羊年pcb，不需要有元器件，需要非常精美_1f5c39af.jpg`,
          backAi: `${DL}/图片_39f6e731.jpg`,
        },
      },
      {
        id: 'v3',
        label: { zh: '曜石黑金 · 正反双面', en: 'Obsidian Gold · 2-Sided' },
        files: {
          ai: `${DL}/完整的长方形_6c763cc9.jpg`,
          backAi: `${DL}/图片_70063528.jpg`,
        },
      },
      {
        id: 'v4',
        label: { zh: '团花圆章版', en: 'Medallion' },
        files: { ai: `${DL}/图片_d8f2fc69.jpg` },
      },
    ],
  },
  {
    id: 'ram-folding-fan',
    series: 'signature',
    featured: true,
    rgb: '252, 148, 120',
    mask: 'red',
    size: '异形折扇 CNC',
    title: { zh: '丁未羊年 · 镂空折扇异形艺术板', en: 'Year of the Goat · Die-Cut Folding Fan PCB' },
    desc: {
      zh: '突破矩形板框的折扇异形 CNC 锣边设计，瑞羊立于牡丹与海水江崖之间，红金交辉。',
      en: 'Custom CNC fan-shaped PCB outline featuring a standing golden ram amidst peonies and stylized waves.',
    },
    tags: ['异形板框', '折扇', '红金', '生肖'],
    versions: [{ id: 'v1', label: { zh: '折扇形', en: 'Fan Cutout' }, files: { ai: `${DL}/5480cc4d.jpg` } }],
  },
  {
    id: 'west-trail-peony',
    series: 'signature',
    featured: true,
    rgb: '235, 165, 210',
    mask: 'white',
    size: '100 × 56.25 mm',
    title: { zh: 'West·Trail · 国色牡丹人物特写', en: 'West·Trail · Peony Portrait Lineart' },
    desc: {
      zh: '繁复盛放的牡丹花瓣与发丝线条交织，极适合白金板或哑光黑沉金细线蚀刻。',
      en: 'Intricate peony petals intertwined with flowing hair strands — signed West·Trail monochrome etching study.',
    },
    tags: ['West·Trail', '线稿', '牡丹', '人像'],
    versions: [{ id: 'v1', label: { zh: '原稿', en: 'Original' }, files: { ai: `${DL}/1798406228610.png` } }],
  },
  {
    id: 'west-trail-voyage',
    series: 'signature',
    featured: false,
    rgb: '142, 210, 252',
    mask: 'white',
    size: '100 × 56.25 mm',
    title: { zh: 'West·Trail · 乘风远航甲板线稿', en: 'West·Trail · Sea Voyage Deck Lineart' },
    desc: {
      zh: '帆索、海风与人物衣褶的精密钢笔排线，适合映射为多层次铜箔蚀刻线条。',
      en: 'Crisp pen-and-ink rigging, sea breeze and drapery folds signed by West·Trail.',
    },
    tags: ['West·Trail', '线稿', '航海'],
    versions: [{ id: 'v1', label: { zh: '原稿', en: 'Original' }, files: { ai: `${DL}/1798408239861.png` } }],
  },

  /* ==================== 2. 东方神韵 Chinese Heritage ==================== */
  {
    id: 'dunhuang-apsara',
    series: 'china',
    featured: true,
    rgb: '110, 185, 255',
    mask: 'blue',
    size: '100 × 56.25 mm',
    title: { zh: '敦煌莫高 · 飞天反弹琵琶', en: 'Dunhuang Flying Apsara' },
    desc: {
      zh: '盛唐铁线描飞天仙女，S 形飘带末端化作 45° 电路走线，石青蓝阻焊配 24K 沉金藻井莲花。',
      en: 'Tang-dynasty Flying Apsara playing the pipa behind her back; flowing ribbons dissolve into 45-degree PCB traces over lapis blue soldermask.',
    },
    tags: ['敦煌', '飞天', '蓝金', '壁画'],
    versions: autoVers(matchPrefix('Dunhuang_style_flying_fairy_PCB_')),
  },
  {
    id: 'qianli-jiangshan',
    series: 'china',
    featured: true,
    rgb: '105, 240, 180',
    mask: 'green',
    size: '100 × 56.25 mm',
    title: { zh: '千里江山 · 青绿山水长卷', en: 'A Thousand Li of Rivers & Mountains' },
    desc: {
      zh: '致敬王希孟《千里江山图》，层叠山峦内嵌等高线蛇形走线，翠绿阻焊与沉金亭台渔舟相映。',
      en: 'Inspired by Wang Ximeng’s Song-dynasty masterpiece — layered peaks filled with contour serpentine traces in emerald green and gold.',
    },
    tags: ['千里江山', '宋画', '绿阻焊', '山水'],
    versions: autoVers(matchPrefix('PCB_art_card_landscape_design_')),
  },
  {
    id: 'qinghua-dragon',
    series: 'china',
    rgb: '115, 175, 255',
    mask: 'blue',
    size: '100 × 56.25 mm',
    title: { zh: '永乐青花 · 缠枝莲云龙梅瓶', en: 'Ming Blue-and-White Dragon Vase' },
    desc: {
      zh: '钴蓝阻焊与白丝印、沉金描边演绎明代青花瓷缠枝莲与五爪云龙开光。',
      en: 'Ming-dynasty blue-and-white porcelain lotus scrolls and five-clawed dragon rendered in cobalt soldermask, white silkscreen and gold.',
    },
    tags: ['青花瓷', '云龙', '蓝阻焊'],
    versions: autoVers(matchPrefix('PCB_art_design_with_dragon_')),
  },
  {
    id: 'sanxingdui-mask',
    series: 'china',
    rgb: '245, 200, 95',
    mask: 'black',
    size: '100 × 56.25 mm',
    title: { zh: '古蜀三星堆 · 青铜纵目与神树', en: 'Sanxingdui Bronze Mask & Sacred Tree' },
    desc: {
      zh: '青铜纵目面具表面云雷纹自然过渡为电路走线与过孔，两侧拱卫青铜神树与太阳轮。',
      en: 'Ancient Shu bronze mask whose cloud-thunder spirals morph into circuit traces, flanked by the Sacred Tree and Sun Wheel.',
    },
    tags: ['三星堆', '青铜', '古蜀赛博', '黑金'],
    versions: autoVers(matchPrefix('PCB_art_design_of_mask_')),
  },
  {
    id: 'shan-hai-jing',
    series: 'china',
    rgb: '185, 135, 255',
    mask: 'purple',
    size: '100 × 56.25 mm',
    title: { zh: '山海经 · 九尾异兽星宿图鉴', en: 'Shan Hai Jing · Mythical Beasts' },
    desc: {
      zh: '九尾狐扇形九尾内藏电路走线，应龙、鲲鹏、白泽与二十八星宿环绕，深紫阻焊木刻版画质感。',
      en: 'Nine-tailed fox surrounded by Yinglong, Kunpeng and constellation nodes in woodcut linework on deep purple soldermask.',
    },
    tags: ['山海经', '九尾狐', '紫阻焊'],
    versions: autoVers(byHashes(['61680ae8', 'f5acda04', '09622f41', '45271955'])),
  },
  {
    id: 'peking-opera-wukong',
    series: 'china',
    rgb: '250, 195, 90',
    mask: 'black',
    size: '100 × 56.25 mm',
    title: { zh: '国粹京剧 · 齐天大圣脸谱', en: 'Peking Opera · Monkey King Mask' },
    desc: {
      zh: '金线与白丝印勾勒美猴王脸谱、翎子与靠旗，水袖化作电路总线向四周铺展。',
      en: 'Sun Wukong Peking Opera mask with pheasant plumes and flowing sleeve-traces on matte black soldermask.',
    },
    tags: ['京剧', '孙悟空', '黑金'],
    versions: autoVers(byHashes(['815adf69', '952ea737', 'd3f6dc59', '49049434'])),
  },
  {
    id: 'song-ru-ware',
    series: 'china',
    rgb: '220, 210, 175',
    mask: 'white',
    size: '100 × 56.25 mm',
    title: { zh: '雨过天青 · 宋韵汝窑与折枝梅', en: 'Song Minimalism · Ru Ware & Plum' },
    desc: {
      zh: '三分之二宋式极简留白，折枝寒梅以走线为枝、金点为花，配汝窑莲花温碗开片金线。',
      en: 'Song-dynasty minimal composition — plum branch routed as traces beside a Ru-ware lotus bowl laced with gold crackle.',
    },
    tags: ['宋韵', '极简', '白阻焊', '汝窑'],
    versions: autoVers(byHashes(['ca90fa2a', 'fd442fa5', 'ba1d137a', 'b83af63c'])),
  },
  {
    id: 'solar-terms-compass',
    series: 'china',
    rgb: '242, 196, 98',
    mask: 'black',
    size: 'Ø 88 mm 圆形板',
    title: { zh: '二十四节气 · 浑天星宿罗盘', en: '24 Solar Terms · Celestial Compass' },
    desc: {
      zh: '太极、八卦、十二地支、二十四节气物候与二十八宿同心排布，放射走线如精密天文仪。',
      en: 'Concentric rings of Taiji, Bagua, 24 Solar Terms and 28 Lunar Mansions connected by radial PCB buses.',
    },
    tags: ['圆形板', '二十四节气', '罗盘', '黑金'],
    versions: autoVers(matchPrefix('Circular_PCB_art_card_design_')),
  },
  {
    id: 'koi-dragon-gate',
    series: 'china',
    rgb: '100, 180, 255',
    mask: 'blue',
    size: '100 × 56.25 mm',
    title: { zh: '鲤跃龙门 · 海水江崖', en: 'Koi Leaping the Dragon Gate' },
    desc: {
      zh: '六边形铺铜鱼鳞锦鲤自海水江崖腾跃而起，浪沫碎为过孔圆点，动势凌厉。',
      en: 'A golden koi with hexagonal copper-mesh scales leaping from crashing waves toward the Dragon Gate.',
    },
    tags: ['锦鲤', '海水江崖', '蓝金'],
    versions: autoVers(matchPrefix('锦鲤跃龙门PCB卡设计_')),
  },
  {
    id: 'three-rams-black',
    series: 'china',
    rgb: '238, 195, 100',
    mask: 'black',
    size: '100 × 56.25 mm',
    title: { zh: '三阳开泰 · 黑金瑞兽典藏', en: 'Three Rams · Obsidian Gold Edition' },
    desc: {
      zh: '三角构图三羊立于祥云之上，背后三轮放射走线旭日升腾，四角嵌梅兰竹菊开光。',
      en: 'Three golden rams beneath radiating circuit suns with Four Gentlemen corner cartouches on matte black.',
    },
    tags: ['三阳开泰', '黑金', '生肖'],
    versions: autoVers(byHashes(['923fe722', '973e47ba', 'eeeb17dd', 'b0f13b5f'])),
  },

  /* ==================== 3. 世界文明 World Cultures ==================== */
  {
    id: 'mucha-goddess',
    series: 'world',
    featured: true,
    rgb: '252, 210, 125',
    mask: 'black',
    size: '100 × 56.25 mm',
    title: { zh: '慕夏新艺术 · 流金光环女神', en: 'Alphonse Mucha · Art Nouveau Muse' },
    desc: {
      zh: '涡卷长发化作精密走线铺满画面，背后是放射几何光环与花卉拱门，极致新艺术装饰美学。',
      en: 'Art Nouveau muse whose swirling hair transforms into flowing PCB traces before a geometric halo.',
    },
    tags: ['慕夏', 'Art Nouveau', '女神', '黑金'],
    versions: autoVers(matchPrefix('Mucha_style_PCB_art_design_')),
  },
  {
    id: 'gothic-rose-window',
    series: 'world',
    featured: true,
    rgb: '204, 142, 252',
    mask: 'purple',
    size: 'Ø 90 mm 圆形板',
    title: { zh: '巴黎圣母院 · 哥特玫瑰花窗', en: 'Notre-Dame · Gothic Rose Window' },
    desc: {
      zh: '十六瓣放射石雕窗棂映射为沉金走线，无铜紫油窗格在逆光下如教堂彩绘玻璃般透亮。',
      en: 'Sixteen-petal Gothic rose window tracery in ENIG gold over translucent purple soldermask panes.',
    },
    tags: ['玫瑰窗', '透光', '圆形板', '紫阻焊'],
    versions: autoVers(matchPrefix('Gothic_Rose_Window_PCB_art_')),
  },
  {
    id: 'kanagawa-great-wave',
    series: 'world',
    rgb: '98, 178, 255',
    mask: 'blue',
    size: '100 × 56.25 mm',
    title: { zh: '葛饰北斋 · 神奈川冲浪里', en: 'The Great Wave off Kanagawa' },
    desc: {
      zh: '巨浪浪尖分形为电路分支，飞沫化作过孔点阵，远方富士山以等距走线层层勾勒。',
      en: 'Hokusai’s Great Wave reimagined with fractal circuit wave claws, via spray and a contour-routed Mount Fuji.',
    },
    tags: ['浮世绘', '北斋', '蓝阻焊'],
    versions: autoVers(byHashes(['a4edc25d', '7882f5a5', '16bf7b4b', '96c9d2a5'])),
  },
  {
    id: 'ishtar-gate',
    series: 'world',
    rgb: '95, 165, 255',
    mask: 'blue',
    size: '100 × 56.25 mm',
    title: { zh: '古巴比伦 · 伊什塔尔城门雄狮', en: 'Babylon · Ishtar Gate Lions' },
    desc: {
      zh: '青金石蓝底上列队行进的巴比伦雄狮、怒蛇与野牛，琉璃砖缝化作精密网格走线。',
      en: 'Striding lions, sirrush dragons and bulls on lapis-blue glazed-brick trace grids.',
    },
    tags: ['巴比伦', '青金石蓝', '神兽'],
    versions: autoVers(matchPrefix('Mesopotamia_Ishtar_Gate_art_card_')),
  },
  {
    id: 'inca-tumi',
    series: 'world',
    rgb: '252, 118, 118',
    mask: 'red',
    size: '100 × 56.25 mm',
    title: { zh: '秘鲁印加 · 太阳神金刀与纳斯卡蜂鸟', en: 'Peru · Inca Tumi & Nazca Hummingbird' },
    desc: {
      zh: '中央印加太阳神金刀图腾，四周环绕安第斯织物方格与一笔画走线构成的纳斯卡蜂鸟地画。',
      en: 'Golden Inca Tumi sun deity flanked by Andean tocapu geometry and a single-trace Nazca hummingbird.',
    },
    tags: ['印加', '纳斯卡地画', '红金'],
    versions: autoVers(matchPrefix('Peru_Inca_Tumi_art_card_')),
  },
  {
    id: 'pakal-world-tree',
    series: 'world',
    rgb: '95, 232, 165',
    mask: 'green',
    size: '100 × 56.25 mm',
    title: { zh: '玛雅帕伦克 · 帕卡尔石棺世界树', en: 'Maya · Pakal’s World Tree Lid' },
    desc: {
      zh: '翡翠绿阻焊上重现玛雅国王帕卡尔石棺浮雕，世界树枝干化作电路总线直通天鸟。',
      en: 'Palenque sarcophagus carving on jade-green soldermask where the Maya World Tree branches into circuit buses.',
    },
    tags: ['玛雅', '翡翠绿', '远古文明'],
    versions: autoVers(matchPrefix('Pakal_sarcophagus_lid_PCB_art_')),
  },
  {
    id: 'catrina-dia-muertos',
    series: 'world',
    rgb: '225, 135, 255',
    mask: 'purple',
    size: '100 × 56.25 mm',
    title: { zh: '墨西哥亡灵节 · 万寿菊卡特里娜', en: 'Día de Muertos · La Catrina' },
    desc: {
      zh: '头戴万寿菊花冠与羽帽的卡特里娜骷髅，顶部剪纸彩旗镂空出底层电路暗纹。',
      en: 'La Catrina crowned with marigolds and帝王紫 papel picado banners revealing etched circuit lace.',
    },
    tags: ['亡灵节', '墨西哥', '紫阻焊'],
    versions: autoVers(matchPrefix('Catrina_skull_PCB_art_card_')),
  },
  {
    id: 'viking-urnes-dragon',
    series: 'world',
    rgb: '235, 196, 108',
    mask: 'black',
    size: '100 × 56.25 mm',
    title: { zh: '挪威维京 · 木教堂无尽交织龙纹', en: 'Norway · Viking Urnes Dragon' },
    desc: {
      zh: '源自乌尔内斯木板教堂门廊的维京巨兽与蛇纹，每一股交织绳带都是经由过孔穿层的连续走线。',
      en: 'Urnes stave-church dragon interlace where every figure-eight loop is a continuous trace crossing through vias.',
    },
    tags: ['维京', '北欧卢恩', '黑金'],
    versions: autoVers(matchPrefix('Viking_dragon_PCB_art_card_')),
  },
  {
    id: 'west-africa-adinkra',
    series: 'world',
    rgb: '242, 202, 96',
    mask: 'black',
    size: '100 × 56.25 mm',
    title: { zh: '西非迦纳 · 回首神鸟与肯特织锦', en: 'West Africa · Adinkra & Kente' },
    desc: {
      zh: 'Sankofa 回首神鸟居中，四周是以平行走线编织的肯特布条纹与阿丁克拉智慧符号。',
      en: 'Ghanaian Sankofa bird framed by Adinkra symbols and Kente cloth strip-weaves built from parallel copper traces.',
    },
    tags: ['非洲艺术', '图腾', '黑金'],
    versions: autoVers(matchPrefix('PCB_art_card_of_West_')),
  },
  {
    id: 'ethiopia-cross',
    series: 'world',
    rgb: '248, 112, 112',
    mask: 'red',
    size: '100 × 56.25 mm',
    title: { zh: '埃塞俄比亚 · 拉利贝拉镂空圣十字', en: 'Ethiopia · Filigree Processional Cross' },
    desc: {
      zh: '无尽交织的金属花丝圣十字化作细密金线，两侧配岩石教堂剪影与古抄本守护天使。',
      en: 'Openwork Ethiopian processional cross lattice flanked by Lalibela rock churches on crimson soldermask.',
    },
    tags: ['花丝镂空', '红金', '对称'],
    versions: autoVers(matchPrefix('Processional_cross_PCB_art_card_')),
  },
  {
    id: 'benin-bronze',
    series: 'world',
    rgb: '232, 182, 96',
    mask: 'black',
    size: '100 × 56.25 mm',
    title: { zh: '尼日利亚 · 贝宁王国青铜浮雕牌', en: 'Nigeria · Benin Bronze Plaque' },
    desc: {
      zh: '奥巴王与猎豹侍从庄严对称，背景四叶河叶暗纹全部由无铜蚀刻走线雕琢。',
      en: 'Royal Benin bronze plaque composition over a dense quatrefoil etched-trace ground.',
    },
    tags: ['青铜浮雕', '黑金'],
    versions: autoVers(matchPrefix('Benin_Bronze_Plaque_art_card_')),
  },
  {
    id: 'ndebele-mural',
    series: 'world',
    rgb: '245, 220, 145',
    mask: 'white',
    size: '100 × 56.25 mm',
    title: { zh: '南非 · 恩德贝莱建筑几何壁画', en: 'South Africa · Ndebele Mural Geometry' },
    desc: {
      zh: '大胆的阶梯几何与建筑轮廓由宽幅沉金铜线与黑色丝印构成，明快而富有张力。',
      en: 'Bold stepped architectural geometry rendered in wide ENIG gold traces and crisp black silkscreen on white.',
    },
    tags: ['几何建筑', '白阻焊'],
    versions: autoVers(matchPrefix('Ndebele_mural_landscape_PCB_art_')),
  },
  {
    id: 'moroccan-zellige',
    series: 'world',
    rgb: '82, 228, 165',
    mask: 'green',
    size: '100 × 56.25 mm',
    title: { zh: '摩洛哥庭院 · 马蹄拱门与星形马赛克', en: 'Morocco · Zellige & Moorish Arch' },
    desc: {
      zh: '钟乳石雕花马蹄拱门内嵌十六角星马赛克，两侧悬挂黄铜雕花宫灯，祖母绿金配色。',
      en: 'Moorish horseshoe arch filled with 16-point zellige star mosaic and hanging brass lanterns on emerald green.',
    },
    tags: ['摩洛哥', '伊斯兰几何', '绿阻焊'],
    versions: autoVers(matchPrefix('Moroccan_riad_doorway_PCB_art_')),
  },
  {
    id: 'islamic-girih',
    series: 'world',
    rgb: '78, 224, 175',
    mask: 'green',
    size: '100 × 56.25 mm',
    title: { zh: '穹顶星阵 · 十二角星几何镶嵌', en: 'Islamic Girih · Star Tessellation' },
    desc: {
      zh: '十二角星形几何从中心精密八角环向外逐层解构为 45° 电路走线，秩序感极强。',
      en: 'Twelve-pointed girih star tessellation deconstructing outward into 45-degree PCB routing.',
    },
    tags: ['几何镶嵌', '孔雀绿'],
    versions: autoVers(byHashes(['b3bbbc5e', '574ed867', '4162b8a3', '1816bcff'])),
  },
  {
    id: 'polynesian-tapa',
    series: 'world',
    rgb: '96, 192, 255',
    mask: 'blue',
    size: '100 × 56.25 mm',
    title: { zh: '波利尼西亚 · 远洋双体舟与银蕨螺旋', en: 'Polynesia · Voyaging Canoe & Koru' },
    desc: {
      zh: '太平洋导航星图下远航的独木舟，四周环绕树皮布几何带与以过孔收尾的银蕨螺旋。',
      en: 'Pacific voyaging canoe beneath navigation stars, framed by tapa geometry and koru spirals ending in vias.',
    },
    tags: ['海洋文明', '螺旋', '深海蓝'],
    versions: autoVers(matchPrefix('Polynesian_tapa_cloth_PCB_art_')),
  },
  {
    id: 'mongolia-wind-horse',
    series: 'world',
    rgb: '110, 200, 255',
    mask: 'blue',
    size: '100 × 56.25 mm',
    title: { zh: '长生天草原 · 蒙古风马与盘长结', en: 'Mongolia · Wind Horse & Ulzii Knot' },
    desc: {
      zh: '驮负火焰宝珠的骏马驰骋于平行总线地平线上，四周环绕无尽盘长结与卷云边框。',
      en: 'Galloping Khiimori wind horse framed by endless Mongolian ulzii knots over a sky-blue soldermask.',
    },
    tags: ['草原风马', '盘长结', '天蓝'],
    versions: autoVers(matchPrefix('Galloping_wind_horse_PCB_art_')),
  },

  /* ==================== 4. 雕版与博物 Engraving & Nature ==================== */
  {
    id: 'golden-banknote',
    series: 'engraving',
    featured: true,
    rgb: '142, 252, 190',
    mask: 'green',
    size: '100 × 56.25 mm',
    title: { zh: '流金钞票 · 扭索防伪雕版 (Guilloché)', en: 'Golden Banknote · Guilloché Engraving' },
    desc: {
      zh: '高面额钞票级凹版扭索防伪花团，每一圈精密等距曲线皆为蛇形走线，宛如真金印钞铜版。',
      en: 'High-denomination banknote intaglio rosettes where every spirograph security curve is a serpentine PCB trace.',
    },
    tags: ['黄金钞票', '扭索纹', '祖母绿', '雕版'],
    versions: autoVers(matchPrefix('Banknote_inspired_PCB_art_card_')),
  },
  {
    id: 'haeckel-medusae',
    series: 'engraving',
    featured: true,
    rgb: '142, 249, 252',
    mask: 'blue',
    size: '100 × 56.25 mm',
    title: { zh: '海克尔博物志 · 深海放射虫与水母', en: 'Ernst Haeckel · Radiolaria & Medusae' },
    desc: {
      zh: '灵感源自《自然的艺术形态》，蕾丝状水母触手与硅藻放射骨架用沉金细线雕出珠宝质感。',
      en: 'From Haeckel’s Art Forms in Nature — jellyfish tentacles and radiolarian skeletons etched like fine gold filigree.',
    },
    tags: ['海克尔', '水母', '博物画', '深海蓝'],
    versions: autoVers(matchPrefix('Ernst_Haeckel_jellyfish_PCB_art_')),
  },
  {
    id: 'durer-rhinoceros',
    series: 'engraving',
    rgb: '238, 224, 186',
    mask: 'white',
    size: '100 × 56.25 mm',
    title: { zh: '丢勒 1515 · 铠甲犀牛古典版画', en: 'Albrecht Dürer · 1515 Rhinoceros' },
    desc: {
      zh: '文艺复兴大师丢勒经典犀牛版画重构，铠甲交叉排线皆为走线，铆钉皆为过孔。',
      en: 'Dürer’s 1515 Rhinoceros reinterpreted with cross-hatched copper traces and via-riveted armor plates.',
    },
    tags: ['丢勒', '文艺复兴', '铜版画', '白阻焊'],
    versions: autoVers(matchPrefix('Albrecht_Dürer_Rhinoceros_PCB_Art_')),
  },
  {
    id: 'dore-angel-vortex',
    series: 'engraving',
    rgb: '145, 185, 255',
    mask: 'blue',
    size: '100 × 56.25 mm',
    title: { zh: '多雷神曲 · 至高天穹光环漩涡', en: 'Gustave Doré · Paradiso Vortex' },
    desc: {
      zh: '致敬古斯塔夫·多雷《神曲·天堂篇》，数百圈同心蚀刻走线汇聚成恢弘的圣光漩涡。',
      en: 'Inspired by Doré’s Paradiso — hundreds of concentric engraved traces spiraling into a radiant celestial vortex.',
    },
    tags: ['多雷', '神曲', '同心走线', '午夜蓝'],
    versions: autoVers(matchPrefix('Gustave_Doré_style_angel_vortex_')),
  },
  {
    id: 'anatomical-heart',
    series: 'engraving',
    rgb: '252, 115, 130',
    mask: 'red',
    size: '100 × 56.25 mm',
    title: { zh: '生命即电路 · 19世纪解剖学心脏', en: 'Life is a Circuit · Anatomical Heart' },
    desc: {
      zh: '中央解剖心脏的冠状动脉向外分叉生长，自然化作铺满全板的电路走线与神经元节点。',
      en: '19th-century engraved heart whose coronary vessels branch outward into PCB traces across crimson soldermask.',
    },
    tags: ['解剖学', '生命电路', '宝石红'],
    versions: autoVers(matchPrefix('Vintage_anatomical_heart_PCB_art_')),
  },
  {
    id: 'botanical-lotus',
    series: 'engraving',
    rgb: '236, 222, 182',
    mask: 'white',
    size: '100 × 56.25 mm',
    title: { zh: '维多利亚植物谱 · 圣莲叶脉标本', en: 'Botanical Plate · Sacred Lotus Veins' },
    desc: {
      zh: '盛放圣莲、莲蓬剖面与舒展荷叶，每一根叶脉都是分支铜线，优雅的自然博物馆标本页。',
      en: 'Victorian botanical specimen sheet of a blooming lotus where every leaf vein is a branching gold trace.',
    },
    tags: ['植物标本', '圣莲', '白阻焊'],
    versions: autoVers(matchPrefix('Botanical_plate_of_lotus_')),
  },

  /* ==================== 5. 几何与幻觉 Geometry & Op Art ==================== */
  {
    id: 'art-deco-skyline',
    series: 'geometry',
    rgb: '252, 215, 118',
    mask: 'black',
    size: '100 × 56.25 mm',
    title: { zh: 'Art Deco · 1920 流金摩天楼天际线', en: 'Art Deco · Golden Gatsby Skyline' },
    desc: {
      zh: '克莱斯勒大厦尖顶向外迸发扇形总线光芒，阶梯摩天楼与几何喷泉尽显爵士时代奢华。',
      en: '1920s Chrysler spire radiating fan-out trace sunbeams over stepped ziggurat skyscrapers in matte black and gold.',
    },
    tags: ['Art Deco', '摩天楼', '黑金'],
    versions: autoVers(matchPrefix('Art_Deco_golden_skyline_card_')),
  },
  {
    id: 'escher-metamorphosis',
    series: 'geometry',
    rgb: '235, 220, 175',
    mask: 'white',
    size: '100 × 56.25 mm',
    title: { zh: '埃舍尔镶嵌 · 飞鸟游鱼几何蜕变', en: 'M.C. Escher · Tessellation Metamorphosis' },
    desc: {
      zh: '从左至右由棋盘方格无缝蜕变为飞鸟、游鱼、蜥蜴，最终化为纯粹的电路走线版图。',
      en: 'Escher-inspired positive/negative tiling transforming from grid squares into birds, fish, lizards and pure circuitry.',
    },
    tags: ['埃舍尔', '正负形', '数学艺术'],
    versions: autoVers(matchPrefix('PCB_art_card_metamorphosis_')),
  },
  {
    id: 'hilbert-wave',
    series: 'geometry',
    rgb: '248, 208, 112',
    mask: 'black',
    size: '100 × 56.25 mm',
    title: { zh: '希尔伯特分形 · 一根走线画巨浪', en: 'Hilbert Fractal · One Continuous Trace' },
    desc: {
      zh: '整块板仅由唯一一根不间断的希尔伯特空间填充曲线盘绕而成，靠疏密变化浮现巨浪剪影。',
      en: 'A single unbroken Hilbert space-filling trace modulates its recursion density to sculpt a cresting wave.',
    },
    tags: ['分形数学', '一笔画', '极客浪漫'],
    versions: autoVers(matchPrefix('Hilbert_Curve_PCB_Art_Card_')),
  },
  {
    id: 'moire-op-art',
    series: 'geometry',
    rgb: '242, 206, 128',
    mask: 'black',
    size: '100 × 56.25 mm',
    title: { zh: '欧普视幻觉 · 摩尔波纹干涉之眼', en: 'Op Art · Moiré Interference Eye' },
    desc: {
      zh: '两组细密同心圆与波浪等距走线交叠干涉，转动角度时沉金表面会浮现流动的视觉波纹。',
      en: 'Overlapping fine concentric and wavy gold traces create shifting moiré interference ripples under light.',
    },
    tags: ['摩尔纹', '视错觉', 'Op Art'],
    versions: autoVers(matchPrefix('PCB_art_featuring_moiré_interfer')),
  },
  {
    id: 'metatron-cube',
    series: 'geometry',
    rgb: '198, 142, 255',
    mask: 'purple',
    size: 'Ø 88 mm 圆形板',
    title: { zh: '神圣几何 · 梅塔特隆与柏拉图立体', en: 'Sacred Geometry · Metatron’s Cube' },
    desc: {
      zh: '生命之花、梅塔特隆立方体、五种柏拉图正多面体与黄金螺线交汇，每个交点皆为一颗过孔。',
      en: 'Flower of Life, Metatron’s Cube, five Platonic solids and golden-ratio spirals linked at every vertex by vias.',
    },
    tags: ['神圣几何', '黄金分割', '紫阻焊'],
    versions: autoVers(matchPrefix("Metatron's_Cube_PCB_art_card_")),
  },

  /* ==================== 6. 精密机械 Horology & Blueprint ==================== */
  {
    id: 'skeleton-tourbillon',
    series: 'mechanical',
    rgb: '125, 175, 255',
    mask: 'blue',
    size: 'Ø 88 mm 圆形板',
    title: { zh: '瑞士高复杂制表 · 陀飞轮镂空机芯', en: 'Haute Horlogerie · Skeleton Tourbillon' },
    desc: {
      zh: '陀飞轮框架、擒纵轮系与夹板日内瓦波纹平行走线完美融合，宝石轴承化作沉金过孔。',
      en: 'Exploded skeleton tourbillon movement with Côtes de Genève trace stripes and via jewel bearings.',
    },
    tags: ['陀飞轮', '腕表机芯', '皇家蓝'],
    versions: autoVers(matchPrefix('Skeleton_watch_movement_art_card_')),
  },
  {
    id: 'davinci-ornithopter',
    series: 'mechanical',
    rgb: '238, 220, 175',
    mask: 'white',
    size: '100 × 56.25 mm',
    title: { zh: '达芬奇手稿 · 扑翼飞行器与维特鲁威', en: 'Da Vinci Codex · Flying Machine' },
    desc: {
      zh: '文艺复兴手稿质感，扑翼机械结构线、齿轮研究与几何辅助线全部转化为金色铜箔走线。',
      en: 'Leonardo da Vinci’s ornithopter wing mechanics and construction arcs drafted in gold traces on ivory white.',
    },
    tags: ['达芬奇', '手稿', '机械美学'],
    versions: autoVers([
      ...matchPrefix('Da_Vinci_flying_machine_art_'),
      ...matchPrefix('Leonardo_da_Vinci_flying_machine'),
    ]),
  },
  {
    id: 'steam-locomotive',
    series: 'mechanical',
    rgb: '112, 185, 255',
    mask: 'blue',
    size: '100 × 56.25 mm',
    title: { zh: '工业时代蓝图 · 蒸汽机车精密剖面', en: 'Engineering Blueprint · Steam Locomotive' },
    desc: {
      zh: '经典蓝图配色，蓝色阻焊配纯白丝印制图线与沉金动轮点缀，重现活塞连杆工程之美。',
      en: 'Classic cyanotype blueprint aesthetics — white silkscreen technical elevations and gold drive wheels on blue soldermask.',
    },
    tags: ['工程蓝图', '蒸汽机车', '蓝白金'],
    versions: autoVers(matchPrefix('Steam_locomotive_blueprint_art_card_')),
  },

  /* ==================== 7. 神秘学与星象 Arcana & Cosmos ==================== */
  {
    id: 'celestial-atlas',
    series: 'myth',
    rgb: '132, 178, 255',
    mask: 'blue',
    size: '100 × 56.25 mm',
    title: { zh: '17世纪古星图 · 宏观宇宙和谐', en: 'Harmonia Macrocosmica · Star Atlas' },
    desc: {
      zh: '古典铜版星盘、黄道十二宫与猎户天马星座线描，行星轨道为同心走线，群星为金色过孔。',
      en: '17th-century planisphere chart with engraved constellation figures, concentric orbit traces and via star fields.',
    },
    tags: ['古星图', '黄道十二宫', '午夜蓝'],
    versions: autoVers(matchPrefix('Celestial_Atlas_PCB_Art_Card_')),
  },
  {
    id: 'renaissance-astrolabe',
    series: 'myth',
    rgb: '138, 192, 255',
    mask: 'blue',
    size: 'Ø 88 mm 圆形板',
    title: { zh: '文艺复兴 · 黄铜星盘浑仪', en: 'Renaissance Brass Astrolabe' },
    desc: {
      zh: '镂空星网盘（Rete）、赤道坐标刻度与顶部王冠挂耳，集科学仪器与珠宝工艺于一身。',
      en: 'Ornate brass astrolabe rete, star pointers and coordinate arcs rendered in fine gold traces.',
    },
    tags: ['星盘', '天文仪器', '圆形板'],
    versions: autoVers(matchPrefix('Medieval_astrolabe_round_PCB_art_')),
  },
  {
    id: 'alchemy-ouroboros',
    series: 'myth',
    rgb: '242, 202, 112',
    mask: 'black',
    size: '100 × 56.25 mm',
    title: { zh: '炼金术秘典 · 衔尾蛇与日月星辰', en: 'Alchemical Emblem · Ouroboros' },
    desc: {
      zh: '首尾相衔的巨蛇围成永恒圆环，内嵌日月交辉、四元素三角与行星七芒星铜版线刻。',
      en: 'Esoteric ouroboros circle enclosing sun, moon, four-element triangles and a seven-pointed planetary star.',
    },
    tags: ['炼金术', '衔尾蛇', '黑金'],
    versions: autoVers(matchPrefix('Ouroboros_alchemical_emblem_PCB_art_')),
  },
  {
    id: 'tarot-the-sun',
    series: 'myth',
    rgb: '212, 142, 255',
    mask: 'purple',
    size: '56.25 × 100 mm 竖幅',
    title: { zh: '塔罗大阿卡纳 XIX · 太阳典藏牌', en: 'Tarot Major Arcana XIX · The Sun' },
    desc: {
      zh: '竖幅 9:16 塔罗构图，交替发射直线与蛇形走线光芒的太阳面孔下，向日葵与白马熠熠生辉。',
      en: 'Vertical Art Nouveau Tarot card where the radiant Sun beams straight and serpentine traces over sunflowers.',
    },
    tags: ['塔罗牌', '竖幅卡', '紫阻焊'],
    versions: autoVers(matchPrefix('Tarot_The_Sun_portrait_art_')),
  },

  /* ==================== 8. 瑰丽织造 Ornament & Craft ==================== */
  {
    id: 'faberge-egg',
    series: 'craft',
    rgb: '206, 140, 255',
    mask: 'purple',
    size: '75 × 75 mm 方卡',
    title: { zh: '沙皇御制 · 法贝热扭索珐琅彩蛋', en: 'Imperial Fabergé Guilloché Egg' },
    desc: {
      zh: '帝王紫珐琅底上铺陈菱格花环金线，半启蛋壳内藏微缩加冕马车，珠宝级精细度。',
      en: 'Imperial purple Fabergé egg lattice crowned with a golden eagle, opening to reveal a miniature coronation coach.',
    },
    tags: ['法贝热彩蛋', '皇室珠宝', '紫阻焊'],
    versions: autoVers(matchPrefix('Fabergé_egg_PCB_art_card_')),
  },
  {
    id: 'azulejo-tiles',
    series: 'craft',
    rgb: '112, 185, 255',
    mask: 'blue',
    size: '100 × 56.25 mm',
    title: { zh: '葡萄牙 · 大航海阿兹勒赫瓷砖墙', en: 'Portugal · Azulejo Caravel Tiles' },
    desc: {
      zh: '卡拉维尔帆船驶过浑天仪的中央画屏，四周环绕四方连续巴洛克青白花砖，砖缝即网格走线。',
      en: 'Portuguese blue-and-white azulejo tile wall framing an Age-of-Discovery caravel and armillary sphere.',
    },
    tags: ['大航海', '青白花砖', '蓝白金'],
    versions: autoVers(matchPrefix('Azulejo_tile_PCB_art_card_')),
  },
  {
    id: 'delft-windmills',
    series: 'craft',
    rgb: '125, 195, 255',
    mask: 'blue',
    size: '100 × 56.25 mm',
    title: { zh: '荷兰代尔夫特 · 蓝陶风车与郁金香', en: 'Netherlands · Delft Blue Windmills' },
    desc: {
      zh: '运河平行走线水波之上，风车、帆船与山墙小屋以纯净白丝印与点睛金线呈现蓝陶质感。',
      en: 'Delftware porcelain scene of windmills, tulip rows and canal sailboats in cobalt soldermask and white silkscreen.',
    },
    tags: ['代尔夫特蓝陶', '风车', '蓝白金'],
    versions: autoVers(matchPrefix('Netherlands_Delft_Blue_Windmills')),
  },
  {
    id: 'hungarian-matyo',
    series: 'craft',
    rgb: '255, 142, 182',
    mask: 'black',
    size: '100 × 56.25 mm',
    title: { zh: '匈牙利 · 马乔繁花缎面刺绣', en: 'Hungary · Matyó Folk Embroidery' },
    desc: {
      zh: '硕大的玫瑰、郁金香与孔雀羽花束自中心绽放，每片花瓣内部的平针绣线皆为等距平行走线。',
      en: 'Exuberant Hungarian Matyó floral bouquet where every satin-stitch petal is filled with parallel copper traces.',
    },
    tags: ['刺绣纹样', '繁花', '黑金'],
    versions: autoVers(matchPrefix('Hungarian_Matyó_embroidery_PCB_art_')),
  },
  {
    id: 'kashmir-paisley',
    series: 'craft',
    rgb: '248, 118, 132',
    mask: 'red',
    size: '100 × 56.25 mm',
    title: { zh: '克什米尔 · 佩斯利涡纹织锦披肩', en: 'Kashmir · Paisley Boteh Shawl' },
    desc: {
      zh: '层层嵌套的泪滴形佩斯利生命花叶在酒红阻焊上绵延铺展，如宫廷织毯般极致繁密。',
      en: 'Nested Kashmiri boteh paisley teardrops overflowing with fine circuit vines on wine-red soldermask.',
    },
    tags: ['佩斯利纹', '宫廷织锦', '酒红'],
    versions: autoVers(matchPrefix('Paisley_Kashmir_shawl_PCB_art_')),
  },
]

// 1. 彻底清除旧的 5 个占位作品目录和旧产物
const worksDir = path.join(ROOT, 'works')
for (const entry of await fs.readdir(worksDir, { withFileTypes: true }).catch(() => [])) {
  if (entry.isDirectory()) {
    await fs.rm(path.join(worksDir, entry.name), { recursive: true, force: true })
  }
}
await fs.rm(path.join(ROOT, 'public', 'media'), { recursive: true, force: true })
await fs.rm(path.join(ROOT, 'public', 'downloads'), { recursive: true, force: true })

// 2. 写入全新真实作品清单 works/works.json
await fs.mkdir(worksDir, { recursive: true })
await fs.writeFile(
  path.join(worksDir, 'works.json'),
  JSON.stringify(
    {
      $comment:
        '全部真实作品清单。后续为高赞作品上传 PCB 效果图 / 嘉立创截图 / Gerber 时，只需在 works/<id>/v1/ 下放入 render.png、jlc.png、gerber.zip 并运行 npm run media 即可。',
      works,
    },
    null,
    2,
  ) + '\n',
)

console.log(`已清理旧占位图，并写入 ${works.length} 件真实作品清单 → works/works.json`)
