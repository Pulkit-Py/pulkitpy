// Draws channels between ordinary HTML elements, and redraws when they move.
export interface Channel { from: Element; to: Element; key: string; rest?: Element }
export function channels(svg: SVGSVGElement, list: () => Channel[], sticky = false) {
  const NS = "http://www.w3.org/2000/svg"
  const paths = new Map<string, SVGPathElement[]>()
  const draw = () => {
    const box = svg.getBoundingClientRect()
    if (!box.width) return
    const used = new Set<string>()
    for (const { from, to, key, rest } of list()) {
      const a = from.getBoundingClientRect(), b = to.getBoundingClientRect()
      if (!a.width || !b.width) continue
      used.add(key)
      const x1 = a.right - box.left, y1 = a.top + a.height / 2 - box.top, x2 = b.left - box.left, y2 = b.top + b.height / 2 - box.top
      const line = (x1: number, m = (x1 + x2) / 2) => `M${x1.toFixed(1)} ${y1.toFixed(1)}C${m.toFixed(1)} ${y1.toFixed(1)} ${m.toFixed(1)} ${y2.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`
      if (!paths.has(key)) paths.set(key, ["bed", "run"].map((name) => { const p = document.createElementNS(NS, "path"); p.classList.add(name); p.dataset.key = key; name === "bed" ? svg.prepend(p) : svg.append(p); return p })) // every resting line lies under every lit one
      const [bed, run] = paths.get(key)!
      bed.setAttribute("d", line(rest ? rest.getBoundingClientRect().right - box.left : x1)); run.setAttribute("d", line(x1))
    }
    for (const [key, pair] of paths) if (!used.has(key)) { pair.forEach((p) => p.remove()); paths.delete(key) }
  }
  // A sticky column moves against the page while scrolling, so its lines must follow.
  let queued = 0
  addEventListener("scroll", () => { queued ||= requestAnimationFrame(() => { queued = 0; const b = svg.getBoundingClientRect(); if (sticky && b.bottom > 0 && b.top < innerHeight) draw() }) }, { passive: true })
  new ResizeObserver(draw).observe(svg.parentElement!)
  document.fonts.ready.then(draw)
  return { draw, light: (on: (key: string) => boolean) => paths.forEach((pair, key) => pair.forEach((p) => p.classList.toggle("on", on(key)))) }
}
