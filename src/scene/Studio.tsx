import { ContactShadows, Environment, RoundedBox } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  BackSide,
  CanvasTexture,
  EquirectangularReflectionMapping,
  MathUtils,
  SRGBColorSpace,
  Vector3,
  type Group,
  type Texture,
} from 'three'
import { projects, slidesOf } from '../content/projects'
import type { Route } from '../route'
import { sfx } from '../sound'
import { Chair } from './Chair'
import { Corkboard } from './Corkboard'
import { C, paintTexture, rng, woodTexture } from './look'
import { Notebook } from './Notebook'
import { Projection } from './Projection'
import { Props } from './Props'
import { Projector } from './Projector'
import { SET } from './shots'
import { hoverTag } from './Tags'
import { Typewriter } from './Typewriter'

// The set: a white photo-studio cove, one desk, and the four objects that are
// the site's pages.

export type TrayAt = { project: number; slide: number }

// 暖色摄影棚，直接画成一张很小的等距柱状贴图：奶油色顶棚、沙色墙面、
// 棕色地面，左侧加一块柔和的柔光箱。金属与玻璃因此得到琥珀色反射，
// 不需要再从网络下载 HDR。
const warmStudio = (() => {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 64
  const g = c.getContext('2d')!
  const sky = g.createLinearGradient(0, 0, 0, 64)
  sky.addColorStop(0, '#fff6e6')
  sky.addColorStop(0.45, '#f3ddbd')
  sky.addColorStop(0.62, '#d9ba90')
  sky.addColorStop(1, '#6d4f36')
  g.fillStyle = sky
  g.fillRect(0, 0, 128, 64)
  const key = g.createRadialGradient(30, 24, 2, 30, 24, 28)
  key.addColorStop(0, 'rgba(255,248,230,0.95)')
  key.addColorStop(1, 'rgba(255,248,230,0)')
  g.fillStyle = key
  g.fillRect(0, 0, 128, 64)
  const tex = new CanvasTexture(c)
  tex.mapping = EquirectangularReflectionMapping
  tex.colorSpace = SRGBColorSpace
  return tex
})()

type Props = {
  route: Route
  at: TrayAt
  go: (r: Route) => void
  begun: boolean
  // on the About page, a click on a photo opens it instead of going there
  onPhoto?: (i: number) => void
  // the keyboard's first note pulls the camera down over the keybed
  onPiano?: (v: boolean) => void
  // a note was played, so a click on the canvas must not leave the close-up
  onNote?: () => void
}

