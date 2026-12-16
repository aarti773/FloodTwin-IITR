import test from 'node:test'
import assert from 'node:assert/strict'
import {blocks, roads, makeTrees} from '../src/fixture.js'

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
