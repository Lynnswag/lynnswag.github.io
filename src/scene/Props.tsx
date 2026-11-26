import { Billboard, RoundedBox, useGLTF } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  AdditiveBlending,
  BackSide,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  LatheGeometry,
  MathUtils,
  Mesh,
  Object3D,
  Quaternion,
  TubeGeometry,
  Vector2,
  Vector3,
  type Group,
  type MeshStandardMaterial,
  type ShaderMaterial,
} from 'three'
import { sfx } from '../sound'
import { rng, woodTexture } from './look'
import { SET } from './shots'

// Set dressing that is not a page: a clamp lamp clamped to the desk's right
// edge with a tray of pens below it, a desk plant and a mug. The plant is a
// Poly Haven scan (CC0, see public/models/CREDITS.md); the rest is modelled
// here. The lamp switches, the mug rings and the plant nods — the things on
// the desk you can play with instead of reading.

export function Props() {
  return (
    <>
      <ClampLamp position={SET.clampLamp} rotationY={-Math.PI / 2} />
      <PenTray position={SET.penTray} />
      <Plant position={SET.plant} rotationY={0.6} />
      <Mug position={SET.mug} />
    </>
  )
}

// The plant nods when it is tapped: a few damped swings of the whole thing,
// with a rustle of leaves, and then it is still again.
function Plant({ position, rotationY = 0 }: { position: readonly [number, number, number]; rotationY?: number }) {
  const { scene } = useGLTF('/models/potted_plant.glb')
  const obj = useMemo(() => scene.clone(), [scene])
  useShadows(obj)
  const clock = useThree((s) => s.clock)
  const g = useRef<Group>(null)
  const nodAt = useRef(-100)
  useFrame(() => {
    const grp = g.current
    if (!grp) return
    const t = clock.elapsedTime - nodAt.current
    const a = t >= 0 && t < 2.2 ? Math.sin(t * 7.5) * Math.exp(-t * 2.4) * 0.15 : 0
    grp.rotation.z = a
    grp.rotation.x = a * 0.45
  })
  return (
    <group
      position={position}
      rotation-y={rotationY}
      onClick={(e) => {
        e.stopPropagation()
        nodAt.current = clock.elapsedTime
        sfx.rustle()
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => (document.body.style.cursor = '')}
    >
      <group ref={g}>
        <primitive object={obj} />
      </group>
      {/* a generous hit area over the pot and the leaves */}
      <mesh position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.13, 0.09, 0.34, 16]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}

// A black architect's clamp lamp, gripping the desk's right-hand edge: a
// C-clamp, two parallel-bar arms with a spring apiece, and a spun shade with
// vent slots around its crown, reaching in over the open notebook with a
// visible shaft of light. It stands taller than anything else on the desk but
// well right of the slide on the wall, so the projection stays clear.
const LAMP = {
  pivot: new Vector3(0, 0.05, 0.02),
  // the whole arm is shorter so the shade hangs lower, and the head sits
  // closer to the clamp (smaller local z) so the aim vector picks up a real
  // inward tilt instead of pointing almost straight down
  elbow: new Vector3(0, 0.68, 0.14),
  head: new Vector3(0, 0.58, 0.35),
  len: 0.118, // the shade, neck to rim
}
// the notebook sits at world (0.62, 0.76, 0.3). Rotation Y = -π/2 turns the
// lamp's local +z into world -x, so the notebook is local (0.02, 0.005,
// 0.508). Aiming exactly there guarantees the beam's tail lands on the book.
const LAMP_TARGET = new Vector3(0.02, 0.005, 0.508)
const GRAPHITE = '#1d1c1a'
const BRASS = '#c19a5e'

// a rod between two points
function Bar({ from, to, r = 0.0055 }: { from: Vector3; to: Vector3; r?: number }) {
  const { pos, quat, len } = useMemo(() => {
    const d = to.clone().sub(from)
    return {
      pos: from.clone().add(to).multiplyScalar(0.5),
      quat: new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d.clone().normalize()),
      len: d.length(),
    }
  }, [from, to])
  return (
    <mesh position={pos} quaternion={quat} castShadow>
      <cylinderGeometry args={[r, r, len, 12]} />
      <meshStandardMaterial color={GRAPHITE} metalness={0.5} roughness={0.42} />
    </mesh>
  )
}

