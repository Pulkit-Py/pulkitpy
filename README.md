<a href="https://pulkit-py.github.io/pulkitpy/"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/banner-dark.svg">
  <img src="docs/banner-light.svg" width="100%" alt="Pulkit Saini. I don't just write code. I build technology ecosystems. Water flows around the name, carrying technology icons.">
</picture></a>

<div align="center">

The source of my personal website: the products I help build, how they are designed, and how I got here.

**[Visit the website](https://pulkit-py.github.io/pulkitpy/)** | [Case studies](https://pulkit-py.github.io/pulkitpy/work/) | [Interactive engineering](https://pulkit-py.github.io/pulkitpy/engineering/) | [Book a call](https://calendar.pyconnects.com/book/pulkit-saini-gatiq)

</div>

![The home page: water flows around the name Pulkit Saini and a portrait](docs/home.webp)

## The idea

Py Digital Solution's head office is in Roorkee, where the Ganges Canal carries one river to many fields. That is a good picture of a technology ecosystem, so the site is built from it.

- **The current** on the home page is steered around the letters, the portrait and your pointer. Icons from my tech stack float past on it, and a click adds another.
- **The gates** show product status. Open is live, closed is still being built.
- **The journey** is a river that widens as new skills and companies join it.

| Products | Journey |
|---|---|
| ![Two companies feeding six products through gates](docs/products.webp) | ![A river growing wider with each year](docs/journey.webp) |
| **A deploy queue you can break** | **On a phone** |
| ![A simulation of a deployment queue that survives a power cut](docs/queue.webp) | <img src="docs/phone.webp" width="220" alt="The home page on a phone"> |

## What's inside

| Feature | Where | Code |
|---|---|---|
| Water that avoids the text | Home | [`river.ts`](src/scripts/river.ts) |
| Product map | Products | [`Ecosystem.astro`](src/components/Ecosystem.astro) |
| Seven animated systems, drawn from data | Engineering and case studies | [`diagrams.ts`](src/data/diagrams.ts) |
| Queue simulation | Engineering | [`QueueSim.astro`](src/components/QueueSim.astro) |
| Skills linked to real projects | Expertise | [`SkillMap.astro`](src/components/SkillMap.astro) |
| Search (`Ctrl K`) and a safe pretend terminal | Everywhere | [`terminal.ts`](src/scripts/terminal.ts) |
| GitHub activity as a water level | Open source | [`Gauge.astro`](src/components/Gauge.astro) |

Every animation has a still version for people who ask their system for less motion. The text can be read without JavaScript.

## How it's built

[Astro](https://astro.build) turns everything into static pages. The motion is hand-written TypeScript, canvas, SVG and CSS, with no animation or 3D library. Headings are set in Poppins and text in Outfit, in black on `#FAFAFA` with `#C54E1B` as the accent.

```mermaid
flowchart LR
    A[src/data<br>words and facts] --> C[Astro build]
    B[GitHub API<br>refreshed weekly] --> C
    C --> D[Tests] --> E[GitHub Pages]
```

| Folder | What it holds |
|---|---|
| `src/data` | All the content: products, case studies, skills and diagrams |
| `src/content/blog` | Articles, in Markdown |
| `src/pages`, `src/components` | Pages and interactive parts |
| `src/scripts` | Browser code |
| `scripts` | Fonts, social cards, GitHub data and browser checks |
| `public/v1` | My first portfolio, from 2021, kept as it was |

## Run it

You need Node.js 22.23.4 or newer.

```bash
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run build` | Build the site into `dist/` |
| `npm run preview` | Serve `dist/` the way GitHub Pages does |
| `npm test` | Check links, metadata, alt text and that nothing private is published |
| `npm run test:browser` | Check layout, accessibility and interactions in Chromium. Run `npx playwright install chromium-headless-shell` once first |
| `npm run assets` | Redraw the social cards and the pictures on this page |

## Write a blog post

Add a Markdown file to `src/content/blog/`. Its name becomes the address, and it appears on the blog, the home page and in RSS.

```markdown
---
title: A short title
description: One sentence about the post.
date: 2027-01-15
minutes: 3
topic: Architecture   # or AI, Open source, Design
---

Your text.
```

Then run `npm run build && npm run assets` to draw its social card.

## Deploy

Pushing to `main` runs [the workflow](.github/workflows/site.yml), which builds, tests and publishes. In the repository settings, under Pages, the source must be **GitHub Actions**. If GitHub's API can't be reached during a build, the last saved figures are used.
