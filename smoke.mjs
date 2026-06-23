import { chromium } from 'playwright'

const BASE_URL = process.env.NOD_BASE_URL || 'http://127.0.0.1:8787'
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 850 } })
await page.goto(BASE_URL, { waitUntil: 'networkidle' })

const initialValidations = await page.getByRole('button', { name: 'Validations' }).count()
if (initialValidations !== 0) throw new Error('Validations visible for employee role')

await page.getByLabel('Rôle').selectOption('supervisor')
await page.getByRole('button', { name: 'Validations' }).waitFor()
const metricsVisible = await page.getByLabel('Métriques superviseur').isVisible()
if (!metricsVisible) throw new Error('Supervisor metrics not visible')

await page.getByRole('button', { name: 'Conversation' }).click()
await page.getByLabel('Message agent').fill('status stock prestige')
await page.getByRole('button', { name: 'Envoyer' }).click()
await page.getByText('NOD // analyse mock', { exact: false }).waitFor({ timeout: 10000 })

await page.setViewportSize({ width: 390, height: 844 })
await page.getByLabel('Ouvrir le menu').click()
await page.getByRole('button', { name: 'Stocks' }).waitFor()

await browser.close()
console.log(`smoke-ok: ${BASE_URL} role gating, supervisor metrics, chat streaming, mobile drawer`)
