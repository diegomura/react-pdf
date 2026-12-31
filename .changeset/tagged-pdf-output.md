---
'@react-pdf/layout': patch
'@react-pdf/render': minor
'@react-pdf/renderer': minor
'@react-pdf/types': minor
---

Add tagged PDF output for accessibility. With `<Document tagged>` or `conformance="PDF/UA"`, text, images, SVG and links are described by a structure tree that screen readers read in order. Backgrounds, borders and fixed elements are marked as artifacts. Images, SVG and canvas drawings take an `alt` text (`alt=""` marks decorative content), and so do background images, which are decorative without it. Output of documents that are not tagged is unchanged.
