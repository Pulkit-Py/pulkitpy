import type { Step } from "../data/diagrams"

const calm = matchMedia("(prefers-reduced-motion: reduce)")
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

export function mountFlows() {
  document.querySelectorAll<HTMLElement>(".flow:not([data-ready])").forEach((flow) => {
    flow.dataset.ready = ""
    const scenarios: { steps: Step[] }[] = JSON.parse(flow.dataset.flow!)
    const list = flow.querySelector<HTMLElement>(".steps")!
    const buttons = [...flow.querySelectorAll<HTMLButtonElement>("[data-scenario]")]
    let run = 0

    async function play(index: number) {
      const mine = ++run
      const svg = [...flow.querySelectorAll("svg")].find((s) => s.getClientRects().length)!
      const petal = svg.querySelector<SVGCircleElement>(".petal")!
      flow.querySelectorAll("[data-node]").forEach((n) => n.classList.remove("on", "end-ok", "end-stop"))
      flow.querySelectorAll<SVGPathElement>(".fill").forEach((p) => (p.style.strokeDashoffset = "1"))
      buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === index)))
      const { steps } = scenarios[index]
      list.replaceChildren(...steps.map((s) => { const li = document.createElement("li"); li.textContent = s.text; if (s.end) li.dataset.end = s.end; return li }))
      flow.dataset.running = ""
      petal.setAttribute("cx", "-30"); petal.setAttribute("cy", "-30")

      for (const [i, step] of steps.entries()) {
        const edge = step.from && svg.querySelector(`[data-edge="${step.from}-${step.to}"]`)
        if (edge) await travel(edge.querySelector<SVGPathElement>(".fill")!, petal, () => mine === run)
        if (mine !== run) return
        const node = svg.querySelector(`[data-node="${step.to}"]`)!
        node.classList.add("on"); if (step.end) node.classList.add(`end-${step.end}`)
        list.children[i].classList.add("past")
        if (!calm.matches) await sleep(step.end ? 0 : 950)
        if (mine !== run) return
      }
      petal.setAttribute("cx", "-30")
      delete flow.dataset.running
    }
    function travel(path: SVGPathElement, petal: SVGCircleElement, going: () => boolean) {
      if (calm.matches) { path.style.strokeDashoffset = "0"; return }
      const length = path.getTotalLength(), time = Math.max(420, Math.min(900, length * 4)), start = performance.now()
      return new Promise<void>((done) => {
        const move = (now: number) => {
          if (!going()) return done()
          const t = Math.min(1, Math.max(0, (now - start) / time)), e = t * t * (3 - 2 * t), at = path.getPointAtLength(e * length)
          path.style.strokeDashoffset = String(1 - e)
          petal.setAttribute("cx", String(at.x)); petal.setAttribute("cy", String(at.y))
          if (t < 1) requestAnimationFrame(move); else done()
        }
        requestAnimationFrame(move)
      })
    }
    buttons.forEach((b, i) => b.addEventListener("click", () => play(i)))
    const seen = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { seen.disconnect(); play(0) } }, { threshold: .45 })
    seen.observe(flow.querySelector(".stage")!)
  })
}
