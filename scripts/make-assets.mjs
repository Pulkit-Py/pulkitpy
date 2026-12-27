// Draws the social cards, touch icon and README artwork from the built site.
// Run "npm run build" first, then "npm run assets", then build again.
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { chromium } from "playwright"
import sharp from "sharp"
import subsetFont from "subset-font"
import { serve } from "./serve.mjs"

const PORT = 4399, origin = `http://localhost:${PORT}/pulkitpy`
const latin = await readFile("public/fonts/poppins-700.woff2")
let seed = 7
const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

/** Still lines of the home page's current, steered around boxes [x, y, w, h]. */
function streams(W, H, count, boxes) {
  const lines = []
  for (let n = 0; n < count; n++) {
    let x = random() * W * 1.1 - W * .15, y = random() * H
    const steps = 22 + random() * 60, points = []
    for (let i = 0; i < steps; i++) {
      const a = Math.sin(y * .0061) * 1.1 + Math.sin(x * .0042 + y * .0028) * 1.3 + Math.sin((x + y) * .0103) * .45
      let vx = 1.55 + Math.cos(a) * .5, vy = Math.sin(a) * .72
      for (const [bx, by, bw, bh] of boxes) {
        const cx = bx + bw / 2, cy = by + bh / 2, dx = (x - cx) / (bw / 2 + 26), dy = (y - cy) / (bh / 2 + 26), d = Math.max(Math.abs(dx), Math.abs(dy))
        if (d < 1) { points.length = 0; i = 99; break }
        if (d < 1.5 && x < bx + bw) vy += Math.sign(dy || 1) * (1.5 - d) * 2.6
      }
      if (i >= 99) break
      x += vx * 5; y += vy * 5; points.push([x, y])
    }
    if (points.length > 9) lines.push({ d: "M" + points.filter((_, i) => i % 3 === 0).map((p) => p.map((v) => v.toFixed(0)).join(" ")).join("L"), w: [1.2, 1.8, 2.6][n % 3], o: [.6, .45, .3][n % 3] })
  }
  return lines
}
const flower = (x, y, r, on = "#c54e1b", off = "#fafafa") => `<g transform="translate(${x} ${y})" fill="${on}"><circle r="${r * 1.12}" fill="${off}"/>${Array.from({ length: 9 }, (_, k) => { const a = k / 9 * 6.283; return `<circle cx="${(Math.cos(a) * r * .74).toFixed(1)}" cy="${(Math.sin(a) * r * .74).toFixed(1)}" r="${(r * .225).toFixed(1)}"/>` }).join("")}<circle r="${r * .38}"/></g>`

