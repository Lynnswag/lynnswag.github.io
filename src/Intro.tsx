import { useProgress } from '@react-three/drei'
import { useEffect, useRef, useState } from 'react'
import { site } from './content/site'

// 加载页背后就是真的那间 3D 小屋（Studio 里家具会自己飞进来落定），
// 所以这里只留名字、下面一条细进度条和一层颗粒；装好约两秒半后自动淡出。

type Props = { ready: boolean; onLights: () => void }

const MIN_SHOW = 2600

export function Intro({ ready, onLights }: Props) {
  const { active, progress } = useProgress()
  const [out, setOut] = useState(false)
  const [gone, setGone] = useState(false)
  const [stalled, setStalled] = useState(false)
  const lifted = useRef(false)
  const since = useRef(performance.now())

  // 网络不稳时资源可能一直等不到结束，超时后直接放行，避免永远停在 0%
  useEffect(() => {
    const t = setTimeout(() => setStalled(true), 12000)
    return () => clearTimeout(t)
  }, [])

  // 场景首帧出来、资源也加载完，才算 100
  const loaded = stalled || (ready && !active) ? 100 : Math.min(progress, 99)
  const pct = Math.round(loaded)

  useEffect(() => {
    if (loaded < 100 || lifted.current) return
    lifted.current = true
    // 家具还得落完，别一闪就过
    const wait = Math.max(0, MIN_SHOW - (performance.now() - since.current))
    const a = setTimeout(() => {
      onLights()
      setOut(true)
    }, wait)
    const b = setTimeout(() => {
      setGone(true)
      document.querySelector<HTMLElement>('.begin')?.focus()
    }, wait + 900)
    return () => {
      clearTimeout(a)
      clearTimeout(b)
    }
  }, [loaded, onLights])

  if (gone) return null
  return (
    <div className={out ? 'intro intro--out' : 'intro'}>
      <span className="intro__grain" aria-hidden="true" />
      <p className="intro__mark">{site.name}</p>

      <div className="intro__meter" role="status" aria-label="正在载入作品集">
        <div className="intro__bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
          <span className="intro__fill" style={{ width: `${loaded}%` }} />
          <span className="intro__lamp" style={{ left: `${loaded}%` }} />
        </div>
        <p className="intro__row">
          <span>{pct < 100 ? '正在布景' : '可以开灯了'}</span>
          <span className="intro__pct">{pct}%</span>
        </p>
      </div>
    </div>
  )
}
