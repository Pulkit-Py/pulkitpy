// A pretend shell. It only ever looks up words in the table below:
// nothing typed here is executed, sent anywhere or inserted as HTML.
import { booking, companies, products, skills, social, statusText, url } from "../data/site"
import { cases } from "../data/cases"

type Out = (string | Node)[]
const link = (text: string, href: string) => Object.assign(document.createElement("a"), { textContent: text, href })
const text = (...parts: Out) => { const p = document.createElement("p"); p.append(...parts); return p }
const table = (rows: [string | Node, string | Node][]) => {
  const dl = document.createElement("dl")
  for (const [a, b] of rows) { const dt = document.createElement("dt"), dd = document.createElement("dd"); dt.append(a); dd.append(b); dl.append(dt, dd) }
  return dl
}

export function mountTerminal(box: HTMLElement, toggleTheme: () => void) {
  const out = box.querySelector<HTMLElement>(".out")!
  const form = box.querySelector("form")!
  const input = box.querySelector("input")!
  const past: string[] = []
  let at = 0

  const commands: Record<string, { about: string; run: (arg: string) => Out | void }> = {
    help: { about: "List the commands", run: () => [table(Object.entries(commands).map(([name, c]) => [name, c.about]))] },
    about: { about: "Who I am", run: () => [text(`I'm Pulkit Saini, ${companies.gatiq.role} at GatiQ and ${companies.pds.role.toLowerCase()} of Py Digital Solution. I turn business problems into products, and I'm studying for an M.Tech in AI at NIT Sikkim. `, link("Read more", url("/about/")))] },
    products: { about: "What we run, and what's coming", run: () => [table(products.map((p) => [p.name, `${p.line} (${statusText[p.status]})`]))] },
    projects: { about: "Case studies", run: () => [table(cases.map((c) => [link(c.name, url(`/work/${c.id}/`)), c.line]))] },
    skills: { about: "What I work with", run: () => [table(skills.map((s) => [s.area, s.items.map((i) => i.name).join(", ")]))] },
    experience: { about: "How I got here", run: () => [table([["2017", "First paid program, a chatbot"], ["2020", "First client, and a run of Python projects on YouTube"], ["2023", "Work starts on Py School"], ["2024", "Py Digital Solution is registered"], ["2026", "Our own products launch"]]), text(link("See the whole journey", url("/journey/")))] },
    github: { about: "Open source", run: () => [text("Four packages you can install today. ", link("Open source", url("/open-source/")), " or ", link("github.com/Pulkit-Py", social[0].href))] },
    contact: { about: "Get in touch", run: () => [text(link("Book a call", booking), " or find me on ", link("LinkedIn", social[1].href), ".")] },
    open: { about: "Open a case study, such as: open py-connects", run: (arg) => {
      const found = cases.find((c) => c.id === arg || c.name.toLowerCase() === arg)
      if (!found) return [text(arg ? `There's no project called "${arg}". Type projects to see the list.` : "Say which one, such as: open py-connects")]
      location.href = url(`/work/${found.id}/`)
      return [text(`Opening ${found.name}...`)]
    } },
    theme: { about: "Switch light and dark", run: () => { toggleTheme(); return [text("Switched.")] } },
    clear: { about: "Clear the screen", run: () => out.replaceChildren() },
  }
  const extra: Record<string, string> = {
    ls: "Try projects or products.", sudo: "You already have all the access there is.", exit: "Press Esc, or stay a while.",
    pwd: "/roorkee/uttarakhand/india", whoami: "visitor", marigold: "Go to the home page and click the water.",
  }

  function run(line: string) {
    const [word = "", ...rest] = line.trim().toLowerCase().split(/\s+/)
    const echo = text(`$ ${line}`); echo.className = "cmd"; out.append(echo)
    if (word) {
      past.push(line); at = past.length
      const result = Object.hasOwn(commands, word) ? commands[word].run(rest.join(" ")) : [text(Object.hasOwn(extra, word) ? extra[word] : `I don't know "${word}". Type help to see what works.`)]
      if (result) out.append(...result)
    }
    out.scrollTop = out.scrollHeight
  }
  form.addEventListener("submit", (event) => { event.preventDefault(); run(input.value); input.value = "" })
  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowUp" && at > 0) { event.preventDefault(); input.value = past[--at] }
    if (event.key === "ArrowDown") { event.preventDefault(); at = Math.min(at + 1, past.length); input.value = past[at] ?? "" }
    if (event.key === "Tab" && input.value && !event.shiftKey) {
      const parts = input.value.split(" ")
      const pool = parts.length > 1 ? cases.map((c) => c.id) : Object.keys(commands)
      const match = pool.find((c) => c.startsWith(parts.at(-1)!.toLowerCase()))
      if (match && match !== parts.at(-1)) { event.preventDefault(); input.value = [...parts.slice(0, -1), match].join(" ") }
    }
  })
  box.addEventListener("click", (event) => {
    const button = (event.target as Element).closest<HTMLElement>("[data-run]")
    if (button) { run(button.dataset.run!); if (matchMedia("(hover: hover)").matches) input.focus({ preventScroll: true }) }
  })
}