function ClampLamp({ position, rotationY = 0 }: { position: readonly [number, number, number]; rotationY?: number }) {
  const [lit, setLit] = useState(true)
  // the shaft of light fades in and out with the lamp
  const beam = useRef<ShaderMaterial>(null)
  const level = useRef(1)
  useFrame((_, dt) => {
    level.current = MathUtils.damp(level.current, lit ? 1 : 0, 8, Math.min(dt, 0.05))
    if (beam.current) beam.current.uniforms.uOn.value = level.current
  })
  const parts = useMemo(() => {
    const arm = (a: Vector3, b: Vector3) => {
      const dir = b.clone().sub(a)
      const n = dir.clone().normalize()
      const side = new Vector3().crossVectors(n, new Vector3(1, 0, 0))
      if (side.lengthSq() < 1e-6) side.set(1, 0, 0)
      side.normalize()
      return { a, b, n, len: dir.length(), side }
    }
    const lower = arm(LAMP.pivot, LAMP.elbow)
    const upper = arm(LAMP.elbow, LAMP.head)
    // the pair of rods that make each arm, and the spring slung under them
    const bars: { from: Vector3; to: Vector3 }[] = []
    const springs: TubeGeometry[] = []
    for (const a of [lower, upper]) {
      for (const s of [-1, 1]) {
        bars.push({
          from: a.a.clone().addScaledVector(a.side, s * 0.014),
          to: a.b.clone().addScaledVector(a.side, s * 0.014),
        })
      }
      const bin = new Vector3().crossVectors(a.n, a.side).normalize()
      const pts: Vector3[] = []
      const turns = 13
      const N = turns * 12
      for (let i = 0; i <= N; i++) {
        const u = i / N
        const th = u * turns * Math.PI * 2
        pts.push(
          a.a
            .clone()
            .addScaledVector(a.n, a.len * (0.2 + u * 0.68))
            .addScaledVector(a.side, -0.019 + Math.cos(th) * 0.011)
            .addScaledVector(bin, Math.sin(th) * 0.011),
        )
      }
      springs.push(new TubeGeometry(new CatmullRomCurve3(pts), N, 0.0015, 6, false))
    }
    // the shade, its mouth turned down onto the pens
    const profile: [number, number][] = [
      [0.016, 0],
      [0.026, -0.004],
      [0.04, -0.02],
      [0.054, -0.046],
      [0.065, -0.078],
      [0.072, -0.102],
      [0.076, -0.114],
      [0.078, -LAMP.len],
    ]
    // built mouth-first so the lathe's faces turn outwards: black enamel outside,
    // cream only on the inside of the shade
    const lathe = (inset: number, dy: number) =>
      new LatheGeometry(
        profile
          .map(([r, y]) => new Vector2(Math.max(r - inset, 0.001), y + dy))
          .reverse(),
        64,
      )
    const aim = LAMP_TARGET.clone().sub(LAMP.head).normalize()
    const quat = new Quaternion().setFromUnitVectors(new Vector3(0, -1, 0), aim)
    return { bars, springs, outer: lathe(0, 0), inner: lathe(0.0026, 0.0018), quat }
  }, [])
  // the pool of light lands on the notebook: this sits inside the lamp's own
  // group, so its position is local
  const target = useMemo(() => {
    const o = new Object3D()
    o.position.copy(LAMP_TARGET)
    return o
  }, [])
  const play = () => {
    setLit(!lit)
    sfx.lamp(!lit)
  }
  const hover = (on: boolean) => (document.body.style.cursor = on ? 'pointer' : '')
  const graphite = <meshStandardMaterial color={GRAPHITE} metalness={0.5} roughness={0.42} />
  const brass = <meshStandardMaterial color={BRASS} metalness={1} roughness={0.3} />
  return (
    <group position={position} rotation={[0, rotationY, 0]} onClick={play} onPointerOver={() => hover(true)} onPointerOut={() => hover(false)}>
      {/* the C-clamp, biting the right-hand edge of the top */}
      <mesh position={[0, -0.028, 0.002]} castShadow receiveShadow>
        <boxGeometry args={[0.052, 0.08, 0.038]} />
        {graphite}
      </mesh>
      <mesh position={[0, 0.012, 0.042]} castShadow>
        <boxGeometry args={[0.05, 0.012, 0.085]} />
        {graphite}
      </mesh>
      <mesh position={[0, -0.033, 0.042]} castShadow>
        <boxGeometry args={[0.05, 0.014, 0.085]} />
        {graphite}
      </mesh>
      {/* rubber pads, and the screw with its tommy bar */}
      <mesh position={[0, 0.004, 0.062]}>
        <boxGeometry args={[0.03, 0.003, 0.038]} />
        <meshStandardMaterial color="#2b2927" roughness={0.9} />
      </mesh>
      <mesh position={[0, -0.025, 0.062]}>
        <boxGeometry args={[0.03, 0.003, 0.038]} />
        <meshStandardMaterial color="#2b2927" roughness={0.9} />
      </mesh>
      <mesh position={[0, -0.07, 0.03]} castShadow>
        <cylinderGeometry args={[0.006, 0.006, 0.055, 12]} />
        {brass}
      </mesh>
      <mesh position={[0, -0.098, 0.03]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.0038, 0.0038, 0.06, 10]} />
        {graphite}
      </mesh>
      {/* the post the lower arm swings on */}
      <mesh position={[0, 0.03, 0.015]} castShadow>
        <cylinderGeometry args={[0.012, 0.015, 0.04, 20]} />
        {graphite}
      </mesh>
      {/* the arms: two rods and a spring each */}
      {parts.bars.map((b, i) => (
        <Bar key={i} from={b.from} to={b.to} />
      ))}
      {parts.springs.map((g, i) => (
        <mesh key={i} geometry={g} castShadow>
          <meshStandardMaterial color="#b9b6ae" metalness={0.85} roughness={0.35} />
        </mesh>
      ))}
      {/* the knuckles */}
      {[LAMP.pivot, LAMP.elbow, LAMP.head].map((p, i) => {
        const r = i === 2 ? 0.012 : 0.015
        const w = i === 1 ? 0.055 : 0.042
        return (
          <group key={i} position={p}>
            <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[r, r, w, 20]} />
              {graphite}
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[r * 0.55, r * 0.55, w + 0.006, 16]} />
              {brass}
            </mesh>
          </group>
        )
      })}
      {/* the shade */}
      <group position={LAMP.head} quaternion={parts.quat}>
        <mesh geometry={parts.outer} castShadow>
          <meshPhysicalMaterial color={GRAPHITE} roughness={0.4} metalness={0.25} clearcoat={0.5} clearcoatRoughness={0.3} />
        </mesh>
        <mesh geometry={parts.inner}>
          <meshStandardMaterial color="#f6efe0" emissive="#ffd9a6" emissiveIntensity={lit ? 0.14 : 0} roughness={0.6} side={BackSide} />
        </mesh>
        {/* the rolled rim */}
        <mesh position={[0, -LAMP.len, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.0766, 0.0026, 10, 48]} />
          <meshPhysicalMaterial color={GRAPHITE} roughness={0.4} clearcoat={0.5} />
        </mesh>
        {/* vent slots around the crown */}
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2
          return (
            <mesh key={i} position={[Math.sin(a) * 0.0445, -0.026, Math.cos(a) * 0.0445]} rotation-y={a}>
              <boxGeometry args={[0.0055, 0.017, 0.005]} />
              <meshStandardMaterial color="#121110" roughness={0.8} />
            </mesh>
          )
        })}
        {/* the neck, the bulb, and the pool of light on the pens */}
        <mesh position={[0, -0.002, 0]}>
          <cylinderGeometry args={[0.014, 0.019, 0.016, 20]} />
          {graphite}
        </mesh>
        <mesh position={[0, -0.055, 0]}>
          <sphereGeometry args={[0.018, 20, 12]} />
          <meshStandardMaterial color="#fff6e6" emissive="#ffe6c0" emissiveIntensity={lit ? 0.8 : 0} />
        </mesh>
        <spotLight position={[0, -0.06, 0]} target={target} angle={0.82} penumbra={1} intensity={lit ? 0.85 : 0} distance={2.4} decay={1.3} color="#ffd2a0" />
        {/* the shaft of light itself, from the shade's rim down onto the open
            notebook: an open cone of warm haze, brighter at the top and gone
            by the time it reaches the paper. Its top face must begin exactly
            at the shade's mouth (local y = -LAMP.len in this rotated group),
            not up at the crown — otherwise the beam glows through the top
            of the shade where no light actually exits. */}
        <mesh position={[0, -(LAMP.len + 0.24), 0]} renderOrder={2} raycast={() => null}>
          <cylinderGeometry args={[0.062, 0.16, 0.48, 32, 1, true]} />
          <shaderMaterial
            ref={beam}
            transparent
            depthWrite={false}
            blending={AdditiveBlending}
            side={DoubleSide}
            uniforms={{ uOn: { value: 1 } }}
            vertexShader={BEAM_VERT}
            fragmentShader={BEAM_FRAG}
          />
        </mesh>
      </group>
      <primitive object={target} />
    </group>
  )
}

