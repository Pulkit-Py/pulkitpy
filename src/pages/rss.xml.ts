import type { APIRoute } from "astro"
import { getCollection } from "astro:content"
import { url } from "../data/site"
const safe = (s: string) => s.replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" })[c]!)
export const GET: APIRoute = async ({ site }) => {
  const posts = (await getCollection("blog")).sort((a, b) => +b.data.date - +a.data.date)
  const items = posts.map((p) => { const link = site!.origin + url(`/blog/${p.id}/`); return `<item><title>${safe(p.data.title)}</title><link>${link}</link><guid>${link}</guid><description>${safe(p.data.description)}</description><pubDate>${p.data.date.toUTCString()}</pubDate></item>` })
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Blog by Pulkit Saini</title><link>${site!.origin + url("/blog/")}</link><description>Notes on engineering decisions</description>${items.join("")}</channel></rss>`, { headers: { "content-type": "application/xml" } })
}
