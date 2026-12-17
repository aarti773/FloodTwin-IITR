import test from 'node:test'
import assert from 'node:assert/strict'
import {blocks, roads, makeTrees} from '../src/fixture.js'
import {addBuilding, hipRoof} from '../src/buildings.js'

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
