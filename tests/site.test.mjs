// Checks the built files in dist/. Run "npm run build" first.
import assert from "node:assert/strict"
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import test from "node:test"

const dist = new URL("../dist/", import.meta.url).pathname
const all = readdirSync(dist, { recursive: true }).map(String)
const pages = all.filter((f) => f.endsWith(".html") && !f.startsWith("v1")).map((file) => ({ file, html: readFileSync(join(dist, file), "utf8") }))
const text = (html) => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ")

test("every internal link, image and anchor leads somewhere", () => {
  const broken = new Set()
  for (const { file, html } of pages) for (const [, raw] of html.matchAll(/(?:href|src|data-href)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|data:)/.test(raw)) continue
    if (raw.startsWith("#")) { if (!html.includes(`id="${raw.slice(1)}"`)) broken.add(`${file}: ${raw}`); continue }
    if (!raw.startsWith("/pulkitpy/")) { broken.add(`${file}: outside the base path: ${raw}`); continue }
    const [path, hash] = raw.slice("/pulkitpy/".length).split("#")
    let target = join(dist, decodeURI(path))
    if (existsSync(target) && statSync(target).isDirectory()) target = join(target, "index.html")
    if (!existsSync(target)) broken.add(`${file}: ${raw}`)
    else if (hash && !readFileSync(target, "utf8").includes(`id="${hash}"`)) broken.add(`${file}: ${raw}`)
  }
  assert.deepEqual([...broken], [])
})

test("each page has its own title, description, canonical address, card and one main heading", () => {
  const titles = new Set(), descriptions = new Set()
  for (const { file, html } of pages) {
    const get = (r) => html.match(r)?.[1]
    const title = get(/<title>([^<]+)/), description = get(/name="description" content="([^"]+)/)
    assert.ok(title && !titles.has(title), `${file}: title`); titles.add(title)
    assert.ok(description && description.length >= 45 && !descriptions.has(description), `${file}: description`); descriptions.add(description)
    assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1, `${file}: h1`)
    assert.ok(get(/rel="canonical" href="(https:\/\/pulkit-py\.github\.io\/pulkitpy\/[^"]*)"/), `${file}: canonical`)
    const card = get(/og:image" content="https:\/\/pulkit-py\.github\.io\/pulkitpy\/([^"]+)/)
    assert.ok(existsSync(join(dist, card)), `${file}: ${card}`)
    const data = JSON.parse(get(/application\/ld\+json">([\s\S]*?)<\/script>/))
    assert.ok(data["@graph"].some((x) => x["@type"] === "Person"), `${file}: structured data`)
  }
})

test("every image has alternative text", () => {
  for (const { file, html } of pages) for (const [tag] of html.matchAll(/<img[^>]*>/g)) assert.match(tag, /\salt(=|\s|>)/, `${file}: ${tag.slice(0, 120)}`)
})

test("nothing private is published", () => {
  const files = all.filter((f) => /\.(html|js|css|xml|txt|svg)$/.test(f) && !f.startsWith("v1"))
  for (const f of files) {
    const s = readFileSync(join(dist, f), "utf8")
    assert.doesNotMatch(s, /[\w.+-]+@(gmail|gatiq|pydigitalsolution|pyconnects)\.\w+/i, `${f}: email address`)
    assert.doesNotMatch(s, /(ghp_|github_pat_|gho_|npm_[A-Za-z0-9]{20}|AKIA[0-9A-Z]{12})/, `${f}: token`)
    if (f.endsWith(".html")) {
      assert.doesNotMatch(text(s), /\+?91[\s-]?\d{5}[\s-]?\d{5}|\b\d{1,3}(\.\d{1,3}){3}\b/, `${f}: phone number or server address`)
      assert.doesNotMatch(text(s), /cPanel|LiveKit|MongoDB Atlas|localhost|pymail/i, `${f}: internal detail`)
    }
  }
})

test("the sitemap lists every page, and the first portfolio is still there", () => {
  const map = readFileSync(join(dist, "sitemap.xml"), "utf8")
  for (const { file } of pages.filter((p) => p.file !== "404.html")) assert.ok(map.includes(`/pulkitpy/${file.replace(/index\.html$/, "")}</loc>`), file)
  assert.ok(existsSync(join(dist, "v1/index.html")) && existsSync(join(dist, "404.html")))
})

test("search engines and answer engines get complete, matching facts", () => {
  const facts = (html) => JSON.parse(html.match(/application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"]
  for (const { file, html } of pages) {
    const title = html.match(/<title>([^<]+)/)[1], description = html.match(/name="description" content="([^"]+)/)[1], graph = facts(html), ids = new Set(graph.map((x) => x["@id"]))
    assert.ok(title.length <= 62, `${file}: title is ${title.length} letters`); assert.ok(description.length <= 165, `${file}: description is ${description.length} letters`)
    assert.equal(/name="robots" content="noindex"/.test(html), file === "404.html", `${file}: robots`)
    for (const [, id] of JSON.stringify(graph).matchAll(/\{"@id":"([^"]+)"\}/g)) assert.ok(ids.has(id), `${file}: nothing is called ${id}`)
    const photo = graph.find((x) => x["@type"] === "Person").image; assert.ok(existsSync(join(dist, photo.split("/pulkitpy/")[1])), `${file}: ${photo}`)
  }
  const home = pages.find((p) => p.file === "index.html").html, seen = text(home).replace(/\s+/g, " ").replaceAll("&#39;", "'"), llms = readFileSync(join(dist, "llms.txt"), "utf8")
  const questions = facts(home).find((x) => x["@type"] === "FAQPage").mainEntity; assert.equal(questions.length, 6)
  for (const { name, acceptedAnswer } of questions) { assert.ok(seen.includes(name) && seen.includes(acceptedAnswer.text), `not visible on the page: ${name}`); assert.ok(llms.includes(acceptedAnswer.text), `not in llms.txt: ${name}`) }
  for (const f of ["llms.txt", "llms-full.txt"]) for (const [, path] of readFileSync(join(dist, f), "utf8").matchAll(/https:\/\/pulkit-py\.github\.io\/pulkitpy\/([^)\s]*)/g)) assert.ok(existsSync(join(dist, path)), `${f}: ${path}`)
})
