import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent, type TouchEvent } from 'react'
import './App.css'

type Artwork = {
  title: string
  type: string
  image: string
  alt: string
}

type GalleryDrag = {
  active: boolean
  startX: number
  startRotation: number
  moved: boolean
}

type SceneTransition = {
  from: number
  to: number
  direction: 'next' | 'previous'
}

const currentYear = new Date().getFullYear()
const galleryStep = 90
const introStorageKey = 'ananya-portfolio-transmission-seen'
const sceneIds = ['top', 'work', 'about', 'creative', 'contact'] as const
const sceneNames = ['HOME / INTRODUCTION', 'SELECTED PROJECTS', 'THE HUMAN SYSTEM', 'CREATIVE LAB', 'ABOUT / CONTACT']
const assetUrl = (file: string) => `${import.meta.env.BASE_URL}assets/${file}`

function sceneFromHash(hash: string) {
  const hashId = hash.replace(/^#/, '')
  if (hashId === 'explorations') return 2
  const index = sceneIds.findIndex((id) => id === hashId)
  return index < 0 ? 0 : index
}

function shouldShowIntro() {
  return (
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
    window.localStorage.getItem(introStorageKey) !== 'seen'
  )
}

const artworks: Artwork[] = [
  {
    title: 'Marie Curie',
    type: 'Editorial / scientific poster',
    image: assetUrl('marie-curie.png'),
    alt: 'Original monochrome Marie Curie editorial and scientific poster',
  },
  {
    title: 'SLUMBER',
    type: 'Graphic design',
    image: assetUrl('slumber.png'),
    alt: 'Original colourful SLUMBER design with floating illustrations',
  },
  {
    title: 'Futuristic Circuit Blueprint',
    type: 'T-shirt graphic',
    image: assetUrl('circuit-blueprint.png'),
    alt: 'Original black T-shirt design with a futuristic white circuit blueprint',
  },
  {
    title: 'CHASE',
    type: 'Cinema graphic',
    image: assetUrl('chase.png'),
    alt: 'Original orange cinema and popcorn-themed CHASE graphic',
  },
]

const skills = ['HTML', 'CSS', 'C', 'C++', 'Java', 'JavaScript', 'Python']

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <span aria-hidden="true">{diagonal ? '↗' : '→'}</span>
}

function SignalDish() {
  return (
    <svg className="signal-dish" viewBox="0 0 260 210" role="img" aria-label="Satellite dish receiving a signal">
      <path className="dish-rim" d="M37 78c17 48 59 78 111 88 12-47 3-99-31-140L37 78Z" />
      <path className="dish-line" d="M37 78 148 26M38 80l110 86M40 77l106 10M70 53l78 42M97 39l58 65" />
      <path className="dish-arm" d="m148 26 19 29-20 21" />
      <circle className="dish-feed" cx="148" cy="26" r="5" />
      <path className="dish-stand" d="m97 161-16 30m67-25 16 27m-85-2h91" />
      <path className="signal-wave signal-wave-one" d="M177 30c13 11 19 25 18 42" />
      <path className="signal-wave signal-wave-two" d="M194 15c22 18 32 41 30 68" />
      <path className="signal-wave signal-wave-three" d="M210 2c29 24 43 57 40 95" />
      <circle className="signal-dot" cx="167" cy="55" r="2.5" />
    </svg>
  )
}

