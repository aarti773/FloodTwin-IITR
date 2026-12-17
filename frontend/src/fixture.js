import site from './site.json' with { type: 'json' }
import { loadGeometry } from './geometry.js'

export const layers = ['Terrain', 'Buildings', 'Roads', 'Trees']

export const { width, depth, blocks, roads } = loadGeometry(site)

// Invented terraces. Keep building rows level and put slopes in the gaps.
function ramp(value, start, end) {
  const t = Math.max(0,Math.min(1,(value-start)/(end-start)))
  return t*t*(3-2*t)
}

export function elevation(x,z) {
  return 3*(1-ramp(x,-60,-40)) + 2*(1-ramp(x,33,55))
    + 4*(1-ramp(z,-15,15)) + 2*(1-ramp(z,-94,-66))
    + (1-ramp(z,70,95))
}

export const elevationColors = ['#579d89','#adca84','#ecd48b']

export function makeTrees() {
  const trees = []
  for (let x = -138; x <= 138; x += 9) {
    for (const z of [-88,-11,11,88]) {
      if (z === -11 && blocks.some(([cx,cz,,depth]) =>
        Math.abs(x-cx)<5 && Math.abs(z-(cz+depth/2))<12)) continue
      if (Math.abs(z) === 11 && Math.abs(Math.abs(x)-130) < 7) continue
      if (Math.abs(Math.abs(x)-49) > 8 && Math.abs(x)>6) trees.push([x,z])
    }
  }
  for (const x of [-121,-58,58,121]) {
    for (let z = -65; z <= 65; z += 10) {
      if (Math.abs(z)>15) trees.push([x,z])
    }
  }
  return trees
}
