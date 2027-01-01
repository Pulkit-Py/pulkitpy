import type { APIRoute } from "astro"
import { getCollection } from "astro:content"
import { profileChanged } from "../data/seo"
import { url } from "../data/site"
import { routes } from "../lib/routes"
// Only dates that are known to be true. Search engines ignore the field if it is just the build date.
export const GET: APIRoute = async ({ site }) => {
  const posts = await getCollection("blog"), day = (d: Date) => d.toISOString().slice(0, 10), newest = posts.map((p) => day(p.data.updated ?? p.data.date)).sort().at(-1)!
  const changed: Record<string, string> = { "/": profileChanged, "/about/": profileChanged, "/blog/": newest, ...Object.fromEntries(posts.map((p) => [`/blog/${p.id}/`, day(p.data.updated ?? p.data.date)])) }
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${(await routes()).map((r) => `  <url><loc>${site!.origin}${url(r)}</loc>${changed[r] ? `<lastmod>${changed[r]}</lastmod>` : ""}</url>`).join("\n")}\n</urlset>\n`, { headers: { "content-type": "application/xml" } })
}