export function Studio({ route, at, go, begun, onPhoto, onPiano, onNote }: Props) {
  // the assemblers run once, on mount: the room is furnished while the
  // loading page is still up. Contact shadows keep re-drawing until the
  // furniture has landed, then they freeze.
  // 家具等加载页淡出后才起飞（见 Assemble），所以接触阴影也要跟着等，
  // 否则会先出现一堆悬在空中的影子。
  const [settled, setSettled] = useState(false)
  useEffect(() => {
    let id = 0
    const poll = () => {
      const intro = document.querySelector('.intro')
      if (intro && !intro.classList.contains('intro--out')) {
        id = window.setTimeout(poll, 160)
        return
      }
      id = window.setTimeout(() => setSettled(true), 1900)
    }
    poll()
    return () => clearTimeout(id)
  }, [])
  // the projector stays dark on the opening and powers on after the click
  const on = begun && (route === 'landing' || route === 'projects')
  // the tray turns one slot per slide, slot 0 being the landing's title slide
  const tray = route === 'projects' ? projects[at.project] : undefined
  const slot = tray ? 1 + projects.slice(0, at.project).reduce((n, p) => n + slidesOf(p).length, 0) + at.slide : 0
  return (
    <>
      <color attach="background" args={[C.cove]} />
      <fog attach="fog" args={[C.cove, 9, 24]} />
      {/* Lit like a still life: one key from off the set at the left and a little
          behind, so tops and left faces take the light and the fronts of the
          drawers, the right faces and the knee space keep their shade (about
          3:1 against the fill). The key misses the back wall, which falls off
          slowly in the fill alone: the slide is the brightest thing in the
          picture, the desk the second, the notebook's warm pool the third. */}
      <hemisphereLight args={['#ffffff', '#cfc6b8', 0.2]} />
      <directionalLight
        position={[-4, 4.2, -0.6]}
        intensity={2.6}
        color="#fff1df"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-radius={8}
        shadow-blurSamples={20}
        shadow-camera-left={-4.5}
        shadow-camera-right={4.5}
        shadow-camera-top={4.5}
        shadow-camera-bottom={-4.5}
        shadow-camera-near={1}
        shadow-camera-far={14}
      />
      {/* a warm studio seen only in reflections and soft fill: no light from the
          front. Painted into an equirect texture in code, so the set never waits
          on a download and the metals keep their warm amber tint instead of
          going black. */}
      <Environment map={warmStudio} environmentIntensity={1} />

      <Cove />
      {/* 家具从四面八方飞来：左/右/上三个方向，轨迹带明显弧度 */}
      <Assemble from={[-3.2, 0.2, -0.6]} delay={0.1} bend={0.9}>
        <Desk onPiano={onPiano} onNote={onNote} />
      </Assemble>
      {/* shadows seat the objects on the desk and the set on the floor; they are
          drawn once the furniture has landed, so nothing is left hanging in air */}
      {settled && (
        <>
          <ContactShadows position={[0.15, SET.deskTop + 0.001, 0.1]} scale={[1.9, 0.85]} far={0.25} blur={1.6} opacity={0.5} resolution={1024} frames={1} color="#2b2016" />
          <ContactShadows position={[0.4, 0.002, -0.3]} scale={9} far={1.2} blur={2.4} opacity={0.35} resolution={512} frames={1} color="#3a3026" />
        </>
      )}
      <Assemble from={[3.2, 1.0, -0.5]} delay={0.3} bend={1.0}>
        <Prop route="projects" go={go} position={SET.projector}>
          <Projector on={on} slot={slot} />
        </Prop>
      </Assemble>
      <Assemble from={[0.2, 5.5, 0.9]} delay={0.0} bend={0.85}>
        <Projection on={on} blank={!!tray} slideKey={tray ? `${tray.id}:${at.slide}` : 'title'} />
      </Assemble>

      <Assemble from={[0.1, 5.2, 0.7]} delay={0.45} bend={0.95}>
        <Prop route="experience" go={go} position={SET.typewriter}>
          <Typewriter />
        </Prop>
      </Assemble>

      <Assemble from={[0.15, 5.4, 1.2]} delay={0.55} bend={0.8}>
        <Prop route="about" go={go} position={SET.notebook} rotationY={-0.1}>
          <Notebook />
        </Prop>
      </Assemble>
      <Assemble from={[-3.0, 1.5, 1.0]} delay={0.62} bend={0.9}>
        <Prop route="about" go={go} position={SET.corkboard} rotationY={0.1}>
          <Corkboard onPhoto={onPhoto} />
        </Prop>
      </Assemble>
      <Assemble from={[0.2, 4.6, 1.0]} delay={0.2} bend={0.75}>
        <group position={SET.chair} rotation={[0, 0.9, 0]}>
          <Chair />
        </group>
      </Assemble>
      <Assemble from={[0.6, 5.2, -0.3]} delay={0.58} bend={0.9}>
        <WallClock position={[1.4, 1.85, SET.wallZ + 0.02]} />
      </Assemble>
      <Assemble from={[0.5, 5.0, 1.4]} delay={0.4} bend={0.95}>
        <Suspense fallback={null}>
          <Props />
        </Suspense>
      </Assemble>
    </>
  )
}

