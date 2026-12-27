---
title: When should an AI agent stop?
description: Four plain rules that keep an agent from talking to itself, taken from a small Python framework.
date: 2026-12-26
minutes: 2
topic: AI
---

An AI agent is a loop. It asks a model, perhaps uses a tool, then asks again. The interesting question is not how it starts. It is what ends it.

A model rarely announces that it has finished. Left alone, it will happily rephrase its last answer, and you pay for every round.

## Four rules

[pyforgeai](https://github.com/Pulkit-Py/pyforgeai) checks these after each step:

1. **The answer is empty.** There is nothing to continue from.
2. **The answer is a repeat.** If it matches the last one, another round won't help.
3. **The answer is marked final.** The model can say so by starting with `final:`.
4. **The step limit is reached.** This one always works, whatever the model does.

The first three are about quality. The fourth is about safety, and it is the only one I would never remove.

## Failing is separate

An error is not an answer. If a call fails, the engine waits a moment and tries again, a fixed number of times, and then raises the error. Mixing failures into the stopping rules makes an agent that quietly returns nothing.

If you are building your own, write the exit before the loop.
