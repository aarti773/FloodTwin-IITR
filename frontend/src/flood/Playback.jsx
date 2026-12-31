import React, { useEffect, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { bands, cellText, changeBands, depthBand, differenceFrame, preview, compareDepths } from './depths.js'

const [a,b] = preview.scenarios
const maps = [...preview.scenarios, {
  id:'difference', name:'Depth difference (B − A)',
  frames:a.frames.map((frame,i) => differenceFrame(frame,b.frames[i]))
}]

function Comparison({step,scenario}) {
  const [a,b] = preview.scenarios.map(s => s.frames[step].depths)
  const {stats,wetAreaChange} = compareDepths(a,b,preview.cellM)
  const total = preview.cells.length * preview.cellM ** 2
  return <table className="comparison">
    <caption>Depth comparison · {preview.scenarios[0].frames[step].minute} min</caption>
    <thead><tr><th scope="col">Example</th><th scope="col">Wet area</th><th scope="col">Max depth</th></tr></thead>
    <tbody>{stats.map(({wetArea,maxCm,coverage},i) =>
      <tr key={preview.scenarios[i].id} className={scenario===i ? 'active' : ''}>
        <th scope="row">{preview.scenarios[i].name.replace('Synthetic example ','')}{scenario===i && ' · Map'}</th>
        <td style={{'--share':100*wetArea/total+'%'}}>{coverage ? wetArea+' m²' : '—'}</td>
        <td>{coverage ? maxCm+' cm' : '—'}</td>
      </tr>
    )}</tbody>
    <tfoot><tr><td colSpan="3">{wetAreaChange === null ? 'No shared readings' :
      <>Wet area (B − A) <b>{wetAreaChange > 0 && '+'}{wetAreaChange} m²</b>
        {' · '}Shared {stats[0].coverage}/{total} m²</>}</td></tr></tfoot>
  </table>
}

export default function Playback({scene, inspecting}) {
  const [scenario,setScenario] = useState(0)
  const [step,setStep] = useState(preview.scenarios[0].frames.length-1)
  const [playing,setPlaying] = useState(false)
  const [numbers,setNumbers] = useState(false)
  const [compare,setCompare] = useState(false)
  const {frames,name} = maps[scenario]
  const frame = frames[step]
  const legend = frame.difference ? changeBands : bands
  const end = step===frames.length-1

  useEffect(() => {
    scene.showFrame(frame,numbers)
  },[scene,frame,numbers])

  useEffect(() => {
    if (!playing) return
    if (inspecting || end) {
      setPlaying(false)
      return
    }
    const timer = setTimeout(() => setStep(step+1),1500)
    return () => clearTimeout(timer)
  },[playing,inspecting,end,step])

  if (inspecting) return null
  const Icon = playing ? Pause : end ? RotateCcw : Play
  return <section className="depth-key" aria-label="Synthetic depth playback">
    <div className="scenario">
      <select aria-label="Flood scenario" value={scenario} onChange={e => {
        setPlaying(false)
        setScenario(Number(e.target.value))
      }}>
        {maps.map(({id,name},i) => <option key={id} value={i}>{name}</option>)}
      </select>
      <output>{frame.minute} min</output>
    </div>
    <div className="timeline">
      <button onClick={() => {
        if (end) setStep(0)
        setPlaying(!playing)
      }}><Icon size={15}/>{playing ? 'Pause' : end ? 'Replay' : 'Play'}</button>
      <input type="range" min="0" max={frames.length-1} value={step}
        aria-label="Elapsed time" aria-valuetext={frame.minute+' minutes'}
        onChange={e => {
          setPlaying(false)
          setStep(e.target.valueAsNumber)
        }}/>
    </div>
    <div className="depth-tools">
      <button aria-pressed={numbers} onClick={() => setNumbers(!numbers)}>Cell values</button>
      <button aria-expanded={compare} onClick={() => setCompare(!compare)}>Compare A &amp; B</button>
    </div>
    {numbers && <table className="sr-only">
      <caption>{name} at {frame.minute} minutes. Depth in centimetres, north to south, west to east.</caption>
      <tbody>{Array.from({length:preview.rows},(_,row) => {
        const start = (preview.rows-1-row)*preview.columns
        return <tr key={row}>{frame.depths.slice(start,start+preview.columns).map((d,col) =>
          <td key={col}>{d===null ? 'No data' : cellText(d,frame.difference)}</td>
        )}</tr>
      })}</tbody>
    </table>}
    {compare && <Comparison step={step} scenario={scenario}/>}
    <div className="bands"><b>cm</b>{[...legend,depthBand(null)].map(band =>
      <span key={band.label}><i style={{background:band.color}}/>{band.label}</span>
    )}</div>
    {!compare && <span>5 m cells · Dash or outside grid = no data</span>}
    <small>{preview.label}</small>
  </section>
}
