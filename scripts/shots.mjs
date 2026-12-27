// Takes screenshots of the built site. Usage: node scripts/shots.mjs name=path[@WxH][:light][:full][:y=N] ...
import { mkdir } from "node:fs/promises"
import { chromium } from "playwright"
const origin = process.env.ORIGIN ?? "http://localhost:4321/pulkitpy"
await mkdir(".shots", { recursive: true })
const browser = await chromium.launch()
await Promise.all(process.argv.slice(2).map(async (job) => {
  const [name, rest] = job.split("=", 2).length ? [job.slice(0, job.indexOf("=")), job.slice(job.indexOf("=") + 1)] : []
  const [target, ...flags] = rest.split(":")
  const [path, size = "1440x900"] = target.split("@")
  const [width, height] = size.split("x").map(Number)
  const page = await browser.newPage({ viewport: { width, height }, colorScheme: flags.includes("light") ? "light" : "dark", hasTouch: width < 800, isMobile: width < 800 })
  await page.addInitScript((t) => { localStorage.theme = t }, flags.includes("light") ? "light" : "dark")
  await page.goto(origin + path, { waitUntil: "load" })
  await page.waitForTimeout(2500)
  if (flags.includes("full")) {
    const end = await page.evaluate(() => document.documentElement.scrollHeight)
    for (let y = 0; y < end; y += height * .7) { await page.evaluate((v) => scrollTo({ top: v, behavior: "instant" }), y); await page.waitForTimeout(180) }
    await page.waitForTimeout(1500)
    await page.evaluate(() => document.querySelectorAll(".top, .dock").forEach((e) => (e.style.position = "absolute")))
  }
  const y = flags.find((f) => f.startsWith("y"))
  if (y) { await page.evaluate((v) => scrollTo({ top: v, behavior: "instant" }), Number(y.slice(1))); await page.waitForTimeout(3500) }
  await page.screenshot({ path: `.shots/${name}.png`, fullPage: flags.includes("full") })
  await page.close()
}))
await browser.close()