// The shaft of light under the shade. Additive haze, brighter at the crown of
// the cone (v runs 1 at the top) and fading out before the paper, so it reads
// as a beam rather than a solid cone.
const BEAM_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`

const BEAM_FRAG = /* glsl */ `
uniform float uOn;
varying vec2 vUv;
void main() {
  float v = clamp(vUv.y, 0.0, 1.0);
  float a = uOn * (0.015 + 0.085 * pow(v, 1.6));
  gl_FragColor = vec4(vec3(1.0, 0.93, 0.8), a);
}`

// The tray of pens, brushes and rules under the lamp: a shallow walnut tray
// with three cups, the things in them leaning out at their own angles.
const CUPS = [
  { x: -0.093, z: 0.004, r: 0.033, h: 0.098, color: '#efe7d6', rough: 0.32, metal: false },
  { x: 0.002, z: 0.018, r: 0.031, h: 0.118, color: '#2c2925', rough: 0.42, metal: false },
  { x: 0.094, z: -0.006, r: 0.03, h: 0.082, color: '#c19a5e', rough: 0.28, metal: true },
]

function PenTray({ position }: { position: readonly [number, number, number] }) {
  const wood = useMemo(() => woodTexture(512, 256, '#6b4628', 13), [])
  // a tap on the cups rattles everything standing in them
  const wig = useRef<Group>(null)
  const clock = useThree((s) => s.clock)
  const shakeAt = useRef(-100)
  useFrame(() => {
    const g = wig.current
    if (!g) return
    const t = clock.elapsedTime - shakeAt.current
    const a = t >= 0 && t < 1.8 ? Math.sin(t * 40) * Math.exp(-t * 3.4) : 0
    g.rotation.z = a * 0.09
    g.rotation.x = a * 0.065
    g.position.y = Math.abs(a) * 0.018
  })
  const sticks = useMemo(() => {
    const r = rng(21)
    const out: { x: number; z: number; y: number; yaw: number; tilt: number; lean: number; len: number; rad: number; color: string }[] = []
    for (const cup of CUPS) {
      for (let i = 0, n = 4 + Math.floor(r() * 2); i < n; i++) {
        out.push({
          x: cup.x + (r() - 0.5) * 0.034,
          z: cup.z + (r() - 0.5) * 0.034,
          y: cup.h * (0.55 + r() * 0.3),
          yaw: r() * Math.PI * 2,
          tilt: 0.04 + r() * 0.2,
          lean: (r() - 0.5) * 0.16,
          len: 0.14 + r() * 0.07,
          rad: 0.0024 + r() * 0.0018,
          color: ['#e7d8b8', '#2f2b27', '#b8895a', '#cbc5b8'][Math.floor(r() * 4)],
        })
      }
    }
    return out
  }, [])
  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation()
        shakeAt.current = clock.elapsedTime
        sfx.pens()
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => (document.body.style.cursor = '')}
    >
      {/* a generous hit area over the cups, which are small on the wide shot */}
      <mesh position={[0, 0.1, 0.012]}>
        <boxGeometry args={[0.26, 0.2, 0.15]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {/* the tray board and its four low rims */}
      <RoundedBox args={[0.3, 0.016, 0.17]} radius={0.005} smoothness={3} position={[0, 0.008, 0]} castShadow receiveShadow>
        <meshStandardMaterial map={wood} roughness={0.55} />
      </RoundedBox>
      {[
        [0, 0.026, 0.082, 0.3, 0.032, 0.01],
        [0, 0.026, -0.082, 0.3, 0.032, 0.01],
        [-0.145, 0.026, 0, 0.01, 0.032, 0.17],
        [0.145, 0.026, 0, 0.01, 0.032, 0.17],
      ].map(([x, y, z, w, h, d], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <boxGeometry args={[w, h, d]} />
          <meshStandardMaterial map={wood} roughness={0.5} />
        </mesh>
      ))}
      {/* the three cups */}
      {CUPS.map((cup, i) => (
        <group key={i} position={[cup.x, 0.016, cup.z]}>
          <mesh position={[0, cup.h / 2, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[cup.r, cup.r * 0.92, cup.h, 28]} />
            <meshStandardMaterial color={cup.color} metalness={cup.metal ? 1 : 0} roughness={cup.rough} />
          </mesh>
          <mesh position={[0, cup.h - 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[cup.r * 0.9, 24]} />
            <meshStandardMaterial color="#1e1b18" roughness={0.9} />
          </mesh>
        </group>
      ))}
      {/* pencils, a brush or two, and a brass pen */}
      <group ref={wig}>
        {sticks.map((s, i) => (
          <group key={i} position={[s.x, s.y, s.z]} rotation={[s.lean, s.yaw, s.tilt]}>
            <mesh position={[0, s.len / 2, 0]} castShadow>
              <cylinderGeometry args={[s.rad, s.rad, s.len, 6]} />
              <meshStandardMaterial color={s.color} roughness={0.55} />
            </mesh>
            <mesh position={[0, s.len - 0.008, 0]}>
              <cylinderGeometry args={[s.rad * 0.85, s.rad * 0.85, 0.014, 6]} />
              <meshStandardMaterial color="#2b2723" roughness={0.6} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}

function useShadows(obj: Object3D) {
  useLayoutEffect(() => {
    obj.traverse((m) => {
      if (m instanceof Mesh && !(m.material as MeshStandardMaterial).transparent) {
        m.castShadow = true
        m.receiveShadow = true
      }
    })
  }, [obj])
}

// A stoneware mug, turned on a lathe: a glazed outside, a darker inside with coffee.
function Mug({ position }: { position: readonly [number, number, number] }) {
  const body = useMemo(() => {
    const p = [
      [0, 0],
      [0.036, 0],
      [0.039, 0.004],
      [0.04, 0.09],
      [0.042, 0.095],
      [0.037, 0.095],
      [0.036, 0.008],
      [0, 0.008],
    ].map(([x, y]) => new Vector2(x, y))
    return new LatheGeometry(p, 48)
  }, [])
  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation()
        sfx.clink()
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => (document.body.style.cursor = '')}
    >
      {/* a generous hit area, so the mug is easy to knock on the wide shot */}
      <mesh position={[0, 0.055, 0]}>
        <cylinderGeometry args={[0.072, 0.072, 0.15, 16]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh geometry={body} castShadow receiveShadow>
        <meshStandardMaterial color="#e9e4da" roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.072, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.036, 40]} />
        <meshStandardMaterial color="#2a1a10" roughness={0.15} />
      </mesh>
      <mesh position={[0.04, 0.05, 0]} rotation-z={-Math.PI / 2} castShadow>
        <torusGeometry args={[0.02, 0.0055, 12, 32, Math.PI]} />
        <meshStandardMaterial color="#e9e4da" roughness={0.25} />
      </mesh>
      <Steam />
    </group>
  )
}

// Steam off the coffee: a plane of drifting Perlin noise, faded at its sides
// and top. Henry Heffernan's coffee steam (henryjeff/portfolio-website, MIT).
function Steam() {
  const mat = useRef<ShaderMaterial>(null)
  useFrame(({ clock }) => {
    if (mat.current) mat.current.uniforms.uTime.value = clock.elapsedTime * 1000
  })
  return (
    <Billboard position={[0, 0.18, 0]} lockX lockZ>
      <mesh>
        <planeGeometry args={[0.07, 0.18, 8, 24]} />
        <shaderMaterial
          ref={mat}
          transparent
          depthWrite={false}
          uniforms={{ uTime: { value: 0 }, uTimeFrequency: { value: 0.0004 }, uUvFrequency: { value: new Vector2(3, 5) }, uColor: { value: new Color('#ffffff') } }}
          vertexShader={STEAM_VERT}
          fragmentShader={STEAM_FRAG}
        />
      </mesh>
    </Billboard>
  )
}

const PERLIN = /* glsl */ `
vec2 fade(vec2 t) { return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }
vec4 permute(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
float perlin2d(vec2 P) {
  vec4 Pi = floor(P.xyxy) + vec4(0.0, 0.0, 1.0, 1.0);
  vec4 Pf = fract(P.xyxy) - vec4(0.0, 0.0, 1.0, 1.0);
  Pi = mod(Pi, 289.0);
  vec4 ix = Pi.xzxz; vec4 iy = Pi.yyww; vec4 fx = Pf.xzxz; vec4 fy = Pf.yyww;
  vec4 i = permute(permute(ix) + iy);
  vec4 gx = 2.0 * fract(i * 0.0243902439) - 1.0;
  vec4 gy = abs(gx) - 0.5;
  vec4 tx = floor(gx + 0.5);
  gx = gx - tx;
  vec2 g00 = vec2(gx.x, gy.x); vec2 g10 = vec2(gx.y, gy.y); vec2 g01 = vec2(gx.z, gy.z); vec2 g11 = vec2(gx.w, gy.w);
  vec4 norm = 1.79284291400159 - 0.85373472095314 * vec4(dot(g00, g00), dot(g01, g01), dot(g10, g10), dot(g11, g11));
  g00 *= norm.x; g01 *= norm.y; g10 *= norm.z; g11 *= norm.w;
  float n00 = dot(g00, vec2(fx.x, fy.x)); float n10 = dot(g10, vec2(fx.y, fy.y));
  float n01 = dot(g01, vec2(fx.z, fy.z)); float n11 = dot(g11, vec2(fx.w, fy.w));
  vec2 fade_xy = fade(Pf.xy);
  vec2 n_x = mix(vec2(n00, n01), vec2(n10, n11), fade_xy.x);
  return 2.3 * mix(n_x.x, n_x.y, fade_xy.y);
}`

const STEAM_VERT = /* glsl */ `
uniform float uTime; varying vec2 vUv;
${PERLIN}
void main() {
  vec3 p = position;
  vec2 d = uv * 5.0;
  d.y -= uTime * 0.0002;
  // sways more the higher it rises
  p.x += perlin2d(d) * pow(uv.y * 3.0, 2.0) * 0.004;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  vUv = uv;
}`

const STEAM_FRAG = /* glsl */ `
uniform float uTime; uniform float uTimeFrequency; uniform vec2 uUvFrequency; uniform vec3 uColor; varying vec2 vUv;
${PERLIN}
void main() {
  vec2 uv = vUv * uUvFrequency;
  uv.y -= uTime * uTimeFrequency;
  float border = min(vUv.x * 4.0, (1.0 - vUv.x) * 4.0) * (1.0 - vUv.y);
  float a = clamp(perlin2d(uv) * border * 0.6, 0.0, 1.0);
  gl_FragColor = vec4(uColor, a * 0.7);
}`

useGLTF.preload('/models/potted_plant.glb')
