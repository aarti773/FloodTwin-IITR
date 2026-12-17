import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { blocks, roads, makeTrees, layers } from './fixture.js'
import { addBuilding, hipRoof } from './buildings.js'

function populate(scene) {
  const groups = Object.fromEntries(layers.map(name => [name, new T.Group()]))
  scene.add(...Object.values(groups))
  const cube = new T.BoxGeometry()
  const crown = new T.IcosahedronGeometry(1, 1)
  const batches = new Map()
  let buildingId

  function shape(layer, color, x,y,z, w,h,d, geometry = cube) {
    const key = layer + color
    if (!batches.has(key)) batches.set(key, { layer, color, geometry, matrices: [], ids: [] })
    if (layer === 'Buildings') batches.get(key).ids.push(buildingId)
    batches.get(key).matrices.push(new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z))
  }

  shape('Terrain', '#879d85', 0,-4,0, 290,7,190)
  shape('Terrain', '#acc88d', 0,-0.5,0, 290,1,190)
  for (const [x,z,w,d] of roads) {
    shape('Roads', '#ece7d7', x,0.08,z, w+3,0.16,d+3)
    shape('Roads', '#667378', x,0.18,z, w,0.2,d)
  }
  for (let x=-140; x<143; x+=8) {
    if (Math.abs(Math.abs(x)-49)>6) shape('Roads','#fff3cf',x,0.31,0,4,0.08,0.4)
  }
  const roof = hipRoof()
  blocks.forEach((block,index) => {
    buildingId = index
    addBuilding(shape,roof,block)
  })
  makeTrees().forEach(([x,z],i) => {
    const size = 2.3 + (i*7%11)/10
    shape('Trees','#695540',x,2,z,0.8,4,0.8)
    shape('Trees',['#428065','#65934e','#34745d'][i%3],x,5,z,size,size*1.35,size,crown)
  })
  for (const {layer,geometry,color,matrices,ids} of batches.values()) {
    const mesh = new T.InstancedMesh(geometry,new T.MeshStandardMaterial({color,flatShading:true}),matrices.length)
    mesh.userData.ids = ids
    matrices.forEach((matrix,i) => mesh.setMatrixAt(i,matrix))
    mesh.castShadow = mesh.receiveShadow = true
    groups[layer].add(mesh)
  }
  return groups
}

export function createScene(canvas,onSelect) {
  const renderer = new T.WebGLRenderer({canvas,antialias:true,alpha:true})
  renderer.setPixelRatio(Math.min(devicePixelRatio,2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const scene = new T.Scene()
  const groups = populate(scene)
  const sun = new T.DirectionalLight(0xffedd3,2.45)
  sun.position.set(-135,155,95)
  sun.castShadow = true
  Object.assign(sun.shadow.camera,{left:-190,right:190,top:190,bottom:-190})
  sun.shadow.mapSize.set(2048,2048)
  sun.shadow.normalBias = 0.08
  sun.shadow.radius = 2
  scene.add(sun,new T.HemisphereLight(0xe3f4ff,0xffebcf,1.7))

  const camera = new T.OrthographicCamera(-1,1,1,-1,1,1500)
  camera.position.set(195,260,350)
  const controls = new OrbitControls(camera,canvas)
  controls.maxPolarAngle = Math.PI*0.47
  controls.minZoom = 0.6
  controls.maxZoom = 6
  const draw = () => renderer.render(scene,camera)
  controls.addEventListener('change',draw)
  controls.listenToKeyEvents(canvas)
  const ray = new T.Raycaster()
  const normal = new T.Color(1,1,1)
  const highlight = new T.Color(0.08,1.7,2.6)
  function select(id) {
    for (const mesh of groups.Buildings.children) {
      mesh.userData.ids.forEach((owner,i) => mesh.setColorAt(i,owner===id ? highlight : normal))
      mesh.instanceColor.needsUpdate = true
    }
    onSelect(id)
    draw()
  }
  const listeners = new AbortController()
  const options = {signal:listeners.signal}
  let tap
  canvas.addEventListener('pointerdown',e => {
    tap = e.isPrimary && e.button===0 ? e : null
  },options)
  canvas.addEventListener('pointerup',e => {
    if (tap?.pointerId!==e.pointerId || !groups.Buildings.visible) return
    if (Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)>5) return
    const rect = canvas.getBoundingClientRect()
    ray.setFromCamera(new T.Vector2(
      2*(e.clientX-rect.left)/rect.width-1,
      1-2*(e.clientY-rect.top)/rect.height
    ),camera)
    const hit = ray.intersectObjects(groups.Buildings.children)[0]
    select(hit ? hit.object.userData.ids[hit.instanceId] : null)
  },options)

  let frame
  const stop = () => cancelAnimationFrame(frame)
  controls.addEventListener('start',stop)
  canvas.addEventListener('keydown',stop,options)
  function preset(top) {
    stop()
    const start = performance.now()
    const from = camera.position.clone()
    const target = controls.target.clone()
    const zoom = camera.zoom
    const end = top ? new T.Vector3(0,480,0.01) : controls.position0
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    function animate(now) {
      const t = reduced ? 1 : T.MathUtils.smoothstep(now-start,0,420)
      controls.target.copy(target).multiplyScalar(1-t)
      camera.position.lerpVectors(from,end,t)
      camera.zoom = T.MathUtils.lerp(zoom,1,t)
      camera.updateProjectionMatrix()
      controls.update()
      draw()
      if (t<1) frame = requestAnimationFrame(animate)
    }
    animate(start)
  }
  const observer = new ResizeObserver(() => {
    const {clientWidth:w,clientHeight:h} = canvas
    if (!w || !h) return
    const scale = Math.max(395/w,245/h)/2
    Object.assign(camera,{left:-w*scale,right:w*scale,top:h*scale,bottom:-h*scale})
    camera.updateProjectionMatrix()
    renderer.setSize(w,h,false)
    draw()
  })
  observer.observe(canvas)
  return {
    isVisible(name) { return groups[name].visible },
    select, preset,
    visible(name,value) {
      groups[name].visible = value
      if (name==='Buildings' && !value) select(null)
      else draw()
    },
    reset() { stop(); controls.reset(); draw() },
    zoom(factor) {
      stop()
      camera.zoom = T.MathUtils.clamp(camera.zoom*factor,controls.minZoom,controls.maxZoom)
      camera.updateProjectionMatrix()
      draw()
    },
    orbit(angle) {
      stop()
      camera.position.sub(controls.target).applyAxisAngle(camera.up,angle).add(controls.target)
      controls.update()
    },
    dispose() {
      stop()
      listeners.abort()
      observer.disconnect()
      controls.dispose()
      scene.traverse(object => {
        if (!object.isMesh) return
        object.geometry.dispose()
        object.material.dispose()
        object.dispose()
      })
      sun.shadow.dispose()
      renderer.dispose()
    }
  }
}
