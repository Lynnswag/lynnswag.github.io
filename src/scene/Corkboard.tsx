import { RoundedBox } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import { useMemo } from 'react'
import { PlaneGeometry } from 'three'
import { C, paintTexture, rng, woodTexture } from './look'
import { photos, type Photo } from '../content/board'

// A pinboard propped on the desk, leaning back on a strut. Every print is the
// same size and pinned in a loose three-row collage — a margin of bare cork
// all round, small overlaps at the corners.
// Origin: on the desk, under the middle of the frame's bottom edge.

const BOARD = { w: 1.12, h: 0.84 }
const SCALE = 0.4
const LEAN = 0.2 // radians back from upright
const T = 0.034 // frame width

// print texture resolution, and the cork texture it is pinned to
const PX = 1400
const CORK = { w: 1400, h: 1050 }
const PRINT = { w: 0.2, h: 0.236 } // every print on the board is this size
const RESUME = { w: 0.28, h: 0.335 } // the name card is pinned larger, on top of the rest

type Slot = {
  photo: number // index in src/content/board.ts
  x: number
  y: number
  rot: number
  hue: string // placeholder tint until the photo loads
  pin: string
  big?: boolean // the resume card, printed bigger than a photo
}

// Back to front: a slot listed later lies on top of the ones before it.
// Nine prints on a three-by-three grid, a wide margin on both sides.
const SLOTS: Slot[] = [
  { photo: 0, x: -0.3, y: 0.246, rot: -0.045, hue: '#7d9aa8', pin: C.orange },
  { photo: 1, x: 0, y: 0.236, rot: 0.04, hue: '#c98b62', pin: '#f2efe8' },
  { photo: 5, x: 0.3, y: 0.244, rot: -0.035, hue: '#8fa3b0', pin: C.graphite },
  { photo: 3, x: -0.3, y: 0.004, rot: 0.045, hue: '#a7a982', pin: '#f2efe8' },
  { photo: 4, x: 0.3, y: 0.005, rot: 0.04, hue: '#9a6a52', pin: C.orange },
  { photo: 8, x: -0.3, y: -0.236, rot: -0.045, hue: '#9fb4c0', pin: C.orange },
  { photo: 7, x: 0, y: -0.246, rot: 0.04, hue: '#c0b49a', pin: '#f2efe8' },
  { photo: 6, x: 0.3, y: -0.234, rot: -0.04, hue: '#c98b7c', pin: C.graphite },
  // the card closes the pile, so it lies over the photos around it
  { photo: 2, x: 0, y: -0.006, rot: -0.035, hue: '#d4c0a8', pin: C.graphite, big: true },
]

