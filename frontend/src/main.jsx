import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Waves, Layers, Mountain, Building2, Route, Trees, Plus, Minus, RotateCw,
  RotateCcw, Scan, FlaskConical, Mouse, ChevronDown } from 'lucide-react'
import { blocks, layers, width, depth, elevation, elevationColors } from './fixture.js'
import { toPlan } from './geometry.js'
import './style.css'

const icons = [Mountain, Building2, Route, Trees]
const actions = [
  ['Zoom in', Plus, scene => scene.zoom(1.25)],
  ['Zoom out', Minus, scene => scene.zoom(0.8)],
  ['Orbit left', RotateCcw, scene => scene.orbit(-Math.PI/8)],
  ['Orbit right', RotateCw, scene => scene.orbit(Math.PI/8)],
  ['Reset view', Scan, scene => scene.reset()]
]

function App() {
  const canvas = useRef(null)
  const scene = useRef(null)
  const [status,setStatus] = useState('loading')
  const [selected,setSelected] = useState(null)
  const [buildingsVisible,setBuildingsVisible] = useState(true)
  const [terrainVisible,setTerrainVisible] = useState(true)
  const ready = status === 'ready'
  const centre = selected===null ? null : toPlan({width,depth},blocks[selected][0],0,blocks[selected][1])
  const [open,setOpen] = useState(window.innerWidth > 760)
  useEffect(() => {
    let active = true
    const element = canvas.current
    const lost = () => setStatus('error')
    element.addEventListener('webglcontextlost',lost)
    import('./scene.js').then(({createScene}) => {
      if (!active) return
      scene.current = createScene(canvas.current,setSelected)
      setStatus('ready')
    }).catch(error => {
      console.error(error)
      if (active) setStatus('error')
    })
    return () => {
      active = false
      element.removeEventListener('webglcontextlost',lost)
      scene.current?.dispose()
    }
  }, [])

  return <>
    <header>
      <strong><Waves size={30}/> FloodTwin <small>IITR</small></strong>
      <span className="badge"><FlaskConical size={15}/> Synthetic example</span>
    </header>
    <main>
      <aside className={open ? 'expanded' : ''}>
        <button className="heading" aria-expanded={open} onClick={() => setOpen(!open)}>
          <Layers size={19}/> Scene layers <ChevronDown size={17}/>
        </button>
        {open && <section>
          {layers.map((name,i) => {
            const Icon = icons[i]
            return <label key={name}>
              <Icon size={19}/>{name}
              <input type="checkbox" defaultChecked={scene.current?.isVisible(name) ?? true}
                disabled={status !== 'ready'}
                onChange={e => {
                  scene.current.visible(name,e.target.checked)
                  if (name==='Buildings') setBuildingsVisible(e.target.checked)
                  if (name==='Terrain') setTerrainVisible(e.target.checked)
                }}/>
            </label>
          })}
          {terrainVisible && <div className="elevation">
            Synthetic elevation
            <div style={{background:'linear-gradient(to right,'+elevationColors.join(',')+')'}}/>
            <div><span>0 m</span><span>6 m</span><span>12 m</span></div>
          </div>}
          <select aria-label="Inspect building" disabled={!ready || !buildingsVisible}
            value={selected ?? ''} onChange={e => {
              scene.current.select(e.target.value==='' ? null : Number(e.target.value))
              if (window.innerWidth<=760) setOpen(false)
            }}>
            <option value="">Inspect a building</option>
            {blocks.map((_,i) => <option key={i} value={i}>Building {i+1}</option>)}
          </select>
          <p>Illustrative geometry in local metres. No surveyed data or simulation results.</p>
        </section>}
      </aside>
      <article>
        <canvas tabIndex={0} ref={canvas} aria-label="Synthetic 3D scene. Use arrow keys to pan."
          onKeyDown={e => { if (e.key==='Escape') scene.current?.select(null) }}
        />
        {ready && <div className="views">
          <button onClick={() => scene.current.preset(false)}>3D view</button>
          <button onClick={() => scene.current.preset(true)}>Top view</button>
        </div>}
        {ready && selected!==null && <div className="details" aria-live="polite">
          <b>Building {selected+1} · Synthetic</b>
          <span>Footprint {blocks[selected][2]} × {blocks[selected][3]} m · Walls {blocks[selected][4]} m</span>
          <span>Centre from SW · {centre[0]} m east · {centre[1]} m north</span>
          <span>Ground elevation · {elevation(blocks[selected][0],blocks[selected][1])} m</span>
          <button aria-label="Clear selection" onClick={() => scene.current.select(null)}>×</button>
        </div>}
        {status !== 'ready' && <div role="status">{status === 'loading' ? 'Loading scene…' :
          '3D view unavailable. Enable WebGL 2 or try another browser, then reload.'}</div>}
        <nav aria-label="Camera">
          {actions.map(([name,Icon,run]) =>
            <button key={name} title={name} aria-label={name} disabled={status !== 'ready'}
              onClick={() => run(scene.current)}><Icon size={20}/></button>)}
        </nav>
      </article>
    </main>
    <footer><Mouse size={16}/> Drag to orbit · Right-drag or use arrow keys to pan · Scroll to zoom</footer>
  </>
}
createRoot(document.getElementById('root')).render(<App/>)
