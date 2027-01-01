import type { Company, Status } from "./site"

export interface Case {
  id: string; name: string; line: string; kind: ("Product" | "Open source")[]; topics: string[]
  by?: Company[]; status: Status; since?: string; role: string
  headline: string; overview: string; problem: string; solution: string
  approach: string[]; decisions: { title: string; text: string }[]; hard: { title: string; text: string }
  features: string[]; stack: string[]; result: string
  diagram?: string; diagramNote?: string; sim?: "queue" | "brand"; code?: { lang: string; text: string; caption: string }
  screens?: { file: string; alt: string }[]
  links: { name: string; href: string }[]
}

export const cases: Case[] = [
  {
    id: "py-connects", name: "Py Connects", kind: ["Product"], topics: ["Business software", "Communication"], by: ["gatiq", "pds"], status: "live",
    role: "Co-founder and CTO. I drew up the plan and lead the platform and its mail servers.",
    line: "Email, chat, meetings, files, documents and signatures in one company account",
    headline: "Giving Indian companies a workplace that stays in India",
    overview: "Py Connects is a business suite built by GatiQ and Py Digital Solution: nine products behind one sign-in and one admin panel, with company data stored on servers in India.",
    problem: "I spent years buying and setting up business email for clients. It was always harder than it should have been, the money went abroad, and so did the data. Our first customer, ARS Creations, then asked the question that shaped everything: can we use the same account for our files and documents too?",
    solution: "We run our own mail servers and built the rest of the office around them. A company adds its domain, the app shows the DNS records to add and checks them, and everyone signs in once.",
    approach: [
      "Each product is its own service with its own database. They share a sign-in, and nothing else.",
      "One gateway faces the internet. The browser has a single address to talk to.",
      "Web first, with React Native apps for phones that use the same services.",
    ],
    decisions: [
      { title: "Services that don't import each other", text: "Every service can be moved, restarted or replaced alone. The few rules they must agree on, such as permission names, are copied into each one, and a check fails if any copy drifts." },
      { title: "Nobody trusts the inside", text: "Each service verifies the signed pass itself, even when the request comes from our own gateway." },
      { title: "Short-lived passes", text: "Access passes last 15 minutes. A stolen one is soon useless." },
    ],
    hard: { title: "Getting mail out of the building", text: "Running your own mail servers starts with persuading a hosting provider to open the port that mail travels on. It took a lot of asking before a single message could be sent." },
    features: ["Business email on your own domain, with rules, labels and signatures", "Channels, direct messages and file sharing", "Shared calendars",
      "Video meetings with guests",
      "Documents sent for signature", "Drive, documents, spreadsheets and slides in the browser", "Two-step sign-in and an audit log", "One admin panel for people and plans"],
    stack: ["TypeScript", "React", "Node.js", "Express", "MongoDB", "React Native (Expo)", "Docker", "Nginx"],
    result: "Live, with nine products in one account. ARS Creations was the first company to run on it.",
    diagram: "suite", diagramNote: "Simplified. It shows how requests travel, not the real servers.",
    screens: [
      { file: "mail", alt: "Py Mail with a customer's request for menu cards open beside the inbox" }, { file: "chat", alt: "Py Chat channel where a team plans the job and shares a file and a voice message" },
      { file: "calendar", alt: "Py Calendar showing a team's working week" }, { file: "meet", alt: "Py Meet with three people in a call" },
      { file: "drive", alt: "Py Drive with a team folder holding the quotation, agreement and photos" }, { file: "docs", alt: "Py Docs with a cafe menu open in the editor" },
      { file: "sheets", alt: "Py Sheets adding up the cost of a printing job" }, { file: "slides", alt: "Py Slides with a three-slide presentation open" }, { file: "sign", alt: "Py Sign showing an agreement signed by both sides, with its activity log" },
    ],
    links: [{ name: "Visit Py Connects", href: "https://pyconnects.com/" }, { name: "Read how it began", href: "https://pyconnects.com/our-story" }],
  },
  {
    id: "py-school", name: "Py School", kind: ["Product"], topics: ["Business software", "Education"], by: ["pds"], status: "live", since: "2023",
    role: "Co-founder and CTO, Py Digital Solution",
    line: "One system for a school's records, attendance, fees and exams",
    headline: "Taking a school off paper, one register at a time",
    overview: "Py School is a cloud system for Indian schools. The office, teachers, students and parents each sign in to their own view of the same records.",
    problem: "A school's memory often lives in registers and spreadsheets. The same child is written down again for admission, attendance, fees and exams, and a parent has to phone to learn anything.",
    solution: "One record per student, created at admission and used by everything after it. Attendance, fees and marks attach to that record, and parents see their own child's part of it.",
    approach: [
      "Schools start with records and attendance, then add exams, parents and the rest as staff settle in.",
      "Roll and admission numbers are generated from the school, class and year, so there are no duplicates or gaps.",
      "Moving class or year adds to a student's history. It never overwrites it.",
    ],
    decisions: [
      { title: "Roles are enforced on the server", text: "Hiding a button is not security. Every request is checked for who is asking and what that role may do." },
      { title: "Parents are accounts, not phone numbers", text: "One parent account can be linked to several children, so a family has one place to look." },
      { title: "An offline edition", text: "Not every school can count on its connection, so there is a Windows edition that works without one." },
    ],
    hard: { title: "Six kinds of user, one truth", text: "Platform staff, school admins, teachers, students and parents all look at the same student. The difficult part is showing each of them enough, and no more." },
    features: ["Admissions and student records", "Fees", "Daily attendance and monthly summaries", "Exams, results and mark sheets", "Teacher, student and parent dashboards", "Transfers and promotions", "Timetable and leave", "CSV exports"],
    stack: ["Python", "Flask", "MongoDB", "JavaScript", "Bootstrap", "OpenAPI"],
    result: "Live in 6+ schools with 1,200+ students.",
    diagram: "school", screens: [{ file: "py-school", alt: "The Py School website" }],
    links: [{ name: "Visit Py School", href: "https://www.pyschoolsolutions.com/" }],
  },
  {
    id: "qmessage", name: "QMessage", kind: ["Product"], topics: ["Business software", "Communication", "Automation"], by: ["gatiq"], status: "live",
    role: "Technical Director, GatiQ",
    line: "WhatsApp campaigns, chatbots and a shared team inbox",
    headline: "Getting a business's WhatsApp off one person's phone",
    overview: "QMessage is a WhatsApp marketing and support platform on the official WhatsApp Business Platform.",
    problem: "Customers already read WhatsApp, but most businesses run it from a single handset. Offers go out by hand, replies pile up, and nobody can say who read what.",
    solution: "Campaigns, chatbots and people share one inbox. A campaign goes to a chosen audience, a chatbot answers first, and anything it can't handle goes to the team.",
    approach: [
      "Work that takes time, such as sending a campaign, runs in a queue. The screen never waits for it.",
      "The inbox updates live as messages are sent, delivered and read.",
      "The same sending rules cover campaigns, chatbots, people and the public API.",
    ],
    decisions: [
      { title: "Opt-out is a keyword, in two languages", text: "A message that only says STOP, or its Hindi equivalent, removes that customer from every future campaign, including ones built from an uploaded file." },
      { title: "Failures in plain words", text: "WhatsApp returns error codes. QMessage explains what went wrong and what to do." },
      { title: "See the cost before sending", text: "The review step shows the estimated charge, missing details and daily limit while there is still time to change your mind." },
    ],
    hard: { title: "A clock on every conversation", text: "WhatsApp only allows free-form replies for 24 hours after a customer writes. The inbox shows that timer and offers an approved template once it runs out." },
    features: ["Campaigns, now or scheduled", "Follow-ups for people who didn't read or reply", "Chatbots drawn on a canvas", "WhatsApp forms", "Shared inbox with quick replies", "Contacts, tags and imports", "Website widget", "Developer API"],
    stack: ["TypeScript", "Next.js", "React", "Tailwind CSS", "NestJS", "PostgreSQL", "Redis", "Docker"],
    result: "Live and open for sign-ups.",
    diagram: "campaign", screens: [{ file: "q-message", alt: "The QMessage website, with an example WhatsApp conversation" }],
    links: [{ name: "Visit QMessage", href: "https://qmessage.in/" }],
  },
  {
    id: "gatiq-rewards", name: "GatiQ Rewards", kind: ["Product"], topics: ["Business software", "Automation"], by: ["gatiq"], status: "live",
    role: "Technical Director, GatiQ",
    line: "QR rewards for the carpenters who choose a brand",
    headline: "Rewarding the person who actually fits the product",
    overview: "GatiQ Rewards is a loyalty platform for plywood, laminate and hardware brands. Carpenters, known as karigars, scan a code on the pack and earn points.",
    problem: "Trade schemes usually reward the distributor, because that is who the brand can see. The carpenter who picks and fits the product is invisible.",
    solution: "Every pack carries its own code. Scanning it proves which product reached whose hands, and the reward goes to that person.",
    approach: [
      "One platform serves many brands, and each brand sees only its own scheme.",
      "A code can be scanned or typed, so a scratched label or a basic phone doesn't cost anyone their points.",
      "Slow work, such as messages and documents, runs in the background.",
    ],
    decisions: [
      { title: "Branding is inherited, not copied", text: "A brand's logo, colours and name start empty, which means \"use the platform's\". Only what a brand changes is stored, so changing one can never affect another." },
      { title: "Every claim stays on record", text: "Points come from a list of claims, so a balance can always be explained." },
      { title: "Built for the shop counter", text: "English and Hindi, large targets and very few steps." },
    ],
    hard: { title: "Stopping the second scan", text: "A printed code can be photographed and shared. Each one is checked for earlier claims and tampering before any points move." },
    features: ["A unique code on every product", "Scan or type", "Instant balance", "Duplicate and tamper checks", "Branding for each company", "English and Hindi"],
    stack: ["React", "Tailwind CSS", "Node.js", "Express", "MongoDB", "Redis", "Docker"],
    result: "Live and in use.",
    diagram: "rewards", sim: "brand", screens: [{ file: "q-reward", alt: "The GatiQ Rewards website, showing a carpenter at a shop counter" }],
    links: [{ name: "Visit GatiQ Rewards", href: "https://rewards.gatiq.in/" }],
  },
  {
    id: "universal-cicd", name: "universal-cicd", kind: ["Open source"], topics: ["Developer tools", "Automation"], status: "live", since: "2026",
    role: "Author and maintainer",
    line: "Push to GitHub, deploy on your own server",
    headline: "A deploy server that remembers what it was doing",
    overview: "A small webhook receiver with no dependencies. GitHub calls it when you push, and it deploys that commit on a server you own.",
    problem: "Small teams on their own servers often deploy with a script behind a webhook. It works until the server restarts halfway through, and a release silently disappears.",
    solution: "The job is saved to disk before GitHub is told it was accepted. If the server dies, the job is still there when it comes back.",
    approach: [
      "Node.js only, with nothing else to install or keep patched.",
      "One receiver can serve many repositories, and each has its own secret.",
      "It writes a deploy script and a systemd unit for you, and never overwrites yours.",
    ],
    decisions: [
      { title: "Save first, answer second", text: "Accepted means written down. If the disk is full, GitHub is told it failed, so you can send it again." },
      { title: "One at a time for each app", text: "Two quick pushes can't trip over each other. Different apps still deploy side by side." },
      { title: "Give up after three", text: "A job that keeps being cut off might be the cause, so it stops after three attempts." },
    ],
    hard: { title: "Stopping everything a deploy started", text: "A build starts other programs. If only the script is stopped, a compiler can be left running. Each deploy gets its own process group, so a timeout ends all of it." },
    features: ["Signature check on every call", "Queue that survives a restart", "Builds in a separate folder", "Automatic return to the last good release", "Keeps the last five releases", "Health page"],
    stack: ["Node.js", "Bash", "Linux", "systemd", "Nginx"],
    result: "Published on npm in December 2026, with tests run on Node.js 20, 22 and 24. It is new and hasn't had a long production run yet.",
    diagram: "deploy", sim: "queue",
    links: [{ name: "View on GitHub", href: "https://github.com/Pulkit-Py/universal-cicd" }, { name: "View on npm", href: "https://www.npmjs.com/package/universal-cicd" }],
  },
  {
    id: "pyforgeai", name: "pyforgeai", kind: ["Open source"], topics: ["AI", "Developer tools"], status: "live", since: "2026",
    role: "Author and maintainer",
    line: "Build AI agents in async Python",
    headline: "An agent framework small enough to read",
    overview: "pyforgeai is a small async Python framework for agents that remember, use tools and work with six model providers.",
    problem: "Many agent frameworks hide the loop that matters. When an agent repeats itself or won't stop, it's hard to see why.",
    solution: "A short, visible loop with clear stopping rules, and a provider you can change in one line.",
    approach: ["OpenAI, Anthropic, Gemini, Ollama, DeepSeek and Grok behind one interface.", "Install only the providers you need.", "Tools and memory are small pieces you can replace with your own."],
    decisions: [
      { title: "Rules for stopping", text: "The engine stops when an answer is empty, repeated or marked final, and always at the step limit." },
      { title: "Retry with a pause", text: "A failed call is tried again after a short wait, then raised as an error." },
      { title: "Works on your own machine", text: "With Ollama, an agent can run with no API key." },
    ],
    hard: { title: "Knowing when an answer is finished", text: "A model rarely says it is done. Comparing each answer with the last one is a simple test that catches most loops." },
    features: ["Six model providers", "Tools written as Python", "Short-term memory", "Retries and step limits", "FastAPI example"],
    stack: ["Python", "asyncio", "OpenAI", "Anthropic", "Gemini", "Ollama"],
    result: "Published on PyPI.",
    diagram: "agent",
    links: [{ name: "View on GitHub", href: "https://github.com/Pulkit-Py/pyforgeai" }, { name: "View on PyPI", href: "https://pypi.org/project/pyforgeai/" }],
  },
  {
    id: "postman2openapi", name: "postman2openapi", kind: ["Open source"], topics: ["Developer tools", "Automation"], status: "live", since: "2025",
    role: "Author and maintainer",
    line: "Turn a Postman collection into an OpenAPI spec",
    headline: "Documentation from the requests you already have",
    overview: "A Python package that reads a Postman collection and writes an OpenAPI 3.0 file.",
    problem: "Teams test an API in Postman for months, then write its documentation again by hand.",
    solution: "The collection already holds the paths, parameters and example bodies. postman2openapi reads them and works out the schema.",
    approach: ["Example bodies become typed schemas.", "Request headers and sign-in settings are carried over.", "Use it from Python, or from a Docker image."],
    decisions: [
      { title: "Guess types from examples", text: "An example value of 3 becomes an integer. It gets you a useful draft, which you can then correct." },
      { title: "YAML or JSON", text: "YAML is the default because people read it. One setting switches to JSON." },
    ],
    hard: { title: "Collections are written by people", text: "Folders in folders, variables in paths and half-filled bodies are all normal. The converter has to make sense of them." },
    features: ["Postman to OpenAPI 3.0", "YAML and JSON", "Headers and authentication", "Docker image"],
    stack: ["Python", "OpenAPI", "Docker", "GitHub Actions"],
    result: "Published on PyPI, with improvements merged from an outside contributor.",
    code: { lang: "python", caption: "Convert a collection", text: `from postman2openapi import (
    PostmanToOpenAPIConverter,
    read_postman_collection,
    write_openapi_spec,
)

collection = read_postman_collection("collection.json")
spec = PostmanToOpenAPIConverter().parse_postman_collection(collection)
write_openapi_spec(spec, "openapi.yaml")` },
    links: [{ name: "View on GitHub", href: "https://github.com/Pulkit-Py/postman2openapi" }, { name: "View on PyPI", href: "https://pypi.org/project/postman2openapi/" }],
  },
  {
    id: "geopointdb", name: "geopointdb", kind: ["Open source"], topics: ["Developer tools"], status: "live", since: "2025",
    role: "Author and maintainer",
    line: "Find any city's coordinates offline",
    headline: "220,000 cities, and no internet needed",
    overview: "A Python package that turns a city name into coordinates from a database it carries with it.",
    problem: "Looking up a city usually means an API key, a rate limit and a network call, for a fact that never changes.",
    solution: "Ship the facts. The package includes a SQLite database of more than 220,000 cities.",
    approach: ["No key, no account and no connection.", "You can ask for every match, because many cities share a name.", "Bring your own list as CSV or SQLite."],
    decisions: [
      { title: "A file, not a server", text: "SQLite is one file. There is nothing to run, and it is quick enough for a lookup." },
      { title: "A quick answer and a careful one", text: "get_coordinates returns the first match. find_city returns every match with its country, so you can choose." },
    ],
    hard: { title: "Which one did you mean?", text: "Place names repeat across countries. Ask for London and the first match is in Canada, so the README shows how to filter by country." },
    features: ["220,000+ cities", "Works offline", "Search by name", "Your own CSV or SQLite data"],
    stack: ["Python", "SQLite"],
    result: "Published on PyPI. City data comes from GeoNames, under CC BY 4.0.",
    code: { lang: "text", caption: "Real results from the package", text: `Tokyo      35.6895    139.69171
Roorkee    29.86632    77.89118   India` },
    links: [{ name: "View on GitHub", href: "https://github.com/Pulkit-Py/geopointdb" }, { name: "View on PyPI", href: "https://pypi.org/project/geopointdb/" }],
  },
]
export const caseById = (id: string) => cases.find((c) => c.id === id)!
