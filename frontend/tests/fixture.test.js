import test from 'node:test'
import assert from 'node:assert/strict'
import {blocks, roads, makeTrees, elevation} from '../src/fixture.js'
import { Group } from 'three'
import { surface } from '../src/terrain.js'
import {addBuilding, hipRoof} from '../src/buildings.js'

test('synthetic terraces span 0–12 metres and support level foundations', () => {
  assert.equal(elevation(-145,-95),12)
  assert.equal(elevation(145,95),0)
  for (const [x,z,w,d] of blocks) {
    for (const dx of [-1,1]) {
      for (const dz of [-1,1]) {
        assert.equal(elevation(x+dx*(w/2+1),z+dz*(d/2+1)),elevation(x,z))
      }
    }
  }
  for (const [x,z] of makeTrees()) assert.ok(elevation(x,z)>=0 && elevation(x,z)<=12)
})

test('road vertices follow the ground with a 28 cm surface offset', () => {
  const group = new Group()
  for (const [x,z,w,d] of roads) {
    surface(group,x,z,w,d,0.08,0.28,'#667378')
    const mesh = group.children.at(-1)
    const p = mesh.geometry.attributes.position
    for (let i=0; i<p.count; i++) {
      const height = elevation(x+p.getX(i),z+p.getZ(i))
      const offset = mesh.geometry.attributes.normal.getY(i)>0 ? 0.28 : 0.08
      if (Math.abs(mesh.geometry.attributes.normal.getY(i))>0.9) {
        assert.ok(Math.abs(p.getY(i)-height-offset)<0.00001)
      }
    }
    mesh.geometry.dispose()
    mesh.material.dispose()
  }
})

test('building details stay above ground and entrances clear neighbouring walls', () => {
  const roof = hipRoof()
  for (const block of blocks) {
    const [x,z,,depth] = block
    for (const other of blocks) {
      if (block === other) continue
      const [cx,cz,w,d] = other
      assert.ok(Math.abs(x-cx)>=w/2+3.5 || Math.abs(z+depth/2+1-cz)>=d/2+1.25)
    }
    addBuilding((layer,color,cx,y,cz,w,h,d,geometry) => {
      assert.equal(layer,'Buildings')
      assert.ok([cx,y,cz,w,h,d].every(Number.isFinite))
      assert.ok(w>0 && h>0 && d>0)
      assert.ok(geometry===roof ? y>=block[4] : y>=h/2)
    },roof,block)
  }
  roof.dispose()
})

test('trees are repeatable and clear of buildings and roads', () => {
  const trees = makeTrees()
  assert.deepEqual(trees, makeTrees())
  for (const [x,z] of trees) {
    for (const [cx,cz,w,d] of [...blocks,...roads]) {
      assert.ok(Math.abs(x-cx)>w/2 || Math.abs(z-cz)>d/2)
    }
  }
})

test('building footprints fit inside the 290 by 190 metre base', () => {
  for (const [x,z,w,d,h] of blocks) {
    assert.ok(h>0 && Math.abs(x)+w/2<=145 && Math.abs(z)+d/2<=95)
  }
})
