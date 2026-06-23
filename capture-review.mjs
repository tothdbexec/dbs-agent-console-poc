import { chromium } from 'playwright'

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
await page.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle' })
await page.screenshot({ path: 'review-employee.png', fullPage: true })

await page.getByLabel('Rôle').selectOption('supervisor')
await page.getByRole('button', { name: 'Validations' }).waitFor()
await page.screenshot({ path: 'review-supervisor.png', fullPage: true })

await page.getByRole('button', { name: 'Conversation' }).click()
await page.getByLabel('Message agent').fill('Peux-tu analyser le stock Cuvée Prestige ?')
await page.getByRole('button', { name: 'Envoyer' }).click()
await page.getByText('Analyse mock DBS', { exact: false }).waitFor({ timeout: 10000 })
await page.screenshot({ path: 'review-chat-action.png', fullPage: true })

await page.setViewportSize({ width: 390, height: 844 })
await page.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle' })
await page.screenshot({ path: 'review-mobile.png', fullPage: true })

await browser.close()
console.log('review-captures-ok')
