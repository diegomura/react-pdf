---
'@react-pdf/render': patch
---

fix: copy, search and screen readers read the right letters when a font draws different characters with the same glyph (e.g. Arabic letters that differ only in their dots, like ب ت ث in Noto Sans Arabic), by giving each further character its own copy of the glyph in the font subset