// The room is furnished while the loading page is up: each object is carried
// in along a curve from off the set — bowing out and up before it turns in to
// its place — and lands on its own cue. Runs once, on mount, so walking
// between pages never replays it.
const FLY = 1.6 // seconds to land
const tiltClamp = (v: number) => MathUtils.clamp(v, -0.18, 0.18)
function Assemble({
  from,
  delay = 0,
  bend = 0.5,
  children,
}: {
  from: [number, number, number]
  delay?: number
  bend?: number
  children: ReactNode
}) {
  const g = useRef<Group>(null)
  const start = useRef<number | null>(null)
  // 加载页（.intro）开始淡出的时刻：delay 和飞行都从这里计时，
  // 而不是从 mount 算，否则大件家具会提前落定，动画等于没有。
  const liftAt = useRef<number | null>(null)
  // 真正的起点：把 from 沿同一方向推到相机视锥之外，
  // 这样家具是从画面外面飞进来的，而不是先站在画面里等。
  const begin = useRef<[number, number, number] | null>(null)
  useFrame(({ camera }) => {
    const grp = g.current
    if (!grp) return
    if (begin.current === null) {
      // 起点几乎在正上方的家具走「降落」：只往上推，落下来是垂直方向；
      // 其余的沿原方向往外推，从画面左右飞进来。
      const drop0 = Math.hypot(from[0], from[2]) < 1.2
      const v = new Vector3(from[0], from[1], from[2])
      for (let i = 0; i < 8; i++) {
        const n = v.clone().project(camera)
        if (Math.abs(n.x) > 1.06 || Math.abs(n.y) > 1.06 || n.z > 1) break
        if (drop0) v.y *= 1.6
        else v.multiplyScalar(1.5)
      }
      begin.current = [v.x, v.y, v.z]
    }
    const s = begin.current
    // 一条干净的二次贝塞尔：控制点放在「起点到落点的中线」上，再往上抬、
    // 往起点那一侧甩出去，所以轨迹是先荡开、再兜回落点的单一大弧。
    // 起点几乎在正上方的家具改为「从上降落」：只抬一个很小的控制点，
    // 中段带一点左右侧摆，落下来不会是一条死板的垂直线。
    const span = Math.hypot(s[0], s[2])
    const drop = Math.hypot(from[0], from[2]) < 1.2
    const side = s[0] < 0 ? -1 : 1
    const sideX = span ? s[2] / span : 0
    const sideZ = span ? -s[0] / span : 0
    const swing = (0.45 + bend * 0.5) * side
    const lift = drop ? 0.3 : 0.5 + Math.min(1.5, span * 0.1) + bend * 0.3
    const mx = s[0] * 0.5 + (drop ? -0.18 * side : sideX * swing)
    const my = s[1] * 0.5 + lift
    const mz = s[2] * 0.5 + (drop ? 0.12 * side : sideZ * swing)
    // 入场时的姿态：略微俯仰 + 侧倾，落位前收回
    const pitch0 = tiltClamp(drop ? 0.04 * side : s[1] * 0.02)
    const yaw0 = tiltClamp(drop ? -0.1 * side : -s[0] * 0.02)
    const bank0 = tiltClamp(drop ? 0.07 * side : side * 0.14)
    if (start.current === null) {
      grp.position.set(s[0], s[1], s[2])
      grp.rotation.set(pitch0, yaw0, bank0)
      const intro = document.querySelector('.intro')
      if (intro && !intro.classList.contains('intro--out')) return
      if (liftAt.current === null) liftAt.current = performance.now() / 1000
      if (performance.now() / 1000 - liftAt.current >= delay) {
        start.current = performance.now() / 1000
      } else {
        return
      }
    }
    const t = performance.now() / 1000 - start.current
    if (t <= 0) {
      grp.position.set(s[0], s[1], s[2])
      grp.rotation.set(pitch0, yaw0, bank0)
      return
    }
    // ease-in-out cubic：先被轻轻推开，中段快，最后慢慢滑进位置
    const u = MathUtils.clamp(t / FLY, 0, 1)
    const k = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2
    const back = 1 - k
    const a = back * back
    const b = 2 * back * k
    grp.position.set(a * s[0] + b * mx, a * s[1] + b * my, a * s[2] + b * mz)
    const settle = back * back
    grp.rotation.set(pitch0 * settle, yaw0 * settle, bank0 * settle)
  })
  return <group ref={g}>{children}</group>
}

