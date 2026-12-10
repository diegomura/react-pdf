import { Font, Glyph } from '../types';

/** GDEF glyph class for mark glyphs (1 base, 2 ligature, 3 mark, 4 component) */
const MARK_CLASS = 3;

type ClassDef =
  | { version: 1; startGlyph: number; classValueArray: number[] }
  | {
      version: 2;
      classRangeRecord: { start: number; end: number; class: number }[];
    };

/**
 * Look up a glyph's class in an OpenType class definition table
 *
 * @param id - Glyph id
 * @param classDef - Class definition table
 * @returns Glyph class, 0 when the glyph is not listed
 */
const getClassId = (id: number, classDef: ClassDef) => {
  if (classDef.version === 1) {
    const index = id - classDef.startGlyph;
    return classDef.classValueArray[index] || 0;
  }

  if (classDef.version === 2) {
    const range = classDef.classRangeRecord.find(
      (record) => record.start <= id && id <= record.end,
    );
    return range ? range.class : 0;
  }

  return 0;
};

/**
 * Check if glyph is a mark.
 * fontkit only flags glyphs whose code points are all combining marks, so
 * marks a font creates while shaping (e.g. the dots of Arabic letters in
 * Noto Sans Arabic, which map to no code point) are missed. The font's own
 * GDEF glyph classes cover those.
 *
 * @param glyph - Glyph
 * @param font - Font the glyph was shaped with
 * @returns Whether glyph is a mark
 */
const isMark = (glyph: Glyph, font?: Font) => {
  if (glyph.isMark) return true;

  const classDef: ClassDef | undefined = (font as any)?.GDEF?.glyphClassDef;

  return classDef ? getClassId(glyph.id, classDef) === MARK_CLASS : false;
};

export default isMark;
