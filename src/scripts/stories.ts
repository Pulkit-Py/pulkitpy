// Wide screens where motion is welcome get the scroll stories. Nobody else downloads GSAP.
const query = "(min-width: 1001px) and (min-height: 600px) and (prefers-reduced-motion: no-preference) and (scripting: enabled)", wide = matchMedia(query)
export function startStories() {
  const load = () => { if (!wide.matches) return; wide.removeEventListener("change", load); import("./tale").then((m) => m.mountTales(query)) }
  wide.addEventListener("change", load); load()
}
