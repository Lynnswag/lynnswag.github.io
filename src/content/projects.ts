// One project is one tray of slides in the projector. Adding a project is one
// entry here; put its files in public/projects/<id>/.

import type { Text } from '../lang'
import { clipFrames, clips, illustrations, logos, packaging, posters, renders3d, webPages } from './gallery'

type Picture = { src: string; alt: string }

export type Project = {
  id: string
  title: string
  org: string
  period: string
  pitch: Text
  with?: { name: string; href: string }
  cover: Picture
  slides: (Picture & { title: Text; body: Text; scroll?: boolean; video?: string })[]
  film?: { src: Text; poster: Text; caption: Text }
  metrics: { value: string; label: string; caveat: string }[]
  results?: Picture
  disclaimer?: Text
  stack: string[]
  details: { heading: Text; body: Text[] }[]
  site?: string
  links: { label: Text; href: string }[]
}

export type Slide =
  | { kind: 'cover' }
  | { kind: 'film'; src: Text; poster: Text; caption: Text }
  | { kind: 'picture'; src: string; alt: string; title: Text; body: Text; scroll?: boolean; video?: string }
  | { kind: 'results' }

export function slidesOf(p: Project): Slide[] {
  // 不设首页封面和尾页结果，直接进作品；没有作品的（毕设）才用封面顶上
  const slides: Slide[] = [
    ...(p.film ? [{ kind: 'film' as const, ...p.film }] : []),
    ...p.slides.map((s) => ({ kind: 'picture' as const, ...s })),
  ]
  return slides.length ? slides : [{ kind: 'cover' }]
}

export function contextOf(p: Project) {
  return [p.org, p.period].filter(Boolean).join(' · ')
}

