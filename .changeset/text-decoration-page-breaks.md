---
'@react-pdf/layout': patch
---

Fix inherited `textDecoration` growing by one value at every page break. Pagination runs style inheritance again on the nodes it moves to the next page, and the merge appended the inherited value each time, so a long underlined link ended up with `"underline underline underline …"` and a large document could run out of memory. Each decoration value is now kept once.
