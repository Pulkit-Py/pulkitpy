export const base = import.meta.env.BASE_URL.replace(/\/$/, "")
export const url = (path = "/") => `${base}${path}`
export const booking = "https://calendar.pyconnects.com/book/pulkit-saini-gatiq"

export const person = {
  name: "Pulkit Saini",
  statement: "I don't just write code. I build technology ecosystems.",
  description:
    "Pulkit Saini is Technical Director at GatiQ and co-founder and CTO of Py Digital Solution, working across the design and engineering of business software, AI products and the systems behind them.",
}

export const social = [
  { name: "GitHub", href: "https://github.com/Pulkit-Py" },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/pulkit-py/" },
  { name: "YouTube", href: "https://www.youtube.com/pulkitpy" },
  { name: "X", href: "https://x.com/pulkit_py" },
  { name: "Instagram", href: "https://www.instagram.com/pulkit_py/" },
]

export const nav = [
  { name: "Products", href: "/products/" },
  { name: "Work", href: "/work/" },
  { name: "Engineering", href: "/engineering/" },
  { name: "Journey", href: "/journey/" },
  { name: "Blog", href: "/blog/" },
  { name: "About", href: "/about/" },
]
export const more = [
  { name: "Expertise", href: "/expertise/" },
  { name: "Open source", href: "/open-source/" },
  { name: "Experiments", href: "/experiments/" },
  { name: "Contact", href: "/contact/" },
]

/** Gate positions double as product status everywhere on the site. */
export type Status = "live" | "building"
export const statusText: Record<Status, string> = { live: "Live", building: "In development" }

export type Company = "gatiq" | "pds"
export const companies: Record<Company, { name: string; role: string; href: string; about: string }> = {
  gatiq: { name: "GatiQ", role: "Technical Director", href: "https://gatiq.in", about: "IT services and product company" },
  pds: { name: "Py Digital Solution", role: "Co-founder and CTO", href: "https://www.pydigitalsolution.me/", about: "Websites, apps, ERP, AI and cloud for businesses since 2017" },
}

export interface Product {
  id: string; name: string; by: Company[]; status: Status; line: string; detail: string
  href?: string; work?: string
  parts: { name: string; line: string; status: Status }[]
}
export const makers = (by: Company[]) => by.map((c) => companies[c].name).join(" and ")
/** GatiQ's products, then the shared ones, then Py Digital Solution's, so channels on the map never cross. */
export const mapOrder = () => [...products].sort((a, b) => side(a) - side(b))
const side = (p: Product) => (p.by.length > 1 ? 1 : p.by[0] === "gatiq" ? 0 : 2)
export const products: Product[] = [
  {
    id: "py-connects", name: "Py Connects", by: ["gatiq", "pds"], status: "live", href: "https://pyconnects.com/", work: "py-connects",
    line: "One account for a company's email, chat, meetings, files, documents and signatures.",
    detail: "Built by both companies together, so Indian businesses can keep their everyday work on servers in India, with a team they can call.",
    parts: [
      { name: "Py Mail", line: "Business email on your own domain", status: "live" },
      { name: "Py Chat", line: "Channels and direct messages", status: "live" },
      { name: "Py Calendar", line: "Shared calendars beside your mail", status: "live" },
      { name: "Py Drive", line: "Team files, with sharing you control", status: "live" },
      { name: "Py Docs", line: "Documents in the browser", status: "live" },
      { name: "Py Sheets", line: "Spreadsheets in the browser", status: "live" },
      { name: "Py Slides", line: "Presentations in the browser", status: "live" },
      { name: "Py Meet", line: "Video meetings with guests", status: "live" },
      { name: "Py Sign", line: "Send a document and collect signatures", status: "live" },
    ],
  },
  {
    id: "qmessage", name: "QMessage", by: ["gatiq"], status: "live", href: "https://qmessage.in/", work: "qmessage",
    line: "WhatsApp campaigns, chatbots and one shared inbox for the whole team.",
    detail: "Runs on the official WhatsApp Business Platform, so sales and support stop living on one person's phone.",
    parts: [
      { name: "Campaigns", line: "Approved templates to a tag, a list or a CSV", status: "live" },
      { name: "Chatbots", line: "Drawn on a canvas, with a hand-over to people", status: "live" },
      { name: "Live chat", line: "One inbox for the whole team", status: "live" },
      { name: "Developer API", line: "Send messages from your own software", status: "live" },
    ],
  },
  {
    id: "gatiq-rewards", name: "GatiQ Rewards", by: ["gatiq"], status: "live", href: "https://rewards.gatiq.in/", work: "gatiq-rewards",
    line: "QR rewards that reach the carpenter who fits the product.",
    detail: "For plywood, laminate and hardware brands that could only see their distributors until now.",
    parts: [
      { name: "Unique codes", line: "A QR code on every pack, scanned or typed", status: "live" },
      { name: "Claim checks", line: "Duplicate and tamper checks before a reward", status: "live" },
      { name: "Reward balance", line: "Points a karigar can see straight away", status: "live" },
    ],
  },
  {
    id: "py-school", name: "Py School", by: ["pds"], status: "live", href: "https://www.pyschoolsolutions.com/", work: "py-school",
    line: "Admissions, attendance, fees, exams and parents in one school system.",
    detail: "Live in 6+ schools with 1,200+ students.",
    parts: [
      { name: "Admissions", line: "Records and IDs created in one step", status: "live" },
      { name: "Students", line: "Year-by-year history from entry to leaving", status: "live" },
      { name: "Fees", line: "What is due and what has been paid", status: "live" },
      { name: "Attendance", line: "Daily marking with monthly summaries", status: "live" },
      { name: "Examinations", line: "Marks, results and progression", status: "live" },
      { name: "Teacher, student and parent views", line: "Each role sees only its own part", status: "live" },
    ],
  },
  {
    id: "py-hr", name: "Py HR", by: ["pds"], status: "building",
    line: "Attendance, leave, payroll and performance, with project tracking built in.",
    detail: "Announced by Py Digital Solution as coming soon.", href: "https://www.pydigitalsolution.me/products/py-hr", parts: [],
  },
  {
    id: "q-compliance", name: "Q-Compliance", by: ["gatiq"], status: "building",
    line: "One register of filings, licences and renewals for compliance firms.",
    detail: "In development at GatiQ, with a pilot list open.", href: "https://gatiq.in/products", parts: [],
  },
]

