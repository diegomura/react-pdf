---
'@react-pdf/paginate': patch
---

Keep the content near dynamic elements. It was lost when an unbreakable element with a `render` prop inside was taller than a page, and when `minPresenceAhead` moved a page break to before a dynamic element.
