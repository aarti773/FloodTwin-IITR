import { BoxGeometry, Color, Float32BufferAttribute, Mesh, MeshStandardMaterial } from 'three'
import { elevation, elevationColors } from './fixture.js'

// Sample the same height function for the ground, kerbs, asphalt and markings.
export function surface(group, x,z,w,d, bottom,top, color) {
  const geometry = new BoxGeometry(w,top-bottom,d,Math.ceil(w),1,Math.ceil(d))
  const positions = geometry.attributes.position
  const colors = []
  const palette = elevationColors.map(value => new Color(value))
  const tint = new Color()
  for (let i=0; i<positions.count; i++) {
    const level = elevation(x+positions.getX(i),z+positions.getZ(i))
    const upper = positions.getY(i)>0
    positions.setY(i,upper ? top+level : bottom+(color ? level : 0))
    if (!color) {
      const t = level/6
      const stop = t<1 ? 0 : 1
      tint.lerpColors(palette[stop],palette[stop+1],t-stop)
      if (!upper) tint.multiplyScalar(0.38)
      colors.push(tint.r,tint.g,tint.b)
    }
  }
  if (!color) geometry.setAttribute('color',new Float32BufferAttribute(colors,3))
  geometry.computeVertexNormals()
  const mesh = new Mesh(geometry,new MeshStandardMaterial({color:color ?? 'white',vertexColors:!color}))
  mesh.position.set(x,0,z)
  mesh.receiveShadow = true
  group.add(mesh)
}
