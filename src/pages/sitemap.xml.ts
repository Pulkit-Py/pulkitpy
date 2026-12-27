import type { APIRoute } from "astro"
import { url } from "../data/site"
import { routes } from "../lib/routes"
export const GET: APIRoute = async ({ site }) => new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${(await routes()).map((r) => `  <url><loc>${site!.origin}${url(r)}</loc></url>`).join("\n")}\n</urlset>\n`, { headers: { "content-type": "application/xml" } })
