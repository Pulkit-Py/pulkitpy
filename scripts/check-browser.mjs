// Opens every page of the built site at several sizes and themes and reports
// sideways scrolling, script errors, failed requests and accessibility faults.
import AxeBuilder from "@axe-core/playwright"
import { chromium } from "playwright"
import { serve } from "./serve.mjs"
const server = await serve(4398), origin = "http://localhost:4398/pulkitpy"
const map = await (await fetch(`${origin}/sitemap.xml`)).text()
const paths = [...map.matchAll(/<loc>https:\/\/[^/]+\/pulkitpy([^<]*)/g)].map((m) => m[1]).concat("/404.html").filter((x) => !process.env.ONLY || x === process.env.ONLY)
const looks = [{ width: 320, height: 640, colorScheme: "dark" }, { width: 390, height: 844, colorScheme: "light" }, { width: 820, height: 1180, colorScheme: "dark" }, { width: 1024, height: 768, colorScheme: "light" }, { width: 1440, height: 900, colorScheme: "light" }, { width: 1440, height: 900, colorScheme: "dark" }, { width: 2560, height: 1300, colorScheme: "dark" }]
const jobs = paths.flatMap((path) => looks.map((look) => ({ path, look })))
const faults = new Set()
const browser = await chromium.launch()
await Promise.all(Array.from({ length: 5 }, async () => {
  for (let job; (job = jobs.shift());) {
    const { path, look: { width, height, colorScheme } } = job, where = `${path} ${width} ${colorScheme}`
    const context = await browser.newContext({ viewport: { width, height }, colorScheme, reducedMotion: "reduce" })
    await context.addInitScript((t) => { localStorage.theme = t }, colorScheme)
    const page = await context.newPage()
    page.on("console", (m) => m.type() === "error" && faults.add(`${where}: console: ${m.text()}`))
    page.on("pageerror", (e) => faults.add(`${where}: error: ${e.message}`))
    page.on("requestfailed", (r) => faults.add(`${where}: request failed: ${r.url()}`))
    page.on("response", (r) => r.status() >= 400 && !path.startsWith("/404") && faults.add(`${where}: ${r.status()} ${r.url()}`))
    await page.goto(origin + path, { waitUntil: "load" })
    await page.waitForTimeout(250)
    const wide = await page.evaluate(() => {
      const w = document.documentElement.clientWidth
      if (document.documentElement.scrollWidth <= w && document.body.scrollWidth <= w) return []
      return [...document.querySelectorAll("main *, footer *")].filter((e) => e.getBoundingClientRect().right > w + 1 && !e.closest("svg, .hero")).slice(0, 4).map((e) => e.tagName + "." + e.className).concat("scrolls sideways")
    })
    if (wide.length) faults.add(`${where}: too wide: ${wide.join(", ")}`)
    // Text and controls that something else sits on top of, for example a photo.
    const covered = await page.evaluate(() => [...document.querySelectorAll("main :is(h1, h2, h3, p, a, button)")].filter((e) => {
      if (!e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || e.offsetWidth < 2 || e.closest("[aria-hidden=true], .sr, svg")) return false
      e.scrollIntoView({ block: "center", behavior: "instant" })
      // Only text a person can see: words meant for screen readers are clipped to one pixel.
      // A link stretched over its whole row (a::after) is see-through, so it hides nothing.
      const words = document.createTreeWalker(e, NodeFilter.SHOW_TEXT, (n) => n.parentElement.closest(".sr") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT), rects = []
      while (words.nextNode()) { const range = document.createRange(); range.selectNodeContents(words.currentNode); rects.push(...range.getClientRects()) }
      return rects.some((r) => r.width > 8 && r.height > 8 && [r.left + 3, (r.left + r.right) / 2, r.right - 3].some((x) => {
        const y = (r.top + r.bottom) / 2, hit = document.elementFromPoint(x, y)
        return y > 90 && y < innerHeight - 70 && hit && !e.contains(hit) && !hit.contains(e) && !(hit.matches("li a") && hit.closest("li").contains(e) && getComputedStyle(hit, "::after").position === "absolute")
      }))
    }).slice(0, 5).map((e) => `${e.tagName} "${e.textContent.trim().slice(0, 24)}"`))
    if (covered.length) faults.add(`${where}: covered: ${covered.join(", ")}`)
    if (width === 390 || width === 1440) {
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()
      for (const v of violations) faults.add(`${where}: ${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ") + " " + (n.any[0]?.message ?? "").slice(0, 140)).join(" | ")}`)
    }
    await context.close()
  }
}))
await browser.close()
server.close(); server.closeAllConnections()
for (const f of faults) console.log(f)
console.log(`${paths.length} pages x ${looks.length} looks: ${faults.size} faults`)
process.exitCode = faults.size ? 1 : 0
