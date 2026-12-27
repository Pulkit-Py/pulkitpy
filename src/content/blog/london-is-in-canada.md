---
title: London is in Canada
description: What an offline city lookup taught me about answers that are correct and still wrong.
date: 2026-12-26
minutes: 2
topic: Open source
---

Ask [geopointdb](https://github.com/Pulkit-Py/geopointdb) for the coordinates of London and it will give you London, Ontario. The answer is real. It is just not the London most people mean.

The package holds more than 220,000 cities, and names repeat constantly. Any function that takes a name and returns one place is making a guess.

## Two functions, two promises

```python
from geopointdb import LatLonFinder

with LatLonFinder() as finder:
    finder.get_coordinates("Tokyo")   # quick: the first match
    finder.find_city("London")        # careful: every match, with its country
```

The quick one is fine for a script where you know your data. The careful one is for anything a person typed.

## Say it in the README

I could have hidden this by ranking cities by size. That makes the common case right and the rare case silently wrong, which is worse, because nobody checks.

So the README uses London as its example and shows how to filter by country. A limitation you document is a feature people can plan around.
