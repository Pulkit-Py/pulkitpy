// The current on the home page. Thousands of short strokes drift from left to
// right and are steered around anything marked data-stone: the letters of the
// name, the portrait, and the visitor's pointer.
const CELL = 6

export function mountRiver(hero: HTMLElement) {
  const canvas = hero.querySelector<HTMLCanvasElement>("canvas.water")!
  const petals = hero.querySelector<HTMLCanvasElement>("canvas.petals")!
  const ctx = canvas.getContext("2d")!, top = petals.getContext("2d")!
  const calm = matchMedia("(prefers-reduced-motion: reduce)")
  let W = 0, H = 0, cols = 0, rows = 0, scale = 1
  let crowd = new Uint8Array(0), wide = 0
  let mask = new Float32Array(0), color = "", stone = ""
  let px = new Float32Array(0), py = new Float32Array(0), age = new Float32Array(0), count = 0
  let frame = 0, visible = true, time = 0, slow = 0
  const pointer = { x: -999, y: -999, r: 0 }
  const flowers: { x: number; y: number; r: number; turn: number; lean: number }[] = []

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
    // Text to be read gets a pool of still water: strokes go around the whole block.
    s.fillStyle = "rgb(0 0 0 / .8)"
    hero.querySelectorAll("[data-calm]").forEach((el) => {
      const r = el.getBoundingClientRect(), pad = 4
      // It reaches past the left edge, so nothing flows in behind it and piles up.
      s.beginPath(); s.roundRect(-80, r.top - box.top - pad, r.right - box.left + 80 + pad, r.height + pad * 2, 44); s.fill()
    })
    const alpha = s.getImageData(0, 0, cols, rows).data
    mask = new Float32Array(cols * rows)
    for (let i = 0; i < mask.length; i++) mask[i] = alpha[i * 4 + 3] / 255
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
    const a = Math.sin(y * .0061 + time * .22) * 1.1 + Math.sin(x * .0042 - time * .31 + y * .0028) * 1.3 + Math.sin((x + y) * .0103 + time * .17) * .45
    let vx = 1.55 + Math.cos(a) * .5, vy = Math.sin(a) * .72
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
  // The still picture uses a fixed sequence, so redrawing it never makes it jump.
  let fixed = 7
  const chance = () => calm.matches ? (fixed = (fixed * 16807) % 2147483647) / 2147483647 : Math.random()
  function seed(i: number, anywhere: boolean) {
    px[i] = anywhere ? chance() * W : -chance() * 60
    py[i] = chance() * H
    for (let tries = 0; tries < 6 && at(Math.max(0, px[i]), py[i]) > .05; tries++) py[i] = chance() * H // start in open water
    age[i] = 60 + chance() * 260
  }
  function step(dt: number) {
    ctx.globalCompositeOperation = "destination-out"
    ctx.fillStyle = `rgb(0 0 0 / ${.055 * dt})`; ctx.fillRect(0, 0, W, H)
    ctx.globalCompositeOperation = "source-over"
    crowd.fill(0)
    for (let group = 0; group < 3; group++) {
      ctx.beginPath()
      for (let i = group; i < count; i += 3) {
        const x = px[i], y = py[i]
        flow(x, y)
        const nx = x + v.x * dt * (1 + group * .28), ny = y + v.y * dt * (1 + group * .28)
        if ((age[i] -= dt) < 0 || nx > W + 5 || ny < -20 || ny > H + 20) { seed(i, age[i] < 0 && nx > 0 && chance() < .7); continue }
        // Where strokes bunch together, draw only the first few, so they never clot into a thick line.
        const spot = ((ny / 9) | 0) * wide + ((nx / 9) | 0)
        if (at(nx, ny) < .3 && nx > 0 && ny > 0 && ny < H && crowd[spot]++ < 2) { ctx.moveTo(x, y); ctx.lineTo(nx, ny) }
        if (v.x < .5) age[i] -= 14 * dt // caught in an eddy: let it go
        px[i] = nx; py[i] = ny
      }
      ctx.lineWidth = [1, 1.5, 2.2][group]
      ctx.strokeStyle = `rgb(${color} / ${[.55, .42, .3][group]})`
      ctx.stroke()
    }
  }
  function drawFlower(f: (typeof flowers)[number]) {
    top.save(); top.translate(f.x, f.y); top.rotate(f.turn)
    const dot = (x: number, y: number, r: number, fill: string) => { top.fillStyle = fill; top.beginPath(); top.arc(x, y, r, 0, 6.283); top.fill() }
    dot(0, 0, f.r * 1.12, stone) // a rim of the page colour keeps the flower clear of the water
    for (let k = 0; k < 9; k++) { const a = (k / 9) * 6.283; dot(Math.cos(a) * f.r * .74, Math.sin(a) * f.r * .74, f.r * .225, `rgb(${color})`) }
    dot(0, 0, f.r * .38, `rgb(${color})`)
    top.restore()
  }
  function float(dt: number) {
    top.clearRect(0, 0, W, H)
    for (let i = flowers.length - 1; i >= 0; i--) {
      const f = flowers[i]
      flow(f.x, f.y)
      const near = Math.min(1, at(f.x + 26, f.y) * 3) // see a stone early and slip past it
      f.x += (v.x * .8 - near * .5) * dt; f.y += (v.y * .8 + near * f.lean * 1.9) * dt; f.turn += (v.y * .012 + .003) * dt
      if (f.x > W + 40 || f.y < -40 || f.y > H + 40) { flowers.splice(i, 1); continue }
      drawFlower(f)
    }
  }
  const drop = (x: number, y: number) => {
    if (flowers.length > 30) flowers.shift()
    flowers.push({ x, y, r: 13 + Math.random() * 9, turn: Math.random() * 6, lean: y / H < .42 ? -1 : 1 })
  }

  function resize() {
    const box = hero.getBoundingClientRect()
    W = box.width; H = box.height; scale = Math.min(devicePixelRatio || 1, 1.5)
    for (const [c, x] of [[canvas, ctx], [petals, top]] as const) { c.width = W * scale; c.height = H * scale; x.setTransform(scale, 0, 0, scale, 0, 0); x.lineCap = "round" }
    color = getComputedStyle(hero).getPropertyValue("--flow").trim(); stone = getComputedStyle(document.body).backgroundColor
    wide = Math.ceil(W / 9) + 2; crowd = new Uint8Array(wide * (Math.ceil(H / 9) + 2))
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
    step(dt); float(dt)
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
  hero.querySelector("[data-offer]")?.addEventListener("click", () => { if (!calm.matches) for (let i = 0; i < 9; i++) setTimeout(() => drop(Math.random() * W * .2, H * (.1 + Math.random() * .8)), i * 130) })
  hero.querySelectorAll<HTMLImageElement>("img[data-stone]").forEach((img) => { if (!img.complete) img.addEventListener("load", () => (calm.matches ? resize() : stones()), { once: true }) })
  if (!calm.matches) setTimeout(() => { for (let i = 0; i < 4; i++) drop(-20 - i * 60, H * [.1, .95, .13, .9][i]) }, 900)
  width = hero.clientWidth
  document.fonts.ready.then(() => { resize(); next() })
}
