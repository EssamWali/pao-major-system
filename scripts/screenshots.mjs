/**
 * README screenshots. Renders the app under headless Chrome with a synthetic
 * PAO System seeded into localStorage before load, and writes a light and a
 * dark shot of each screen to docs/img/. No real data is involved.
 *
 *   npm run dev -- --port 5201                 # in another terminal
 *   npm install --no-save playwright@1.63.0    # once; does not touch package.json
 *   node scripts/screenshots.mjs
 *
 * Uses the machine's Chrome rather than a downloaded browser (channel: 'chrome').
 * Math.random is replaced with a seeded generator inside the page so the Drill
 * asks about the same peg every run.
 */
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const BASE = process.env.BASE ?? 'http://localhost:5201/'
const OUT = fileURLToPath(new URL('../docs/img/', import.meta.url))
mkdirSync(OUT, { recursive: true })

// ---------- deterministic data ----------
const STORAGE_KEY = 'pao-major-system'

let s = 20260907
const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32 }

// 55 complete pegs, 00 to 54, loosely following the Major System consonants.
const PEGS = [
  ['Zeus', 'sizzles', 'sausage'], ['Steve Jobs', 'sits on', 'seat'], ['Santa Claus', 'snows on', 'sun'],
  ['Uncle Sam', 'sums up', 'samosa'], ['Sherlock Holmes', 'soars over', 'saw'], ['Salvador Dali', 'sails', 'salad'],
  ['Sacha Baron Cohen', 'searches', 'sash'], ['Zac Efron', 'soaks', 'sock'], ['Sofia Vergara', 'surfs', 'sofa'],
  ['Spider-Man', 'spits at', 'soap'], ['Taz', 'tosses', 'dice'], ['Tintin', 'tattoos', 'teddy bear'],
  ['Tony Stark', 'tans', 'tuna'], ['Tom Cruise', 'tames', 'tomato'], ['Thor', 'tears up', 'tire'],
  ['Dalai Lama', 'dials', 'towel'], ['DJ Khaled', 'teaches', 'dish'], ['Dick Tracy', 'tickles', 'duck'],
  ['Dave Chappelle', 'dives into', 'TV'], ['Tupac', 'taps', 'bathtub'], ['Nas', 'nurses', 'nose'],
  ['Nadia Comaneci', 'knits', 'net'], ['Nanny McPhee', 'nannies', 'onion'], ['Nemo', 'names', 'gnome'],
  ['Nero', 'narrates', 'Nerf gun'], ['Nelson Mandela', 'kneels on', 'nail'], ['Nacho Libre', 'nudges', 'nacho'],
  ['Nikola Tesla', 'knocks', 'Nike shoe'], ['Neve Campbell', 'knifes', 'knife'], ['Napoleon', 'naps on', 'doorknob'],
  ['Moses', 'misses', 'mouse'], ['Mad Hatter', 'mutes', 'doormat'], ['Mona Lisa', 'moans at', 'moon'],
  ['Mia Hamm', 'mimes', 'memo'], ['Mario', 'marries', 'mirror'], ['Mulan', 'mails', 'mallet'],
  ['Michael Jordan', 'mashes', 'match'], ['Mickey Mouse', 'mocks', 'mug'], ['Mufasa', 'moves', 'muffin'],
  ['Mr Bean', 'mops', 'map'], ['Ross Geller', 'races', 'rose'], ['Rod Stewart', 'writes on', 'rat'],
  ['Ron Weasley', 'runs from', 'rune'], ['Rambo', 'rams', 'rum'], ['Roger Rabbit', 'roars at', 'rear-view mirror'],
  ['Ariel', 'rolls', 'rail'], ['Richie Rich', 'reaches for', 'roach'], ['The Rock', 'rocks', 'rake'],
  ['Rafa Nadal', 'roves', 'roof'], ['Robin Hood', 'robs', 'rope'], ['Lassie', 'lassos', 'lace'],
  ['Little Red Riding Hood', 'lights', 'lute'], ['Lenin', 'leans on', 'line'], ['Elmo', 'limps to', 'lime'],
  ['Lara Croft', 'lures', 'lorry'],
]

const pegs = {}
PEGS.forEach(([person, action, object], i) => {
  pegs[String(i).padStart(2, '0')] = { person, action, object }
})
// Two half-written pegs: saved, but not Drillable.
pegs['55'] = { person: 'Lily Allen', action: '', object: '' }
pegs['56'] = { person: 'Ludacris', action: 'latches onto', object: '' }

// Attempt history. Each drill records one Attempt per slot under one timestamp.
// Per peg: 'solid' (last three right on every slot), 'learning' (mixed but no
// slot under half right recently), 'weak' (one slot mostly wrong), or untried.
const SLOTS = ['person', 'action', 'object']
const attempts = []
const start = Date.parse('2026-08-20T18:00:00Z')

