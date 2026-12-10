import { describe, expect, test } from 'vitest';

import encodeGlyphs from '../../src/operations/encodeGlyphs';

// Minimal stand-in for pdfkit's EmbeddedFont and fontkit's Subset
const createFont = () => {
  const glyphs = [0];
  const mapping: Record<number, number> = { 0: 0 };

  return {
    scale: 1,
    unicode: [[0]] as number[][],
    widths: [0] as number[],
    subset: {
      glyphs,
      includeGlyph(id: number) {
        if (mapping[id] == null) {
          glyphs.push(id);
          mapping[id] = glyphs.length - 1;
        }
        return mapping[id];
      },
    },
  };
};

const glyph = (id: number, codePoints: number[], advanceWidth = 500) =>
  ({ id, codePoints, advanceWidth }) as any;

const TEH = 0x062a; // ت
const THEH = 0x062b; // ث
const BEH = 0x0628; // ب

describe('encodeGlyphs', () => {
  test('should reuse the subset glyph for the same glyph and text', () => {
    const font = createFont();

    const encoded = encodeGlyphs(font, [glyph(14, [TEH]), glyph(14, [TEH])]);

    expect(encoded).toEqual(['0001', '0001']);
    expect(font.subset.glyphs).toEqual([0, 14]);
    expect(font.unicode[1]).toEqual([TEH]);
  });

  test('should give a glyph drawn for different text its own subset glyph', () => {
    // Noto Sans Arabic draws ب ت ث with one dotless glyph plus separate dots
    const font = createFont();

    const encoded = encodeGlyphs(font, [
      glyph(14, [TEH]),
      glyph(14, [THEH]),
      glyph(14, [BEH]),
    ]);

    expect(encoded).toEqual(['0001', '0002', '0003']);
    expect(font.subset.glyphs).toEqual([0, 14, 14, 14]);
    expect(font.unicode.slice(1)).toEqual([[TEH], [THEH], [BEH]]);
    expect(font.widths.slice(1)).toEqual([500, 500, 500]);
  });

  test('should reuse the extra subset glyph when the same text repeats', () => {
    const font = createFont();

    const first = encodeGlyphs(font, [glyph(14, [TEH]), glyph(14, [THEH])]);
    const second = encodeGlyphs(font, [glyph(14, [THEH]), glyph(14, [TEH])]);

    expect(first).toEqual(['0001', '0002']);
    expect(second).toEqual(['0002', '0001']);
    expect(font.subset.glyphs).toEqual([0, 14, 14]);
  });

  test('should separate a glyph with no code points from the same glyph with some', () => {
    const font = createFont();

    const encoded = encodeGlyphs(font, [glyph(14, []), glyph(14, [TEH])]);

    expect(encoded).toEqual(['0001', '0002']);
    expect(font.unicode.slice(1)).toEqual([[], [TEH]]);
  });

  test('should keep subset glyphs of other glyphs in place', () => {
    const font = createFont();

    const encoded = encodeGlyphs(font, [
      glyph(14, [TEH]),
      glyph(20, [0x0627]),
      glyph(14, [THEH]),
      glyph(20, [0x0627]),
    ]);

    expect(encoded).toEqual(['0001', '0002', '0003', '0002']);
    expect(font.subset.glyphs).toEqual([0, 14, 20, 14]);
  });
});