function Cove() {
  // the curve stays below the slide's bottom edge, so the slide falls on flat wall
  const R = 1.35
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, SET.wallZ + R + 10]} receiveShadow>
        <planeGeometry args={[40, 20]} />
        <meshStandardMaterial color={C.cove} roughness={1} envMapIntensity={0.25} />
      </mesh>
      <mesh position={[0, R + 7, SET.wallZ]} receiveShadow>
        <planeGeometry args={[40, 14]} />
        <meshStandardMaterial color={C.cove} roughness={1} envMapIntensity={0.25} />
      </mesh>
      {/* the curve between floor and wall that makes the background seamless */}
      <mesh position={[0, R, SET.wallZ + R]} rotation={[0, 0, Math.PI / 2]} receiveShadow>
        <cylinderGeometry args={[R, R, 40, 48, 1, true, Math.PI, Math.PI / 2]} />
        <meshStandardMaterial color={C.cove} roughness={1} envMapIntensity={0.25} side={BackSide} />
      </mesh>
    </group>
  )
}

// A Danish teak writing desk, 1960s: the top rests on a drawer pedestal that
// stands on the floor at the left, and on two tapered legs in brass shoes at
// the right, joined by a stretcher; a modesty panel closes the back.
const DESK = { w: 1.9, d: 0.85, t: 0.03 }
// how far the right legs' feet lean out, sideways and to front and back (rad)
const LEG_SPLAY = { x: 0.05, z: 0.06 }

