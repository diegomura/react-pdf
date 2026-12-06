---
'@react-pdf/layout': patch
---

Fix a node that fits on the page being moved to the next page when only its bottom margin runs past the page end. The bottom margin now only counts towards the space a node needs when it sets `minPresenceAhead`, and a margin that crosses the page end is truncated.
