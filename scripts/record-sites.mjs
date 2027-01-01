// Records a short, silent, looping tour of each public product site for the home page.
// Usage: node scripts/record-sites.mjs [id ...]   Needs ffmpeg.
import { execFileSync } from "node:child_process"
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { chromium } from "playwright"
import sharp from "sharp"

const sites = { "py-connects": "https://pyconnects.com/", qmessage: "https://qmessage.in/", "py-school": "https://www.pyschoolsolutions.com/", "gatiq-rewards": "https://rewards.gatiq.in/" }
const wanted = process.argv.slice(2), FPS = 24, W = 1280, H = 800
mkdirSync("public/video", { recursive: true }); mkdirSync("src/assets/posters", { recursive: true })
const browser = await chromium.launch()
await Promise.all(Object.entries(sites).filter(([id]) => !wanted.length || wanted.includes(id)).map(async ([id, address]) => {
  const dir = mkdtempSync(join(tmpdir(), `site-${id}-`))
  const page = await browser.newPage({ viewport: { width: W, height: H }, colorScheme: "light" })
  await page.goto(address, { waitUntil: "load", timeout: 60000 }); await page.waitForTimeout(4000)
  await page.getByRole("button", { name: /^(decline|reject)/i }).first().click({ timeout: 1500 }).catch(() => {}) // cookie notices
  await page.addStyleTag({ content: 'a[href^="tel:"], a[href^="mailto:"], a[href*="wa.me"] { visibility: hidden !important }' }) // no phone numbers or addresses in the video
  // Walk down once, so pictures that load late are ready, then return.
  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y < Math.min(height, H * 6); y += H / 2) { await page.evaluate((v) => scrollTo({ top: v, behavior: "instant" }), y); await page.waitForTimeout(250) }
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); await page.waitForTimeout(1200)
  const stops = [0, 1, 2, 3].map((n) => Math.min(n * H * .92, height - H)).filter((y, i, a) => !i || y > a[i - 1] + 80)
  const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10), path = []
  stops.forEach((y, i) => { for (let f = 0; f < FPS * 1.3; f++) path.push(y); const to = stops[i + 1] ?? 0, n = FPS * (i + 1 < stops.length ? 1.1 : 1.3); for (let f = 1; f <= n; f++) path.push(y + (to - y) * ease(f / n)) })
  let last, shot
  for (const [i, y] of path.entries()) {
    const top = Math.round(y)
    if (top !== last || i % 3 === 0) { await page.evaluate((v) => scrollTo({ top: v, behavior: "instant" }), top); shot = await page.screenshot({ type: "jpeg", quality: 92 }); last = top }
    writeFileSync(join(dir, `${String(i).padStart(4, "0")}.jpg`), shot)
    if (!i) await sharp(shot).resize(1280).webp({ quality: 80 }).toFile(`src/assets/posters/${id}.webp`)
  }
  await page.close()
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", join(dir, "%04d.jpg"), "-vf", "scale=1120:-2:flags=lanczos,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", "29", "-movflags", "+faststart", "-an", `public/video/${id}.mp4`])
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", join(dir, "%04d.jpg"), "-vf", "scale=1120:-2:flags=lanczos,format=yuv420p", "-c:v", "libvpx-vp9", "-crf", "38", "-b:v", "0", "-row-mt", "1", "-cpu-used", "2", "-an", `public/video/${id}.webm`])
  rmSync(dir, { recursive: true }); console.log(id, "page", height, "frames", path.length)
}))
await browser.close()
