import { mountTerminal } from "./terminal"

const root = document.documentElement
const calm = matchMedia("(prefers-reduced-motion: reduce)")
const dialog = (id: string) => document.getElementById(id) as HTMLDialogElement

// ---- theme: the new theme spreads out from the button like water
function toggleTheme(from?: Element | null) {
  const next = root.dataset.theme === "dark" ? "light" : "dark"
  const apply = () => {
    root.dataset.theme = next
    try { localStorage.theme = next } catch {}
    dispatchEvent(new CustomEvent("themechange"))
  }
  if (!document.startViewTransition || calm.matches) return apply()
  const box = from?.getBoundingClientRect()
  const x = box ? box.left + box.width / 2 : innerWidth / 2
  const y = box ? box.top + box.height / 2 : 0
  root.dataset.turning = ""
  const turn = document.startViewTransition(apply)
  turn.ready.then(() => root.animate(
    { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${Math.hypot(innerWidth, innerHeight)}px at ${x}px ${y}px)`] },
    { duration: 650, easing: "cubic-bezier(.4, 0, .1, 1)", pseudoElement: "::view-transition-new(root)" },
  )).catch(() => {})
  turn.finished.finally(() => delete root.dataset.turning)
}
document.querySelectorAll("[data-theme-toggle]").forEach((b) => b.addEventListener("click", () => toggleTheme(b)))

// ---- dialogs
const open = (id: string) => {
  document.querySelectorAll("dialog[open]").forEach((d) => (d as HTMLDialogElement).close())
  dialog(id).showModal()
  dialog(id).querySelector("input")?.focus()
}
document.querySelectorAll<HTMLElement>("[data-open]").forEach((b) => b.addEventListener("click", () => open(b.dataset.open!)))
document.querySelectorAll("dialog").forEach((d) => d.addEventListener("click", (event) => {
  if (event.target === d || (event.target as Element).closest("[data-close]")) d.close()
}))
if (/Mac|iPhone|iPad/.test(navigator.userAgent)) document.querySelectorAll("[data-mod]").forEach((k) => (k.textContent = "⌘ K"))

// ---- search palette
const palette = dialog("palette")
const input = palette.querySelector("input")!
const options = [...palette.querySelectorAll<HTMLElement>("[role=option]")]
const none = palette.querySelector<HTMLElement>(".none")!
let active = 0
const shown = () => options.filter((o) => !o.hidden)
function mark(index: number) {
  const list = shown()
  active = list.length ? (index + list.length) % list.length : 0
  options.forEach((o) => o.setAttribute("aria-selected", "false"))
  const current = list[active]
  if (current) { current.setAttribute("aria-selected", "true"); current.scrollIntoView({ block: "nearest" }); input.setAttribute("aria-activedescendant", current.id) }
  else input.removeAttribute("aria-activedescendant")
}
function filter() {
  const words = input.value.toLowerCase().split(/\s+/).filter(Boolean)
  options.forEach((o) => (o.hidden = !words.every((w) => o.textContent!.toLowerCase().includes(w))))
  none.hidden = shown().length > 0
  mark(0)
}
function choose(option?: HTMLElement) {
  if (!option) return
  palette.close()
  if (option.dataset.act === "terminal") open("terminal")
  else if (option.dataset.act === "theme") toggleTheme()
  else location.href = option.dataset.href!
}
input.addEventListener("input", filter)
input.addEventListener("keydown", (event) => {
  if (event.key === "ArrowDown") { event.preventDefault(); mark(active + 1) }
  if (event.key === "ArrowUp") { event.preventDefault(); mark(active - 1) }
  if (event.key === "Enter") { event.preventDefault(); choose(shown()[active]) }
})
options.forEach((o) => o.addEventListener("click", () => choose(o)))
addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault()
    if (palette.open) palette.close()
    else { input.value = ""; open("palette"); filter() }
  }
})
document.querySelector(".find")?.addEventListener("click", () => { input.value = ""; filter() })

// ---- header steps aside while reading down, returns on the way up
const top = document.querySelector<HTMLElement>(".top")!
let last = scrollY
addEventListener("scroll", () => {
  const y = scrollY
  top.toggleAttribute("data-solid", y > 40)
  if (Math.abs(y - last) > 6) { top.toggleAttribute("data-away", y > last && y > 300); last = y }
}, { passive: true })
top.toggleAttribute("data-solid", scrollY > 40)

document.querySelectorAll<HTMLElement>("[data-terminal]").forEach((t) => mountTerminal(t, () => toggleTheme()))
