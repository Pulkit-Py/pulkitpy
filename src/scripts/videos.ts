// Site tours play while they are in view. A visitor's own pause always wins.
// A panel that slides over another sends it a "cover" event, so hidden videos rest.
export function mountVideos(box: HTMLElement) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches || !!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData
  const paused = new WeakSet<HTMLVideoElement>()
  box.querySelectorAll("article").forEach((item) => {
    const video = item.querySelector("video"), button = item.querySelector<HTMLButtonElement>(".play")
    if (!video || !button) return
    const name = item.querySelector("h2, h3")!.textContent
    let seen = false, covered = false
    const label = () => { button.toggleAttribute("data-on", !video.paused); button.ariaLabel = `${video.paused ? "Play" : "Pause"} the ${name} video` }
    const settle = () => { if (!seen || covered) video.pause(); else if (!paused.has(video)) video.play().catch(() => {}) }
    video.addEventListener("play", label); video.addEventListener("pause", label)
    button.addEventListener("click", () => { if (video.paused) { paused.delete(video); video.play() } else { paused.add(video); video.pause() } })
    if (still) paused.add(video)
    item.addEventListener("cover", (e) => { covered = (e as CustomEvent<boolean>).detail; settle() })
    new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; settle() }, { threshold: .35 }).observe(video)
  })
}
