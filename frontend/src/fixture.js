// Local metres, centred on the slab. X east, Y up, negative Z north.
export const layers = ['Terrain', 'Buildings', 'Roads', 'Trees']

// Centre X/Z, width, depth, height
export const blocks = [
  [-91,-53,48,18,14], [-106,-32,18,24,10], [-70,-31,15,21,10],
  [-7,-52,59,19,19], [-28,-31,17,23,14], [14,-31,17,23,14],
  [88,-55,48,17,12], [87,-28,36,15,9],
  [-95,28,38,17,10], [-92,58,44,16,13],
  [-19,42,19,47,10], [17,43,19,47,10],
  [89,37,52,22,16], [104,58,19,20,12]
]

export const roads = [
  [0,0,290,12], [-49,0,9,190], [49,0,9,190],
  [0,-77,260,7], [0,77,260,7], [-130,0,7,158], [130,0,7,158]
]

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
