import type { ImageMetadata } from "astro"
import connects from "../assets/logos/py-connects.svg"
import qmessage from "../assets/logos/q-message.svg"
import rewards from "../assets/logos/q-reward.png"
import school from "../assets/logos/py-school.png"
/** Logos of the live products, by id. */
export const logos: Record<string, ImageMetadata> = { "py-connects": connects, qmessage, "gatiq-rewards": rewards, "py-school": school }