function Desk({ onPiano, onNote }: { onPiano?: (v: boolean) => void; onNote?: () => void }) {
  const top = SET.deskTop
  const wood = useMemo(() => woodTexture(), [])
  const end = useMemo(() => woodTexture(256, 512, '#a86f45', 9), [])
  const teak = <meshStandardMaterial map={wood} roughness={0.45} envMapIntensity={0.8} />
  const brass = <meshStandardMaterial color="#b8925a" metalness={0.9} roughness={0.3} />
  const under = top - DESK.t
  // the pedestal: a case to the floor on four short legs, three drawers
  const ped = { w: 0.44, d: DESK.d - 0.06, x: -DESK.w / 2 + 0.22 + 0.02, foot: 0.09 }
  const pedH = under - ped.foot
  const drawers = [0.15, 0.2, 0.25] // heights, top to bottom
  const legX = DESK.w / 2 - 0.09
  return (
    <group
      position={[0.15, 0, 0.1]}
      // 敲桌：只有第一下就打中桌子本身才响（桌上的物件有自己的交互）
      onClick={(e) => {
        if (e.intersections[0]?.object !== e.object) return
        sfx.knock()
      }}
    >
      {/* the top, with a thicker lipped front edge */}
      <RoundedBox args={[DESK.w, DESK.t, DESK.d]} radius={0.008} smoothness={3} position={[0, top - DESK.t / 2, 0]} castShadow receiveShadow>
        {teak}
      </RoundedBox>
      <RoundedBox args={[DESK.w, 0.022, 0.03]} radius={0.008} smoothness={3} position={[0, top - DESK.t - 0.006, DESK.d / 2 - 0.015]} castShadow>
        {teak}
      </RoundedBox>
      {/* rails under the top, between pedestal and legs */}
      <mesh position={[0.2, under - 0.04, DESK.d / 2 - 0.05]} castShadow>
        <boxGeometry args={[DESK.w - 0.6, 0.07, 0.022]} />
        {teak}
      </mesh>
      {/* the wide tray in the kneehole: a plain drawer front until it is
          clicked, when it runs out and brings a small keyboard with it */}
      <KeyboardDrawer under={under} end={end} onPiano={onPiano} onNote={onNote} />
      {/* modesty panel at the back */}
      <mesh position={[0.2, under - 0.17, -DESK.d / 2 + 0.04]} castShadow receiveShadow>
        <boxGeometry args={[DESK.w - 0.62, 0.34, 0.018]} />
        {teak}
      </mesh>

      <group position={[ped.x, 0, -0.01]}>
        <RoundedBox args={[ped.w, pedH, ped.d]} radius={0.006} smoothness={2} position={[0, ped.foot + pedH / 2, 0]} castShadow receiveShadow>
          <meshStandardMaterial map={end} roughness={0.5} />
        </RoundedBox>
        {(() => {
          let y = under - 0.012
          return drawers.map((h, i) => {
            y -= h
            const cy = y + h / 2
            return (
              <group key={i} position={[0, cy, ped.d / 2 + 0.005]}>
                <RoundedBox args={[ped.w - 0.03, h - 0.012, 0.014]} radius={0.003} smoothness={2} castShadow receiveShadow>
                  {teak}
                </RoundedBox>
                {/* a sculpted pull routed into the top of the drawer front */}
                <mesh position={[0, h / 2 - 0.024, 0.007]}>
                  <boxGeometry args={[0.14, 0.012, 0.004]} />
                  <meshStandardMaterial color="#2b1a10" roughness={0.9} />
                </mesh>
                <mesh position={[0, h / 2 - 0.017, 0.009]} rotation={[0.6, 0, 0]}>
                  <boxGeometry args={[0.14, 0.006, 0.006]} />
                  <meshStandardMaterial map={end} roughness={0.5} />
                </mesh>
              </group>
            )
          })
        })()}
        {/* short splayed legs under the case, in brass shoes */}
        {[-1, 1].flatMap((sx) =>
          [-1, 1].map((sz) => (
            <group key={`${sx}${sz}`} position={[sx * (ped.w / 2 - 0.05), ped.foot, sz * (ped.d / 2 - 0.06)]} rotation={[-sz * 0.12, 0, sx * 0.12]}>
              <mesh position={[0, -ped.foot / 2, 0]} castShadow>
                <cylinderGeometry args={[0.024, 0.017, ped.foot, 16]} />
                {teak}
              </mesh>
              <mesh position={[0, -ped.foot + 0.012, 0]}>
                <cylinderGeometry args={[0.0172, 0.016, 0.024, 16]} />
                {brass}
              </mesh>
            </group>
          )),
        )}
      </group>

      {/* the two legs at the right: round, tapering to brass shoes, the feet splayed outwards */}
      {[-1, 1].map((sz) => (
        <group key={sz} position={[legX, under, sz * (DESK.d / 2 - 0.08)]} rotation={[-sz * LEG_SPLAY.z, 0, LEG_SPLAY.x]}>
          <mesh position={[0, -under / 2, 0]} castShadow>
            <cylinderGeometry args={[0.034, 0.02, under, 24]} />
            {teak}
          </mesh>
          <mesh position={[0, -under + 0.022, 0]}>
            <cylinderGeometry args={[0.0205, 0.0195, 0.044, 20]} />
            {brass}
          </mesh>
        </group>
      ))}
      {/* stretcher between them, low */}
      <mesh position={[legX + Math.sin(LEG_SPLAY.x) * (under - 0.2), 0.2, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.014, 0.014, 2 * (DESK.d / 2 - 0.08 + Math.sin(LEG_SPLAY.z) * (under - 0.2)), 14]} />
        {teak}
      </mesh>
      {/* a cross rail under the top joining the legs */}
      <mesh position={[legX, under - 0.04, 0]}>
        <boxGeometry args={[0.05, 0.07, DESK.d - 0.14]} />
        {teak}
      </mesh>
    </group>
  )
}

// The kneehole's pull-out tray. It reads as one more teak drawer front until
// it is clicked: then it runs out on its runners and brings a small electric
// keyboard with it, cream enamel in the same manner as the desk lamp. The
// white keys play do, re, mi, fa, so, la, si and dip as they sound.
const NOTES = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88]
const SHARPS = [0, 1, 3, 4, 5] // the black keys, on the joins after these whites
// where the front sits when the tray is home
const TRAY_Z = DESK.d / 2 - 0.036

