import { chromium, expect } from '@playwright/test'

const browser = await chromium.launch({channel:'msedge'})
try {
  const page = await browser.newPage({viewport:{width:1100,height:700}})
  page.on('pageerror',console.error)
  page.on('console',msg => { if (msg.type()==='error') console.error(msg.text()) })
  await page.goto('http://127.0.0.1:5173/')
  const canvas = page.locator('canvas')
  await expect(page.getByRole('button',{name:'Zoom in'})).toBeEnabled({timeout:15000})
  const snapshot = async () => {
    await page.mouse.move(0,0)
    return canvas.screenshot()
  }
  const start = await snapshot()
  for (const layer of ['Terrain','Buildings','Roads','Trees']) {
    const toggle = page.getByRole('checkbox',{name:layer})
    await toggle.click()
    expect((await snapshot()).equals(start)).toBe(false)
    await toggle.click()
    expect((await snapshot()).equals(start)).toBe(true)
  }
  for (const name of ['Zoom in','Zoom out','Orbit left','Orbit right']) {
    await page.getByRole('button',{name}).click()
    expect((await snapshot()).equals(start)).toBe(false)
    await page.getByRole('button',{name:'Reset view'}).click()
    expect((await snapshot()).equals(start)).toBe(true)
  }
  await canvas.press('ArrowRight')
  await canvas.evaluate(el => el.blur())
  expect((await snapshot()).equals(start)).toBe(false)
  await page.getByText('Top view').click()
  await page.waitForTimeout(550)
  const bounds = await canvas.boundingBox()
  // Top view spans 395 local metres at this viewport. Pick the central hall.
  await canvas.click({position:{x:bounds.width/2,y:bounds.height/2-52*bounds.width/395}})
  const picker = page.getByLabel('Inspect building')
  await expect(picker).toHaveValue('3')
  await expect(page.getByText('Building 4 · Synthetic')).toBeVisible()
  await page.getByRole('checkbox',{name:'Buildings'}).click()
  await expect(picker).toBeDisabled()
  await expect(picker).toHaveValue('')
  await page.getByRole('checkbox',{name:'Buildings'}).click()
  await picker.selectOption('0')
  await expect(page.getByText('Building 1 · Synthetic')).toBeVisible()
  await page.getByLabel('Clear selection').click()
  await page.getByText('3D view').click()
  await page.waitForTimeout(550)
  expect((await snapshot()).equals(start)).toBe(true)
  await page.setViewportSize({width:375,height:740})
  await page.reload()
  await expect(page.getByRole('button',{name:'Zoom in'})).toBeEnabled()
  await page.getByText('Scene layers').click()
  await expect(page.getByRole('checkbox',{name:'Buildings'})).toBeInViewport()
  await picker.selectOption('13')
  await expect(page.getByText('Building 14 · Synthetic')).toBeInViewport()
  await page.getByLabel('Clear selection').click()
  expect(await page.evaluate(() => document.body.scrollWidth)).toBe(375)
  await canvas.evaluate(el => el.dispatchEvent(new Event('webglcontextlost')))
  await expect(page.getByRole('status')).toContainText('3D view unavailable')
  console.log('Layer rendering, camera, keyboard pan and mobile layout passed.')
} finally {
  await browser.close()
}
