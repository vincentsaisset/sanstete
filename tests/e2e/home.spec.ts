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

test('la grande photo arrive en WebGL sans erreur', async ({ page }) => {
  const errors = await open(page)
  const photo = page.locator('.photo--intro')
  await expect(photo.locator('canvas')).toHaveClass(/is-ready/)
  await page.evaluate(() => window.scrollTo(0, window.innerHeight * 0.6))
  await expect(photo).toBeInViewport()
  expect(errors).toEqual([])
})

test('les lignes des paragraphes se resserrent en montant', async ({ page, isMobile }) => {
  test.skip(isMobile, 'effet réservé au grand écran')
  await open(page)
  const last = page.locator('.intro .slow .line').last()
  const offset = () => last.evaluate(line => new DOMMatrix(getComputedStyle(line).transform).m42)
  expect(await offset()).toBeGreaterThan(50)
  // Fin de la section : le texte est au-dessus du milieu de l'écran
  await page.evaluate(() => window.scrollTo(0, window.innerHeight * 2.6))
  await expect.poll(offset).toBe(0)
})

test('le bord du panneau noir penche selon la souris, au centre de l\'écran', async ({ page, isMobile }) => {
  test.skip(isMobile, 'pas de souris')
  await open(page)
  // Écart de hauteur entre les deux bouts du bord, à mi-transition
  const slope = () => page.locator('.panel').evaluate((panel) => {
    const [left, right] = panel.style.clipPath.match(/-?[\d.]+(?=px[,)])/g)!.map(Number)
    return left! - right!
  })
  await page.evaluate(() => window.scrollTo(0, window.innerHeight / 4))
  await page.mouse.move(page.viewportSize()!.width - 1, 300)
  await expect.poll(slope).toBeGreaterThan(40)
  await page.mouse.move(0, 300)
  await expect.poll(slope).toBeLessThan(-40)

  // Presque plat près du haut de l'écran
  await page.evaluate(() => window.scrollTo(0, window.innerHeight * 0.49))
  await expect.poll(async () => Math.abs(await slope())).toBeLessThan(10)

  // Dans l'autre sens quand le panneau sort : le bord du bas est donné de droite à gauche
  await page.evaluate(() => {
    const contact = document.querySelector<HTMLElement>('[data-section="contact"]')!.offsetHeight
    const max = document.documentElement.scrollHeight - window.innerHeight
    window.scrollTo(0, max - (contact - window.innerHeight / 2) / 2)
  })
  await expect.poll(() => page.locator('.panel').evaluate((panel) => {
    const [, , right, left] = panel.style.clipPath.match(/-?[\d.]+(?=px[,)])/g)!.map(Number)
    return left! - right!
  })).toBeGreaterThan(40)
})
