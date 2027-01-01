import { cases } from "./cases"
import { companies, person, products, skills } from "./site"

/** When the facts about the person last changed. Update it with them. */
export const profileChanged = "2026-12-28"

/** Search titles and descriptions, by path. A page not listed here uses its own. */
export const search: Record<string, { title: string; description?: string }> = {
  "/": { title: "Pulkit Saini, Technical Director and CTO | Software and AI", description: "Pulkit Saini is Technical Director at GatiQ and co-founder and CTO of Py Digital Solution, building business software, WhatsApp and AI products since 2017." },
  "/products/": { title: "Products: Py Connects, QMessage and more | Pulkit Saini" },
  "/work/": { title: "Case studies: SaaS, AI and developer tools | Pulkit Saini" },
  "/engineering/": { title: "Software architecture, shown running | Pulkit Saini", description: "How Pulkit Saini designs systems: service boundaries, durable queues, AI agent loops, real-time messaging and jobs across servers, as interactive diagrams." },
  "/journey/": { title: "Career journey since 2017 | Pulkit Saini" },
  "/blog/": { title: "Software engineering blog | Pulkit Saini" },
  "/about/": { title: "About Pulkit Saini, Technical Director and CTO", description: "Pulkit Saini leads technology at GatiQ and Py Digital Solution. How projects run, what clients can expect, certifications, and an M.Tech in AI at NIT Sikkim." },
  "/expertise/": { title: "Skills and technologies | Pulkit Saini" },
  "/open-source/": { title: "Open source Python and Node.js packages | Pulkit Saini" },
  "/experiments/": { title: "Prototypes and early Python projects | Pulkit Saini" },
  "/contact/": { title: "Contact Pulkit Saini: book a call" },
  "/work/py-connects/": { title: "Py Connects, business email and office suite | Pulkit Saini", description: "Py Connects gives a company email, chat, meetings, files and documents in one account, with data stored in India. How Pulkit Saini planned and leads it." },
  "/work/qmessage/": { title: "QMessage, WhatsApp marketing platform | Pulkit Saini" },
  "/work/gatiq-rewards/": { title: "GatiQ Rewards, QR loyalty platform | Pulkit Saini", description: "GatiQ Rewards is a loyalty platform for plywood, laminate and hardware brands. Carpenters scan a QR code on the pack and earn points. Case study." },
  "/work/py-school/": { title: "Py School, school management system | Pulkit Saini", description: "Py School is a cloud system for Indian schools: admissions, attendance, fees and exams, with a view for each role. Case study by Pulkit Saini." },
  "/work/universal-cicd/": { title: "universal-cicd, self-hosted deploy server | Pulkit Saini", description: "universal-cicd is a small webhook receiver with no dependencies. Push to GitHub and it deploys that commit on a server you own." },
  "/work/pyforgeai/": { title: "pyforgeai, async Python agent framework | Pulkit Saini" },
  "/work/postman2openapi/": { title: "postman2openapi, Postman to OpenAPI | Pulkit Saini" },
  "/work/geopointdb/": { title: "geopointdb, offline city coordinates | Pulkit Saini" },
}

const live = products.filter((p) => p.status === "live"), packages = cases.filter((c) => c.kind[0] === "Open source")
const list = (all: string[]) => all.slice(0, -1).join(", ") + " and " + all.at(-1)
const area = (name: string) => list(skills.find((s) => s.area === name)!.items.map((i) => i.name))
const plain = (s: string) => s[0].toLowerCase() + s.slice(1).replace(/\.$/, "")

/** Shown on the home page and repeated in structured data and llms.txt, so all three always agree.
 *  Each answer names its subject, because an answer engine may quote it alone. */
export const answers: { q: string; a: string; link: [string, string] }[] = [
  { q: "Who is Pulkit Saini?", a: `Pulkit Saini is Technical Director at ${companies.gatiq.name} and co-founder and CTO of ${companies.pds.name}. The first paid program, a chatbot, came in 2017. An M.Tech in Artificial Intelligence at NIT Sikkim is under way, class of 2028.`, link: ["More about Pulkit", "/about/"] },
  { q: "What does Pulkit Saini do?", a: "Pulkit decides how the products at both companies are designed and run. That covers business software and ERPs, WhatsApp automation, AI agents, and sorting out old systems.", link: ["How Pulkit can help", "/about/"] },
  { q: "Which products has Pulkit Saini helped build?", a: `Four are live: ${list(live.map((p) => p.name))}. Py Connects is a company workplace suite, QMessage handles WhatsApp marketing and support, GatiQ Rewards is a QR loyalty platform, and Py School runs school records and fees.`, link: ["See the products", "/products/"] },
  { q: "What open source has Pulkit Saini published?", a: `${packages.length === 4 ? "Four" : packages.length} packages. ${packages.map((c) => `${c.name}: ${plain(c.line)}`).join(". ")}.`, link: ["See the open source work", "/open-source/"] },
  { q: "Which technologies does Pulkit Saini work with?", a: `Languages: ${area("Languages")}. Frontend: ${area("Frontend")}. Backend: ${area("Backend")}. Databases: ${area("Databases")}.`, link: ["See where each was used", "/expertise/"] },
  { q: "How do I work with Pulkit Saini?", a: "Book a call and explain the problem. No slides are needed. You then get a written scope that says what will be built, what won't, and what it depends on.", link: ["Contact Pulkit", "/contact/"] },
]

/** Everything here is already on the About page. */
export const credentials = {
  awards: ["First runner-up, Startup Conclave, Uttarakhand", "First runner-up, Technomax 2022, RIT Roorkee"],
  certificates: [["Microsoft Certified: Azure AI Fundamentals", "Microsoft"], ["Microsoft Technology Associate: Security Fundamentals", "Microsoft"], ["R Training", "Spoken Tutorial, IIT Bombay"]],
  about: person.description,
}