const catalog: Project[] = [
  {
    id: 'esp32-gateway',
    title: '基于 ESP32 的家电集成控制网关',
    org: '毕业设计',
    period: '2025.09 – 2026.04',
    pitch: {
      en: 'An ESP32 gateway that turns every remote-controlled home appliance into one unified touchpoint: environment sensing, automatic rules, Node-RED dashboard and a native Android app.',
      zh: '用 ESP32 把家里所有遥控器收进一个盒子：环境感知、自动联动、Node-RED 可视化大屏 + 原生安卓 App，一键统一控制全家电器。',
    },
    cover: { src: '/projects/esp32-gateway/esp32-02.png', alt: 'ESP32 智能家电网关完整架构图' },
    slides: [
      {
        src: '/projects/esp32-gateway/esp32-02.png',
        alt: '系统整体架构',
        title: { en: 'System Architecture', zh: '系统整体架构' },
        body: {
          en: 'Four modules work together: Perception (ESP32 + sensors + I/O) talks to Control (IR learning + relay + night-mode + SOS logic), then feeds Interaction (OLED + buzzer + keys) and Communication (WiFi → MQTT broker → Node-RED dashboard + Android app + Server酱 WeChat push).',
          zh: '系统分四块：感知层（ESP32 + 传感器 + 输入输出）→ 控制层（红外学习 + 继电器 + 夜间模式 + SOS 逻辑）→ 交互层（OLED + 蜂鸣器 + 按键）→ 通信层（WiFi → MQTT Broker → Node-RED 大屏 / Android App / Server酱 微信告警）。',
        },
      },
      {
        src: '/projects/esp32-gateway/esp32-07.jpeg',
        alt: '面包板接线图',
        title: { en: 'Breadboard Wiring', zh: '面包板接线图' },
        body: {
          en: 'All modules laid out on one TinkerCAD breadboard: ESP32-WROOM-32 centre-stage, DHT11 temp/humidity, light sensor, 0.96" OLED, VS1222 IR receiver + IR LED transmitter, SRD-05VDC relay, four tactile switches, and buzzer — every wire from GND buses to sensor I/O is visible.',
          zh: 'TinkerCAD 面包板接线全景：ESP32 放中间，周围是 DHT11 温湿度、光敏电阻、0.96 寸 OLED、VS1222 红外接收头 + 发射 LED、SRD-05VDC 继电器、4 个微动开关、蜂鸣器。GND 母线到各传感器 I/O 的每根线都清楚。',
        },
      },
      {
        src: '/projects/esp32-gateway/esp32-13.png',
        alt: 'Node-RED 可视化大屏四面板',
        title: { en: 'Node-RED Dashboard — Four Panels', zh: 'Node-RED 可视化大屏 · 四面板总览' },
        body: {
          en: 'Full Node-RED dashboard layout in one shot: (a) 环境监测 — three gauges + three line charts; (b) 远程控制 — four appliance toggles + red SOS button; (c) 历史数据 — trend chart + data table; (d) 数据分析 — daily runtime progress bars + comfort-tip cards. All panels fed live by MQTT from ESP32.',
          zh: 'Node-RED 大屏全景，四面板同框：(a) 环境监测 — 三个仪表盘 + 三条折线；(b) 远程控制 — 四个家电开关 + 红色 SOS 按钮；(c) 历史数据 — 趋势图 + 数据表；(d) 数据分析 — 每日运行时长进度条 + 舒适度建议卡。全部由 ESP32 通过 MQTT 实时推送。',
        },
      },
      {
        src: '/projects/esp32-gateway/esp32-15.png',
        alt: 'Node-RED 流图（数据库 + 远程指令 + 定时）',
        title: { en: 'Node-RED Flow — DB + Commands + Refresh', zh: 'Node-RED 流图 · 数据库 + 远程指令 + 定时刷新' },
        body: {
          en: 'Top row: auto-create MySQL tables on boot. Middle: environmental data flows in → merged → written → trimmed to last 100 rows; remote commands + events + device status all get their own insert/trim chains. Bottom: a 15-second timer drives chart + table nodes that query the last 30 min / last 50 rows.',
          zh: '顶行：首次启动自动建 MySQL 表。中间：环境数据入 → 合流 → 写传感器表 → 保留 100 条；远程指令 + 事件 + 设备状态各有自己的写入链。底行：15 秒定时器驱动 chart / table 节点查最近 30 分钟曲线和最近 50 条操作。',
        },
      },
      {
        src: '/projects/esp32-gateway/esp32-25.jpeg',
        alt: '主程序流程图',
        title: { en: 'Main Program Flowchart', zh: '主程序流程图' },
        body: {
          en: 'Full main loop: boot initialises serial + OLED + IR transmit → loads learned IR codes from Preferences → connects WiFi + syncs NTP → picks MQTT topic → enters the perpetual loop: reads DHT11, reads light sensor, reports environment every 5 s, scans five keys for short/long press, handles IR learning mode, triggers SOS on long press, auto-turns on AC when temp > 30 °C, refreshes OLED.',
          zh: '完整主循环：上电初始化串口 / OLED / 按键 / 红外发射 → 从 Preferences 加载已学红外码 → 连 WiFi + 同步 NTP → 连接 MQTT 并订阅控制主题 → 进入主循环：每 2 秒读 DHT11、读光敏并映射 0–100、每秒判断光照突变（起夜）、每 5 秒 MQTT 上报、扫五个按键短按/长按、处理红外学习模式、紧急键长按 3 秒触发 SOS、温度 > 30°C 自动开空调、刷新 OLED。',
        },
      },
      {
        src: '/projects/esp32-gateway/esp32-05.jpeg',
        alt: 'Android App 五个主界面',
        title: { en: 'Android App — Five Main Screens', zh: 'Android App · 五个主界面' },
        body: {
          en: 'Android Studio native app, five screens laid out side by side: 主页概览 (device cards + home scene card), 远程控制 (AC / fan / TV / lamp toggles + red SOS button), 环境监测 (temperature / humidity / light with threshold sliders), 智能分析 (elderly-activity, night-wake, daily runtime charts + comfort tips), 历史数据 (6-hour / 7-day chart + operation log). All five talk to ESP32 through MQTT topic linbing/cmd/*.',
          zh: 'Android Studio 原生 App，五个主界面横向平铺：主页概览（设备状态卡 + 回家场景卡）、远程控制（空调 / 风扇 / 电视 / 灯开关 + 红色 SOS 按钮）、环境监测（温度 / 湿度 / 光照 + 阈值调节滑块）、智能分析（老人活动、夜间起床、每日运行时长图 + 舒适度建议）、历史数据（6 小时 / 7 天折线图 + 操作日志）。全部通过 MQTT topic linbing/cmd/* 跟 ESP32 通信。',
        },
      },
      {
        src: '/projects/esp32-gateway/esp32-real.png',
        alt: 'ESP32 智能家电网关实物：面包板、开发板、继电器与传感器',
        title: { en: 'The Built Prototype', zh: '系统实物 · 面包板原型' },
        body: {
          en: 'The gateway as it actually sits on the desk: an ESP32-WROOM-32 on a breadboard, a 0.96" OLED showing the Smart Home status, red and blue relay modules for the lamp and fan, plus the DHT11 probe, light sensor, IR receiver, four tactile keys and a buzzer, all tied together with jumper wires on shared power rails. Every pin was checked in TinkerCAD first, then rewired and debugged on hardware; modules stayed plug-in so each one could be swapped while tuning.',
          zh: '这就是网关在桌上的真实样子：ESP32-WROOM-32 插在面包板上，0.96 寸 OLED 显示 Smart Home 状态，红蓝两只继电器分别控制灯和风扇，旁边是 DHT11 温湿度探头、光敏电阻、红外接收头、四个微动按键和蜂鸣器，杜邦线统一走两侧电源母线。先在 TinkerCAD 里把每根线验一遍，再上实物重接、逐路调试；模块全部可插拔，方便调参时单独换件。',
        },
      },
    ],
    metrics: [
      { value: '4 路', label: '家电集成', caveat: '空调（海尔红外学习）/ 电视（红外继电器）/ 风扇 + 灯（继电器）' },
      { value: '5 个', label: '硬件模块', caveat: 'DHT11 + 光敏 + OLED + 红外收发 + 蜂鸣器' },
      { value: '3 层', label: '软件栈', caveat: 'ESP32 Arduino + Node-RED + Android Studio' },
      { value: 'WiFi + MQTT', label: '通信协议', caveat: 'EMQX 公共 Broker，Node-RED + Server酱 微信告警' },
    ],
    stack: ['ESP32-WROOM-32', 'C / Arduino', 'TinkerCAD', 'VS1838B', 'DHT11', 'OLED', 'WiFi', 'MQTT', 'EMQX', 'Node-RED', 'MySQL', 'Server酱', 'Android Studio'],
    details: [
      {
        heading: { en: 'Background', zh: '选题背景' },
        body: [
          {
            en: 'Every home appliance ships with its own remote — air conditioners use proprietary infrared, lamps and fans use wall switches, TVs use Bluetooth or IR. Controlling them from one place means translating each protocol once.',
            zh: '家电各带各的遥控器：空调走私有红外协议，电视走红外或蓝牙，灯和风扇走开关。想在一个界面统一控制，就得逐个"翻译"它们的协议。',
          },
          {
            en: 'The target user is an elderly person living alone: forgetting to turn off the AC, struggling to reach wall switches at night, and no easy way for family to remotely monitor the home.',
            zh: '目标用户是独居老人：夏天出门忘关空调、夜里起夜摸不到开关、家人没法远程看家里情况。',
          },
        ],
      },
      {
        heading: { en: 'My Work', zh: '我的工作' },
        body: [
          {
            en: 'Designed the whole three-tier architecture (perception / network / application) and picked every component — ESP32-WROOM-32 for the brain, VS1838B IR receiver + IR LED transmitter, SRD-05VDC relay, DHT11, light sensor, 0.96" OLED, buzzer, four tactile switches. Routed it all on a single breadboard with TinkerCAD.',
            zh: '设计了感知层—网络层—应用层三层架构，亲自选型每一个器件：ESP32-WROOM-32 主板、VS1838B 红外接收头 + 红外发射 LED、SRD-05VDC 继电器、DHT11 温湿度、光敏电阻、0.96 寸 OLED、蜂鸣器、四个微动开关，用 TinkerCAD 画原理图后在面包板上全部焊好接好。',
          },
          {
            en: 'Wrote the ESP32 firmware in Arduino C: infrared learning that auto-detects Haier AC160 frames or stores raw waveform, automatic temperature-triggered AC above 30 °C, night mode (22:00–05:00) that locks three appliances and detects toilet-going via light-drop, short/long press key handling with debounce, OLED display, WiFi reconnect, MQTT pub/sub, NTP sync.',
            zh: '用 Arduino C 写 ESP32 固件：红外学习自动识别海尔 AC160 协议或存原始波形、温度超 30°C 自动开空调、夜间模式（22:00-5:00）锁三设备 + 光照突降判定起夜、按键长短按 + 软件消抖、OLED 实时显示、WiFi 断线重连、MQTT 发布订阅、NTP 网络对时。',
          },
          {
            en: 'Deployed EMQX public broker and built a Node-RED dashboard with MySQL persistence — auto-create tables on first boot, trim to last 100 rows, serve chart + table nodes for five tabs. Also wrote a native Android app in Android Studio as an alternative remote-control surface.',
            zh: '搭了 EMQX 公共 Broker，用 Node-RED 编排 MySQL 持久化（首次自动建表、保留最新 100 条），出五个 tab 的可视化大屏（概览 / 远程控制 / 环境监测 / 智能分析 / 历史数据）。另外用 Android Studio 写了原生 App 作为移动端替代。',
          },
          {
            en: 'Integrated Server酱 for WeChat push — SOS alarm triggers buzzer + OLED alert + MQTT publish + Server酱 message with a 10-minute cooldown to avoid message storms.',
            zh: '集成 Server酱 微信告警：长按 SOS 键触发蜂鸣器 + OLED 全屏 + MQTT 推送 + Server酱 微信消息，10 分钟内不重复发送防骚扰。',
          },
        ],
      },
      {
        heading: { en: 'Trade-offs & Lessons', zh: '取舍与经验' },
        body: [
          {
            en: 'Infrared is one-way — the gateway sends a code but never hears back from the appliance. All automation rules were designed to tolerate this (e.g., the temperature trigger assumes the AC actually turned on).',
            zh: '红外是单向的：网关发完码不知道设备有没有执行，所有自动控制逻辑都因此留了容错空间（比如温度触发开空调，假设它真的开了，不去校验）。',
          },
          {
            en: 'Threshold rules instead of ML models: a few explicit conditions (T > 30, light < 30 lux, 22:00–5:00) are enough for one room, easy to explain, easy to debug — and an ML model would have needed labeled training data I did not have.',
            zh: '用阈值规则而不是机器学习模型：几个明确条件就够了（温度 > 30°C、光照 < 30 lux、22:00-5:00），好解释、好排查——而且 ML 模型需要的标注数据我没有。',
          },
          {
            en: 'Breadboard first, PCB later: I stayed on a breadboard throughout development because each module got swapped in/out 5–10 times during tuning; ordering a PCB would have wasted a revision.',
            zh: '全程用面包板而不是 PCB：开发阶段每个模块都换了 5-10 次，打 PCB 只会浪费一版。',
          },
        ],
      },
    ],
    links: [],
  },
  {
    id: 'visual-design',
    title: '视觉设计合集',
    org: '海报 · 插画 · 包装 · 字体标识',
    period: '2022 – 2026',
    pitch: {
      en: 'Posters, illustrations, packaging and type marks made across four years of design work.',
      zh: '四年里做的海报、插画、包装与字体标识，一共 21 件。',
    },
    cover: { src: posters[0], alt: '海报作品封面' },
    slides: [
      // 6 张海报（已删除 poster-01 "五一补货"）
      {
        src: posters[0], alt: '美牙先锋',
        title: { en: 'Dental-Care Brand — Pioneer', zh: '美钇国际 · 美牙先锋' },
        body: { en: 'Brand-poster direction 1 for the MEIYI dental-care agency: a confident smile against a bright backdrop, headline-first layout. Photoshop cut-out and skin retouching, a radial vignette to hold the corners, then the headline and info bar set in Illustrator on a 12-column grid.', zh: '美钇国际牙粉招商海报方向一：笑脸 + 亮底，标题至上。技术：Photoshop 抠图与肤色校色、径向渐变压暗四角，主副标题与信息条用 Illustrator 按 12 栏网格对齐。' },
      },
      {
        src: posters[1], alt: '引领趋势',
        title: { en: 'Dental-Care Brand — Trend-setter', zh: '美钇国际 · 引领趋势' },
        body: { en: 'Brand-poster direction 2 for MEIYI: product + model split layout, emphasising the "trend-leading" angle. Photoshop layer masks make the split, curves unify the two halves\' colour temperature, and the product is spot-healed before the type goes on in Illustrator.', zh: '美钇国际牙粉招商海报方向二：产品 + 模特分割版式，突出「引领美牙趋势」。技术：用图层蒙版切分左右、曲线统一两半色温，产品先做污点修复与路径抠图，再叠 Illustrator 文字层级。' },
      },
      {
        src: posters[2], alt: '牙倍美一站式',
        title: { en: 'YABEIMEI — One-stop Solution', zh: '牙倍美 · 一站式牙齿美白方案' },
        body: { en: 'Product-launch poster for YABEIMEI tooth-powder: one product shot, one value proposition, no clutter. Product retouching (blemish removal, painted highlights, path cut-out), a linear gradient plus a contact shadow for a studio feel, copy kept in the empty white band.', zh: '牙倍美牙粉产品主视觉：一张产品图 + 一条卖点，不杂乱。技术：产品精修（去瑕疵、补高光、路径抠图），线性渐变 + 接触阴影做出棚拍感，文案压在白留白区留呼吸。' },
      },
      {
        src: posters[3], alt: '黄牙没了',
        title: { en: 'YABEIMEI — Yellow Teeth, Gone', zh: '牙倍美 · 黄牙没了' },
        body: { en: 'Promo poster with a before/after hook: the before-and-after pair earns its place as the one and only focal point. Split-screen with a masked gradient seam, hue/saturation dialled in on the teeth only, and arrows plus colour blocks steering the eye.', zh: '牙倍美促销海报：前后对比 hook 当视觉核心，只保留这一个注意力锚。技术：左右分屏 + 蒙版渐变过渡，牙齿区域单独调色相/饱和度，箭头与色块引导视线。' },
      },
      {
        src: posters[4], alt: '奇境穿梭飞行影院',
        title: { en: 'Wonderland Fly — Immersive Theatre Key Visual', zh: '奇境穿梭 · 飞行影院主视觉' },
        body: { en: 'Commercial key visual for the Wonderland-Fly immersive flight theatre ride: a flyer dives through a glowing portal, scale sells the thrill. Glow built from stacked outer-glow and radial-blur layers, depth of field separating the flyer from the portal, and particle brushes filling the air.', zh: '奇境穿梭飞行影院商业主视觉：飞行器穿光门，用缩放感卖刺激。技术：多层外发光 + 径向模糊叠出光门，景深虚化拉开飞行器与光门，粒子笔刷补空气中的光点。' },
      },
      {
        src: posters[5], alt: '逃出大英博物馆 · 双羊尊',
        title: { en: 'Bronze Goats Repatriation — Cultural Poster', zh: '逃出大英博物馆 · 双羊尊归国主题文创' },
        body: { en: 'Cultural poster around the repatriation of the bronze twin-goat zun from the British Museum: one object, one line, room to breathe. Path cut-out keeps the bronze texture intact, a rice-paper texture is laid over the background, and a calligraphic headline anchors the negative space.', zh: '文物归国主题文创：一件双羊尊 + 一行字，留足呼吸空间。技术：路径抠图保留青铜质感，背景叠宣纸肌理，书法标题压住大留白，用负空间当构图。' },
      },
      // 7 张插画
      { src: illustrations[0], alt: '扎染主题拼贴海报', title: { en: 'Tie-Dye Heritage — Collage Poster', zh: '扎染 · 文化传承海报' }, body: { en: 'Blue tie-dye collage: models, pattern blocks, a dye vat, stilt houses and hands pressed into one sheet, held to a single blue range so every step of the craft stays in frame. Photoshop collage with layer masks; every element pulled into the same blue with curves and hue/saturation, big blue shapes holding the composition together.', zh: '蓝染主题拼贴：模特、纹样、染缸、吊脚楼与手部特写压在一张图上，整张只用一个蓝色系，把工艺的每一步都留在画面里。技术：Photoshop 拼贴 + 图层蒙版，素材用曲线与色相饱和度统一到同一蓝色系，大块蓝色形状当骨架撑住构图。' } },
      { src: illustrations[1], alt: '角色线稿与上色对照', title: { en: 'Character Studies — Line and Colour', zh: '角色练习 · 线稿与上色对照' }, body: { en: 'Line drawings and finished colour side by side: proportions and expressions first, then the palette — one sheet shows what the line carries and what the colour does. Same brush set on a separate line layer, flat colour with multiply shadows beneath; the pairs are laid out together so proportion and palette can be checked at a glance.', zh: '同一组角色的线稿与上色并排：先画准比例和表情，再试配色，一张图就能看出哪些地方靠线立住、哪些靠颜色。技术：同一套笔刷画在独立线稿层，平涂上色 + 正片叠底阴影，成组并排检查比例与配色。' } },
      { src: illustrations[2], alt: '飞天角色三视图', title: { en: 'Apsara Character Sheet — Front, Side, Back', zh: '飞天角色设定 · 三视图' }, body: { en: 'An apsara with ribbons and halo drawn front, side and back on one mineral-textured ground, to check the ribbons stay consistent through the turn. Illustrator pen paths for the base shape, painting in Photoshop, the ribbons matched across views with path warping over a marbled mineral texture.', zh: '飘带与头光绕身的飞天，正面、侧面、背面三个角度画在同一张岩彩肌理的底上，检查飘带走向转一圈是否一致。技术：Illustrator 钢笔路径起形再转 Photoshop 上色，飘带用路径变形保证三视图同步，底纹叠大理石/岩彩肌理。' } },
      { src: illustrations[3], alt: 'AD钙奶拟人插画', title: { en: 'AD Calcium Milk — Mascot Illustration', zh: 'AD钙奶 · 产品拟人插画' }, body: { en: 'The AD-calcium-milk bottle turned into a gloved character at a lab bench — beakers, flask, spirit lamp — with dot screen and heavy outlines for an old-print feel. Vector line work with flat fills, a halftone dot pattern laid over the print areas, and the silhouette stroke thickened to hold the shape at small sizes.', zh: '把 AD 钙奶瓶画成戴手套的角色，站在实验台前：烧杯、锥形瓶、酒精灯齐全；网点加粗描边，做出旧印刷的年代感。技术：矢量勾线 + 平涂色块，网点半调图案叠在色面上，轮廓加重描边保证缩小也立得住。' } },
      { src: illustrations[4], alt: '积云下的街角风景插画', title: { en: 'Landscape — Corner Under Cumulus', zh: '风景插画 · 积云下的街角' }, body: { en: 'Cumulus fills two-thirds of the frame above a tree, a small red-signed shop and a utility pole; flat blocks replace gradients, and the cloud gets its volume from stacked values. Each shape lassoed and filled with one value, the cloud built from three stacked tones, edges left hard throughout.', zh: '大朵积云占掉三分之二画面，下面压着树、红招牌小店和电线杆；用平涂色块代替渐变，云只靠明暗分层做体积。技术：套索分块平涂，一块一个色阶，云用三层明暗堆体积，全图边缘保持硬边。' } },
      { src: illustrations[5], alt: '双人像蓝调插画', title: { en: 'Two Figures — Blue Stare', zh: '双人像 · 蓝调对视' }, body: { en: 'Two profiles facing off with a cigarette between the fingers on a grained deep-blue ground; every edge is a hard turn, and the stare plus empty space carry the mood. Hard-edge flat painting over a noise-textured ground, two colour temperatures separating the two faces, no soft transitions at all.', zh: '两个侧脸相对、指间夹一支烟，深蓝底上撒颗粒；边缘全是硬转折，情绪靠眼神和留白顶住。技术：硬边平涂 + 噪点纹理底，两套色温区分两张脸，边缘完全不做过渡。' } },
      { src: illustrations[6], alt: '福州地标城市插画', title: { en: 'City Illustration — Fuzhou Landmarks', zh: '城市插画 · 福州地标' }, body: { en: 'The twin pagodas, city tower, cable car and Minjiang boats flattened into one vertical poster, with a brush-written 福州 as the anchor. Illustrator flat vectors — buildings pressed flat with no perspective — a calligraphic 福州 dropped in as a bitmap, and one macaron palette applied across the sheet.', zh: '双塔、城楼、缆车与闽江游船压平排进一张竖幅，书法「福州」当视觉锚点，色块偏马卡龙，游客一眼能认出城市。技术：Illustrator 扁平矢量拼贴，建筑全部压平去掉透视，书法字以位图叠加，整张按马卡龙配色统一。' } },
      // 3 张包装
      { src: packaging[0], alt: '草本护龈牙粉黑金包装', title: { en: 'Herbal Gum-Care Tooth Powder — Black & Gold', zh: '草本护龈牙粉 · 黑金盒' }, body: { en: 'A black cube with gold foil: product name and one benefit on the front, ingredients and directions on the side, a band of painted clouds holding the base. The dieline is drawn flat first, printed as black card plus one gold spot colour, then a 3D cube mockup is lit to catch the foil; the cloud band is an Illustrator pattern brush.', zh: '立方盒黑底烫金：正面只放品名和一句功效，侧面排成分与用法，底部一圈彩色云纹把盒型撑住。技术：先画刀版展开图，黑卡 + 专金两色，再用三维样机打光看烫金反光，云纹用 Illustrator 图案画笔。' } },
      { src: packaging[1], alt: '草本护龈牙粉墨绿开盒', title: { en: 'Herbal Tooth Powder — Deep Green, Open Box', zh: '草本护龈牙粉 · 墨绿开盒' }, body: { en: 'The green variant of the same product: wave pattern beneath a gold roundel, and the open lid and leaflet layout designed too — the structure shows, not just the front. The folded lid is modelled as a structure, the wave repeat comes from a pattern brush, and the mockup gets a reflection pass in Photoshop.', zh: '同一产品的墨绿方案：波浪纹打底、金色圆标居中；连开盒后的内盖和说明书排版一起做了，展示结构而不只是正面。技术：按盒盖翻折关系建模，波浪底纹用图案画笔循环，样机渲染后在 Photoshop 补高光与反光。' } },
      { src: packaging[2], alt: '状元猪肉铺包装正反面', title: { en: 'Zhuangyuan Dried Pork — Pack Front and Back', zh: '状元猪肉铺 · 包装正反面' }, body: { en: 'A red-brown kraft pack for dried pork: a vintage plaque-style block for the name, one pig silhouette on the front, nutrition, barcode and maker info on the back. The plaque type block is set on a grid, the silhouette drawn with the pen tool, and the back panel ordered by type size with a white box reserved for the barcode.', zh: '红棕配牛皮纸的猪肉脯包装：复古牌匾式排版压住品名，正面只留一个猪剪影，背面收营养成分、条码和厂家信息。技术：牌匾式字组按网格排版，猪剪影用钢笔勾形，背面按字号层级排序并给条码留白位。' } },
      // 4 张标识
      { src: logos[0], alt: 'A–Z 英文字体设计', title: { en: 'Type — A to Z Lettering Set', zh: '英文字体设计 · A–Z' }, body: { en: 'A whole alphabet drawn as one set: hand-drawn shapes, crystal-blue fill, a white cut-out outline so every letter stands on its own. Each glyph is traced by hand, a crystal texture is clipped into it, and the outline width is kept uniform to fake a die-cut edge.', zh: '一整套英文字母：手绘字形 + 冰蓝晶体填充，白色刀模边让每个字母单独拿出来也立得住。技术：逐字手绘勾形，晶体纹理用剪贴蒙版压进字母，统一描边宽度做出刀模边效果。' } },
      { src: logos[1], alt: '烫金标识名片样机', title: { en: 'Mark in Gold Foil — Stationery', zh: '烫金标识 · 名片样机' }, body: { en: 'A geometric mark pressed in gold foil on textured paper: fine engraved lines need a clean plate, so the mockup shows the shine rather than the flat file. The mark is built with Illustrator boolean ops, then the foil shine is faked with a displacement map and layer styles.', zh: '几何标识烫金压在肌理纸上：细线版式要靠工艺撑住，样机拍的是反光本身，不是平面稿。技术：标识用 Illustrator 布尔运算拼形，样机里用置换贴图 + 图层样式模拟烫金反光。' } },
      { src: logos[2], alt: '水滴环保图形标识', title: { en: 'Water Drop — Environmental Icon', zh: '水滴标识 · 环保图形' }, body: { en: 'A water drop whose face is built from a plus sign and wave strokes — friendly first, still a logo at app-icon size. One continuous path outlines the drop, the face is cut as negative shapes, and eyes and mouth sit on a grid.', zh: '水滴里用「+」和波纹拼出一张脸：先让人觉得亲切，再保证缩到 app icon 还认得。技术：单一路径勾出水滴轮廓，五官用负形切出，眼睛与嘴线按网格对齐。' } },
      { src: logos[3], alt: '杨凌秾福农牧科技标识', title: { en: 'Yangling Nongfu — Agri-tech Mark', zh: '杨凌秾福农牧 · 品牌标识' }, body: { en: 'A red bull-head mark with the letters M and F folded into the negative space, the company name set below in a brush script. Negative-space design: the letterforms share edges with the horns, and the single red keeps it cheap to print.', zh: '红色牛头标识，正负形里藏了 M、F 两个字母，公司名用毛笔字压在下面。技术：正负形设计，字母与牛角轮廓共用边线；单色红方案，落地印刷成本最低。' } },
    ],
    metrics: [
      { value: '20', label: '件作品', caveat: '海报 6 · 插画 7 · 包装 3 · 标识 4' },
      { value: '4 类', label: '媒介', caveat: '印刷、数字绘画、包装、字体' },
    ],
    stack: ['Photoshop', 'Illustrator', 'InDesign', 'Blender'],
    details: [
      {
        heading: { en: 'Background', zh: '背景' },
        body: [
          {
            en: 'Most of these came from course briefs and self-set exercises. The aim was to build a habit: take a brief, decide the layout, finish it, look at it again a week later.',
            zh: '这些大多来自课程作业和自己给自己出的题。目的是养成习惯：接一个题、定版式、做完，一周后再看一遍。',
          },
        ],
      },
      {
        heading: { en: 'What I did', zh: '我的工作' },
        body: [
          {
            en: 'Artwork, layout and mockups on my own; packaging includes the label structure and the physical mockup render.',
            zh: '画面、版式与样机均独立完成；包装部分包括标签结构与实物样机渲染。',
          },
        ],
      },
      {
        heading: { en: 'Method and trade-offs', zh: '方法与取舍' },
        body: [
          {
            en: 'One idea per piece: earlier versions tried to say everything at once. Later ones cut the copy and let the image carry it.',
            zh: '一件作品只说一件事：早期版本什么都想讲，后来学会删文案，让画面自己说。',
          },
        ],
      },
    ],
    links: [],
  },
  {
    id: 'render-3d',
    title: '3D 建模与渲染',
    org: '3ds Max · Maya · Blender',
    period: '2023 – 2026',
    pitch: {
      en: 'Ten renders: seven 3ds Max / Maya studies in light and material — a panelled bedroom, a brick villa, a night porch, a still life, a jade beast, a mushroom macro and a car — plus three Blender pieces.',
      zh: '十件渲染：前 7 张用 3ds Max / Maya 练光与材质——木饰面卧室、红砖别墅、夜景门廊、压印静物、玉质瑞兽、暮色蘑菇、车库汽车；后 3 张是 Blender 做的阿里云海报、椰壳沙滩场景与月球动画。',
    },
    cover: { src: renders3d[7], alt: 'Blender 作品封面' },
    slides: [
      {
        src: renders3d[0], alt: '木饰面卧室写实渲染',
        title: { en: 'Interior Render — Panelled Bedroom', zh: '室内写实 · 木饰面卧室' },
        body: { en: 'A bedroom wrapped in wood panelling: bed with orange cushions, slim bedside table, brass floor lamp, rattan chair, potted plant and a purple handbag. Warm downlights mix with daylight from the window; the exercise was cloth folds and wood grain. 3ds Max + V-Ray/Corona, HDRI plus spot lights, AO on the contact edges.', zh: '木饰面围合的卧室：床 + 橙色抱枕、窄床头柜、黄铜落地灯、藤背椅、盆栽与紫色手提包。射灯暖光与窗外日光混合，重点练布料褶皱和木纹。技术：3ds Max + V-Ray/Corona 写实渲染，HDRI 与射灯混合布光，接触边缘补 AO。' },
      },
      {
        src: renders3d[1], alt: '红砖别墅建筑外观',
        title: { en: 'Exterior — Brick Villa', zh: '建筑表现 · 红砖别墅' },
        body: { en: 'A red-brick villa with a deep-green pitched roof, white porch columns, timber canopy and a low hedge, shot from a low angle against a wide sky. The sun comes in from the side at dusk to carve out the volumes; trees and grass sit in the background as set dressing.', zh: '红砖别墅：墨绿坡屋顶、白色门廊柱、木构雨棚和低矮绿篱，低机位仰拍，天空留大片空白。落日侧光把屋顶、门廊和砖墙的体块切出来，树与草地做配景，不抢主体。' },
      },
      {
        src: renders3d[2], alt: '夜色小屋与蜘蛛网',
        title: { en: 'Night Scene — Porch Light', zh: '夜景 · 门廊一盏灯' },
        body: { en: 'A dark little hut on grass, lit only by the porch lamp while a spider web catches the beam, with a bare tree and floating motes in the fog. One light source, deep falloff and volumetric fog do all the work — a test of how far a single lamp can carry a frame.', zh: '草地上的一间小屋只亮着门廊那盏灯，蛛网正好兜住光，前景枯树与雾里的浮尘做剪影。技术：单光源 + 灯光衰减，体积雾拉出空气感，靠一盏灯撑住整张画面的层次。' },
      },
      {
        src: renders3d[3], alt: '金属圆柱与纸面压印标识静物',
        title: { en: 'Still Life — Embossed Mark', zh: '静物 · 压印标识' },
        body: { en: 'A matte metal cylinder beside a mark pressed into paper — squares and stepped lines reduced to one geometric sign, all in warm beige. Paper fibre and the dent of the impression come from a displacement map; a large softbox and a very shallow depth of field keep it product-catalogue clean.', zh: '哑光金属圆柱 + 纸面压印的标识静物：方块与阶梯线简化成一个几何符号，整张压在浅棕米色里。技术：置换贴图做出纸纤维和压印凹痕，柔光箱单侧打光，极浅景深把视觉收在符号上。' },
      },
      {
        src: renders3d[4], alt: '橙红玉质貔貅踏元宝',
        title: { en: 'Material Study — Jade Beast', zh: '材质练习 · 玉质瑞兽' },
        body: { en: 'A translucent amber-orange beast standing on a pile of ingots, on a neutral grey backdrop in a three-quarter view. The point was subsurface scattering: light has to bleed through the thin edges and pool in the thick body; three soft lights keep the reflections readable without blowing out the SSS.', zh: '半透明的橙红瑞兽踏在元宝上，中性灰渐变背景、三分之四侧构图。这一张专练次表面散射（SSS）：光要从薄处透过去、在厚处积起来；三点柔光让高光可读，又不把 SSS 打爆。' },
      },
      {
        src: renders3d[5], alt: '暮色草丛蘑菇微距',
        title: { en: 'Macro — Mushrooms at Dusk', zh: '微距 · 暮色蘑菇' },
        body: { en: 'Red-capped mushrooms low in the grass, with blurred branches and purple flowers behind and a dusk sky beyond — shallow focus and a low camera make the scale read. Node materials draw the cap spots and gills, and depth of field is set the way a real lens would be.', zh: '草丛低处的红帽蘑菇，前后景枝叶与紫花大幅虚化，远处是暮色天空，低机位 + 浅景深放大尺度感。技术：节点材质画菌盖斑点与菌褶，景深按真实镜头参数设置。' },
      },
      {
        src: renders3d[6], alt: '地下车库蓝色 MINI Cooper',
        title: { en: 'Vehicle — MINI Cooper in the Garage', zh: '载具 · 车库里的 MINI' },
        body: { en: 'A blue MINI Cooper parked in a concrete garage with orange-and-white columns and strip lights overhead; a low three-point view pushes the depth of the garage away to the left. The paint is two layers — metallic base plus clear coat — and the environment map supplies the strip-light streaks along the body.', zh: '蓝色 MINI Cooper 停在地下车库：橙白柱、顶部灯管、地面反光。低机位三点透视，把车库纵深推向左后方。技术：车漆用金属底漆 + 清漆两层，环境贴图提供灯管在车身上的条状反射。' },
      },
      {
        src: renders3d[7],
        alt: 'Blender · 阿里云云服务器 S6 海报',
        title: { en: 'Blender — Aliyun Cloud Poster', zh: 'Blender · 阿里云云服务器 S6 海报' },
        body: {
          en: 'Blender 建模 + 贴材质 + Cycles 渲染：为阿里云云服务器 S6 产品做的广告海报，卡通化星球、火箭、卫星、小行星用低模 + 描边风格统一。',
          zh: 'Blender 建模 + 材质 + Cycles 渲染：为阿里云云服务器 S6 做的广告海报。卡通星球、火箭、卫星、小行星统一用低多边形 + 描边的扁平风格。',
        },
      },
      {
        src: renders3d[8],
        alt: 'Blender · 低多边形 Q 版沙滩场景',
        title: { en: 'Blender — Low-poly Beach Scene', zh: 'Blender · 低多边形 Q 版沙滩场景' },
        body: {
          en: 'Blender 低多边形 Q 版小沙滩：冲浪板、椰子树、螃蟹、铲子玩具全部用几何面堆叠出来，统一纯色 + 描边风格，练习材质和整体色调控制。',
          zh: 'Blender 低多边形 Q 版小沙滩：冲浪板、椰子树、螃蟹、沙滩玩具全部用几何面堆叠，纯色 + 描边统一风格，练习材质搭配和整体色调。',
        },
      },
      {
        src: renders3d[9],
        alt: 'Blender · 月球与小星星 GIF 动画',
        title: { en: 'Blender — Moon & Stars GIF', zh: 'Blender · 月球与小星星 GIF 动画' },
        body: {
          en: 'Blender + 形状关键帧动画：一颗灰扑扑的月球 + 几颗闪亮小星星在黑色宇宙里慢慢浮动，做练手的小动画，导出 GIF 循环播放。',
          zh: 'Blender 形状关键帧动画：一颗灰扑扑的月球 + 几颗闪亮小星星在黑宇宙里慢慢浮动，练手小动画，导出 GIF 循环。',
        },
      },
    ],
    metrics: [
      { value: '10', label: '件作品', caveat: '3ds Max / Maya × 7 · Blender × 3' },
      { value: '1 段', label: 'GIF 动画', caveat: 'Blender 月球小星星循环' },
    ],
    stack: ['3ds Max', 'Maya', 'Blender', 'Cycles', 'Photoshop'],
    details: [
      {
        heading: { en: 'Background', zh: '背景' },
        body: [
          {
            en: 'A way to practise light: in 3D nothing is accidental, so every shadow has to be decided.',
            zh: '用来练光：3D 里没有偶然，每一道阴影都得自己决定。',
          },
        ],
      },
      {
        heading: { en: 'What I did', zh: '我的工作' },
        body: [
          {
            en: 'Modelled and set up materials per piece — PBR wood and cloth, SSS jade, displaced paper — lit with HDRI plus area/spot lights, then tuned exposure and depth of field per camera.',
            zh: '逐件建模并调材质——木纹与布料的 PBR、玉石的 SSS、纸张的置换——用 HDRI 加面光/射灯打底，再按镜头调曝光与景深。',
          },
        ],
      },
    ],
    links: [],
  },
  {
    id: 'video',
    title: '视频剪辑与动效',
    org: '即梦 AI · Premiere · After Effects · Animate',
    period: '2024 – 2026',
    pitch: {
      en: 'Twelve cuts in three registers: three Animate shorts, a full-length shipyard documentary, an After Effects motion reel, and seven AI-generated shorts made in Jimeng for a dental-care brand — vertical and landscape.',
      zh: '十二支片子分三个方向：三支 Animate 二维动画、一部船政长篇纪录片、一支 AE 动效合集，以及用即梦 AI 生成的七支短视频（竖屏 / 横屏都有）。',
    },
    cover: { src: clipFrames[0], alt: '视频作品封面' },
    slides: clips.map((src, i) => {
      // 12 支片子按实际内容命名，tools 和主题都来自用户明确告知
      const frames = [
        // clip-05 → 第 1 支 · Adobe Animate · 网络食品安全科普
        { en: 'Animate — Food Safety Online Science Film', zh: 'Adobe Animate · 网络食品安全科普' },
        // clip-02 → 第 2 支 · Adobe Animate · 杭州龙井茶动画推广
        { en: 'Animate — Hangzhou Longjing Tea Promo Animation', zh: 'Adobe Animate · 杭州龙井茶动画推广' },
        // clip-01 → 第 3 支 · Adobe Animate · 漳州红色旅游景点
        { en: 'Animate — Zhangzhou Red Tourism Animation', zh: 'Adobe Animate · 漳州红色旅游景点' },
        // clip-03 → 第 4 支 · Premiere · 《破浪者 · 从船政铁甲到数字海洋的强国之路》
        { en: '"Wavebreakers" — Chuanzheng Documentary (CapCut)', zh: '《破浪者 · 从船政铁甲到数字海洋的强国之路》——剪映剪辑' },
        // clip-04 → 第 5 支 · After Effects · 转场动效
        { en: 'After Effects — Transition Motion Reel', zh: 'After Effects · 转场动效合集' },
        // clip-06 ~ clip-12 → 牙倍美口腔护理品牌的 7 支短视频（1~7）
        { en: 'AI Meme Ad — Probiotic Tooth Powder', zh: 'AI 名画整活 · 益生菌洁牙素' },
        { en: 'Micro-Drama Ad — Coffee Breath', zh: '职场短剧 · 咖啡与口气' },
        { en: 'Macro Study — Lips and Teeth', zh: '微距实验 · 唇齿特写' },
        { en: 'Still Life — Water and Product', zh: '静物空镜 · 水感质感' },
        { en: '3D Product Demo — 15-Minute Timer', zh: '3D 功能演示 · 15 分钟计时' },
        { en: 'Kinetic Type — Brightening Factors', zh: '卖点字条 · 亮白因子 × 柠檬' },
        { en: 'Unboxing — Probiotic Tooth Powder', zh: '自然系开箱 · 益生菌洁牙素' },
      ]
      const bodies = [
        {
          en: 'Animate 2D short educating viewers on online food-safety misconceptions: hand-drawn character animation, frame-by-frame lip-sync, digitally painted backgrounds, rhythmically cut.',
          zh: 'Adobe Animate 二维动画短片，科普网络食品安全误区。手绘角色骨骼绑定 + 逐帧口型 + 数字绘画背景，跟着节拍剪。',
        },
        {
          en: 'Animate brand promo for Hangzhou Longjing Tea: character scenes cut into product shots, warm colour grade, soft transitions between the tea-picking animation and real-world product.',
          zh: 'Adobe Animate 杭州龙井茶品牌动画：采茶角色场景穿插产品实拍，暖色调 + 柔和转场，动画和现实产品自然衔接。',
        },
        {
          en: 'Animate animation guide to Zhangzhou\'s red-tourism landmarks: scene-by-scene of historic sites, map overlays, and animated infographic callouts.',
          zh: 'Adobe Animate 漳州红色旅游景点动画导览：逐景介绍历史遗址 + 地图叠加 + 动画信息弹窗。',
        },
        {
          en: 'Feature-length documentary 《破浪者 · 从船政铁甲到数字海洋的强国之路》: covers Fuzhou Chuanzheng (Foochow Arsenal) from its late-Qing founding to present-day revitalisation — filmed, interviewed, edited and graded in CapCut (剪映).',
          zh: '长篇纪录片《破浪者 · 从船政铁甲到数字海洋的强国之路》：福州船政从晚清创办到当下活化的完整专题，拍摄 / 采访 / 剪辑 / 调色全程用剪映（CapCut）完成。',
        },
        {
          en: 'After Effects transition-motion reel: shape layers, keyframe easing and expression-driven timing to build a package of dynamic scene-to-scene transitions.',
          zh: 'After Effects 转场动效合集：形状图层 + 关键帧 easing + 表达式控制时序，做一组动态场景切换。',
        },
        {
          en: 'A 20-second vertical cut generated in Jimeng: Renaissance oil-painting characters complain about stained teeth and bad breath, then a hard cut to the product close-up in cool grey-blue light — the "meme opener + hard cut" pattern. Subtitles, hashtag stack and the 9:16 frame finished in CapCut.',
          zh: '即梦 AI 生成的 20 秒竖屏带货片：前段用文艺复兴油画人物吐槽茶渍口气，再硬切到冷灰蓝灯光下的产品特写，走「名画梗开场 + 卖点硬切」结构。字幕、话题标签与 9:16 画幅在剪映里收尾。',
        },
        {
          en: 'An office micro-drama generated in Jimeng: a manager corners the lead over her coffee habit, then the confrontation flips — the painful set-up the short-drama ad format runs on. The AI shots come out with cinematic shallow focus; a low-saturation cyan-grey LUT, shot-reverse-shot and jump cuts are cut in afterwards.',
          zh: '即梦 AI 生成的办公室微短剧：上司捏着下巴质问「每天喝黑咖啡赶方案」，紧接着反转——典型「痛点剧情 + 爽点」广告结构。AI 直出的镜头自带电影感浅景深，后期统一低饱和青灰 LUT，正反打与跳切跟着台词走。',
        },
        {
          en: 'A wordless macro piece generated in Jimeng: a bite of chocolate cuts straight to lips and teeth in extreme close-up, repeating open-and-close to build the stain-versus-white tension. The AI output already carries slow motion and a wide-aperture blur; warm skin and brick-red lip tones set the grade.',
          zh: '即梦 AI 生成的无台词微距实验片：咬一口巧克力后直接切到唇齿极端特写，反复张合制造「染色 vs 亮白」的张力。AI 直出升格慢动作与大光圈虚化，暖肤色与砖红唇釉定下整条片子的色调。',
        },
        {
          en: 'Jimeng still-life frames: three translucent pen-style products (YABEIMEI on the barrel) giving way to abstract water spheres and bubbles — the "clean, watery" build-up. Minimal cool palette, soft focus, a slow push-in, and a colour-matched dissolve between the two halves.',
          zh: '即梦 AI 生成的静物与空镜：三支透明笔状产品（笔身印 YABEIMEI）转到水球与气泡的抽象画面，铺垫「洁净、水感」。极简冷调、柔光柔焦，镜头缓慢推进，两段之间用同色系叠化过渡。',
        },
        {
          en: 'A product demo generated in Jimeng: the octagonal device with a gold YABEIMEI wordmark, a glowing blue display and blue light spilling onto the table. The same shot demonstrates the feature — open and close twice to start a 15-minute timer; the lid motion and screen glow come from the AI, with instruction subtitles and black bars added in CapCut.',
          zh: '即梦 AI 生成的八棱盒产品演示：顶面金色 YABEIMEI、蓝色发光屏、底部蓝光打到台面。同一机位演示「快速开合两次开启 15 分钟计时」，盒盖动作与屏幕光效都由 AI 生成，再在剪映里压说明字幕、加黑边遮幅。',
        },
        {
          en: 'A landscape spot built mostly from Jimeng clips: a lemon-yellow gradient bar wipes in "亮白因子 | 柠檬萃取", then cuts to macro foam footage as proof. The bar wipe and growing divider line are mask animations in After Effects, timed to the cut.',
          zh: '以即梦 AI 画面为主的横屏卖点片：柠檬黄渐变信息条以擦除动画推入「亮白因子｜柠檬萃取」，随后切到刷牙泡沫的微距画面。字条入画与分隔线生长在 AE 里用遮罩动画做，节奏对准剪辑点。',
        },
        {
          en: 'An unboxing generated in Jimeng: two hands lift the lid of the probiotic tooth-powder jar on a green-plant set, then a match cut to a green brush foaming against the teeth. Shallow depth of field, saturated natural greens and cream paste; the halves are bridged by matching colour rather than an effect.',
          zh: '即梦 AI 生成的绿植置景开箱：双手掀开「益生菌洁牙素」罐盖，再匹配剪辑到绿色牙刷起泡的牙齿微距。浅景深 + 高饱和自然绿与奶白膏体，两段靠同色系匹配剪辑衔接。',
        },
      ]
      return {
        src: clipFrames[i],
        video: src,
        alt: frames[i].zh,
        title: frames[i],
        body: bodies[i],
      }
    }),
    metrics: [
      { value: '12', label: '支片子', caveat: 'Animate × 3 · 纪录片 × 1 · AE × 1 · 即梦 AI 视频 × 7' },
      { value: 'Animate', label: '主力工具', caveat: '3 支二维动画短片全用 Adobe Animate' },
    ],
    stack: ['即梦 AI', '剪映 / CapCut', 'After Effects', 'Adobe Animate', 'Audition'],
    details: [
      {
        heading: { en: 'Background', zh: '背景' },
        body: [
          {
            en: 'Short-form video and animation is where design craft meets motion and timing: it has to read in the first two seconds and hold attention to the end.',
            zh: '短视频和动画是设计、运动与时序的交汇点：前两秒就得读明白，还要让人看到底。',
          },
        ],
      },
      {
        heading: { en: 'What I did', zh: '我的工作' },
        body: [
          {
            en: 'For Animate pieces: character design, rigging and animation, plus the final edit and sound mix in Premiere. For the AI shorts: prompt writing, generating and selecting shots in Jimeng, then subtitles, pacing and sound in CapCut. For After Effects pieces: motion design, timing and render.',
            zh: '即梦 AI 短视频负责提示词、生成与镜头筛选，再在剪映里配字幕、调节奏和声音；Animate 作品负责角色设计、绑定、动画和最终剪辑混音；After Effects 作品从动效设计到时序和渲染全流程。',
          },
        ],
      },
      {
        heading: { en: 'Method and trade-offs', zh: '方法与取舍' },
        body: [
          {
            en: 'A tighter cut loses some nice shots but keeps people watching. Character animation on twos reads half as smoothly as on ones but finishes in half the time.',
            zh: '剪得紧会砍掉好镜头，但能让人看完。动画"两帧一拍"比"一拍"省一半时间，观感也还能接受。',
          },
        ],
      },
    ],
    links: [],
  },
  {
    id: 'web-pages',
    title: '网页视觉与排版',
    org: '课程与个人练习',
    period: '2024 – 2026',
    pitch: {
      en: 'Three interfaces: the 漳游迹 Zhangzhou-tourism mini-program home, plus full-page redesigns of the Disney China and YSL Beauty China sites — grid, type scale and image rhythm built in Dreamweaver.',
      zh: '三个界面：漳州旅游小程序「漳游迹」首页，以及迪士尼中国官网、YSL 圣罗兰官网的整版首页重设计——栅格、字号层级与图片节奏，用 Dreamweaver 从设计到实现。',
    },
    cover: { src: webPages[0], alt: '漳游迹小程序封面' },
    slides: [
      {
        src: webPages[0], alt: '漳游迹 · 漳州旅游小程序首页', scroll: true,
        title: { en: 'Zhangzhou Tourism Mini-Program — Home', zh: '漳游迹 · 漳州旅游小程序首页' },
        body: {
          en: 'Mobile home screen for the 漳游迹 mini-program: leaf logo and search bar on top, an aerial shot of Zhangzhou\'s old town as the hero, six round entries (guides, travel notes, ask locals, academy, hotels, local fun), then a card feed with view counts and a four-tab bar. Laid out at 375 px: single-column grid, an 8-pt spacing scale, uniform stroke icons, teal-and-orange palette and 44 px touch targets.',
          zh: '漳游迹小程序首页：顶部叶片 Logo + 搜索框（搜索目的地 / 攻略 / 游记），主视觉用漳州古城航拍，中部六个圆形入口（找攻略 / 看游记 / 问达人 / 头脑学院 / 酒店 / 当地玩乐），下面是带浏览量的攻略卡片流和四个底部 Tab。技术：按 375 宽度做单列栅格，8pt 间距体系，圆形图标统一描边粗细，青绿 + 暖橙配色，触控热区不小于 44px。',
        },
      },
      {
        src: webPages[1], alt: '迪士尼中国官网首页', scroll: true,
        title: { en: 'Disney China — Homepage Redesign', zh: '迪士尼中国官网 · 首页重设计' },
        body: {
          en: 'Full homepage of Disney China: a seven-panel hero carousel (Indiana Jones, Toy Story, The Mandalorian, Avatar, Iron Man, Black Panther), the studio strip (Pixar / Marvel / Lucasfilm / 20th Century / Searchlight), news cards, a two-column film section, a shopDisney block and the legal footer. Twelve-column grid, full-bleed imagery and generous white space carry the brand voice; the type scale lets each module read at a glance.',
          zh: '迪士尼中国官网首页整版：七格拼贴轮播（夺宝奇兵 / 玩具总动员 / 曼达洛人 / 阿凡达 / 钢铁侠 / 黑豹），子品牌横条（Pixar / Marvel / Lucasfilm / 20th Century / Searchlight），迪士尼资讯卡片、影视双列海报、shopDisney 商城区和页脚。技术：12 栏栅格 + 全宽影像，模块化卡片统一留白与圆角，字号层级让每个模块一眼可读。',
        },
      },
      {
        src: webPages[2], alt: 'YSL 圣罗兰中国官网首页', scroll: true,
        title: { en: 'YSL Beauty China — Homepage Redesign', zh: 'YSL 圣罗兰官网 · 首页重设计' },
        body: {
          en: 'Luxury beauty homepage for YSL China: serif wordmark and catalogue nav, a pink-gradient hero with two lipsticks, a three-column bestseller row (YSL2024 / 610 / 80 with add-to-cart), the complexion block, four service cards (engraving, try-out, rewards) and a sustainability banner built on the "CHANGE THE RULES" slogan. Near-black, white and nude pink only; full-bleed photography, three- and four-column product grids, large type with air.',
          zh: 'YSL 圣罗兰中国官网首页：衬线 Logo + 品类导航，粉渐变首屏放两支圆管唇膏，下面三栏明星单品（YSL2024 / 610 / 80 + 加入购物车）、底妆家族、官网专享服务四卡（刻字 / 星品试用 / 会员），再往下是「CHANGE THE RULES」环保横幅。技术：黑 / 白 / 裸粉三色控制，全宽影像 + 三、四列商品网格，大字与留白撑住奢侈品调性。',
        },
      },
    ],
    metrics: [
      { value: '3', label: '个界面', caveat: '小程序 UI × 1 · 官网首页 × 2' },
      { value: 'Dreamweaver', label: '主力工具', caveat: '从设计到实现的一体化工具' },
    ],
    stack: ['Dreamweaver', 'HTML', 'CSS', 'Photoshop', 'Illustrator'],
    details: [
      {
        heading: { en: 'Background', zh: '背景' },
        body: [
          {
            en: 'Three different layout systems in one practice set: a dense mobile feed, a brand portal built on full-bleed imagery, and a luxury storefront where white space is part of the product.',
            zh: '三种不同的版式系统：信息密度高的小程序信息流、以大图为主的品牌门户、以及把留白当卖点的奢侈品电商。',
          },
        ],
      },
      {
        heading: { en: 'What I did', zh: '我的工作' },
        body: [
          {
            en: 'Set the grid and type scale first in Dreamweaver, then flowed the content in: a 375 px single column for the mini-program, a 12-column full-bleed grid for Disney, a three/four-column product grid for YSL. Icons and hero artwork finished in Photoshop / Illustrator.',
            zh: '在 Dreamweaver 里先定栅格和字号层级再填内容：小程序按 375 单列，迪士尼用 12 栏全宽栅格，YSL 用三、四列商品网格；图标与主视觉最后在 Photoshop / Illustrator 收尾。',
          },
        ],
      },
    ],
    links: [],
  },
]

// 毕业设计放到最后
export const projects: Project[] = [
  ...catalog.filter((p) => p.id !== 'esp32-gateway'),
  ...catalog.filter((p) => p.id === 'esp32-gateway'),
]
