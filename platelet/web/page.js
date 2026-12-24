// The canvas, the pointer and the controls. Everything that happens inside the world is Blood.
const $ = (selector) => document.querySelector(selector)
const $$ = (selector) => [...document.querySelectorAll(selector)]

const wasm = Uint8Array.from(atob($('#wasm').textContent), (c) => c.charCodeAt(0))
const { exports: blood } = (await WebAssembly.instantiate(wasm)).instance

const ERASE = 0
const EMPTY = 255 // no scene has this number, so asking for it leaves the world bare
const GLOW = 8 // cells per glow pixel, as in look.blood
const TICKS_PER_SECOND = [15, 30, 60, 120, 240, 480]

// ---- A world: memory lent to Blood, and a canvas to show it on.

/** Room for this many 32-bit words. Zeroed, as Blood refuses cells whose kind is not a real kind. */
function alloc(words) {
  const at = blood.blood_alloc(words * 4, 16) >>> 0
  new Uint32Array(blood.memory.buffer, at, words).fill(0)
  return at
}

function makeWorld(cols, rows, canvas) {
  const size = cols * rows
  const glowCols = Math.ceil(cols / GLOW) + 2
  const glowRows = Math.ceil(rows / GLOW) + 2
  canvas.width = cols
  canvas.height = rows
  const glow = new OffscreenCanvas(glowCols, glowRows)
  return {
    cols, rows, size, glow,
    cells: alloc(size),
    pixels: alloc(size),
    light: alloc(glowCols * glowRows),
    ink: canvas.getContext('2d', { alpha: false }),
    glowInk: glow.getContext('2d'),
  }
}

function freeWorld(w) {
  blood.blood_free(w.cells, w.size * 4)
  blood.blood_free(w.pixels, w.size * 4)
  blood.blood_free(w.light, w.glow.width * w.glow.height * 4)
}

// Views are made fresh each time, because they die whenever WebAssembly memory grows.
const picture = (at, cols, rows) =>
  new ImageData(new Uint8ClampedArray(blood.memory.buffer, at, cols * rows * 4), cols, rows)

function draw(w, tick) {
  const { ink, glow } = w
  blood.platelet_render(w.cells, w.size, w.cols, w.pixels, w.size, tick)
  ink.putImageData(picture(w.pixels, w.cols, w.rows), 0, 0)
  blood.platelet_glow(w.cells, w.size, w.cols, w.light, glow.width * glow.height)
  w.glowInk.putImageData(picture(w.light, glow.width, glow.height), 0, 0)
  ink.globalCompositeOperation = 'screen'
  ink.drawImage(glow, -GLOW, -GLOW, glow.width * GLOW, glow.height * GLOW)
  ink.globalCompositeOperation = 'source-over'
}

const anySeed = () => (Math.random() * 2 ** 32) >>> 0

function stroke(w, from, to, radius, kind) {
  blood.platelet_paint(w.cells, w.size, w.cols, from.x, from.y, to.x, to.y, radius, kind, anySeed())
}

// ---- State

const slide = $('#slide')
const canvas = $('#world')
let world
let seed
let tick = 0
let kind = 1
let running = !matchMedia('(prefers-reduced-motion: reduce)').matches
let changed = true

let saidAt = 0
function say(text) {
  $('#note').textContent = text
  saidAt = performance.now()
}

/** Fits the canvas into the page, on whole screen pixels so the cells stay square. */
function place() {
  const dots = devicePixelRatio
  const fit = Math.min((slide.clientWidth - 14) / world.cols, (slide.clientHeight - 14) / world.rows)
  const cell = Math.max(1, Math.floor(fit * dots)) / dots
  canvas.style.width = `${world.cols * cell}px`
  canvas.style.height = `${world.rows * cell}px`
}

function load(scene) {
  if (world) freeWorld(world)
  // About a hundred thousand cells, in the shape of the space there is.
  const wide = slide.clientWidth - 14
  const high = slide.clientHeight - 14
  const cell = Math.max(2, Math.round(Math.sqrt(wide * high / 100_000)))
  world = makeWorld(Math.max(40, Math.floor(wide / cell)), Math.max(40, Math.floor(high / cell)), canvas)
  seed = anySeed()
  tick = 0
  blood.platelet_scene(world.cells, world.size, world.cols, scene, seed)
  const buttons = $$('nav button')
  for (const [i, b] of buttons.entries()) b.setAttribute('aria-pressed', i === scene)
  say(buttons[scene]?.dataset.note ?? 'A clean slide.')
  place()
  changed = true
}

function setRunning(on) {
  running = on
  slide.classList.toggle('paused', !on)
  $('#play').textContent = on ? 'Pause' : 'Play'
}

function advance() {
  blood.platelet_step(world.cells, world.size, world.cols, seed, tick)
  tick = (tick + 1) >>> 0
  changed = true
}

function stepOnce() {
  setRunning(false)
  advance()
}

function flip() {
  blood.platelet_flip(world.cells, world.size)
  changed = true
}

// ---- The rack of test tubes

const tubes = $$('.tube')

/** Fills a tube with its material, by painting a tiny world and showing it without its rim. */
function fillTube(tube) {
  const w = makeWorld(14, 28, new OffscreenCanvas(1, 1))
  blood.platelet_scene(w.cells, w.size, w.cols, EMPTY, 0)
  // Loose material is sprinkled, so it takes a few goes to fill up.
  for (let i = 0; i < 40; i++) stroke(w, { x: 0, y: 16 }, { x: 14, y: 16 }, 11, Number(tube.dataset.kind))
  draw(w, 0)
  const glass = tube.querySelector('canvas')
  glass.width = w.cols - 2
  glass.height = w.rows - 2
  glass.getContext('2d').drawImage(w.ink.canvas, -1, -1)
  freeWorld(w)
}

