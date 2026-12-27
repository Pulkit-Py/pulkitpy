---
title: Accepted should mean written down
description: How a deploy webhook can lose a release without telling anyone, and the small change of order that prevents it.
date: 2026-12-27
minutes: 3
topic: Architecture
---

A webhook receiver looks like the simplest server there is. GitHub calls it, it checks the signature, it runs a script. My first version worked well, and it had a fault I did not notice.

It said yes too soon.

## The gap

GitHub waits only a few seconds for an answer, and a deployment takes minutes. So the receiver replies "accepted" and does the work afterwards. In between, the job exists in one place: the memory of a running process.

If the process stops in that gap, the job is gone. GitHub has a green tick. The server has the old release. Nobody gets an error, because nothing failed. It was simply forgotten.

Receivers do stop. Servers restart for updates, memory runs out, and sometimes the thing being deployed is the receiver itself.

## Change the order

The fix in [universal-cicd](https://github.com/Pulkit-Py/universal-cicd) is not clever. It writes the job to disk first and answers second.

```js
this.jobs.push(job)
this.deliveries.add(key)
try {
  this.save()
} catch (error) {
  // not saved, so not accepted
  this.jobs.splice(this.jobs.indexOf(job), 1)
  this.deliveries.delete(key)
  throw error
}
```

If the save fails, because the disk is full for example, the job is removed from memory too and GitHub is told the delivery failed. You can see it and send it again. An honest no is worth more than a hopeful yes.

The file is replaced in one step rather than edited in place, so a crash during the save can't leave half a queue behind.

## What a saved queue brings with it

A queue that survives restarts creates a new problem: the job that was running when the power went. Did it finish? There is no way to know, so it runs again. That means a deploy script has to be safe to repeat. The one the package generates is, because it builds each commit in its own folder and switches over at the end.

It also means a job that crashes the server would crash it forever. So there is a limit. After three interrupted attempts, the receiver gives up and says so.

## The general rule

Whenever a system says "accepted", ask where the promise is kept. If the answer is "in memory", the promise lasts exactly as long as the process does.
