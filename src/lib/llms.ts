// Plain-text versions of the site for AI tools that look for them (llmstxt.org).
import { getCollection } from "astro:content"
import { cases } from "../data/cases"
import { answers, credentials } from "../data/seo"
import { booking, makers, person, products, social, statusText, url } from "../data/site"
const root = import.meta.env.SITE.replace(/\/$/, ""), at = (path: string) => root + url(path)
const sorted = async () => (await getCollection("blog")).sort((a, b) => +b.data.date - +a.data.date || a.id.localeCompare(b.id))
const head = `# ${person.name}\n\n> ${person.description}\n`
const reply = (body: string) => new Response(body.trim() + "\n", { headers: { "content-type": "text/plain; charset=utf-8" } })

export const short = async () => reply(`${head}
## Quick answers

${answers.map((x) => `- ${x.q} ${x.a}`).join("\n")}

## Main pages

- [About](${at("/about/")}): roles, how projects run, recognition and study
- [Products](${at("/products/")}): every product, its maker and its status
- [Expertise](${at("/expertise/")}): technologies, each linked to where it was used
- [Journey](${at("/journey/")}): the work year by year since 2017
- [Engineering](${at("/engineering/")}): how the systems are designed
- [Contact](${at("/contact/")}): how to get in touch

## Case studies

${cases.map((c) => `- [${c.name}](${at(`/work/${c.id}/`)}): ${c.overview}`).join("\n")}

## Blog

${(await sorted()).map((p) => `- [${p.data.title}](${at(`/blog/${p.id}/`)}): ${p.data.description}`).join("\n")}

## Optional

- [Everything in one file](${at("/llms-full.txt")})
${social.map((s) => `- [${s.name}](${s.href})`).join("\n")}`)

export const full = async () => reply(`${head}
Website: ${at("/")}
Book a call: ${booking}

## Quick answers

${answers.map((x) => `### ${x.q}\n\n${x.a}`).join("\n\n")}

## Awards and certificates

${[...credentials.awards, ...credentials.certificates.map(([name]) => name)].map((x) => `- ${x}`).join("\n")}

## Products

${products.map((p) => `### ${p.name}\n\n${p.line} ${p.detail}\n\nMade by ${makers(p.by)}. Status: ${statusText[p.status]}.${p.parts.length ? "\n\n" + p.parts.map((x) => `- ${x.name}: ${x.line}`).join("\n") : ""}`).join("\n\n")}

## Case studies

${cases.map((c) => `### ${c.name}: ${c.headline}\n\n${c.overview}\n\nPulkit's role: ${c.role}\n\nProblem: ${c.problem}\n\nSolution: ${c.solution}\n\nSource: ${at(`/work/${c.id}/`)}`).join("\n\n")}

## Blog posts

${(await sorted()).map((p) => `### ${p.data.title}\n\nPublished ${p.data.date.toISOString().slice(0, 10)}. Source: ${at(`/blog/${p.id}/`)}\n\n${p.body!.trim().replace(/^## /gm, "#### ").replaceAll("](/pulkitpy/", `](${at("/")}`)}`).join("\n\n")}`)