export function Corkboard({ onPhoto }: { onPhoto?: (i: number) => void }) {
  // the card is a stiff piece of card stock, so it lies flat instead of curling
  const card = useMemo(() => new PlaneGeometry(RESUME.w, RESUME.h), [])
  const tex = useMemo(() => {
    const cork = paintTexture(CORK.w, CORK.h, (g) => {
      g.fillStyle = C.cork
      g.fillRect(0, 0, CORK.w, CORK.h)
      const r = rng(7)
      for (let i = 0; i < 44000; i++) {
        const v = r()
        g.fillStyle = v < 0.5 ? 'rgba(90,60,30,0.18)' : 'rgba(255,235,200,0.14)'
        g.fillRect(r() * CORK.w, r() * CORK.h, 1 + r() * 2.4, 1 + r() * 2.4)
      }
    })

    const items = SLOTS.map((slot) => paintPhoto(slot))
    return { cork, items }
  }, [])

  return (
    <group rotation={[-LEAN, 0, 0]}>
      <group scale={SCALE} position={[0, (BOARD.h / 2 + T) * SCALE, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[BOARD.w, BOARD.h, 0.02]} />
          <meshStandardMaterial map={tex.cork} roughness={0.95} />
        </mesh>
        <Frame />
        {SLOTS.map((it, i) => (
          <group key={i} position={[it.x, it.y, (it.big ? 0.022 : 0.012) + i * 0.0007]} rotation={[0, 0, it.rot]}>
            <mesh
              geometry={it.big ? card : curled()}
              castShadow
              receiveShadow
              onClick={(e: ThreeEvent<MouseEvent>) => {
                if (!onPhoto || !photos[it.photo]) return
                e.stopPropagation()
                onPhoto(it.photo)
              }}
            >
              <meshStandardMaterial roughness={0.45} map={tex.items[i]} />
            </mesh>
            <Pin color={it.pin} position={[0, (it.big ? RESUME.h : PRINT.h) / 2 - 0.017, 0.001]} />
          </group>
        ))}
      </group>
      <Strut />
    </group>
  )
}

// 一张挂在板上的相纸：白边、下方留一条写说明的空，照片按 cover 方式裁进画面。
function paintPhoto(slot: Slot) {
  // the name card is bigger on the board, so it gets its own size and a finer texture
  const size = slot.big ? RESUME : PRINT
  const dpi = slot.big ? PX * 2 : PX
  const W = Math.round(size.w * dpi)
  const H = Math.round(size.h * dpi)
  const real = photos[slot.photo]
  const tex = paintTexture(W, H, (g) => {
    g.fillStyle = '#f8f6f1'
    g.fillRect(0, 0, W, H)
    // 相纸边缘一圈很淡的暖灰，免得白边贴在软木上发亮
    g.strokeStyle = 'rgba(110,88,64,0.18)'
    g.lineWidth = Math.max(1, W * 0.006)
    g.strokeRect(0.5, 0.5, W - 1, H - 1)

    if (real?.resume) {
      g.save()
      g.scale(W / 256, H / 300)
      resumeCard(g, real)
      g.restore()
      return
    }

    const b = Math.round(W * 0.075)
    const capH = Math.round(H * 0.17)
    const ix = b
    const iy = b
    const iw = W - b * 2
    const ih = H - b - capH

    // 占位：照片没加载出来时是一块带人像剪影的色块
    const grad = g.createLinearGradient(0, iy, 0, iy + ih)
    grad.addColorStop(0, '#e9e4da')
    grad.addColorStop(1, slot.hue)
    g.fillStyle = grad
    g.fillRect(ix, iy, iw, ih)
    const r = rng(slot.photo + 3)
    g.fillStyle = 'rgba(40,35,30,0.22)'
    g.beginPath()
    g.ellipse(ix + iw * (0.32 + r() * 0.36), iy + ih * 0.72, iw * 0.22, ih * 0.12, 0, 0, Math.PI * 2)
    g.fill()

    if (real?.src) {
      const img = new Image()
      img.onload = () => {
        const scale = Math.max(iw / img.width, ih / img.height)
        const sw = iw / scale
        const sh = ih / scale
        g.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, ix, iy, iw, ih)
        tex.needsUpdate = true
      }
      img.src = real.src
    }

    if (real?.caption) {
      g.fillStyle = '#4a4741'
      g.font = `italic ${Math.round(W * 0.058)}px Georgia, "Songti SC", serif`
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText(real.caption, W / 2, H - capH * 0.42, iw)
    }
  })
  return tex
}

// 名片：左侧棕色色块放名字，右侧放专业、联系方式和技能标签（256×300 坐标系）
function resumeCard(g: CanvasRenderingContext2D, real: Photo) {
  g.fillStyle = '#f7f5f0'
  g.fillRect(0, 0, 256, 300)
  // 左侧棕色色块
  g.fillStyle = '#a06e50'
  g.fillRect(16, 16, 72, 224)
  // 名字
  g.fillStyle = '#ffffff'
  g.font = 'bold 22px "Microsoft YaHei UI", sans-serif'
  g.textAlign = 'center'
  g.fillText('林冰', 52, 130)
  g.font = 'italic 11px Georgia, serif'
  g.fillText('LIN Bing', 52, 152)
  // 右侧：专业
  g.fillStyle = '#322d28'
  g.font = 'bold 16px "Microsoft YaHei UI", sans-serif'
  g.textAlign = 'left'
  g.fillText('物联网工程', 100, 72)
  g.fillStyle = '#8f8a82'
  g.font = '12px "Microsoft YaHei UI", sans-serif'
  g.fillText('兼修数字媒体技术', 100, 92)
  // 分割线
  g.strokeStyle = '#c8c3b9'
  g.lineWidth = 1
  g.beginPath()
  g.moveTo(100, 112)
  g.lineTo(240, 112)
  g.stroke()
  // 联系方式
  g.fillStyle = '#504a44'
  g.font = '10px "Microsoft YaHei UI", sans-serif'
  g.fillText('📱 178-5957-0770', 100, 130)
  g.fillText('✉️  a8341051@163.com', 100, 146)
  g.fillText('📍  福建 · 福州', 100, 162)
  // skill 标签
  const tags = ['PS', 'AI', 'PR', 'AE', 'Blender', 'CAD']
  let tx = 100
  g.font = '9px "Microsoft YaHei UI", sans-serif'
  for (const t of tags) {
    const tw = g.measureText(t).width + 10
    g.fillStyle = '#e6dcd0'
    g.fillRect(tx, 175, tw, 18)
    g.strokeStyle = '#bea082'
    g.strokeRect(tx, 175, tw, 18)
    g.fillStyle = '#504a44'
    g.fillText(t, tx + 5, 187)
    tx += tw + 4
  }
  if (real.caption) {
    g.fillStyle = '#a06e50'
    g.font = 'italic 14px Georgia, serif'
    g.textAlign = 'center'
    g.fillText(real.caption, 128, 278, 224)
  }
}