function KeyboardDrawer({
  under,
  end,
  onPiano,
  onNote,
}: {
  under: number
  end: Texture
  onPiano?: (v: boolean) => void
  onNote?: () => void
}) {
  const [open, setOpen] = useState(false)
  const [hit, setHit] = useState(-1)
  const g = useRef<Group>(null)
  const keys = useRef<Group>(null)
  const timer = useRef(0)
  useFrame((_, dt) => {
    const grp = g.current
    if (!grp) return
    grp.position.z = MathUtils.damp(grp.position.z, TRAY_Z + (open ? 0.34 : 0), 7, Math.min(dt, 0.05))
  })
  useEffect(() => () => clearTimeout(timer.current), [])
  const pull = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    const next = !open
    setOpen(next)
    if (!next) onPiano?.(false)
    sfx.drawer(next)
  }
  const kw = 0.098 // white key width
  const gap = 0.007
  const pitch = kw + gap
  const kx = (i: number) => (i - (NOTES.length - 1) / 2) * pitch
  // The keys are only a few pixels across on the wide shot, so one plane over
  // the keybed takes the click and the note is read off where it landed.
  const play = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    const grp = keys.current
    if (!grp) return
    const x = grp.worldToLocal(e.point.clone()).x
    const i = MathUtils.clamp(Math.round(x / pitch + (NOTES.length - 1) / 2), 0, NOTES.length - 1)
    setHit(i)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setHit(-1), 140)
    sfx.note(NOTES[i])
    onNote?.()
    onPiano?.(true)
  }
  return (
    <group ref={g} position={[0.2, under - 0.04, TRAY_Z]}>
      {/* the front, with the same routed pull as the pedestal's drawers */}
      <group
        onClick={pull}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = '')}
      >
        <RoundedBox args={[0.92, 0.07, 0.014]} radius={0.003} smoothness={2} castShadow receiveShadow>
          <meshStandardMaterial map={end} roughness={0.5} />
        </RoundedBox>
        <mesh position={[0, 0.014, 0.0075]}>
          <boxGeometry args={[0.2, 0.008, 0.002]} />
          <meshStandardMaterial color="#2b1a10" roughness={0.9} />
        </mesh>
      </group>
      {/* the tray, running back into the kneehole and still under the top
          when it is drawn out, so the keyboard reads as part of the desk */}
      <RoundedBox args={[0.88, 0.012, 0.38]} radius={0.003} smoothness={2} position={[0, -0.023, -0.19]} castShadow receiveShadow>
        <meshStandardMaterial map={end} roughness={0.55} />
      </RoundedBox>
      {/* the keyboard: a cream enamel case with a brass strip across its front */}
      <group ref={keys} position={[0, 0, -0.155]}>
        <RoundedBox args={[0.82, 0.032, 0.3]} radius={0.006} smoothness={3} castShadow receiveShadow>
          <meshPhysicalMaterial color="#ece6da" roughness={0.42} clearcoat={0.7} clearcoatRoughness={0.22} />
        </RoundedBox>
        <mesh position={[0, 0.003, 0.1495]}>
          <boxGeometry args={[0.79, 0.007, 0.002]} />
          <meshStandardMaterial color="#b8925a" metalness={0.9} roughness={0.3} />
        </mesh>
        {/* the dark keybed the keys sit in */}
        <mesh position={[0, 0.0175, 0.02]}>
          <boxGeometry args={[0.78, 0.003, 0.225]} />
          <meshStandardMaterial color="#221d18" roughness={0.8} />
        </mesh>
        {NOTES.map((_, i) => (
          <mesh key={i} position={[kx(i), hit === i ? 0.018 : 0.023, 0.035]} castShadow>
            <boxGeometry args={[kw, 0.011, 0.14]} />
            <meshStandardMaterial color="#f6f0e2" roughness={0.35} />
          </mesh>
        ))}
        {SHARPS.map((i) => (
          <mesh key={i} position={[kx(i) + pitch / 2, 0.03, 0]} castShadow>
            <boxGeometry args={[0.03, 0.018, 0.085]} />
            <meshStandardMaterial color="#26221e" roughness={0.4} />
          </mesh>
        ))}
        {/* one plane over the keys takes the click, so the whole keybed
            plays: the note follows from where on it the click lands */}
        <mesh
          position={[0, 0.04, 0.02]}
          onClick={open ? play : undefined}
          onPointerOver={open ? () => (document.body.style.cursor = 'pointer') : undefined}
          onPointerOut={open ? () => (document.body.style.cursor = '') : undefined}
        >
          <boxGeometry args={[0.8, 0.04, 0.225]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>
    </group>
  )
}

