import { getCollection } from "astro:content"
import { cases } from "../data/cases"
import { more, nav } from "../data/site"
export const routes = async () => ["/", ...nav.map((n) => n.href), ...more.map((n) => n.href), ...cases.map((c) => `/work/${c.id}/`), ...(await getCollection("blog")).map((p) => `/blog/${p.id}/`)]
