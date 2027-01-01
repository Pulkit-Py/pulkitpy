// The scroll stories and swinging badges on the home page, and the product panels. The page only loads this file on wide
// screens where motion is welcome; everyone else gets the plain stacked version.
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { SplitText } from "gsap/SplitText"
import { glide, page } from "./motion"

gsap.registerPlugin(ScrollTrigger, SplitText)

// One sentence and one picture at a time: the next picture wipes up over the last.
function hello(root: HTMLElement) {
  const words = gsap.utils.toArray<HTMLElement>(".line", root).map((p) => new SplitText(p, { type: "words", aria: "none" }).words)
  const lines = gsap.utils.toArray<HTMLElement>(".line", root), panes = gsap.utils.toArray<HTMLElement>(".pane", root)
  gsap.from(new SplitText(root.querySelector("h2"), { type: "words,chars", aria: "none" }).chars, { yPercent: 70, opacity: 0, rotate: 8, stagger: 0.03, duration: 0.7, ease: "back.out(1.8)", scrollTrigger: { trigger: root, start: "top 55%" } })
  const play = gsap.timeline({ defaults: { ease: "power2.inOut" }, scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: 0.6 } })
  panes.forEach((pane, i) => {
    if (!i) return
    play.to(words[i - 1], { yPercent: -60, opacity: 0, stagger: { amount: 0.1 }, duration: 0.13 }, i - 0.45)
      .set(lines[i - 1], { opacity: 0 }, i - 0.21).set(lines[i], { opacity: 1 }, i - 0.21)
      .fromTo(words[i], { yPercent: 70, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: { amount: 0.15 }, duration: 0.15 }, i - 0.2)
      .fromTo(pane, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.55 }, i - 0.45)
      .fromTo(pane.firstElementChild, { scale: 1.25 }, { scale: 1, duration: 0.55 }, i - 0.45)
      .to(panes[i - 1], { yPercent: -14, duration: 0.55 }, i - 0.45)
  })
  play.to({}, { duration: 0.45 })
}

// The years travel sideways while the line behind them grows.
function path(root: HTMLElement) {
  const track = root.querySelector<HTMLElement>(".track")!, travel = () => track.scrollWidth - root.clientWidth
  const scrollTrigger = { trigger: root, start: "top top", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true }
  const pan = gsap.to(track, { x: () => -travel(), ease: "none", scrollTrigger })
  gsap.fromTo(root.querySelector(".grow"), { clipPath: () => `inset(-5% ${100 - (55 * root.clientWidth) / track.scrollWidth}% -5% 0%)` }, { clipPath: "inset(-5% 0% -5% 0%)", ease: "none", scrollTrigger })
  gsap.utils.toArray<HTMLElement>(".years li", root).forEach((li, i) => {
    if (i < 2) return
    gsap.from(li.children, { y: 60, opacity: 0, stagger: 0.08, duration: 0.6, ease: "power3.out", scrollTrigger: { trigger: li, containerAnimation: pan, start: "left 88%", toggleActions: "play none none reverse" } })
  })
}

// The badges drop from the rail and settle. Passing over one sets it swinging your way.
function badges(root: HTMLElement) {
  const hangs = gsap.utils.toArray<HTMLElement>(".hang", root)
  gsap.timeline({ scrollTrigger: { trigger: root.querySelector("ul"), start: "top 78%" } })
    .from(hangs, { yPercent: -105, duration: 0.7, stagger: 0.09, ease: "power3.out" })
    .from(hangs, { rotation: (i) => (i % 2 ? 15 : -15), duration: 2.8, stagger: 0.09, ease: "elastic.out(1.1, 0.22)" }, 0.15)
  const off = hangs.map((h) => {
    const push = (e: PointerEvent) => { gsap.timeline({ defaults: { overwrite: "auto" } }).to(h, { rotation: e.movementX < 0 ? 9 : -9, duration: 0.18, ease: "power2.out" }).to(h, { rotation: 0, duration: 2.2, ease: "elastic.out(1.1, 0.22)" }) }
    h.addEventListener("pointerenter", push); return () => h.removeEventListener("pointerenter", push)
  })
  return () => off.forEach((f) => f())
}

// Product panels hold still by CSS while the next one slides over. The one below steps back and its video rests.
function stack(root: HTMLElement) {
  const panels = gsap.utils.toArray<HTMLElement>("article", root)
  if (getComputedStyle(panels[0]).position !== "sticky") return
  panels.slice(0, -1).forEach((panel, i) => {
    const next = panels[i + 1], cover = (on: boolean) => panel.dispatchEvent(new CustomEvent("cover", { detail: on }))
    gsap.to(panel, { scale: 0.93, opacity: 0.35, ease: "none", scrollTrigger: { trigger: next, start: "top 75%", end: "top 100px", scrub: true, onLeave: () => cover(true), onEnterBack: () => cover(false) } })
  })
  // Tabbing into a panel that lies under another brings it back into view.
  const back = (e: FocusEvent) => { const i = panels.findIndex((p) => p.contains(e.target as Node)), over = panels[i + 1]; if (over && over.getBoundingClientRect().top < innerHeight * 0.6) (panels[i].previousElementSibling as HTMLElement).scrollIntoView({ block: "start", behavior: "instant" }) }
  root.addEventListener("focusin", back)
  return () => root.removeEventListener("focusin", back)
}

export function mountTales(query: string) {
  gsap.matchMedia().add(query, () => {
    const land = glide()
    const rest = page()
    document.querySelectorAll<HTMLElement>("[data-hello]").forEach(hello)
    document.querySelectorAll<HTMLElement>("[data-path]").forEach(path)
    const stop = [...document.querySelectorAll<HTMLElement>("[data-badges]")].map(badges)
    stop.push(...[...document.querySelectorAll<HTMLElement>("[data-stack]")].map((s) => stack(s) ?? (() => {})))
    return () => { land(); rest(); stop.forEach((f) => f()) }
  })
  document.fonts.ready.then(() => ScrollTrigger.refresh())
}