function drills(kind) {
  const n = 3 + Math.floor(rnd() * 4) // 3 to 6 drills
  const rows = []
  for (let i = 0; i < n; i += 1) {
    const last3 = i >= n - 3
    const row = {}
    for (const slot of SLOTS) {
      if (kind === 'solid') row[slot] = last3 ? true : rnd() < 0.6
      else if (kind === 'learning') row[slot] = rnd() < 0.8
      else row[slot] = rnd() < 0.7
    }
    if (kind === 'learning' && i === n - 1) row.object = false // never all-solid
    rows.push(row)
  }
  if (kind === 'weak') {
    // One slot fails most of its recent attempts.
    const slot = SLOTS[Math.floor(rnd() * 3)]
    rows.forEach((row, i) => { row[slot] = i % 3 === 2 })
  }
  return rows
}

Object.keys(pegs).sort().forEach((pegKey, index) => {
  if (!pegs[pegKey].object) return
  const r = rnd()
  const kind = r < 0.35 ? 'solid' : r < 0.6 ? 'learning' : r < 0.75 ? 'weak' : 'untried'
  if (kind === 'untried') return
  drills(kind).forEach((row, i) => {
    const at = new Date(start + index * 3_600_000 + i * 86_400_000 * 2).toISOString()
    for (const slot of SLOTS) attempts.push({ pegKey, slot, correct: row[slot], at })
  })
})

const document = {
  schemaVersion: 1,
  pegs,
  attempts,
  settings: { showPhoneticHints: true },
}

// ---------- rendering ----------
async function open(browser, { colorScheme, width, height = 900 }) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, colorScheme })
  await ctx.addInitScript(([key, value]) => {
    localStorage.setItem(key, value)
    let seed = 7
    Math.random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32 }
  }, [STORAGE_KEY, JSON.stringify(document, null, 2)])
  const page = await ctx.newPage()
  page.on('pageerror', (e) => console.error('pageerror', e.message))
  await page.goto(BASE, { waitUntil: 'networkidle' })
  await page.waitForSelector('.peg-table')
  await page.waitForTimeout(300)
  return { ctx, page }
}

const HIDE_FOOTER = '.app-footer { display: none !important; }'

const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  for (const scheme of ['light', 'dark']) {
    // Setup: desktop width, the top of the hundred-row table.
    {
      const { ctx, page } = await open(browser, { colorScheme: scheme, width: 1100, height: 760 })
      await page.screenshot({ path: `${OUT}setup-${scheme}.png` })
      await ctx.close()
    }
    // Drill: phone width, after answering and revealing one peg.
    {
      const { ctx, page } = await open(browser, { colorScheme: scheme, width: 480 })
      await page.addStyleTag({ content: HIDE_FOOTER })
      await page.getByRole('button', { name: 'Drill' }).click()
      await page.waitForSelector('.drill-number')
      const key = (await page.locator('.drill-number').textContent()).trim()
      const peg = pegs[key]
      await page.fill('#drill-person', peg.person)
      await page.fill('#drill-action', peg.action)
      await page.fill('#drill-object', 'a ' + pegs[String((Number(key) + 7) % 55).padStart(2, '0')].object)
      await page.getByRole('button', { name: 'Reveal all three' }).click()
      await page.waitForSelector('.drill-reveal')
      await page.waitForTimeout(200)
      await page.locator('.app').screenshot({ path: `${OUT}drill-${scheme}.png` })
      await ctx.close()
    }
    // Progress: phone width, the full grid.
    {
      const { ctx, page } = await open(browser, { colorScheme: scheme, width: 480 })
      await page.addStyleTag({ content: HIDE_FOOTER })
      await page.getByRole('button', { name: 'Progress' }).click()
      await page.waitForSelector('.progress-grid')
      await page.waitForTimeout(200)
      await page.locator('.app').screenshot({ path: `${OUT}progress-${scheme}.png` })
      await ctx.close()
    }
    // Backup: the footer section, with an import awaiting confirmation.
    {
      const { ctx, page } = await open(browser, { colorScheme: scheme, width: 760 })
      const smaller = { ...document, pegs: Object.fromEntries(Object.entries(pegs).slice(0, 40)), attempts: [] }
      await page.setInputFiles('.backup-import input[type=file]', {
        name: 'pao-system.json',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify(smaller, null, 2)),
      })
      await page.waitForSelector('.backup-confirm')
      await page.waitForTimeout(200)
      await page.locator('.app-footer').screenshot({ path: `${OUT}backup-${scheme}.png` })
      await ctx.close()
    }
  }
  console.log('ok', OUT)
} finally {
  await browser.close()
}
