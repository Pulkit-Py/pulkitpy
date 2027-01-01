// Motion shared by every page. Rules, after iart-ai/web-animation-skills: one loop drives
// everything, only transform, opacity and clipping move, and each movement explains
// something: what is new, where you are, or what belongs together.
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { SplitText } from "gsap/SplitText"
import Lenis from "lenis"

const all = (s: string) => gsap.utils.toArray<HTMLElement>(s)
const below = (e: Element) => e.getBoundingClientRect().top > innerHeight * 0.9 // never hide what is already being read

/** Smooth wheel scrolling on GSAP's clock. Touch, keyboard and dialogs stay native. */
export function glide() {
  const lenis = new Lenis({ lerp: 0.14, anchors: true, prevent: (node) => !!node.closest("dialog, pre, .out, [data-lenis-prevent]") })
  const tick = (t: number) => lenis.raf(t * 1000)
  lenis.on("scroll", ScrollTrigger.update); gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0)
  const doors = new MutationObserver(() => (document.querySelector("dialog[open]") ? lenis.stop() : lenis.start()))
  document.querySelectorAll("dialog").forEach((d) => doors.observe(d, { attributes: true, attributeFilter: ["open"] }))
  return () => { doors.disconnect(); gsap.ticker.remove(tick); gsap.ticker.lagSmoothing(500, 33); lenis.destroy() }
}

export function page() {
  // Filters and opened details change the page's height, which moves every starting point.
  let wait = 0
  const size = new ResizeObserver(() => { clearTimeout(wait); wait = setTimeout(() => ScrollTrigger.refresh(), 120) as unknown as number })
  size.observe(document.querySelector("main")!)

  // The line under the header shows how far down the page you are.
  gsap.fromTo(".thread", { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } })

  // Headings rise out of a line. Linked ones move with their row instead, so the link always has its text.
  all("main h2, .foot h2").filter((h) => below(h) && !h.querySelector("a") && !h.closest("[data-hello], [data-path], [data-stack], [data-map], dialog, [hidden]")).forEach((h) =>
    SplitText.create(h, { type: "lines", mask: "lines", linesClass: "rise", aria: "none", autoSplit: true, onSplit: (s) => gsap.from(s.lines, { yPercent: 125, duration: 0.8, stagger: 0.09, ease: "power4.out", scrollTrigger: { trigger: h, start: "top 88%", once: true } }) }))

  // Rows that belong together arrive together.
  const rows = all("[data-rise] > *").filter(below)
  gsap.set(rows, { y: 34, opacity: 0 })
  ScrollTrigger.batch(rows, { start: "top 92%", once: true, onEnter: (set) => gsap.to(set, { y: 0, opacity: 1, duration: 0.7, stagger: 0.07, ease: "power3.out", clearProps: "transform,opacity" }) })

  // Pictures drift a little inside their frames.
  all("[data-drift]").forEach((frame) => { const img = frame.querySelector("img"); if (img) gsap.fromTo(img, { yPercent: -5, scale: 1.12 }, { yPercent: 5, scale: 1.12, ease: "none", scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true } }) })

  // A wide picture opens to full size as it is reached.
  all("[data-open-up]").forEach((e) => gsap.from(e, { clipPath: "inset(7% 9% 0% 9%)", ease: "none", scrollTrigger: { trigger: e, start: "top 92%", end: "top 30%", scrub: 0.4 } }))

  // Rules and connectors draw themselves, sideways or down.
  all("[data-draw]").filter(below).forEach((e) => gsap.from(e, { [e.dataset.draw === "down" ? "scaleY" : "scaleX"]: 0, transformOrigin: "0 0", ease: "none", scrollTrigger: { trigger: e, start: "top 80%", end: e.dataset.draw === "down" ? "bottom 60%" : "top 50%", scrub: 0.5 } }))

  // Charts and diagrams are uncovered from left to right, the way they are read.
  all("[data-wipe], .flow .wide").filter(below).forEach((e) => gsap.fromTo(e, { clipPath: "inset(-5% 100% -5% -2%)" }, { clipPath: "inset(-5% -2% -5% -2%)", duration: 1.3, ease: "power2.inOut", clearProps: "clipPath", scrollTrigger: { trigger: e.parentElement, start: "top 75%", once: true } }))

  // Install commands type themselves.
  all("[data-type]").filter(below).forEach((e) => gsap.from(new SplitText(e, { type: "chars", aria: "none" }).chars, { opacity: 0, duration: 0.01, stagger: 0.028, scrollTrigger: { trigger: e, start: "top 88%", once: true } }))

  // A statement lights up word by word at reading pace.
  all("[data-ink]").filter(below).forEach((e) => gsap.from(new SplitText(e, { type: "words", aria: "none" }).words, { opacity: 0.5, stagger: 0.05, ease: "none", scrollTrigger: { trigger: e, start: "top 78%", end: "bottom 50%", scrub: 0.4 } }))
  return () => { clearTimeout(wait); size.disconnect() }
}
