// The current on the home page. Thousands of short strokes drift from left to
// right and are steered around anything marked data-stone: the letters of the
// name, the portrait, and the visitor's pointer.
import { siDocker, siFlask, siGithub, siMongodb, siNestjs, siNextdotjs, siNodedotjs, siPostgresql, siPython, siReact, siRedis, siTypescript } from "simple-icons"

const CELL = 6
// Only technologies that also appear on the Expertise page.
const tech = [siGithub, siPython, siReact, siTypescript, siDocker, siNodedotjs, siPostgresql, siNextdotjs, siMongodb, siNestjs, siRedis, siFlask]

export function mountRiver(hero: HTMLElement) {
  const canvas = hero.querySelector<HTMLCanvasElement>("canvas.water")!
  const chips = hero.querySelector<HTMLCanvasElement>("canvas.chips")!
  const ctx = canvas.getContext("2d")!, top = chips.getContext("2d")!
  const calm = matchMedia("(prefers-reduced-motion: reduce)")
  let W = 0, H = 0, cols = 0, rows = 0, scale = 1
  let crowd = new Uint8Array(0), wide = 0
  let load = new Uint16Array(0), across = 0 // strokes in each large square
  let mask = new Float32Array(0), color = "", stone = ""
  let px = new Float32Array(0), py = new Float32Array(0), age = new Float32Array(0), count = 0
  let frame = 0, visible = true, time = 0, slow = 0
  const pointer = { x: -999, y: -999, r: 0 }
  const icons: { x: number; y: number; r: number; sway: number; lean: number; shape: Path2D }[] = []
  const shapes = tech.map((t) => new Path2D(t.path))
  let turn = 0
  const talk = { top: 0, bottom: 0, right: 0 }
  let roof = 0, floor = 0 // icons stay below the menu and above the bottom edge

  function stones() {
    const small = document.createElement("canvas")
    cols = Math.ceil(W / CELL) + 1; rows = Math.ceil(H / CELL) + 1
    small.width = cols; small.height = rows
    const s = small.getContext("2d", { willReadFrequently: true })!
    s.scale(1 / CELL, 1 / CELL)
    const box = hero.getBoundingClientRect()
    hero.querySelectorAll<HTMLElement>("[data-stone]").forEach((el) => {
      const r = el.getBoundingClientRect()
      const x = r.left - box.left, y = r.top - box.top
      if (el instanceof HTMLImageElement) { if (el.complete && el.naturalWidth) s.drawImage(el, x, y, r.width, r.height); return }
      const css = getComputedStyle(el), size = parseFloat(css.fontSize)
      s.font = `700 ${size}px Poppins, sans-serif`
      s.textBaseline = "alphabetic"
      // Canvas has no width axis, so stretch the drawn word to the width it has on the page.
      const w = s.measureText(el.textContent!).width
      s.save(); s.translate(x, y + r.height * .5 + size * .35); s.scale(r.width / w, 1); s.fillText(el.textContent!, 0, 0); s.restore()
    })
    roof = (document.querySelector<HTMLElement>(".top")?.offsetHeight ?? 70) + 32; floor = H - 44
    // The current runs on behind the words, but dims there in a wide soft oval, so they stay easy to read.
    const words = hero.querySelector("[data-calm]")?.getBoundingClientRect()
    if (words) {
      Object.assign(talk, { top: words.top - box.top, bottom: words.bottom - box.top, right: words.right - box.left })
      // A still veil of the page colour. Masking the moving canvas looks the same but costs far more.
      const veil = (n: number) => `color-mix(in srgb, var(--ground) ${n}%, transparent)`
      const oval = `radial-gradient(${words.width * .9}px ${words.height * .7}px at ${words.left - box.left + words.width * .42}px ${(talk.top + talk.bottom) / 2}px, ${veil(84)} 45%, ${veil(55)} 70%, transparent)`
      hero.querySelector<HTMLElement>(".veil")!.style.backgroundImage = `linear-gradient(to top, var(--ground), transparent 7rem), ${oval}`
    }
    const alpha = s.getImageData(0, 0, cols, rows).data
    mask = new Float32Array(cols * rows)
    for (let i = 0; i < mask.length; i++) mask[i] = alpha[i * 4 + 3] / 255
    // Close the space between the two lines of the name. It leads nowhere, so the current must pass around it, not into it.
    const name = hero.querySelector("h1")!.getBoundingClientRect()
    const cell = (n: number, most: number) => Math.min(most, Math.max(0, Math.round(n / CELL)))
    const from = cell(name.top - box.top, rows), to = cell(name.bottom - box.top, rows)
    for (let c = cell(name.left - box.left, cols); c < cell(name.right - box.left, cols); c++) {
      let first = -1, last = -1
      for (let r = from; r < to; r++) if (mask[r * cols + c] > .4) { if (first < 0) first = r; last = r }
      for (let r = first; first >= 0 && r <= last; r++) mask[r * cols + c] = 1
    }
    const swap = new Float32Array(mask.length)
    for (let pass = 0; pass < 2; pass++) { blur(mask, swap, 1); blur(swap, mask, cols) }
  }
  function blur(from: Float32Array, to: Float32Array, step: number) {
    const R = 3
    for (let i = 0; i < from.length; i++) {
      let sum = 0
      for (let k = -R; k <= R; k++) sum += from[Math.min(from.length - 1, Math.max(0, i + k * step))]
      to[i] = sum / (R * 2 + 1)
    }
  }
  const at = (x: number, y: number) => {
    const c = (x / CELL) | 0, r = (y / CELL) | 0
    return c < 0 || r < 0 || c >= cols || r >= rows ? 0 : mask[r * cols + c]
  }
  const v = { x: 0, y: 0 }
  function flow(x: number, y: number) {
    // Three slow waves, each moving water only along its own crests. That way the current never piles up or thins out by itself.
    const a = Math.cos(x * .0046 + y * .003 - time * .31), b = Math.cos(x * .0028 - y * .0062 + time * .22), c = Math.cos((x + y) * .0103 + time * .17)
    let vx = 1.75 + a * .33 - b * .5 + c * .14, vy = -a * .5 - b * .226 - c * .14
    const m = at(x, y)
    if (m > .01) {
      let gx = at(x + CELL, y) - at(x - CELL, y), gy = at(x, y + CELL) - at(x, y - CELL)
      const g = Math.hypot(gx, gy) || 1; gx /= g; gy /= g
      const into = vx * gx + vy * gy
      const hold = Math.min(1, m * 4)
      if (into > 0) {
        vx -= gx * into * hold; vy -= gy * into * hold
        const side = -gy * vx + gx * vy >= 0 ? 1 : -1
        vx += -gy * side * into * hold * .9; vy += gx * side * into * hold * .9
      }
      vx -= gx * m * 1.6; vy -= gy * m * 1.6
    }
    if (pointer.r > 1) {
      const dx = x - pointer.x, dy = y - pointer.y, d = Math.hypot(dx, dy) || 1
      if (d < pointer.r * 2) {
        const push = 1 - d / (pointer.r * 2), nx = dx / d, ny = dy / d, into = -(vx * nx + vy * ny)
        if (into > 0) { vx += nx * into * push * 1.6; vy += ny * into * push * 1.6 }
        vx += nx * push * 1.7; vy += ny * push * 1.7
      }
    }
    v.x = vx; v.y = vy
  }
  const square = (x: number, y: number) => Math.max(0, Math.min(load.length - 1, ((y / 80) | 0) * across + ((x / 80) | 0)))
  // The still picture uses a fixed sequence, so redrawing it never makes it jump.
  let fixed = 7
  const chance = () => calm.matches ? (fixed = (fixed * 16807) % 2147483647) / 2147483647 : Math.random()
  function seed(i: number, anywhere: boolean) {
    px[i] = anywhere ? chance() * W : -chance() * 60
    py[i] = chance() * H
    for (let tries = 0; tries < 6 && at(Math.max(0, px[i]), py[i]) > .05; tries++) py[i] = chance() * H // start in open water
    // Look at a few other places too, and start in the emptiest, so the water also fills in below the name and the buttons.
    if (anywhere) for (let tries = 0; tries < 5; tries++) {
      const x = chance() * W, y = chance() * H
      if (at(x, y) < .05 && load[square(x, y)] < load[square(px[i], py[i])]) { px[i] = x; py[i] = y }
    }
    load[square(px[i], py[i])]++
    age[i] = 60 + chance() * 260
  }
  let faded = 0
  function step(dt: number) {
    // Fading every third frame, but harder, leaves no grey residue behind.
    if ((faded += dt) >= 3) { ctx.globalCompositeOperation = "destination-out"; ctx.fillStyle = `rgb(0 0 0 / ${Math.min(.5, .055 * faded)})`; ctx.fillRect(0, 0, W, H); faded = 0 }
    ctx.globalCompositeOperation = "source-over"
    crowd.fill(0); load.fill(0)
    for (let i = 0; i < count; i++) if (px[i] > 0) load[square(px[i], py[i])]++
    for (let group = 0; group < 3; group++) {
      ctx.beginPath()
      for (let i = group; i < count; i += 3) {
        const x = px[i], y = py[i]
        flow(x, y)
        const nx = x + v.x * dt * (1 + group * .28), ny = y + v.y * dt * (1 + group * .28)
        if ((age[i] -= dt) < 0 || nx > W + 5 || ny < -20 || ny > H + 20) { seed(i, age[i] < 0 && nx > 0 && chance() < .7); continue }
        // Where strokes bunch together, draw only the first few, so they never clot into a thick line.
        const spot = ((ny / 9) | 0) * wide + ((nx / 9) | 0)
        if (at(nx, ny) < .3 && Math.hypot(v.x, v.y) > .75 && nx > 0 && ny > 0 && ny < H && crowd[spot]++ < 2) { ctx.moveTo(x, y); ctx.lineTo(nx, ny) }
        if (v.x < .5) age[i] -= 14 * dt // caught in an eddy: let it go
        px[i] = nx; py[i] = ny
      }
      ctx.lineWidth = [1, 1.5, 2.2][group]
      ctx.strokeStyle = `rgb(${color} / ${[.55, .42, .3][group]})`
      ctx.stroke()
    }
  }
  function drawIcon(f: (typeof icons)[number]) {
    const seen = Math.min(1, 2 - at(f.x, f.y) * 2) // out of sight behind the name and the portrait
    if (seen <= 0) return
    top.save(); top.globalAlpha = seen; top.translate(f.x, f.y); top.rotate(Math.sin(time * .9 + f.sway) * .16)
    top.fillStyle = stone; top.beginPath(); top.arc(0, 0, f.r + 4, 0, 6.283); top.fill() // keeps the icon clear of the water
    top.fillStyle = `rgb(${color})`; top.beginPath(); top.arc(0, 0, f.r, 0, 6.283); top.fill()
    const k = (f.r * 1.16) / 24
    top.scale(k, k); top.translate(-12, -12); top.fillStyle = "#fff"; top.fill(f.shape); top.restore()
  }
  function float(dt: number) {
    top.clearRect(0, 0, W, H)
    for (let i = icons.length - 1; i >= 0; i--) {
      const f = icons[i]
      flow(f.x, f.y)
      const near = Math.min(1, at(f.x + 30, f.y) * 3) // see a stone early and slip past it
      f.x += Math.max(.45, v.x * .8 - near * .5) * dt; // always onward, behind the name or portrait if need be
      f.y += (v.y * .8 + near * f.lean * 1.9) * dt
      // Unlike the water, icons go around the words.
      if (f.x < talk.right + 30 && f.y > talk.top - 34 && f.y < talk.bottom + 34) f.y += (f.y < (talk.top + talk.bottom) / 2 ? -2.4 : 2.4) * dt
      if (f.y < roof) f.y += Math.min(3, (roof - f.y) * .12) * dt
      if (f.y > floor) f.y -= Math.min(3, (f.y - floor) * .12) * dt
      if (f.x > W + 40 || f.y < -60 || f.y > H + 60) { icons.splice(i, 1); continue }
      drawIcon(f)
    }
  }
  const drop = (x: number, y: number) => {
    if (icons.length > 24) icons.shift()
    icons.push({ x, y, r: W < 760 ? 16 : 21, sway: Math.random() * 6, lean: y / H < .42 ? -1 : 1, shape: shapes[turn++ % shapes.length] })
  }
  // A new icon enters from the left every couple of seconds, above or below the words in turn.
  // Wide screens take longer to cross, so they wait longer, which keeps about eight in view.
  let due = 3000, lane = 0
  function supply(gap: number) {
    if ((due -= gap) > 0) return
    due = Math.max(2000, W * 1.7)
    drop(-24, lane % 2 ? floor - (lane % 3) * 14 : roof + (lane % 3) * 18); lane++
  }

  function resize() {
    const box = hero.getBoundingClientRect()
    W = box.width; H = box.height; scale = Math.min(devicePixelRatio || 1, 1.5)
    for (const [c, x] of [[canvas, ctx], [chips, top]] as const) { c.width = W * scale; c.height = H * scale; x.setTransform(scale, 0, 0, scale, 0, 0); x.lineCap = "round" }
    color = getComputedStyle(hero).getPropertyValue("--flow").trim(); stone = getComputedStyle(document.body).backgroundColor
    wide = Math.ceil(W / 9) + 2; crowd = new Uint8Array(wide * (Math.ceil(H / 9) + 2))
    across = Math.ceil(W / 80); load = new Uint16Array(across * Math.ceil(H / 80))
    stones()
    const most = Math.min(2600, Math.round((W * H) / (W < 760 ? 620 : 520)))
    count = most; fixed = 7
    px = new Float32Array(most); py = new Float32Array(most); age = new Float32Array(most)
    for (let i = 0; i < most; i++) seed(i, calm.matches)
    if (!calm.matches) for (let i = 0; i < most; i++) px[i] = W * .3 - Math.random() * W * .9 // the gate opens: water arrives from the left
    if (calm.matches) { time = 0; for (let i = 0; i < 70; i++) { time += .016; step(1) } }
  }
  let before = 0
  function tick(now: number) {
    frame = 0
    const gap = Math.min(50, now - (before || now - 16)); before = now
    const dt = gap / 16.7
    time += gap / 1000
    // On a slow machine, drop strokes instead of frames.
    if (gap > 26) { if (++slow > 24 && count > 500) { count = Math.round(count * .75); slow = 0 } } else if (slow > 0) slow -= .5
    supply(gap); step(dt); float(dt)
    pointer.r *= .985
    next()
  }
  const next = () => { if (!frame && visible && !document.hidden && !calm.matches) frame = requestAnimationFrame(tick) }

  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; before = 0; next() }).observe(hero)
  document.addEventListener("visibilitychange", () => { before = 0; next() })
  let wait = 0, width = 0
  new ResizeObserver(() => {
    if (Math.abs(hero.clientWidth - width) < 2 && Math.abs(hero.clientHeight - H) < 90) return // ignore the phone's address bar
    width = hero.clientWidth; clearTimeout(wait); wait = window.setTimeout(() => { resize(); next() }, 120)
  }).observe(hero)
  addEventListener("themechange", () => { color = getComputedStyle(hero).getPropertyValue("--flow").trim(); stone = getComputedStyle(document.body).backgroundColor; ctx.clearRect(0, 0, W, H); if (calm.matches) resize() })
  calm.addEventListener("change", () => { resize(); next() })
  hero.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return
    const box = hero.getBoundingClientRect(); pointer.x = event.clientX - box.left; pointer.y = event.clientY - box.top; pointer.r = 62
  }, { passive: true })
  hero.addEventListener("click", (event) => {
    if ((event.target as Element).closest("a, button") || calm.matches) return
    const box = hero.getBoundingClientRect(); drop(event.clientX - box.left, event.clientY - box.top)
  })
  hero.querySelectorAll<HTMLImageElement>("img[data-stone]").forEach((img) => { if (!img.complete) img.addEventListener("load", () => (calm.matches ? resize() : stones()), { once: true }) })
  if (!calm.matches) setTimeout(() => { for (let i = 0; i < 6; i++) drop([W * .5, W * .12, W * .34, -20, W * .44, -90][i], [roof, roof + 10, floor, roof + 20, H * .8, floor][i]) }, 900)
  width = hero.clientWidth
  document.fonts.ready.then(() => { resize(); next() })
}
