---
'@react-pdf/textkit': patch
---

fix: keep Arabic dots over their letter in RTL text when the font draws them as separate mark glyphs with no code point (e.g. Noto Sans Arabic), using the font's GDEF glyph classes to recognise them