export interface Skill { name: string; projects: string[] }
export const projectNames: Record<string, string> = {
  "py-connects": "Py Connects", qmessage: "QMessage", "gatiq-rewards": "GatiQ Rewards", "py-school": "Py School",
  "universal-cicd": "universal-cicd", pyforgeai: "pyforgeai", postman2openapi: "postman2openapi", geopointdb: "geopointdb",
  early: "Early projects",
}
export const skills: { area: string; items: Skill[] }[] = [
  { area: "Languages", items: [
    { name: "TypeScript", projects: ["py-connects", "qmessage"] },
    { name: "JavaScript", projects: ["universal-cicd", "gatiq-rewards", "py-school", "early"] },
    { name: "Python", projects: ["pyforgeai", "postman2openapi", "geopointdb", "py-school", "early"] },
  ] },
  { area: "Frontend", items: [
    { name: "React", projects: ["py-connects", "qmessage", "gatiq-rewards"] },
    { name: "Next.js", projects: ["qmessage"] },
    { name: "Tailwind CSS", projects: ["qmessage", "gatiq-rewards"] },
  ] },
  { area: "Backend", items: [
    { name: "Node.js and Express", projects: ["py-connects", "gatiq-rewards", "universal-cicd"] },
    { name: "NestJS", projects: ["qmessage"] },
    { name: "Flask", projects: ["py-school"] },
    { name: "Async Python", projects: ["pyforgeai"] },
  ] },
  { area: "Mobile", items: [{ name: "React Native (Expo)", projects: ["py-connects"] }] },
  { area: "Databases", items: [
    { name: "PostgreSQL", projects: ["qmessage"] },
    { name: "MongoDB", projects: ["py-connects", "py-school", "gatiq-rewards"] },
    { name: "Redis", projects: ["qmessage", "gatiq-rewards"] },
    { name: "SQLite", projects: ["geopointdb"] },
  ] },
  { area: "Cloud and DevOps", items: [
    { name: "Docker", projects: ["py-connects", "qmessage", "gatiq-rewards", "postman2openapi"] },
    { name: "Linux, Nginx and systemd", projects: ["universal-cicd", "py-connects"] },
    { name: "GitHub Actions", projects: ["universal-cicd", "postman2openapi"] },
  ] },
  { area: "Artificial intelligence", items: [
    { name: "LLM agents and tools", projects: ["pyforgeai"] },
    { name: "Computer vision", projects: ["early"] },
    { name: "Speech", projects: ["early"] },
  ] },
  { area: "Architecture and integration", items: [
    { name: "Service-based systems", projects: ["py-connects"] },
    { name: "Multi-tenant SaaS", projects: ["gatiq-rewards", "qmessage", "py-connects", "py-school"] },
    { name: "Real-time updates", projects: ["py-connects", "qmessage"] },
    { name: "Webhooks and public APIs", projects: ["qmessage", "universal-cicd"] },
    { name: "OpenAPI", projects: ["postman2openapi", "py-school"] },
  ] },
  { area: "Security", items: [
    { name: "Role-based access", projects: ["py-connects", "py-school", "gatiq-rewards"] },
    { name: "Two-step sign-in", projects: ["py-connects"] },
    { name: "Signed requests", projects: ["universal-cicd"] },
  ] },
]
export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
