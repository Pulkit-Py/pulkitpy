import { defineCollection } from "astro:content"
import { glob } from "astro/loaders"
import { z } from "astro/zod"
export const collections = { blog: defineCollection({ loader: glob({ pattern: "*.md", base: "./src/content/blog" }), schema: z.object({ title: z.string(), description: z.string(), date: z.coerce.date(), updated: z.coerce.date().optional(), minutes: z.number(), topic: z.enum(["Architecture", "AI", "Open source", "Design"]) }) }) }