const server = await serve(PORT)
const browser = await chromium.launch()
try {
  await mkdir("public/og", { recursive: true }); await mkdir("docs", { recursive: true })
  const small = (buffer) => sharp(buffer).png({ palette: true, quality: 88 })

  // ---- social cards
  const routes = [...(await (await fetch(`${origin}/sitemap.xml`)).text()).matchAll(/\/pulkitpy([^<]*)/g)].map((m) => m[1])
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: "dark" })
  await page.goto(origin + "/")
  await page.addStyleTag({ content: ".top,.also,.who .actions,.offer{display:none!important}.hero{height:630px!important;min-height:0!important}.hero h1{font-size:160px!important}.hero .face{height:700px!important;bottom:-120px!important}" })
  await page.evaluate(() => {  dispatchEvent(new Event("resize")) })
  await page.setViewportSize({ width: 1204, height: 630 }); await page.waitForTimeout(6000)
  await small(await page.screenshot({ clip: { x: 0, y: 0, width: 1200, height: 630 } })).toFile("public/og/home.png")
  for (const route of routes.filter((r) => r !== "/")) {
    const html = await (await fetch(origin + route)).text()
    const title = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1].replace(/<[^>]+>/g, "")
    const lines = streams(1200, 630, 420, [[70, 130, 1010, 330], [70, 520, 560, 50]])
    await page.setContent(`<style>@font-face{font-family:A;src:url(data:font/woff2;base64,${latin.toString("base64")});font-weight:700}body{margin:0;width:1200px;height:630px;background:#141414;color:#fafafa;font-family:A;position:relative;overflow:hidden}svg{position:absolute;inset:0}h1{position:absolute;left:72px;top:110px;height:370px;width:1010px;margin:0;display:flex;align-items:center;font-size:${title.length > 44 ? 78 : title.length > 28 ? 92 : 108}px;line-height:.96;font-weight:700;letter-spacing:-.035em;text-wrap:balance}p{position:absolute;left:72px;bottom:52px;margin:0;font-size:32px;font-weight:600}</style><svg width="1200" height="630">${lines.map((l) => `<path d="${l.d}" fill="none" stroke="#c54e1b" stroke-width="${l.w}" opacity="${l.o}"/>`).join("")}${flower(1110, 90, 24, "#c54e1b", "#141414")}${flower(1040, 560, 17, "#c54e1b", "#141414")}</svg><h1><span>${title}</span></h1><p>Pulkit Saini</p>`)
    await page.evaluate(() => document.fonts.ready)
    await small(await page.screenshot()).toFile(`public/og/${route.replace(/^\/|\/$/g, "").replaceAll("/", "-")}.png`)
  }
  await sharp("public/favicon.svg", { density: 400 }).resize(180, 180).png().toFile("public/apple-touch-icon.png")

  // ---- README banner: moving SVG with its letters built in
  const font = await subsetFont(latin, "Pulkit SainI don't just write code. I build technology ecosystems.", { targetFormat: "woff2" })
  for (const [name, bg, ink, water] of [["dark", "#141414", "#fafafa", "#c54e1b"], ["light", "#fafafa", "#141414", "#c54e1b"]]) {
    seed = 7
    const lines = streams(1280, 420, 300, [[70, 90, 800, 170], [70, 290, 800, 46]])
    await writeFile(`docs/banner-${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 420" role="img" aria-label="Pulkit Saini. I don't just write code. I build technology ecosystems."><style>@font-face{font-family:A;src:url(data:font/woff2;base64,${font.toString("base64")})}text{font-family:A,sans-serif;fill:${ink}}.l path{fill:none;stroke:${water};stroke-dasharray:70 34;animation:f 3.2s linear infinite}@keyframes f{to{stroke-dashoffset:-104}}.m{animation:g 17s linear infinite}.n{animation-delay:-8s;animation-duration:22s}@keyframes g{from{transform:translateX(-60px)}to{transform:translateX(1340px)}}@media(prefers-reduced-motion:reduce){.l path{animation:none}.m{animation:none;transform:translateX(1080px)}.n{transform:translateX(960px)}}</style><rect width="1280" height="420" fill="${bg}"/><g class="l">${lines.map((l) => `<path d="${l.d}" stroke-width="${l.w}" opacity="${l.o}"/>`).join("")}</g><text x="66" y="230" font-size="150" font-weight="700" letter-spacing="-7">Pulkit Saini</text><text x="72" y="322" font-size="33" font-weight="700" letter-spacing="-.6">I don't just write code. I build technology ecosystems.</text><g class="m">${flower(0, 52, 20, water, bg)}</g><g class="m n">${flower(0, 382, 16, water, bg)}</g></svg>`)
  }

  // ---- README screenshots
  const shot = async (file, path, options, y = 0) => {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 }, ...options })
    await p.goto(origin + path)
    if (y) await p.evaluate((sel) => document.querySelector(sel).scrollIntoView({ block: "center", behavior: "instant" }), y)
    await p.waitForTimeout(y ? 5000 : 7000)
    await sharp(await p.screenshot()).webp({ quality: 82 }).toFile(`docs/${file}.webp`); await p.close()
  }
  await Promise.all([
    shot("home", "/", { colorScheme: "light" }), shot("products", "/products/", { colorScheme: "dark" }, ".eco"),
    shot("journey", "/journey/", { colorScheme: "light" }, "li:nth-child(6)"), shot("queue", "/engineering/", { colorScheme: "dark" }, ".qs"),
    shot("phone", "/", { colorScheme: "dark", viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }),
  ])
} finally { await browser.close(); server.close(); server.closeAllConnections() }
