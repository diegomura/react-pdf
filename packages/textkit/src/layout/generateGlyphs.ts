import scale from '../run/scale';
import resolveStringIndices from '../string-indices/resolve';
import resolveGlyphIndices from '../glyph-indices/resolve';
import { AttributedString, Position, Run } from '../types';

const getCharacterSpacing = (run: Run) => {
  return run.attributes?.characterSpacing || 0;
};

/**
 * Scale run positions
 *
 * @param  run
 * @param  positions
 * @returns Scaled positions
 */
const scalePositions = (run: Run, positions: Position[]): Position[] => {
  const runScale = scale(run);
  const characterSpacing = getCharacterSpacing(run);

  return positions.map((position, i) => {
    const isLast = i === positions.length;
    const xSpacing = isLast ? 0 : characterSpacing;

    return {
      xAdvance: position.xAdvance * runScale + xSpacing,
      yAdvance: position.yAdvance * runScale,
      xOffset: position.xOffset * runScale,
      yOffset: position.yOffset * runScale,
      advanceWidth: position.advanceWidth,
    };
  });
};

/**
 * Create glyph run
 *
 * @param string string
 */
const layoutRun = (string: string) => {
  /**
   * @param run - Run
   * @returns Glyph run
   */
  return (run: Run) => {
    const { start, end, attributes = {} } = run;
    const { font, features } = attributes;

    if (!font)
      return {
        ...run,
        glyphs: [],
        stringIndices: [],
        glyphIndices: [],
        positions: [],
      };

    const runString = string.slice(start, end);

    if (typeof font === 'string') throw new Error('Invalid font');

    // Cursive connections and mark offsets depend on the shaping direction.
    const rtl = (attributes.bidiLevel || 0) % 2 === 1;
    const glyphRun = font[0].layout(
      runString,
      features,
      undefined,
      undefined,
      rtl ? 'rtl' : 'ltr',
    );

    // Fontkit returns RTL runs in visual order. Line breaking and slicing need
    // logical order until bidiReordering reverses each line independently.
    let { glyphs } = glyphRun;
    const positions = scalePositions(run, glyphRun.positions);
    if (glyphRun.direction === 'rtl') {
      glyphs = [...glyphs].reverse();
      positions.reverse();
    }

    const stringIndices = resolveStringIndices(glyphs);
    const glyphIndices = resolveGlyphIndices(glyphs);

    const result: Run = {
      ...run,
      positions,
      stringIndices,
      glyphIndices,
      glyphs,
    };

    return result;
  };
};

/**
 * Generate glyphs for single attributed string
 */
const generateGlyphs = () => {
  /**
   * @param attributedString - Attributed string
   * @returns Attributed string with glyphs
   */
  return (attributedString: AttributedString) => {
    const runs = attributedString.runs.map(layoutRun(attributedString.string));
    const res: AttributedString = Object.assign({}, attributedString, { runs });
    return res;
  };
};

export default generateGlyphs;
