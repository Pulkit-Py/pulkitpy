// Shared by the search palette and the terminal, so both know the same places.
import { booking, more, nav, products, social, url } from "../data/site"
import { cases } from "../data/cases"

export interface Place { name: string; hint: string; href: string }
export const places: Place[] = [
  { name: "Home", hint: "Start here", href: url("/") },
  ...[...nav, ...more].map((n) => ({ name: n.name, hint: "Page", href: url(n.href) })),
  ...cases.map((c) => ({ name: c.name, hint: "Case study", href: url(`/work/${c.id}/`) })),
  ...products.filter((p) => !p.work).map((p) => ({ name: p.name, hint: "In development", href: url("/products/") + `#${p.id}` })),
  { name: "Book a call", hint: "Calendar", href: booking },
  ...social.map((s) => ({ name: s.name, hint: "Profile", href: s.href })),
]
