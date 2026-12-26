import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

/** L'intro se termine en quelques secondes et libère le défilement */
async function open (page: Page) {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/')
  await expect(page.locator('html')).not.toHaveClass(/is-intro/, { timeout: 15_000 })
  return errors
}

const scrollTo = (page: Page, ratio: number) =>
  page.evaluate(ratio => window.scrollTo(0, (document.documentElement.scrollHeight - window.innerHeight) * ratio), ratio)

test('la page défile du logo au contact', async ({ page }) => {
  const errors = await open(page)
  await expect(page.locator('.hero')).toHaveCSS('opacity', '1')
  await expect(page.locator('.pagination').first()).not.toHaveClass(/is-visible/)

  await scrollTo(page, 0.2)
  await expect(page.locator('.pagination').first()).toHaveClass(/is-visible/)
  await expect(page.locator('.photo--intro')).toBeInViewport()

  await scrollTo(page, 1)
  await expect(page.getByRole('heading', { name: /Vous voulez nous/ })).toBeInViewport()
  await expect(page.getByRole('link', { name: 'hello@sanstete.com' })).toHaveAttribute('href', 'mailto:hello@sanstete.com')
  expect(errors).toEqual([])
})

test('la molette fait avancer le parcours', async ({ page, isMobile }) => {
  test.skip(isMobile, 'pas de molette')
  await open(page)
  await page.mouse.move(700, 400)
  await page.mouse.wheel(0, 900)
  await expect(page.locator('.photo--intro')).toBeInViewport()
})

test('au clavier, chaque projet est amené à l’écran', async ({ page, isMobile }) => {
  test.skip(isMobile, 'pas de clavier')
  await open(page)
  const links = page.locator('.project a')
  for (let i = 0; i < await links.count(); i++) {
    await page.keyboard.press('Tab')
    await expect(links.nth(i)).toBeFocused()
    // Le projet affiché est le seul à recevoir les clics
    await expect(links.nth(i)).toHaveCSS('pointer-events', 'auto')
  }
  await page.keyboard.press('Tab')
  await expect(page.locator('.contact__link a')).toBeInViewport()
})

test('changer la taille de la fenêtre garde la position', async ({ page, isMobile }) => {
  test.skip(isMobile, 'fenêtre fixe')
  const errors = await open(page)
  await scrollTo(page, 1)
  await expect(page.locator('.contact__title')).toBeInViewport()
  await page.setViewportSize({ width: 600, height: 900 })
  await expect(page.locator('.contact__title')).toBeInViewport()
  await page.setViewportSize({ width: 1440, height: 900 })
  await expect(page.locator('.contact__title')).toBeInViewport()
  expect(errors).toEqual([])
})

test('le glitch d’un lien disparaît quand la souris le quitte', async ({ page, isMobile }) => {
  test.skip(isMobile, 'pas de survol')
  await open(page)
  await scrollTo(page, 1)
  const link = page.locator('.contact__link a')
  await expect(link).toBeInViewport()
  const visible = () => link.locator('.glitch__fx').evaluateAll(layers => layers.filter(layer => getComputedStyle(layer).opacity !== '0').length)
  await link.hover()
  await expect.poll(visible, { intervals: [20] }).toBeGreaterThan(0)
  await page.mouse.move(5, 5)
  // Laisse passer plusieurs images : le calque ne doit pas rester figé
  await page.waitForTimeout(300)
  expect(await visible()).toBe(0)
})

test('les canaux de la grande photo s’alignent quand elle arrive à sa place', async ({ page }) => {
  await open(page)
  const channels = page.locator('.photo--intro .photo__channels')
  const shift = () => channels.locator('.photo__channel--blue').evaluate(layer => new DOMMatrix(getComputedStyle(layer).transform).e)
  const height = page.viewportSize()!.height
  // Début de l'arrivée, puis photo en place, puis retour en arrière
  await page.evaluate(y => window.scrollTo(0, y), height * 0.6)
  await expect(channels).toHaveCSS('visibility', 'visible')
  await expect.poll(shift).toBeGreaterThan(2)
  await page.evaluate(y => window.scrollTo(0, y), height)
  await expect(channels).toHaveCSS('visibility', 'hidden')
  await page.evaluate(y => window.scrollTo(0, y), height * 0.6)
  await expect(channels).toHaveCSS('visibility', 'visible')
})
