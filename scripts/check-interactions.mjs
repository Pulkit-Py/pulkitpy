// Uses the interactive parts the way a visitor would.
import assert from "node:assert/strict"
import { chromium } from "playwright"
import { serve } from "./serve.mjs"
const server = await serve(4397), origin = "http://localhost:4397/pulkitpy"
const browser = await chromium.launch()
const open = async (path, options = {}) => { const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: "dark", ...options }); page.on("pageerror", (e) => { throw e }); await page.goto(origin + path); return page }
const checks = {
  "search opens with Ctrl+K, filters, and goes to a page": async () => {
    const p = await open("/"); await p.keyboard.press("Control+k"); await p.keyboard.type("rewards"); await p.keyboard.press("Enter")
    await p.waitForURL("**/work/gatiq-rewards/")
  },
  "terminal answers, completes words and treats input as text": async () => {
    const p = await open("/"); const t = p.locator("#t-home"), out = p.locator(".ask-me .out")
    for (const [say, expect] of [["help", "List the commands"], ["about", "Technical Director"], ["products", "Py Connects"], ["projects", "universal-cicd"], ["skills", "TypeScript"], ["experience", "2017"], ["github", "Four packages"], ["contact", "Book a call"], ["constructor", "don't know"], ["<img src=x onerror=alert(1)>", "don't know"]]) { await t.fill(say); await t.press("Enter"); assert.match(await out.innerText(), new RegExp(expect), say) }
    assert.equal(await out.locator("img").count(), 0)
    await t.fill("cl"); await t.press("Tab"); assert.equal(await t.inputValue(), "clear"); await t.press("Enter"); assert.equal(await out.innerText(), "")
    await t.fill("open py-school"); await t.press("Enter"); await p.waitForURL("**/work/py-school/")
  },
  "product gates work with the mouse, the keyboard and a link": async () => {
    const p = await open("/products/#py-hr"); await p.waitForTimeout(400)
    assert.equal(await p.locator("[role=tab][aria-selected=true] .pname").innerText(), "Py HR")
    await p.click("#tab-qmessage"); assert.equal(await p.locator(".eco .lines .run[data-key$=py-connects]").count(), 2); assert.ok(await p.locator("#panel-qmessage").isVisible()); assert.ok(!(await p.locator("#panel-py-hr").isVisible()))
    await p.keyboard.press("ArrowDown"); assert.equal(await p.evaluate(() => document.activeElement.id), "tab-gatiq-rewards")
  },
  "a flow plays to its end and can be changed": async () => {
    const p = await open("/engineering/"); const f = p.locator("#services .flow"); await f.scrollIntoViewIfNeeded(); await f.locator("button", { hasText: "expired" }).click()
    await p.waitForFunction(() => document.querySelector("#services .wide .end-stop"), null, { timeout: 9000 }); assert.equal(await f.locator(".steps li").count(), 3)
  },
  "the queue keeps an interrupted job and gives up after three": async () => {
    const p = await open("/engineering/"); const q = p.locator(".qs"); await q.scrollIntoViewIfNeeded(); await p.waitForTimeout(1900)
    const sha = await q.locator("[data-lane=run] code").innerText()
    for (let i = 0; i < 3; i++) { await q.locator("[data-do=crash]").click(); assert.ok((await q.locator("[data-lane=wait]").innerText()).includes(sha)); await q.locator("[data-do=crash]").click(); await p.waitForTimeout(150) }
    assert.match(await q.locator("[data-lane=done]").innerText(), new RegExp(`${sha}[\\s\\S]*Gave up after 3`)); assert.notEqual(await q.locator("[data-lane=run] code").innerText(), sha)
  },
  "theme switches and is remembered": async () => {
    const p = await open("/about/"); await p.click("[data-theme-toggle]"); await p.waitForTimeout(900); assert.equal(await p.evaluate(() => document.documentElement.dataset.theme), "light"); await p.reload(); assert.equal(await p.evaluate(() => document.documentElement.dataset.theme), "light")
  },
  "work filter, skill map and chart respond": async () => {
    const p = await open("/work/"); await p.click("[data-topic=AI]"); await p.waitForTimeout(500); assert.equal(await p.locator(".list li:visible").count(), 1)
    await p.goto(origin + "/expertise/"); await p.click("#s-postgresql"); assert.match(await p.locator(".hint").innerText(), /QMessage/); assert.equal(await p.locator(".lines .run.on").count(), 1)
    for (const top of [0, 500, 900, 1300]) { // the list is sticky: its lines must still meet it after scrolling
      await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), top); await p.waitForTimeout(150)
      const off = await p.evaluate(() => { const svg = document.querySelector(".sm .lines").getBoundingClientRect(); return Math.max(...[...document.querySelectorAll(".sm .lines path")].map((l) => { const end = l.getPointAtLength(l.getTotalLength()), b = document.querySelector(`[data-project="${l.dataset.key.split("|")[1]}"]`).getBoundingClientRect(); return Math.hypot(end.x + svg.left - b.left, end.y + svg.top - b.top - b.height / 2) })) })
      assert.ok(off < 2, `lines miss the list by ${off}px at ${top}`)
    }
    await p.goto(origin + "/open-source/"); const c = p.locator(".plot"); await c.focus(); const a = await c.getAttribute("aria-valuetext"); await p.keyboard.press("ArrowLeft"); assert.notEqual(await c.getAttribute("aria-valuetext"), a)
  },
  "blog posts filter by topic": async () => {
    const p = await open("/blog/"); assert.equal(await p.locator("[data-post]:visible").count(), 5); await p.click("[data-topic=AI]"); assert.equal(await p.locator("[data-post]:visible").count(), 1)
  },
  "phone menu opens and leads to a page": async () => {
    const p = await open("/", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await p.tap("[data-open=menu]"); await p.tap("#menu a:has-text('Journey')"); await p.waitForURL("**/journey/")
  },
  "text is all there without JavaScript": async () => {
    const c = await browser.newContext({ javaScriptEnabled: false }), p = await c.newPage(); await p.goto(origin + "/products/"); assert.ok(await p.locator("#panel-py-school h3").isVisible()); await p.goto(origin + "/journey/"); assert.ok(await p.locator("text=The first paid program").isVisible())
  },
  "unknown addresses get the 404 page, and the first portfolio opens": async () => {
    const p = await browser.newPage(); assert.equal((await p.goto(origin + "/nope/deep/")).status(), 404); assert.match(await p.locator("h1").innerText(), /doesn't lead/); assert.equal((await p.goto(origin + "/v1/")).status(), 200)
  },
  "the river draws, floats flowers, keeps pace, and stands still on request": async () => {
    const p = await open("/"); await p.waitForTimeout(2500)
    const ink = (page, c) => page.evaluate((s) => { const c = document.querySelector(s), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 16) n += d[i] > 20; return n }, c)
    assert.ok(await ink(p, "canvas.water") > 5000); await p.click("[data-offer]"); await p.waitForTimeout(1500); assert.ok(await ink(p, ".petals") > 200)
    const fps = await p.evaluate(() => new Promise((r) => { let n = 0; const t = performance.now(); const f = () => { n++; performance.now() - t < 2000 ? requestAnimationFrame(f) : r(n / 2) }; f() })); console.log(`      about ${Math.round(fps)} frames a second, without a graphics card`)
    const still = await open("/", { reducedMotion: "reduce" }); await still.waitForTimeout(900); const pixels = () => still.evaluate(() => document.querySelector("canvas.water").toDataURL()); const c = await pixels(), a = await still.screenshot(); await still.waitForTimeout(700); assert.ok(c === (await pixels()), "the water moved"); assert.ok(a.equals(await still.screenshot()), "something else moved"); assert.ok(await ink(still, "canvas.water") > 5000)
  },
}
let bad = 0
await Promise.all(Object.entries(checks).map(async ([name, run]) => { try { await run(); console.log("ok   ", name) } catch (e) { bad++; console.log("FAIL ", name, "\n", String(e.stack).slice(0, 500)) } }))
await browser.close(); server.close(); server.closeAllConnections(); process.exitCode = bad ? 1 : 0