// One object on the desk that is also a page: clicking it goes there, and
// hovering it nudges its tag (see Tags.tsx).
function Prop(props: {
  route: Route
  go: (r: Route) => void
  position: readonly [number, number, number]
  rotationY?: number
  children: ReactNode
}) {
  const lift = useRef<Group>(null)
  const hovered = useRef(false)
  useFrame((_, dt) => {
    if (lift.current) lift.current.position.y = MathUtils.damp(lift.current.position.y, hovered.current ? 0.012 : 0, 10, Math.min(dt, 0.05))
  })
  const hover = (on: boolean) => {
    hovered.current = on
    hoverTag(props.route, on)
    document.body.style.cursor = on ? 'pointer' : ''
  }
  return (
    <group
      position={props.position}
      rotation={[0, props.rotationY ?? 0, 0]}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation()
        hover(false)
        props.go(props.route)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        hover(true)
      }}
      onPointerOut={() => hover(false)}
    >
      {/* lifts a hair off the desk on hover */}
      <group ref={lift}>{props.children}</group>
    </group>
  )
}

// A wall clock: a plain round walnut frame, thin and flat against the wall,
// around a slice of pale wood with 12/3/6/9, small tick marks and the word
// TIME. Its hands keep the visitor's own time.
const INK = '#24211e'

