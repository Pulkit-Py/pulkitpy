// Uses the interactive parts the way a visitor would.
import assert from "node:assert/strict"
import { chromium } from "playwright"
import { serve } from "./serve.mjs"
const server = await serve(4397), origin = "http://localhost:4397/pulkitpy"
const browser = await chromium.launch()
// The browser drops its fade between pages if the window resizes meanwhile. The page still opens.
const skipped = /^Transition was aborted because of invalid state\. (Viewport size changed|Page already revealed)$/, broken = []
const open = async (path, options = {}) => { const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: "dark", ...options }); page.on("pageerror", (e) => { if (!skipped.test(e.message)) broken.push(`${path}: ${e.message}`) }); await page.goto(origin + path); return page }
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
  "the product map works with the mouse, the keyboard and a link": async () => {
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
      const miss = () => p.evaluate(() => { const svg = document.querySelector(".sm .lines").getBoundingClientRect(); return Math.max(...[...document.querySelectorAll(".sm .lines path")].map((l) => { const end = l.getPointAtLength(l.getTotalLength()), b = document.querySelector(`[data-project="${l.dataset.key.split("|")[1]}"]`).getBoundingClientRect(); return Math.hypot(end.x + svg.left - b.left, end.y + svg.top - b.top - b.height / 2) })) })
      let off = await miss(); for (let i = 0; i < 20 && off >= 2; i++) { await p.waitForTimeout(100); off = await miss() } // a busy machine may need a moment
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
  "the home page switches between systems by mouse and keyboard, and each one plays": async () => {
    const p = await open("/"); const tabs = p.locator(".names [role=tab]"), shown = p.locator(".system:visible"); assert.equal(await tabs.count(), 6); assert.equal(await shown.count(), 1)
    await tabs.nth(1).click(); assert.equal(await shown.getAttribute("id"), "run-qmessage"); await p.waitForSelector("#run-qmessage .on")
    await p.keyboard.press("End"); assert.equal(await shown.getAttribute("id"), "run-pyforgeai"); await p.keyboard.press("ArrowRight"); assert.equal(await shown.getAttribute("id"), "run-py-connects")
    await p.locator("#run-py-connects .stage").scrollIntoViewIfNeeded(); await p.waitForSelector("#run-py-connects [data-node=docs].end-ok", { state: "attached", timeout: 25000 })
    const plain = await browser.newPage({ javaScriptEnabled: false }); await plain.goto(origin + "/"); assert.equal(await plain.locator(".system:visible").count(), 6)
  },
  "product videos play in view, pause when asked or out of view, and wait when less motion is wanted": async () => {
    const p = await open("/"); const v = (page, n) => page.evaluate((i) => { const x = document.querySelectorAll(".frame video")[i]; return { on: !x.paused, at: x.currentTime } }, n), go = (page, n) => page.evaluate((i) => document.querySelectorAll(".frame")[i].scrollIntoView({ block: "center", behavior: "instant" }), n)
    await go(p, 0); await p.waitForFunction(() => document.querySelector(".frame video").currentTime > .3, null, { timeout: 20000 })
    await p.locator(".play").first().click(); assert.equal((await v(p, 0)).on, false); await p.waitForFunction(() => /^Play the Py Connects/.test(document.querySelector(".play").ariaLabel), null, { timeout: 3000 })
    await go(p, 2); await p.waitForFunction(() => document.querySelectorAll(".frame video")[2].currentTime > .1, null, { timeout: 20000 }); await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); await p.waitForTimeout(600); assert.equal((await v(p, 2)).on, false, "a video out of view kept playing"); await go(p, 0); await p.waitForTimeout(600)
    assert.equal((await v(p, 0)).on, false, "a video the visitor stopped started again")
    const calm = await open("/", { reducedMotion: "reduce" }); await go(calm, 0); await calm.waitForTimeout(900); assert.equal((await v(calm, 0)).on, false)
  },
  "choosing one product in the Py Connects diagram shows only that one": async () => {
    const p = await open("/", { reducedMotion: "reduce" }); const f = "#run-py-connects ", lit = () => p.locator(f + ".wide .node.on").evaluateAll((all) => all.map((n) => n.dataset.node).sort().join())
    await p.click(f + ".wide [data-node=drive]"); assert.equal(await lit(), "app,drive,gate"); assert.equal(await p.locator(f + "[data-screen]:visible").getAttribute("data-screen"), "drive"); assert.match(await p.locator(f + ".steps").innerText(), /Drive: Files for the whole team/)
    await p.focus(f + ".wide [data-node=meet]"); await p.keyboard.press("Enter"); assert.equal(await lit(), "app,gate,meet"); assert.equal(await p.locator(f + "[data-screen]:visible").getAttribute("data-screen"), "meet"); await p.click(f + ".wide [data-node=sign-in]"); assert.equal(await p.locator(f + "[data-screen]:visible").count(), 0); assert.equal(await p.locator(f + ".wide [aria-pressed=true]").count(), 1)
    await p.locator(f + "[data-scenario]").first().click(); assert.equal(await p.locator(f.trim() + " .flow[data-solo]").count(), 0); assert.equal(await lit(), "app,calendar,chat,docs,gate,mail")
  },
  "the scroll stories show one readable sentence at a time, reach 2026, and stay plain on phones and for less motion": async () => {
    const p = await open("/"), at = (sel, part) => p.evaluate(([s, a]) => { const e = document.querySelector(s); scrollTo({ top: e.getBoundingClientRect().top + scrollY + a * (e.offsetHeight - innerHeight), behavior: "instant" }) }, [sel, part])
    await p.waitForSelector("[data-hello] .line div", { state: "attached" })
    for (let i = 0; i < 4; i++) {
      await at("[data-hello]", (i + .25) / 3.45); await p.waitForTimeout(1500)
      const lit = await p.evaluate(() => [...document.querySelectorAll("[data-hello] .line")].map((l) => +getComputedStyle(l).opacity * Math.min(...[...l.children].map((w) => +getComputedStyle(w).opacity))))
      lit.forEach((o, n) => assert.ok(n === i ? o > .97 : o < .03, `sentence ${n + 1} is at ${o} while ${i + 1} should show`))
    }
    await at("[data-path]", 1); await p.waitForTimeout(1500); const box = await p.locator(".years li").last().boundingBox(); assert.ok(box.x >= 0 && box.x + box.width <= 1440, "2026 is cut off")
    assert.ok(await p.locator("[data-path] h2").evaluate((h) => { const r = h.getBoundingClientRect(); return r.left >= 0 && r.right < innerWidth && r.top > 0 }), "the heading is out of sight")
    for (const how of [{ viewport: { width: 390, height: 844 } }, { reducedMotion: "reduce" }]) { const q = await open("/", how); await q.waitForTimeout(800); assert.equal(await q.evaluate(() => performance.getEntriesByType("resource").some((r) => /tale/.test(r.name))), false); assert.ok(await q.locator("[data-hello] .line").evaluateAll((all) => all.every((l) => getComputedStyle(l).opacity === "1"))) }
  },
  "the blog picture follows the mouse and the keyboard, and all six badges hang still in the end": async () => {
    const p = await open("/"), row = p.locator("[data-posts] li"), shown = () => p.locator("[data-posts] .pane.on").getAttribute("href"), link = (n) => row.nth(n).locator("a").getAttribute("href")
    assert.equal(await row.count(), 4); await row.nth(2).hover(); assert.equal(await shown(), await link(2)); await row.nth(1).locator("a").focus(); assert.equal(await shown(), await link(1)); assert.equal(await p.locator("[data-posts] .pane:visible").count(), 2)
    await p.locator("[data-badges] ul").scrollIntoViewIfNeeded(); await p.waitForTimeout(4500)
    const tilt = await p.locator(".hang").evaluateAll((all) => all.map((h) => { const m = new DOMMatrix(getComputedStyle(h).transform); return Math.abs(m.b) + Math.abs(m.f) })); assert.equal(tilt.length, 6); assert.ok(tilt.every((t) => t < .02), tilt.join())
  },
  "product panels stack, rest the video underneath, and come back for shortcuts and the keyboard": async () => {
    const p = await open("/products/"), seen = (n) => p.evaluate((i) => { const a = document.querySelectorAll("[data-stack] article")[i], r = a.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 4, r.top + r.height / 2); return a.contains(hit) }, n), paused = (n) => p.evaluate((i) => document.querySelectorAll(".frame video")[i].paused, n)
    await p.waitForTimeout(900); await p.click(".jump a >> nth=0"); await p.waitForFunction(() => document.querySelector(".frame video").currentTime > .2, null, { timeout: 20000 })
    // A visible preview can already be playing before the shortcut is clicked.
    // Wait for the anchor scroll, rather than treating playback as scroll completion.
    await p.waitForFunction(() => { const r = document.querySelector("[data-stack] article").getBoundingClientRect(); return r.top > 0 && r.top < 100 }); await p.waitForFunction(() => { const y = scrollY, same = window.restedAt === y; window.restedAt = y; return same }, null, { polling: 300 })
    assert.ok(await seen(0))
    await p.locator("#see-gatiq-rewards").evaluate((e) => e.scrollIntoView({ block: "start", behavior: "instant" })); await p.waitForTimeout(1200)
    assert.ok(await seen(2), "the third panel should be on top"); assert.equal(await seen(0), false); assert.ok(await paused(0) && await paused(1), "a covered video kept playing")
    await p.locator("[data-stack] article >> nth=0").locator("a").first().focus(); await p.waitForTimeout(900); assert.ok(await seen(0), "the focused panel stayed hidden")
    const phone = await open("/products/", { viewport: { width: 390, height: 844 } }); assert.equal(await phone.locator("[data-stack] article >> nth=0").evaluate((a) => getComputedStyle(a).position), "static")
  },
  "every page finishes its motion: nothing stays hidden, shortcuts land in place, and dialogs hold the page": async () => {
    const p = await open("/work/"), loaded = () => p.waitForFunction(() => document.documentElement.classList.contains("lenis"))
    for (const path of ["/work/", "/work/qmessage/", "/engineering/", "/expertise/", "/journey/", "/open-source/", "/experiments/", "/blog/", "/blog/letters-as-stones/", "/about/", "/contact/"]) {
      await p.goto(origin + path); await loaded(); await p.waitForTimeout(300)
      const tall = await p.evaluate(() => document.documentElement.scrollHeight)
      for (let y = 0; y <= tall; y += 450) { await p.evaluate((v) => scrollTo({ top: v, behavior: "instant" }), y); await p.waitForTimeout(70) }
      const hidden = () => p.evaluate(() => [...document.querySelectorAll("main :is(h1, h2, [data-rise] > *, [data-wipe], .wide, [data-type] *, [data-ink] *, [data-draw]), main h2 *")].filter((e) => { if (!e.getClientRects().length || e.closest(".sr")) return false; const c = getComputedStyle(e), m = new DOMMatrix(c.transform); return (+c.opacity < .97 && !e.matches(".lines")) || Math.abs(m.f) > 2 || (e.matches("[data-draw]") && Math.min(m.a, m.d) < .97) || (e.matches("[data-wipe], .wide") && /(?<!-)\b[1-9]\d*(\.\d+)?%/.test(c.clipPath)) }).map((e) => `${e.tagName}.${e.className.baseVal ?? e.className}: ${e.textContent.slice(0, 30)}`))
      let left = await hidden(); for (let i = 0; i < 30 && left.length; i++) { await p.waitForTimeout(150); left = await hidden() }
      assert.deepEqual(left, [], `${path} left things hidden`)
    }
    for (const [path, rows, topics] of [["/work/", ".list li", ["AI", "Developer tools", "Education", "Everything"]], ["/blog/", ".posts li", ["AI", "Design", "All posts"]]]) {
      await p.goto(origin + path); await loaded(); await p.waitForTimeout(400)
      for (const t of topics) { await p.click(`[data-topic="${t}"]`); await p.waitForFunction((s) => [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length && e.getBoundingClientRect().top < innerHeight * .85 && e.getBoundingClientRect().bottom > 0).every((e) => +getComputedStyle(e).opacity > .97), rows, { timeout: 5000 }) }
    }
    await p.goto(origin + "/engineering/"); await loaded(); await p.click("a[href='#agents']"); let was = -1, now = 0; while (was !== now) { was = now; await p.waitForTimeout(400); now = await p.evaluate(() => scrollY) }
    const at = await p.evaluate(() => document.querySelector("#agents").getBoundingClientRect().top); assert.ok(at > 40 && at < 140, `the shortcut stopped ${at}px from the top`)
    await p.keyboard.press("Control+k"); await p.mouse.move(700, 850); await p.mouse.wheel(0, 900); await p.waitForTimeout(600); assert.equal(await p.evaluate(() => scrollY), now, "the page moved behind the search"); await p.keyboard.press("Escape"); await p.mouse.wheel(0, 900); await p.waitForFunction((y) => scrollY > y + 300, now)
  },
  "unknown addresses get the 404 page, and the first portfolio opens": async () => {
    const p = await browser.newPage(); assert.equal((await p.goto(origin + "/nope/deep/")).status(), 404); assert.match(await p.locator("h1").innerText(), /doesn't lead/); assert.equal((await p.goto(origin + "/v1/")).status(), 200)
  },
  "the river draws, floats icons, keeps pace, and stands still on request": async () => {
    const p = await open("/"); await p.waitForTimeout(2500)
    const ink = (page, c) => page.evaluate((s) => { const c = document.querySelector(s), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 16) n += d[i] > 20; return n }, c)
    assert.ok(await ink(p, "canvas.water") > 5000); assert.ok(await ink(p, ".chips") > 200)
    // The first icons have long left a phone screen by now, so anything seen here came with the steady supply.
    const phone = await open("/", { viewport: { width: 390, height: 844 } }); await phone.waitForTimeout(22000); let seen = 0
    for (let i = 0; i < 8; i++) { seen += await ink(phone, ".chips") > 100; await phone.waitForTimeout(500) }
    assert.ok(seen >= 6, `icons seen in ${seen} of 8 looks`); await phone.close()
    const fps = await p.evaluate(() => new Promise((r) => { let n = 0; const t = performance.now(); const f = () => { n++; performance.now() - t < 2000 ? requestAnimationFrame(f) : r(n / 2) }; f() })); console.log(`      about ${Math.round(fps)} frames a second, without a graphics card`)
    const still = await open("/", { reducedMotion: "reduce" }); await still.waitForTimeout(900); const pixels = () => still.evaluate(() => document.querySelector("canvas.water").toDataURL()); const c = await pixels(), a = await still.screenshot(); await still.waitForTimeout(700); assert.ok(c === (await pixels()), "the water moved"); assert.ok(a.equals(await still.screenshot()), "something else moved"); assert.ok(await ink(still, "canvas.water") > 5000)
  },
}
let bad = 0
// A few at a time, so a busy machine does not fail them by being slow. ONLY=word runs the ones whose name contains it.
const queue = Object.entries(checks).filter(([name]) => name.includes(process.env.ONLY ?? "")).reverse()
await Promise.all(Array.from({ length: 4 }, async () => { for (let next; (next = queue.pop());) { const [name, run] = next; try { await run(); console.log("ok   ", name) } catch (e) { bad++; console.log("FAIL ", name, "\n", String(e.stack).slice(0, 500)) } } }))
broken.forEach((e) => { bad++; console.log("FAIL  script error on", e) })
await browser.close(); server.close(); server.closeAllConnections(); process.exitCode = bad ? 1 : 0