// An oak strut hinged on the back of the frame, its foot on the desk behind.
// Drawn in the board's leaning frame, so it is turned forward by the lean.
function Strut() {
  const oak = useMemo(() => woodTexture(64, 512, '#c99a68', 13), [])
  const hinge = 0.24 // up the back of the board
  const back = -0.02 * SCALE
  // the foot, in the board's frame: on the desk, behind the hinge
  const angle = 0.5 // between strut and board
  const len = (hinge / Math.cos(angle - LEAN)) * Math.cos(LEAN)
  return (
    <group position={[0, hinge, back]} rotation={[angle, 0, 0]}>
      <RoundedBox args={[0.03, len, 0.012]} radius={0.004} smoothness={2} position={[0, -len / 2, -0.006]} castShadow receiveShadow>
        <meshStandardMaterial map={oak} roughness={0.55} />
      </RoundedBox>
    </group>
  )
}

// A push pin: a domed plastic head on a collar, its steel point in the cork.
function Pin({ color, position }: { color: string; position: [number, number, number] }) {
  return (
    <group position={position} rotation={[Math.PI / 2, 0, 0]}>
      <mesh position={[0, 0.004, 0]} castShadow>
        <cylinderGeometry args={[0.0045, 0.0045, 0.004, 16]} />
        <meshStandardMaterial color={C.chrome} metalness={0.9} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.011, 0]} castShadow>
        <cylinderGeometry args={[0.006, 0.0075, 0.01, 20]} />
        <meshStandardMaterial color={color} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.016, 0]} castShadow>
        <sphereGeometry args={[0.006, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={color} roughness={0.3} />
      </mesh>
    </group>
  )
}

// Pinned at the top, paper lifts away from the cork towards its free corners.
let curl: PlaneGeometry | undefined
function curled() {
  if (!curl) {
    const { w, h } = PRINT
    curl = new PlaneGeometry(w, h, 8, 8)
    const pos = curl.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) / (w / 2)
      const fromPin = 1 - (pos.getY(i) + h / 2) / h
      pos.setZ(i, 0.008 * fromPin * fromPin * (0.4 + 0.6 * x * x))
    }
    curl.computeVertexNormals()
  }
  return curl
}

// An oak frame, mitred at the corners, standing proud of the cork.
function Frame() {
  const t = T
  const oak = useMemo(() => woodTexture(512, 64, '#c99a68', 11), [])
  const bars: [number, number, number, number, number][] = [
    [0, BOARD.h / 2 + t / 2, BOARD.w + t * 2, t, 0],
    [0, -BOARD.h / 2 - t / 2, BOARD.w + t * 2, t, 0],
    [-BOARD.w / 2 - t / 2, 0, BOARD.h, t, Math.PI / 2],
    [BOARD.w / 2 + t / 2, 0, BOARD.h, t, Math.PI / 2],
  ]
  return (
    <>
      {bars.map(([x, y, l, h, rot], i) => (
        <RoundedBox key={i} args={[l, h, 0.036]} radius={0.006} smoothness={3} position={[x, y, 0.006]} rotation={[0, 0, rot]} castShadow receiveShadow>
          <meshStandardMaterial map={oak} roughness={0.55} />
        </RoundedBox>
      ))}
    </>
  )
}
