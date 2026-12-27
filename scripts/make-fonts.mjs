// Cuts Poppins and Outfit down to the characters and axes this site uses.
import { readFile, writeFile } from "node:fs/promises"
import subsetFont from "subset-font"

const dir = "node_modules/@fontsource-variable"
const ascii = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join("")
const text = ascii + "‘’“”–—…©·×₹é→←↗✓"
const jobs = [
  [`node_modules/@fontsource/poppins/files/poppins-latin-600-normal.woff2`, "public/fonts/poppins-600.woff2", text],
  [`node_modules/@fontsource/poppins/files/poppins-latin-700-normal.woff2`, "public/fonts/poppins-700.woff2", text],
  [`node_modules/@fontsource/poppins/files/poppins-devanagari-700-normal.woff2`, "public/fonts/poppins-pulkit.woff2", "पुलकित सैनी"],
  [`${dir}/outfit/files/outfit-latin-wght-normal.woff2`, "public/fonts/outfit.woff2", text, { wght: { min: 300, max: 700 } }],
]
for (const [from, to, text, variationAxes] of jobs) {
  const out = await subsetFont(await readFile(from), text, { targetFormat: "woff2", variationAxes })
  await writeFile(to, out)
  console.log(to, (out.length / 1024).toFixed(1) + " kB")
}