function showTube(tube) {
  const { hint, name, key } = tube.dataset
  tube.querySelector('span').textContent = hint ? '?' : name
  tube.setAttribute('aria-label', hint ? 'Not found yet' : name)
  if (key) tube.setAttribute('aria-keyshortcuts', key)
  if (!hint) fillTube(tube)
}

function pick(tube) {
  if (tube.dataset.hint) return say(tube.dataset.hint)
  kind = Number(tube.dataset.kind)
  for (const t of tubes) t.setAttribute('aria-pressed', t === tube)
  say(tube.dataset.note)
}

/** Some materials are only offered once the world has made some. */
function lookForFinds() {
  for (const tube of tubes) {
    if (!tube.dataset.hint || !blood.platelet_count(world.cells, world.size, Number(tube.dataset.kind))) continue
    delete tube.dataset.hint
    tube.classList.add('found')
    showTube(tube)
    // Do not talk over something the reader has only just been told.
    if (performance.now() - saidAt > 4000) say(`Found: ${tube.dataset.name.toLowerCase()}. ${tube.dataset.note}`)
  }
}

// ---- Painting

const hands = new Map() // one entry per finger or mouse button that is down

function cellAt(event) {
  const box = canvas.getBoundingClientRect()
  return {
    x: Math.floor((event.clientX - box.left) * world.cols / box.width),
    y: Math.floor((event.clientY - box.top) * world.rows / box.height),
  }
}

const brush = () => $('#brush').valueAsNumber

function dab(hand, to) {
  stroke(world, hand.at, to, brush(), hand.erase ? ERASE : kind)
  hand.at = to
  changed = true
}

canvas.addEventListener('pointerdown', (event) => {
  canvas.setPointerCapture(event.pointerId)
  const hand = { at: cellAt(event), erase: event.button === 2 }
  hands.set(event.pointerId, hand)
  dab(hand, hand.at)
})
canvas.addEventListener('pointermove', (event) => {
  moveRing(event)
  const hand = hands.get(event.pointerId)
  if (!hand) return
  for (const e of event.getCoalescedEvents?.() ?? [event]) dab(hand, cellAt(e))
})
for (const end of ['pointerup', 'pointercancel']) {
  canvas.addEventListener(end, (event) => hands.delete(event.pointerId))
}
canvas.addEventListener('contextmenu', (event) => event.preventDefault())
canvas.addEventListener('pointerleave', () => { $('#ring').style.visibility = 'hidden' })
canvas.addEventListener('wheel', (event) => {
  event.preventDefault()
  $('#brush').valueAsNumber -= Math.sign(event.deltaY)
  moveRing(event)
}, { passive: false })

/** The outline of the brush, for a mouse. */
function moveRing(event) {
  if (event.pointerType === 'touch') return
  const box = canvas.getBoundingClientRect()
  const from = slide.getBoundingClientRect()
  const across = Math.max(6, (2 * brush() + 1) * box.width / world.cols)
  Object.assign($('#ring').style, {
    visibility: 'visible',
    width: `${across}px`,
    height: `${across}px`,
    transform: `translate(${event.clientX - from.left - across / 2}px, ${event.clientY - from.top - across / 2}px)`,
  })
}

// ---- Controls

$('#play').addEventListener('click', () => setRunning(!running))
$('#step').addEventListener('click', stepOnce)
$('#flip').addEventListener('click', flip)
$('#clear').addEventListener('click', () => load(EMPTY))
for (const tube of tubes) tube.addEventListener('click', () => pick(tube))
for (const [i, b] of $$('nav button').entries()) b.addEventListener('click', () => load(i))
addEventListener('resize', place)

// After a mouse click, let go of the button, so that Space pauses instead of pressing it again.
addEventListener('click', (event) => { if (event.detail) document.activeElement?.blur() })

const keys = {
  ' ': () => setRunning(!running),
  '.': stepOnce,
  f: flip,
  c: () => load(EMPTY),
  '[': () => $('#brush').stepDown(),
  ']': () => $('#brush').stepUp(),
  '-': () => $('#speed').stepDown(),
  '=': () => $('#speed').stepUp(),
}

addEventListener('keydown', (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return
  const key = event.key.toLowerCase()
  if (key === ' ' && event.target.closest?.('button')) return
  const tube = tubes.find((t) => t.dataset.key === key)
  if (tube) pick(tube)
  else if (keys[key]) keys[key]()
  else return
  event.preventDefault()
})

// ---- Time

let last = performance.now()
let owed = 0
let frames = 0

function frame(now) {
  // A slow machine or a hidden tab makes the world slower. It never tries to catch up.
  const elapsed = Math.min(now - last, 50)
  last = now
  // A hand that holds still keeps pouring.
  for (const hand of hands.values()) dab(hand, hand.at)
  if (running) {
    owed += elapsed / 1000 * TICKS_PER_SECOND[$('#speed').valueAsNumber]
    const stop = performance.now() + 12
    while (owed >= 1 && performance.now() < stop) {
      advance()
      owed -= 1
    }
    owed %= 1
  }
  if (changed) {
    draw(world, tick)
    changed = false
  }
  if (++frames % 20 === 0) lookForFinds()
  requestAnimationFrame(frame)
}

for (const tube of tubes) showTube(tube)
pick(tubes[1])
load(0)
setRunning(running)
if (!running) say('Paused, because this device asks for less motion. Press Play when you like.')
requestAnimationFrame(frame)
