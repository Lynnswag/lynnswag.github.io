import { Canvas } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import { NeutralToneMapping } from 'three'
import { Grade } from './scene/Grade'
import { Grain } from './Grain'
import { Intro } from './Intro'
import { site } from './content/site'
import { photos } from './content/board'
import { projects } from './content/projects'
import { LangToggle, Notebook, PaperRoll, PhotoViewer, SoundToggle } from './pages/Pages'
import { t, useLang } from './lang'
import { Projects } from './pages/Projects'
import { lightsOn, sfx } from './sound'
import { LABELS, pathOf, useRoute, type Route } from './route'
import { CameraRig } from './scene/CameraRig'
import { INTRO, SHOTS } from './scene/shots'
import { SlideTracker } from './scene/Projection'
import { Studio, type TrayAt } from './scene/Studio'
import { TagTracker, Tags } from './scene/Tags'

const PAGES = ['projects', 'experience', 'about'] as const

export default function App() {
  const [route, go, path] = useRoute()
  const lang = useLang()
  const [at, setAt] = useState<TrayAt>({ project: 0, slide: 0 })
  const [photo, setPhoto] = useState<number | null>(null)
  // the little keyboard's close-up: switched on by the first key played
  const [piano, setPiano] = useState(false)
  // when a key last sounded, so only clicks off the keys leave the close-up
  const lastNote = useRef(0)
  const [firstShot] = useState(() => SHOTS[route].position)
  const [ready, setReady] = useState(false)
  // A visit that opens on the landing starts on a wider shot until the first click.
  const [begun, setBegun] = useState(route !== 'landing')
  // The resume card opens on its own — it is a PDF, so there is no next photo
  // to step to — and is left out of the photos that can be swiped through.
  const shown = photo === null ? null : photos[photo]
  const gallery = photos.filter((p) => !p.resume)
  const viewed = shown?.resume ? [shown] : gallery

  // /projects/<id> opens that tray, and the address follows the tray
  useEffect(() => {
    const i = projects.findIndex((p) => path === `/projects/${p.id}`)
    if (i >= 0) setAt({ project: i, slide: 0 })
  }, [path])
  // walking to another page always backs the camera out of the keyboard
  useEffect(() => setPiano(false), [route])
  useEffect(() => {
    if (route === 'projects') history.replaceState(null, '', `/projects/${projects[at.project].id}`)
  }, [route, at.project])

  // the projector advances a slide on the way in, and on every change
  useEffect(() => {
    if (route === 'projects') sfx.slide()
  }, [route, at])

  // the typewriter on the desk strikes a line as the camera walks up to it
  useEffect(() => {
    if (route === 'experience') sfx.typewriter()
  }, [route])

  // Esc steps back from an object to the whole set (an open photo closes first,
  // and the keyboard's close-up backs out before the page does).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || document.querySelector('dialog[open]')) return
      if (piano) setPiano(false)
      else go('landing')
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  // In the keyboard's close-up a click anywhere but the keys — the desk, the
  // wall, the room — goes back to the landing. The keys mark themselves as
  // they sound, so playing them leaves the close-up alone.
  useEffect(() => {
    if (!piano) return
    const canvas = document.querySelector('canvas')
    if (!canvas) return
    const onClick = () => {
      if (performance.now() - lastNote.current < 300) return
      setPiano(false)
      go('landing')
    }
    canvas.addEventListener('click', onClick)
    return () => canvas.removeEventListener('click', onClick)
  }, [piano, go])

  return (
    <>
      <Canvas
        shadows="variance"
        dpr={[1, 2]}
        gl={{ toneMapping: NeutralToneMapping }}
        camera={{ position: begun ? firstShot : INTRO.position, fov: 38, near: 0.05, far: 60 }}
        onCreated={() => requestAnimationFrame(() => setReady(true))}
        className={ready ? 'stage stage--ready' : 'stage'}
      >
        <Studio
          route={route}
          at={at}
          go={go}
          begun={begun}
          onPhoto={route === 'about' ? setPhoto : undefined}
          onPiano={setPiano}
          onNote={() => (lastNote.current = performance.now())}
        />
        <CameraRig route={route} intro={!begun} piano={piano} />
        <TagTracker />
        <SlideTracker />
        <Grade />
      </Canvas>
      <Tags route={begun ? route : 'intro'} go={go} />
      <Intro ready={ready} onLights={lightsOn} />
      {!begun && (
        <button
          className="begin"
          onClick={() => {
            sfx.projector()
            setBegun(true)
          }}
        >
          <span>Click anywhere to begin</span>
        </button>
      )}
      {/* the title slide on the wall is drawn as light; its words live here for readers and search */}
      {route === 'landing' && (
        <header className="sr-only">
          <h1>{site.name}</h1>
          <p>{t(site.caption, lang)}</p>
          <p>{t(site.place, lang)}</p>
        </header>
      )}
      {/* a way straight into the work, right on the landing */}
      {route === 'landing' && begun && !piano && (
        <aside className="hero">
          <button className="hero__cta" onClick={() => go('projects')}>
            {t({ en: 'View work', zh: '查看作品' }, lang)} <span aria-hidden>→</span>
          </button>
        </aside>
      )}
      {/* the settings in the corner, once the set is lit */}
      {begun && (
        <div className="settings">
          <LangToggle />
          <SoundToggle />
        </div>
      )}

      {/* the keyboard's close-up: the name in the corner is the way back */}
      {piano && route === 'landing' && (
        <button
          className="piano-home"
          onClick={() => {
            setPiano(false)
            go('landing')
          }}
        >
          {site.name}
        </button>
      )}

      {route !== 'landing' && (
        <nav className="nav">
          <a href="/" onClick={link(go, 'landing')} className="nav__mark">
            {site.name}
          </a>
          <span className="nav__links">
            {PAGES.map((p) => (
              <a key={p} href={pathOf(p)} onClick={link(go, p)} aria-current={p === route ? 'page' : undefined}>
                {t(LABELS[p], lang)}
              </a>
            ))}
          </span>
        </nav>
      )}

      {/* keyed by route so each page's sheet re-runs its entrance */}
      <main className="reading" key={route}>
        {route === 'projects' && <Projects at={at} setAt={setAt} />}
        {/* the sheet's paper is drawn to its length, so a new language feeds a new sheet */}
        {route === 'experience' && <PaperRoll key={lang} />}
        {route === 'about' && <Notebook onPhoto={setPhoto} />}
      </main>
      {route === 'about' && photo !== null && shown && (
        <PhotoViewer
          photos={viewed}
          at={shown.resume ? 0 : Math.max(0, gallery.indexOf(shown))}
          setAt={(i) => setPhoto(i === null ? null : photos.indexOf(viewed[i]))}
        />
      )}
      <Grain />
    </>
  )
}

function link(go: (r: Route) => void, route: Route) {
  return (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    go(route)
  }
}
