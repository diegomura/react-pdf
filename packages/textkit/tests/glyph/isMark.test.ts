import { describe, test, expect } from 'vitest';

import isMark from '../../src/glyph/isMark';
import { Glyph } from '../../src/types';

const glyph = (id: number, isMarkFlag = false) =>
  ({ id, codePoints: [], isMark: isMarkFlag }) as unknown as Glyph;

// GDEF glyph classes: 1 base, 2 ligature, 3 mark, 4 component
const fontWithClassDef = (glyphClassDef: unknown) =>
  ({ GDEF: { glyphClassDef } }) as any;

describe('glyph isMark', () => {
  test('should trust the glyph flag fontkit derives from code points', () => {
    expect(isMark(glyph(5, true))).toBe(true);
    expect(isMark(glyph(5, true), fontWithClassDef(null))).toBe(true);
  });

  test('should be false without a font or GDEF table', () => {
    expect(isMark(glyph(5))).toBe(false);
    expect(isMark(glyph(5), {} as any)).toBe(false);
    expect(isMark(glyph(5), { GDEF: {} } as any)).toBe(false);
  });

  test('should read the mark class from a format 1 class definition', () => {
    const font = fontWithClassDef({
      version: 1,
      startGlyph: 10,
      classValueArray: [1, 3, 2],
    });

    expect(isMark(glyph(10), font)).toBe(false);
    expect(isMark(glyph(11), font)).toBe(true);
    expect(isMark(glyph(12), font)).toBe(false);
    expect(isMark(glyph(9), font)).toBe(false);
    expect(isMark(glyph(13), font)).toBe(false);
  });

  test('should read the mark class from a format 2 class definition', () => {
    const font = fontWithClassDef({
      version: 2,
      classRangeRecord: [
        { start: 1, end: 100, class: 1 },
        { start: 281, end: 320, class: 3 },
      ],
    });

    expect(isMark(glyph(50), font)).toBe(false);
    expect(isMark(glyph(281), font)).toBe(true);
    expect(isMark(glyph(317), font)).toBe(true);
    expect(isMark(glyph(321), font)).toBe(false);
  });
});
