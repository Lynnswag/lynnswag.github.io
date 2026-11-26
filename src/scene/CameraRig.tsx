import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { MathUtils, PerspectiveCamera, Vector3 } from 'three'
import type { Route } from '../route'
import { INTRO, PIANO, SHOTS } from './shots'

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

// Eases the one camera between the page shots, so changing page reads as
// walking across the set rather than loading a new scene. `piano` swings it
// down over the keybed while the keyboard drawer is being played.
export function CameraRig({ route, intro, piano }: { route: Route; intro: boolean; piano?: boolean }) {
  const { camera, size } = useThree()
  // Starts on the shot the page was opened at; after that only the damping moves it.
  const look = useMemo(() => new Vector3(...(intro ? INTRO : SHOTS[route]).target), [])
  const goalPos = useMemo(() => new Vector3(), [])
  const goalLook = useMemo(() => new Vector3(), [])
  const tmpLook = useMemo(() => new Vector3(), [])
  // the lens shift, as `top` in Frame (0.5: centred, no shift)
  const lift = useRef(0.5)
  // Only the piano close-up gets its own walk: 'in' while the keybed is open,
  // 'out' on the way back to a page shot, null otherwise. Every other page
  // change keeps the plain damping below, untouched.
  const pianoMode = useRef<'in' | 'out' | null>(null)
  // On the way back out, the view lifts from the keybed to the whole set as the
  // camera retreats, so the pull-back frames the room instead of the desk's
  // underside. `span` is the length of that retreat.
  const holdLook = useRef<{ from: Vector3; span: number } | null>(null)
  const needSpan = useRef(false)

  useFrame((_, dt) => {
    const aspect = size.width / size.height
    const portrait = aspect < 1
    const shot = intro ? INTRO : piano ? PIANO : SHOTS[route]
    const frame = portrait ? shot.phone : shot
    goalLook.set(...frame.target)
    goalPos.set(...frame.position)
    // Visitors who ask for less motion get cuts between shots instead of the walk.
    const cut = reduceMotion
    const k = Math.min(dt, 0.05)
    if (piano) {
      pianoMode.current = 'in'
      holdLook.current = null
      needSpan.current = false
    } else if (pianoMode.current === 'in') {
      pianoMode.current = 'out'
      needSpan.current = true
    }
    const mode = pianoMode.current
    const slow = mode !== null
    const dPos = slow ? 2 : 3
    // Walking in, the aim settles on the keybed well before the camera
    // arrives, so the piano stays in the middle of the frame the whole way.
    const dLook = mode === 'in' ? 4.5 : slow ? 2.6 : 3.4
    lift.current = cut ? (frame.top ?? 0.5) : MathUtils.damp(lift.current, frame.top ?? 0.5, dPos, k)
    // the shift renders a taller picture and keeps its lower part
    const full = 2 * size.height * (1 - lift.current)
    // Keep `fit` metres across in frame: on a narrow screen, step back along the line of sight.
    if (frame.fit) {
      const halfH = Math.tan(MathUtils.degToRad(frame.fov / 2)) * (size.width / full)
      const need = frame.fit / 2 / halfH
      const dist = goalPos.distanceTo(goalLook)
      if (need > dist) goalPos.sub(goalLook).multiplyScalar(need / dist).add(goalLook)
    }
    // Pulling back out: the aim rises off the keybed onto the whole set as the
    // camera retreats (quickly at first, so it never stares under the desk),
    // and by the time the retreat is over it is on the new shot.
    if (needSpan.current) {
      needSpan.current = false
      holdLook.current = { from: new Vector3(...PIANO.target), span: Math.max(0.01, camera.position.distanceTo(goalPos)) }
    }
    if (mode === 'out' && holdLook.current) {
      const hold = holdLook.current
      const d = camera.position.distanceTo(goalPos)
      const p = MathUtils.clamp(1 - d / hold.span, 0, 1)
      if (p >= 0.999) {
        // 到家了：之后回到普通换页的速度和取景
        pianoMode.current = null
        holdLook.current = null
      } else {
        tmpLook.copy(goalLook)
        goalLook.lerpVectors(hold.from, tmpLook, Math.sqrt(p))
      }
    }
    const cam = camera as PerspectiveCamera
    if (cut) {
      camera.position.copy(goalPos)
      look.copy(goalLook)
      cam.fov = frame.fov
    } else {
      camera.position.x = MathUtils.damp(camera.position.x, goalPos.x, dPos, k)
      camera.position.y = MathUtils.damp(camera.position.y, goalPos.y, dPos, k)
      camera.position.z = MathUtils.damp(camera.position.z, goalPos.z, dPos, k)
      look.x = MathUtils.damp(look.x, goalLook.x, dLook, k)
      look.y = MathUtils.damp(look.y, goalLook.y, dLook, k)
      look.z = MathUtils.damp(look.z, goalLook.z, dLook, k)
      cam.fov = MathUtils.damp(cam.fov, frame.fov, dPos, k)
    }
    cam.aspect = size.width / full
    cam.setViewOffset(size.width, full, 0, full - size.height, size.width, size.height)
    camera.lookAt(look)
  })

  return null
}