function WallClock({ position }: { position: readonly [number, number, number] }) {
  const hour = useRef<Group>(null)
  const minute = useRef<Group>(null)
  const shell = useRef<Group>(null)
  const hit = useRef(0) // 0~1, decays after a click
  const lastHit = useRef(0)
  const face = useMemo(
    () =>
      paintTexture(512, 512, (g) => {
        const r = rng(17)
        // a pale slice of wood: irregular growth rings round a heart a little
        // off centre, and fine rays running out from it
        g.fillStyle = '#efe6d2'
        g.fillRect(0, 0, 512, 512)
        for (let i = 0; i < 42; i++) {
          const rad = 6 + i * 7.2
          g.beginPath()
          for (let k = 0; k <= 72; k++) {
            const a = (k / 72) * Math.PI * 2
            const rr = rad * (1 + 0.05 * Math.sin(3 * a + i) + 0.03 * Math.sin(7 * a - i)) + (r() - 0.5) * 2
            const x = 268 + Math.cos(a) * rr
            const y = 244 + Math.sin(a) * rr
            k === 0 ? g.moveTo(x, y) : g.lineTo(x, y)
          }
          g.closePath()
          g.strokeStyle = `rgba(146,104,62,${0.1 + r() * 0.13})`
          g.lineWidth = 1 + r() * 2.2
          g.stroke()
        }
        for (let i = 0; i < 220; i++) {
          const a = r() * Math.PI * 2
          const r0 = 16 + r() * 180
          g.strokeStyle = `rgba(150,110,70,${0.03 + r() * 0.05})`
          g.lineWidth = 0.6
          g.beginPath()
          g.moveTo(268 + Math.cos(a) * r0, 244 + Math.sin(a) * r0)
          g.lineTo(268 + Math.cos(a) * (r0 + 20 + r() * 40), 244 + Math.sin(a) * (r0 + 20 + r() * 40))
          g.stroke()
        }
        // ticks, longer on the quarters
        g.strokeStyle = '#2b2723'
        g.lineCap = 'round'
        for (let i = 0; i < 60; i++) {
          const a = (i / 60) * Math.PI * 2 - Math.PI / 2
          const len = i % 5 === 0 ? 20 : 9
          const r0 = 202
          g.lineWidth = i % 5 === 0 ? 3.4 : 2
          g.beginPath()
          g.moveTo(256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0)
          g.lineTo(256 + Math.cos(a) * (r0 - len), 256 + Math.sin(a) * (r0 - len))
          g.stroke()
        }
        // the hour numerals
        g.fillStyle = '#2b2723'
        g.font = '600 62px Georgia, "Times New Roman", serif'
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.fillText('12', 256, 108)
        g.fillText('3', 404, 260)
        g.fillText('6', 256, 406)
        g.fillText('9', 108, 260)
        // and the word beneath the centre
        g.font = '600 24px Georgia, "Times New Roman", serif'
        const word = 'TIME'
        const step = 25
        const total = (word.length - 1) * step
        for (let i = 0; i < word.length; i++) g.fillText(word[i], 256 - total / 2 + i * step, 322)
      }),
    [],
  )
  useFrame((_, dt) => {
    const d = new Date()
    const min = d.getMinutes() + d.getSeconds() / 60
    const hr = (d.getHours() % 12) + min / 60
    if (minute.current) minute.current.rotation.z = -(min / 60) * Math.PI * 2
    if (hour.current) hour.current.rotation.z = -(hr / 12) * Math.PI * 2
    // 钟框被敲一下后的"嗡"动：左右打摆 + 前后点头 + 轻微胀大，阻尼衰减
    if (hit.current > 0.001 && shell.current) {
      hit.current = Math.max(0, hit.current - dt * 1.1)
      const p = (1 - hit.current) * 17
      const k = hit.current * hit.current
      shell.current.rotation.z = Math.sin(p) * 0.085 * k
      shell.current.rotation.x = Math.sin(p * 0.7 + 0.8) * 0.05 * k
      shell.current.position.z = Math.sin(p * 1.1) * 0.006 * k
      shell.current.scale.setScalar(1 + 0.05 * k)
      // 指针被震得弹一下，再回到自己的时间
      if (minute.current) minute.current.rotation.z -= 0.16 * k * Math.sin(p * 1.3)
      if (hour.current) hour.current.rotation.z -= 0.05 * k * Math.sin(p * 1.3)
    } else if (shell.current) {
      shell.current.rotation.x = 0
      shell.current.rotation.z = 0
      shell.current.position.z = 0
      shell.current.scale.setScalar(1)
    }
  })
  const walnut = <meshPhysicalMaterial color="#6f4a2b" roughness={0.45} clearcoat={0.5} clearcoatRoughness={0.3} />
  const play = () => {
    const now = performance.now()
    if (now - lastHit.current < 200) return // 防抖
    lastHit.current = now
    hit.current = 1
    sfx.clock()
  }
  return (
    <group
      ref={shell}
      position={position}
      onClick={play}
      onPointerOver={() => (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = '')}
    >
      {/* the frame: a plain round disc of walnut, thin from the wall */}
      <mesh position={[0, 0, 0.012]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.168, 0.168, 0.024, 72]} />
        {walnut}
      </mesh>
      {/* the face */}
      <mesh position={[0, 0, 0.025]}>
        <circleGeometry args={[0.152, 96]} />
        <meshStandardMaterial map={face} roughness={0.72} />
      </mesh>
      {/* the hands, turning with the visitor's own clock */}
      <group ref={hour} position={[0, 0, 0.032]}>
        <mesh position={[0, 0.028, 0]}>
          <boxGeometry args={[0.01, 0.07, 0.005]} />
          <meshStandardMaterial color={INK} roughness={0.45} />
        </mesh>
      </group>
      <group ref={minute} position={[0, 0, 0.038]}>
        <mesh position={[0, 0.048, 0]}>
          <boxGeometry args={[0.0065, 0.112, 0.005]} />
          <meshStandardMaterial color={INK} roughness={0.45} />
        </mesh>
      </group>
      <mesh position={[0, 0, 0.043]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.0085, 0.0085, 0.008, 20]} />
        {walnut}
      </mesh>
    </group>
  )
}
