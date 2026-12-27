---
title: Letters as stones in a river
description: How the moving water on this site's home page finds its way around a name, with a canvas and no 3D library.
date: 2026-12-27
minutes: 3
topic: Design
---

The home page of this site has a current running through it, and the current goes around my name. It looks like a job for a 3D library. It is a canvas, a blurred picture and some school geometry.

## Draw the stones

First the page tells the script where the letters are. Each word in the heading has a position and a size, so the script draws the same words on a small hidden canvas, one sixth of the real size. The portrait is drawn there too.

That tiny picture is then blurred. Now every point on it answers a useful question: how close am I to something solid? In open water the value is zero. It rises near an edge and reaches one in the middle of a letter.

## Steer, don't bounce

There are up to 2,600 short strokes, and each one asks two things on every frame. Which way does the water go here? And am I heading into a stone?

The direction comes from a few overlapping sine waves, which is enough to look alive. The stone question uses the blurred picture. The direction in which it gets darker points at the stone. If a stroke is moving that way, that part of its movement is taken out and turned sideways.

```js
// how much of this move is into the stone?
const into = vx * gx + vy * gy
if (into > 0) {
  vx -= gx * into   // take it out
  vy -= gy * into
}
```

That is the whole trick. Nothing collides, so nothing has to be corrected. The water simply prefers to go around.

Your pointer is a stone too, a round one that moves.

## Keep it light

- The strokes are drawn in three batches instead of one at a time.
- The water stops when it is off screen or the tab is hidden.
- If your computer struggles, the script draws fewer strokes and keeps the frame rate.
- If you have asked your system for less motion, you get a still picture of the same river.

I like that last one best. The name still parts the water. It just holds its breath.
