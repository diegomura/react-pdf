import { Glyph } from '@react-pdf/textkit';

/**
 * Extra subset glyphs per embedded font, keyed by glyph id and code points
 */
const duplicateGlyphs = new WeakMap<object, Map<string, number>>();

const sameCodePoints = (a: number[] = [], b: number[] = []) =>
  a.length === b.length && a.every((codePoint, i) => codePoint === b[i]);

/**
 * Get the subset glyph to draw a glyph with.
 * The ToUnicode map holds one entry per subset glyph, but a font can draw
 * different text with the same glyph. For example, Noto Sans Arabic draws
 * ب ت ث with one dotless glyph and adds the dots as separate glyphs. Each
 * further text a glyph is drawn for gets its own copy of the glyph in the
 * subset, so every copy maps back to the right text.
 *
 * @param font - Embedded font
 * @param glyph - Glyph
 * @returns Subset glyph id
 */
const includeGlyph = (font: any, glyph: Glyph) => {
  const gid = font.subset.includeGlyph(glyph.id);
  const unicode = font.unicode[gid];

  if (unicode == null || sameCodePoints(unicode, glyph.codePoints)) return gid;

  let duplicates = duplicateGlyphs.get(font);

  if (!duplicates) {
    duplicates = new Map();
    duplicateGlyphs.set(font, duplicates);
  }

  const key = `${glyph.id}:${(glyph.codePoints || []).join(',')}`;
  let duplicate = duplicates.get(key);

  if (duplicate == null) {
    // fontkit subsets encode every entry of `glyphs`, so a repeated id
    // becomes a second copy of the same outline
    font.subset.glyphs.push(glyph.id);
    duplicate = font.subset.glyphs.length - 1;
    duplicates.set(key, duplicate);
  }

  return duplicate;
};

const encodeGlyphs = (font: any, glyphs: Glyph[]) => {
  // Embedded font path (has font subset)
  if (font.subset) {
    const res: string[] = [];

    for (let i = 0; i < glyphs.length; i++) {
      const glyph = glyphs[i];
      const gid = includeGlyph(font, glyph);
      res.push(`0000${gid.toString(16)}`.slice(-4));

      if (font.widths[gid] == null) {
        font.widths[gid] = glyph.advanceWidth * font.scale;
      }

      if (font.unicode[gid] == null) {
        font.unicode[gid] = glyph.codePoints;
      }
    }

    return res;
  }

  // Standard font path
  const res: string[] = [];

  for (const glyph of glyphs) {
    res.push(`00${glyph.id.toString(16)}`.slice(-2));
  }

  return res;
};

export default encodeGlyphs;