function App() {
  const [introVisible, setIntroVisible] = useState(shouldShowIntro)
  const [activeScene, setActiveScene] = useState(() => sceneFromHash(window.location.hash))
  const [sceneTransition, setSceneTransition] = useState<SceneTransition | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [galleryRotation, setGalleryRotation] = useState(0)
  const [activeArtwork, setActiveArtwork] = useState<Artwork | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const introSkipRef = useRef<HTMLButtonElement>(null)
  const lightboxCloseRef = useRef<HTMLButtonElement>(null)
  const artworkTriggerRef = useRef<HTMLButtonElement | null>(null)
  const activeSceneRef = useRef(activeScene)
  const transitionTimerRef = useRef<number | null>(null)
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)
  const dragRef = useRef<GalleryDrag>({
    active: false,
    startX: 0,
    startRotation: 0,
    moved: false,
  })
  const suppressClickRef = useRef(false)

  const activeIndex =
    ((Math.round(-galleryRotation / galleryStep) % artworks.length) + artworks.length) %
    artworks.length

  const finishIntro = useCallback(() => {
    const shouldRestoreFocus = document.activeElement === introSkipRef.current
    window.localStorage.setItem(introStorageKey, 'seen')
    setIntroVisible(false)
    if (shouldRestoreFocus) {
      requestAnimationFrame(() => {
        document.querySelector<HTMLElement>('.channel-scene.is-active')?.focus()
      })
    }
  }, [])

  const navigateToScene = useCallback((targetIndex: number, pushHistory = true) => {
    const nextScene = Math.max(0, Math.min(sceneIds.length - 1, targetIndex))
    const previousScene = activeSceneRef.current
    setMenuOpen(false)
    if (nextScene === previousScene) return

    activeSceneRef.current = nextScene
    setActiveScene(nextScene)
    setSceneTransition({
      from: previousScene,
      to: nextScene,
      direction: nextScene > previousScene ? 'next' : 'previous',
    })
    if (transitionTimerRef.current !== null) window.clearTimeout(transitionTimerRef.current)
    transitionTimerRef.current = window.setTimeout(() => setSceneTransition(null), 760)

    if (pushHistory) {
      window.history.pushState({ channel: sceneIds[nextScene] }, '', `#${sceneIds[nextScene]}`)
    }
  }, [])

  useEffect(() => {
    if (!introVisible) return
    const handleIntroKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        finishIntro()
      } else if (event.key === 'Tab') {
        event.preventDefault()
        introSkipRef.current?.focus()
      }
    }
    const timer = window.setTimeout(finishIntro, 5600)
    document.addEventListener('keydown', handleIntroKey)
    introSkipRef.current?.focus()
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('keydown', handleIntroKey)
    }
  }, [finishIntro, introVisible])

  useEffect(() => {
    activeSceneRef.current = activeScene
  }, [activeScene])

  useEffect(() => {
    if (!window.location.hash) {
      window.history.replaceState({ channel: sceneIds[activeSceneRef.current] }, '', `#${sceneIds[activeSceneRef.current]}`)
    }
    const syncSceneFromHistory = () => navigateToScene(sceneFromHash(window.location.hash), false)
    window.addEventListener('popstate', syncSceneFromHistory)
    window.addEventListener('hashchange', syncSceneFromHistory)
    return () => {
      window.removeEventListener('popstate', syncSceneFromHistory)
      window.removeEventListener('hashchange', syncSceneFromHistory)
    }
  }, [navigateToScene])

  useEffect(() => () => {
    if (transitionTimerRef.current !== null) window.clearTimeout(transitionTimerRef.current)
  }, [])

  useEffect(() => {
    const handleSceneKey = (event: globalThis.KeyboardEvent) => {
      if (event.defaultPrevented || introVisible || activeArtwork || menuOpen) return
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
      const target = event.target
      if (target instanceof HTMLElement) {
        const isChannelControl = target.closest('.channel-controls') !== null
        if (
          target.isContentEditable ||
          target.matches('input, textarea, select') ||
          target.closest('.gallery-shell') ||
          (target.matches('button, a') && !isChannelControl)
        ) return
      }
      event.preventDefault()
      navigateToScene(activeSceneRef.current + (event.key === 'ArrowRight' ? 1 : -1))
      requestAnimationFrame(() => document.querySelector<HTMLElement>('.channel-scene.is-active')?.focus())
    }
    window.addEventListener('keydown', handleSceneKey)
    return () => window.removeEventListener('keydown', handleSceneKey)
  }, [activeArtwork, introVisible, menuOpen, navigateToScene])

  const handleSceneTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const target = event.target
    if (
      target instanceof Element &&
      target.closest('a, button, input, textarea, select, .gallery-stage, .gallery-controls')
    ) {
      touchStartRef.current = null
      return
    }
    const touch = event.changedTouches[0]
    touchStartRef.current = { x: touch.clientX, y: touch.clientY }
  }

  const handleSceneTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current
    touchStartRef.current = null
    if (!start || introVisible || activeArtwork) return
    const touch = event.changedTouches[0]
    const deltaX = touch.clientX - start.x
    const deltaY = touch.clientY - start.y
    if (Math.abs(deltaX) < 70 || Math.abs(deltaY) > 60) return
    navigateToScene(activeSceneRef.current + (deltaX < 0 ? 1 : -1))
  }

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const targets = document.querySelectorAll<HTMLElement>('.reveal')
    if (reducedMotion || !('IntersectionObserver' in window)) {
      targets.forEach((target) => target.classList.add('is-visible'))
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12 },
    )
    targets.forEach((target) => observer.observe(target))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!activeArtwork) return
    lightboxCloseRef.current?.focus()
    const handleDialogKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveArtwork(null)
      } else if (event.key === 'Tab') {
        event.preventDefault()
        lightboxCloseRef.current?.focus()
      }
    }
    document.addEventListener('keydown', handleDialogKey)
    return () => {
      document.removeEventListener('keydown', handleDialogKey)
      artworkTriggerRef.current?.focus()
    }
  }, [activeArtwork])

  useEffect(() => {
    document.body.style.overflow = activeArtwork ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [activeArtwork])

  const selectArtwork = (index: number) => {
    const normalized = ((index % artworks.length) + artworks.length) % artworks.length
    setGalleryRotation(-normalized * galleryStep)
  }

  const openArtwork = (artwork: Artwork, trigger: HTMLButtonElement) => {
    artworkTriggerRef.current = trigger
    setActiveArtwork(artwork)
  }

  const beginGalleryDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    dragRef.current = {
      active: true,
      startX: event.clientX,
      startRotation: galleryRotation,
      moved: false,
    }
    suppressClickRef.current = false
    setIsDragging(true)
    if (event.pointerType === 'mouse' && event.target instanceof HTMLElement) {
      event.target.setPointerCapture(event.pointerId)
    }
  }

  const moveGalleryDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return
    const delta = event.clientX - dragRef.current.startX
    if (Math.abs(delta) > 5) dragRef.current.moved = true
    if (dragRef.current.moved) {
      setGalleryRotation(dragRef.current.startRotation + delta * 0.38)
    }
  }

  const endGalleryDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return
    const delta = event.clientX - dragRef.current.startX
    const nextRotation = dragRef.current.startRotation + delta * 0.38
    const moved = dragRef.current.moved
    dragRef.current.active = false
    setIsDragging(false)
    if (moved) {
      setGalleryRotation(Math.round(nextRotation / galleryStep) * galleryStep)
      suppressClickRef.current = true
    }
  }

  const handleGalleryKey = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      selectArtwork(activeIndex + 1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      selectArtwork(activeIndex - 1)
    }
  }

  const sceneClassName = (index: number) => {
    const classes = ['channel-scene', `channel-scene-${String(index + 1).padStart(2, '0')}`]
    if (activeScene === index) classes.push('is-active')
    if (sceneTransition?.from === index) classes.push('is-exiting')
    if (sceneTransition?.to === index) classes.push('is-entering')
    if (sceneTransition) classes.push(`transition-${sceneTransition.direction}`)
    return classes.join(' ')
  }

  return (
    <>
      <main id="portfolio" className="channel-app" inert={introVisible}>
        <header className="site-header">
          <a
            className="wordmark"
            href="#top"
            aria-label="Ananya, channel one"
            onClick={(event) => {
              event.preventDefault()
              navigateToScene(0)
            }}
          >
            ANANYA<span>—</span>
          </a>
          <p className="header-edition">
            CHANNEL <strong>{String(activeScene + 1).padStart(2, '0')}</strong> / 05
            <span className="header-signal"><i /> RECEIVING</span>
          </p>
          <button
            className="menu-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="primary-nav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span>{menuOpen ? 'Close' : 'Index'}</span>
            <i aria-hidden="true" />
          </button>
          <nav id="primary-nav" className={menuOpen ? 'nav open' : 'nav'} aria-label="Primary navigation">
            <a className={activeScene === 0 ? 'is-current' : ''} href="#top" aria-current={activeScene === 0 ? 'page' : undefined} onClick={(event) => { event.preventDefault(); navigateToScene(0) }}>Home <sup>01</sup></a>
            <a className={activeScene === 1 ? 'is-current' : ''} href="#work" aria-current={activeScene === 1 ? 'page' : undefined} onClick={(event) => { event.preventDefault(); navigateToScene(1) }}>Projects <sup>02</sup></a>
            <a className={activeScene === 2 ? 'is-current' : ''} href="#about" aria-current={activeScene === 2 ? 'page' : undefined} onClick={(event) => { event.preventDefault(); navigateToScene(2) }}>Human system <sup>03</sup></a>
            <a className={activeScene === 3 ? 'is-current' : ''} href="#creative" aria-current={activeScene === 3 ? 'page' : undefined} onClick={(event) => { event.preventDefault(); navigateToScene(3) }}>Creative Lab <sup>04</sup></a>
            <a className={activeScene === 4 ? 'is-current' : ''} href="#contact" aria-current={activeScene === 4 ? 'page' : undefined} onClick={(event) => { event.preventDefault(); navigateToScene(4) }}>Contact <sup>05</sup></a>
            <button className="nav-replay" type="button" onClick={() => { setMenuOpen(false); setIntroVisible(true) }}>REPLAY TRANSMISSION <span aria-hidden="true">↻</span></button>
          </nav>
        </header>

        <div className="channel-deck">
        <section
          className={sceneClassName(0)}
          data-channel="01"
          aria-label="Channel 01, home and introduction"
          aria-hidden={activeScene !== 0}
          inert={activeScene !== 0}
          tabIndex={-1}
          onTouchStart={handleSceneTouchStart}
          onTouchEnd={handleSceneTouchEnd}
        >
        <section className="hero" id="top" aria-labelledby="hero-title">
          <div className="hero-grain" aria-hidden="true" />
          <div className="hero-topline">
            <p><span className="signal-live" /> CHANNEL 01 / HOME</p>
            <p>FREQUENCY <span>98.6 MHz</span></p>
          </div>
          <div className="hero-composition">
            <div className="hero-index reveal">
              <span>FIVE TRANSMISSIONS</span>
              <span>CS / VISUAL STUDY</span>
              <span>HYDERABAD / IN</span>
            </div>
            <h1 className="hero-title" id="hero-title">
              <span className="hero-kicker">COMPUTER SCIENCE × CREATIVE ARCHIVE / 2026</span>
              <span className="hero-name" data-text="ANANYA">ANANYA</span>
              <span className="hero-subline">
                <em>between</em>
                <strong>CODE<br />&amp; IMAGE</strong>
              </span>
            </h1>
            <figure className="hero-photo-window">
              <span className="photo-window-meta"><i /> SUBJECT / 001</span>
              <div className="photo-window-screen">
                <img src={assetUrl('profile.png')} alt="Portrait of Ananya" />
                <span className="photo-corner photo-corner-a" aria-hidden="true" />
                <span className="photo-corner photo-corner-b" aria-hidden="true" />
                <span className="photo-scanline" aria-hidden="true" />
              </div>
              <figcaption><span>HYDERABAD / IN</span><span>CH.01</span></figcaption>
            </figure>
          </div>
          <div className="hero-bottomline">
            <p>A second-year BTech student exploring<br />systems, images and ideas.</p>
            <button className="hero-explore" type="button" onClick={() => navigateToScene(1)}>TUNE TO PROJECTS <Arrow /></button>
            <span className="hero-coordinate">01 / 05 <span>—</span> HOME SIGNAL</span>
          </div>
          <div className="hero-edge-rule" aria-hidden="true" />
        </section>

        </section>
        <section
          className={sceneClassName(1)}
          data-channel="02"
          aria-label="Channel 02, selected projects"
          aria-hidden={activeScene !== 1}
          inert={activeScene !== 1}
          tabIndex={-1}
          onTouchStart={handleSceneTouchStart}
          onTouchEnd={handleSceneTouchEnd}
        >
        <section className="projects" id="work">
          <div className="section-heading reveal">
            <p className="section-label"><span>01</span> Technical work</p>
            <h2>Selected<br /><em>projects</em></h2>
            <span className="heading-note">ENGINEERING / INTERACTION / CULTURE</span>
          </div>

          <article className="project project-culture reveal">
            <div className="project-meta">
              <span>01 / 02</span>
              <span>WEB / CULTURE</span>
            </div>
            <div className="project-title">
              <span className="project-serial">A—01</span>
              <h3>¡Qué<br />Cultura!</h3>
            </div>
            <div className="project-info">
              <p>An independent bilingual digital magazine exploring Hispanic cinema, music, art and popular culture.</p>
              <ul className="tags" aria-label="Technologies">
                <li>React</li><li>TypeScript</li><li>Vite</li><li>TanStack Start</li><li>Tailwind CSS</li>
              </ul>
              <div className="project-links">
                <a href="https://que-cultura-theta.vercel.app/" target="_blank" rel="noreferrer">Live site <Arrow diagonal /></a>
                <a href="https://github.com/ananyakavuridev/que-cultura" target="_blank" rel="noreferrer">GitHub <Arrow diagonal /></a>
              </div>
            </div>
            <div className="culture-plate" aria-label="Typographic visual treatment for ¡Qué Cultura!">
              <span>¡QUÉ</span>
              <strong>CULTURA</strong>
              <small>HISPANIC CULTURE / CINEMA / MUSIC / ART</small>
              <i aria-hidden="true">BILINGUAL EDITION</i>
            </div>
          </article>

          <article className="project project-quantum reveal">
            <div className="project-meta">
              <span>02 / 02</span>
              <span>EDUCATION / QUANTUM</span>
            </div>
            <div className="quantum-plate" aria-hidden="true">
              <span className="quantum-symbol">|ψ⟩</span>
              <span className="quantum-axis quantum-axis-x" />
              <span className="quantum-axis quantum-axis-y" />
              <span className="quantum-caption">STATE / BASIS / PROBABILITY</span>
              <span className="quantum-coordinate">0|1</span>
            </div>
            <div className="project-title">
              <span className="project-serial">B—02</span>
              <h3>Dirac<br />Notation</h3>
            </div>
            <div className="project-info">
              <p>An interactive educational simulator for understanding quantum mechanics through Dirac notation.</p>
              <ul className="tags" aria-label="Technologies">
                <li>HTML</li><li>CSS</li><li>JavaScript</li><li>MathJax</li>
              </ul>
              <div className="project-links">
                <a href="https://ananyakavuridev.github.io/dirac-notation-simulator/" target="_blank" rel="noreferrer">Launch simulator <Arrow diagonal /></a>
              </div>
            </div>
          </article>
        </section>

        </section>
        <section
          className={sceneClassName(2)}
          data-channel="03"
          aria-label="Channel 03, the human system and interests"
          aria-hidden={activeScene !== 2}
          inert={activeScene !== 2}
          tabIndex={-1}
          onTouchStart={handleSceneTouchStart}
          onTouchEnd={handleSceneTouchEnd}
        >
        <div className="human-channel-content">
        <section className="manifesto" id="about">
          <p className="section-label reveal"><span>03</span> The human system / signal</p>
          <div className="manifesto-copy reveal">
            <h2>I’m interested in the point where <em>logic</em> becomes <em>expression.</em></h2>
            <div className="manifesto-aside">
              <p>
                I’m Ananya, a second-year BTech student at VIT Chennai,
                from Hyderabad. I build across computer science, web
                development, AI and emerging technology—and make visual work
                along the way.
              </p>
              <p className="status"><span /> Currently exploring AI</p>
            </div>
          </div>
        </section>

        <section className="skills" id="explorations">
          <div className="skills-heading reveal">
            <p className="section-label"><span>03</span> Working language</p>
            <h2>Tools I <em>use</em></h2>
            <p>Languages and technologies I work with.</p>
            <p className="exploration-areas"><span>ALSO EXPLORING</span> AI / NEUROSCIENCE / EMERGING TECH</p>
          </div>
          <div className="skill-rail reveal" aria-label="Programming languages and technologies">
            {skills.map((skill, index) => (
              <div className="skill" key={skill}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <strong>{skill}</strong>
                <i aria-hidden="true" />
              </div>
            ))}
          </div>
        </section>
        </div>
        </section>

        <section
          className={sceneClassName(3)}
          data-channel="04"
          aria-label="Channel 04, Creative Lab exhibition"
          aria-hidden={activeScene !== 3}
          inert={activeScene !== 3}
          tabIndex={-1}
          onTouchStart={handleSceneTouchStart}
          onTouchEnd={handleSceneTouchEnd}
        >
        <section className="creative" id="creative">
          <div className="creative-heading reveal">
            <p className="section-label"><span>03</span> Exhibition / 04 works</p>
            <h2>Creative <em>Lab</em></h2>
            <p>A small archive of posters and graphic experiments.</p>
          </div>
          <div className="gallery-topline">
            <span>DRAG TO ROTATE</span>
            <span>OR USE ← →</span>
          </div>
          <div className="gallery-shell reveal">
            <div
              className={`gallery-stage${isDragging ? ' is-dragging' : ''}`}
              role="region"
              aria-label="Interactive 3D artwork exhibition. Use left and right arrow keys to navigate."
              tabIndex={0}
              onKeyDown={handleGalleryKey}
              onPointerDown={beginGalleryDrag}
              onPointerMove={moveGalleryDrag}
              onPointerUp={endGalleryDrag}
              onPointerCancel={endGalleryDrag}
            >
              <div className="gallery-atmosphere" aria-hidden="true" />
              <div
                className="gallery-wheel"
                style={{ '--gallery-rotation': `${galleryRotation}deg` } as CSSProperties}
              >
                {artworks.map((artwork, index) => (
                  <div
                    className={`exhibit-piece${activeIndex === index ? ' is-selected' : ''}`}
                    key={artwork.title}
                    style={{ '--piece-index': index } as CSSProperties}
                  >
                    <button
                      className="exhibit-frame"
                      type="button"
                      aria-pressed={activeIndex === index}
                      aria-label={`View ${artwork.title}, ${artwork.type}`}
                      onClick={(event) => {
                        if (suppressClickRef.current) {
                          suppressClickRef.current = false
                          return
                        }
                        openArtwork(artwork, event.currentTarget)
                      }}
                    >
                      <span className="frame-heading">
                        <span>ANANYA / SELECTED WORK</span>
                        <span>{artwork.title}</span>
                      </span>
                      <span className="frame-image">
                        <img src={artwork.image} alt={artwork.alt} draggable={false} />
                      </span>
                      <span className="frame-footer">
                        <span>{artwork.type}</span>
                        <span>{String(index + 1).padStart(2, '0')} / 04</span>
                      </span>
                    </button>
                  </div>
                ))}
              </div>
              <span className="gallery-crosshair" aria-hidden="true">+</span>
              <span className="gallery-axis" aria-hidden="true">X—AXIS / 360°</span>
            </div>
            <div className="gallery-controls">
              <button type="button" className="gallery-arrow" aria-label="Previous artwork" onClick={() => selectArtwork(activeIndex - 1)}>←</button>
              <p aria-live="polite">
                <span>{String(activeIndex + 1).padStart(2, '0')}</span>
                <strong>{artworks[activeIndex].title}</strong>
                <small>{artworks[activeIndex].type}</small>
              </p>
              <button type="button" className="gallery-arrow" aria-label="Next artwork" onClick={() => selectArtwork(activeIndex + 1)}>→</button>
            </div>
          </div>
          <p className="gallery-footnote reveal">FOUR ORIGINAL WORKS / ONE SMALL ROOM / DRAG OR CLICK TO EXPLORE</p>
        </section>

        </section>
        <section
          className={sceneClassName(4)}
          data-channel="05"
          aria-label="Channel 05, about and contact"
          aria-hidden={activeScene !== 4}
          inert={activeScene !== 4}
          tabIndex={-1}
          onTouchStart={handleSceneTouchStart}
          onTouchEnd={handleSceneTouchEnd}
        >
        <section className="closing" id="contact">
          <p className="section-label reveal"><span>05</span> Contact / end transmission</p>
          <h2 className="reveal">Let’s make<br /><em>something.</em></h2>
          <div className="closing-links reveal">
            <a href="https://github.com/ananyakavuridev" target="_blank" rel="noreferrer">GitHub <Arrow diagonal /></a>
            <a href="https://www.linkedin.com/in/ananya-k-282829416/" target="_blank" rel="noreferrer">LinkedIn <Arrow diagonal /></a>
          </div>
          <footer>
            <span>ANANYA © {currentYear}</span>
            <a href="#top" onClick={(event) => { event.preventDefault(); navigateToScene(0) }}>Back to channel one ↑</a>
          </footer>
        </section>
        </section>
        </div>

        <aside className="channel-controls" aria-label="Channel controls">
          <div className="channel-readout" aria-live="polite" aria-atomic="true">
            <span>CH.</span>
            <strong>{String(activeScene + 1).padStart(2, '0')}</strong>
            <i>/ 05</i>
            <small>{sceneNames[activeScene]}</small>
          </div>
          <div className="channel-progress" aria-hidden="true">
            {sceneIds.map((id, index) => <span className={activeScene === index ? 'is-current' : ''} key={id} />)}
          </div>
          <button type="button" className="channel-arrow channel-previous" aria-label="Previous channel" disabled={activeScene === 0} onClick={() => navigateToScene(activeScene - 1)}>
            <span aria-hidden="true">←</span><small>PREV</small>
          </button>
          <button type="button" className="channel-arrow channel-next" aria-label="Next channel" disabled={activeScene === sceneIds.length - 1} onClick={() => navigateToScene(activeScene + 1)}>
            <span aria-hidden="true">→</span><small>NEXT</small>
          </button>
        </aside>
      </main>

      {introVisible && (
        <div className="transmission" role="dialog" aria-modal="true" aria-label="Portfolio transmission intro">
          <div className="transmission-grain" aria-hidden="true" />
          <div className="transmission-frame">
            <div className="transmission-chrome">
              <span>INCOMING SIGNAL</span>
              <span>CH—01 / 2026</span>
            </div>
            <div className="crt-screen">
              <div className="crt-static" aria-hidden="true" />
              <div className="transmission-tear" aria-hidden="true" />
              <div className="dish-wrap"><SignalDish /></div>
              <div className="transmission-copy">
                <span className="transmission-status"><i /> SEARCHING FOR SIGNAL</span>
                <p>WELCOME TO MY<br /><strong data-text="PORTFOLIO">PORTFOLIO</strong></p>
                <span className="transmission-frequency">98.6 MHz — ANANYA / HYD</span>
                <span className="transmission-phase">SIGNAL LOCKED / READY TO TUNE</span>
              </div>
              <span className="screen-corner screen-corner-a" aria-hidden="true" />
              <span className="screen-corner screen-corner-b" aria-hidden="true" />
            </div>
            <div className="transmission-chrome transmission-chrome-bottom">
              <span>MONOCHROME SIGNAL / RECEIVING</span>
              <span className="signal-bars" aria-hidden="true"><i /><i /><i /><i /><i /></span>
            </div>
          </div>
          <button
            ref={introSkipRef}
            className="skip-intro"
            type="button"
            onClick={finishIntro}
          >
            SKIP TRANSMISSION <Arrow />
          </button>
        </div>
      )}

      {activeArtwork && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={`${activeArtwork.title} enlarged view`}>
          <button className="lightbox-backdrop" type="button" tabIndex={-1} aria-label="Close artwork" onClick={() => setActiveArtwork(null)} />
          <div className="lightbox-content">
            <button ref={lightboxCloseRef} className="lightbox-close" type="button" onClick={() => setActiveArtwork(null)}>Close ×</button>
            <img src={activeArtwork.image} alt={activeArtwork.alt} />
            <div className="lightbox-caption">
              <strong>{activeArtwork.title}</strong>
              <span>{activeArtwork.type}</span>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default App
