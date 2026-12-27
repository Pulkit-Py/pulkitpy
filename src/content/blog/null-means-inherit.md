---
title: Empty is a useful value
description: How one platform can carry many brands without copying settings, and why the safest default is nothing at all.
date: 2026-12-26
minutes: 2
topic: Architecture
---

When one platform serves many companies, each of them wants its own logo and colours. The obvious way is to copy the platform's settings into every new company and let them edit the copy.

It works until the platform changes. Now there are fifty copies of the old colour, and no way to tell which companies chose it and which simply never looked.

## Store only what was chosen

In GatiQ Rewards, a new company's branding starts empty. Empty has a meaning: use the platform's value.

```js
const value = company.branding[key] ?? platform.branding[key]
```

One line, and three problems disappear. Changing the platform's default reaches everyone who never changed it. A company's own choice is never overwritten. And one company's settings can't affect another's, because they are never stored together.

## The part to be careful with

Empty and blank are different. If a company deletes its tagline on purpose, that is a choice, and it should stay deleted. So "not set" has to be stored differently from "set to nothing", and the screen should say which one it is.

You can try it in the [GatiQ Rewards case study](/pulkitpy/work/gatiq-rewards/): change the platform's colour and watch which brands follow.
