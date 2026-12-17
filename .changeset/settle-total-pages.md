---
'@react-pdf/layout': patch
---

Fix wrong page counts when a page `layout` or a `render` prop changes size based on `totalPages`, like a footer only shown on the last page
