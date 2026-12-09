import { describe, expect, test } from 'vitest';

import linebreakerFactory from '../../src/engines/linebreaker';
import applyBestFit from '../../src/engines/linebreaker/bestFit';
import applyKnuthPlass from '../../src/engines/linebreaker/knuthPlass';
import wrapWords from '../../src/layout/wrapWords';
import font from '../internal/font';

const width = 50;

describe('linebreaker', () => {
  const linebreaker = linebreakerFactory({});

  const createAttributedString = (
    align: 'left' | 'right' | 'center' | 'justify',
    syllables: string[],
  ) => {
    const string = syllables.join('');
    const indices = Array.from({ length: string.length }, (_, index) => index);

    return {
      string,
      syllables: syllables.map((part) => ({
        string: part,
        hyphen: '-' as const,
      })),
      runs: [
        {
          start: 0,
          end: string.length,
          attributes: { align, font: [font] },
          stringIndices: indices,
          glyphIndices: indices,
          positions: Array.from(string, (character) => ({
            xAdvance: character === ' ' ? 3 : 6,
            yAdvance: 0,
            xOffset: 0,
            yOffset: 0,
            advanceWidth: character === ' ' ? 3 : 6,
          })),
          glyphs: [],
        },
      ],
    };
  };

  test('should break lines and adds hyphens only where indicated', () => {
    const attributedString = {
      string: 'Potentieel broeikasgasemissierapport',
      runs: [
        {
          start: 0,
          end: 36,
          attributes: { font: [font] },
          stringIndices: [
            0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18,
            19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35,
          ],
          glyphIndices: [
            0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18,
            19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35,
          ],
          positions: [
            {
              xAdvance: 11.106,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 667,
            },
            {
              xAdvance: 10.008,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 556,
            },
            {
              xAdvance: 5.004,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 278,
            },
            {
              xAdvance: 10.008,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 556,
            },
            {
              xAdvance: 10.008,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 556,
            },
            {
              xAdvance: 5.004,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 278,
            },
            {
              xAdvance: 3.9959999999999996,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 222,
            },
            {
              xAdvance: 10.008,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 556,
            },
            {
              xAdvance: 10.008,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 556,
            },
            {
              xAdvance: 3.9959999999999996,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 222,
            },
            {
              xAdvance: 5.004,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 278,
            },
            {
              xAdvance: 10.008,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 556,
            },
            {
              xAdvance: 5.994,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 333,
            },
            {
              xAdvance: 10.008,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 556,
            },
            {
              xAdvance: 10.008,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 556,
            },
            {
              xAdvance: 3.9959999999999996,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 222,
            },
            {
              xAdvance: 9,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 500,
            },
            {
              xAdvance: 10.008,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 556,
            },
            {
              xAdvance: 9,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 500,
            },
            {
              xAdvance: 10.008,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 556,
            },
            {
              xAdvance: 10.008,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 556,
            },
            {
              xAdvance: 9,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 500,
            },
            {
              xAdvance: 10.008,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 556,
            },
            {
              xAdvance: 14.993999999999998,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 833,
            },
            {
              xAdvance: 3.9959999999999996,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 222,
            },
            {
              xAdvance: 9,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 500,
            },
            {
              xAdvance: 9,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 500,
            },
            {
              xAdvance: 3.9959999999999996,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 222,
            },
            {
              xAdvance: 10.008,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 556,
            },
            {
              xAdvance: 5.813999999999999,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 333,
            },
            {
              xAdvance: 10.008,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 556,
            },
            {
              xAdvance: 10.008,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 556,
            },
            {
              xAdvance: 10.008,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 556,
            },
            {
              xAdvance: 10.008,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 556,
            },
            {
              xAdvance: 6.7139999999999995,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 333,
            },
            {
              xAdvance: 5.004,
              yAdvance: 0,
              xOffset: 0,
              yOffset: 0,
              advanceWidth: 278,
            },
          ],
          glyphs: [],
          string: 'Potentieel broeikasgasemissierapport',
        },
      ],
      syllables: [
        { string: 'Potentieel', hyphen: null },
        { string: ' ', hyphen: null },
        { string: 'broeikasgas', hyphen: '-' as const },
        { string: 'emissie', hyphen: '-' as const },
        { string: 'rapport', hyphen: null },
      ],
    };

    const result = linebreaker(attributedString, [10]);

    expect(result.map((line) => line.string)).toEqual([
      'Potentieel ',
      'broeikasgas-',
      'emissie-',
      'rapport',
    ]);
  });

  test('should preserve breaks with constant line widths', () => {
    const syllables =
      'alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu'
        .split(/([ ]+)/u)
        .filter(Boolean);
    const attributedString = createAttributedString('left', syllables);

    const result = linebreaker(attributedString, [72]);

    expect(result.map((line) => line.string)).toEqual([
      'alpha beta ',
      'gamma delta ',
      'epsilon zeta ',
      'eta theta ',
      'iota kappa ',
      'lambda mu',
    ]);
  });

  test('should preserve breaks with variable line widths', () => {
    const syllables =
      'alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu'
        .split(/([ ]+)/u)
        .filter(Boolean);
    const attributedString = createAttributedString('left', syllables);

    const result = linebreaker(attributedString, [54, 90, 72]);

    expect(result.map((line) => line.string)).toEqual([
      'alpha ',
      'beta gamma delta ',
      'epsilon zeta ',
      'eta theta ',
      'iota kappa ',
      'lambda mu',
    ]);
  });

  test('should preserve hyphenation with variable line widths', () => {
    const attributedString = createAttributedString('justify', [
      'extra',
      'ordi',
      'nary',
      ' ',
      'typo',
      'graphy',
      ' ',
      'preser',
      'vation',
      ' ',
      'matters',
    ]);

    const result = linebreaker(attributedString, [54, 90, 72]);

    expect(result.map((line) => line.string)).toEqual([
      'extra-',
      'ordinary ',
      'typography ',
      'preser-',
      'vation ',
      'matters',
    ]);
  });

  test('should preserve the best-fit fallback for an oversized word', () => {
    const attributedString = createAttributedString('left', [
      'supercalifragilisticexpialidocious',
    ]);

    const result = linebreaker(attributedString, [24]);

    expect(result.map((line) => line.string)).toEqual([
      'supercalifragilisticexpialidocious',
    ]);
  });

  test('should not add hyphens on hyphen-less breaks', () => {
    const attributedString = createAttributedString('left', [
      '日本語',
      '組版',
      '処理',
    ]);

    attributedString.syllables.forEach((part) => {
      part.hyphen = null;
    });

    const result = linebreaker(attributedString, [18]);

    expect(result.map((line) => line.string)).toEqual([
      '日本語',
      '組版',
      '処理',
    ]);
  });

  test('should not break freely where runs meet inside a word', () => {
    // 'bb' and '.' come from different runs, so the word-final 'bb' keeps
    // the hyphenated break cost instead of breaking like a space
    const attributedString = createAttributedString('left', [
      'aa',
      ' ',
      'bb',
      '.',
      ' ',
      'cc',
    ]);

    const result = linebreaker(attributedString, [30]);

    expect(result.map((line) => line.string)).toEqual(['aa ', 'bb. ', 'cc']);
  });

  test('should break without hyphens when hyphenation is disabled', () => {
    const attributedString = createAttributedString('left', [
      '日本語',
      '組版',
      '処理',
    ]);

    attributedString.syllables.forEach((part) => {
      part.hyphen = null;
    });

    const result = linebreakerFactory({ hyphenationPenalty: Infinity })(
      attributedString,
      [18],
    );

    expect(result.map((line) => line.string)).toEqual([
      '日本語',
      '組版',
      '処理',
    ]);
  });

  test('should not reserve hyphen width on hyphen-less breaks', () => {
    const syllables = ['日', '本', '語', '組'];
    const hyphenated = createAttributedString('left', syllables);
    const unhyphenated = createAttributedString('left', syllables);

    unhyphenated.syllables.forEach((part) => {
      part.hyphen = null;
    });

    expect(linebreaker(hyphenated, [12]).map((l) => l.string)).toEqual([
      '日-',
      '本-',
      '語組',
    ]);
    expect(linebreaker(unhyphenated, [12]).map((l) => l.string)).toEqual([
      '日本',
      '語組',
    ]);
  });
});

describe('bestFit', () => {
  test('should return at least one breakpoint', () => {
    const node = [
      {
        type: 'box' as const,
        width: 25,
        start: 0,
        end: 5,
      },
      {
        type: 'glue' as const,
        width: 0,
        stretch: 10000,
        shrink: 0,
        start: 5,
        end: 6,
      },
      {
        type: 'penalty' as const,
        width: 0,
        penalty: -10000,
      },
    ];

    const breakpoints = applyBestFit(node, [width]);
    expect(breakpoints.length).toBe(1);
  });

  test('should break lines when the subnode is bigger than the given widths', () => {
    const node = [
      {
        type: 'box' as const,
        width: 55,
        start: 0,
        end: 5,
      },
      {
        type: 'glue' as const,
        width: 5,
        stretch: 1,
        shrink: 1,
        start: 5,
        end: 6,
      },
      {
        type: 'box' as const,
        width: 55,
        start: 6,
        end: 11,
      },
      {
        type: 'glue' as const,
        width: 5,
        stretch: 1,
        shrink: 1,
        start: 11,
        end: 12,
      },
      {
        type: 'box' as const,
        width: 25,
        start: 12,
        end: 17,
      },
      {
        type: 'glue' as const,
        width: 0,
        stretch: 10000,
        shrink: 0,
        start: 17,
        end: 18,
      },
      {
        type: 'penalty' as const,
        width: 0,
        penalty: -10000,
      },
    ];

    const breakpoints = applyBestFit(node, [width]);

    expect(breakpoints.length).toBe(3);
  });

  test('should consider the length of a potentially added hyphen when calculating breakpoints', () => {
    const node = [
      {
        type: 'box' as const,
        width: 25,
        start: 0,
        end: 5,
      },
      {
        type: 'penalty' as const,
        penalty: 1000,
        width: 0,
        stretch: 0,
        shrink: 0,
        start: 5,
        end: 6,
      },
      {
        type: 'box' as const,
        width: 20,
        start: 6,
        end: 10,
      },
      {
        type: 'penalty' as const,
        penalty: 1000,
        width: 6,
        stretch: 0,
        shrink: 0,
        start: 10,
        end: 11,
      },
      {
        type: 'box' as const,
        width: 25,
        start: 11,
        end: 15,
      },
      {
        type: 'glue' as const,
        width: 6,
        stretch: 1,
        shrink: 1,
        start: 15,
        end: 16,
      },
      {
        type: 'box' as const,
        width: 30,
        start: 16,
        end: 20,
      },
    ];

    const breakpoints = applyBestFit(node, [width]);

    expect(breakpoints).toEqual([0, 1, 5]);
  });
});

describe('knuthPlass', () => {
  test('should return at least one breakpoint', () => {
    const node = [
      {
        type: 'box' as const,
        width: 8,
        start: 0,
        end: 3,
      }, // Lo
      {
        type: 'penalty' as const,
        width: 2,
        penalty: 100,
      }, // -
      {
        type: 'box' as const,
        width: 12,
        start: 3,
        end: 6,
      }, // rem
      {
        type: 'glue' as const,
        width: 4,
        stretch: 10000,
        shrink: 0,
        start: 6,
        end: 7,
      }, // <space>
      {
        type: 'box' as const,
        width: 8,
        start: 7,
        end: 9,
      }, // ip
      {
        type: 'penalty' as const,
        width: 2,
        penalty: 100,
      }, // -
      {
        type: 'box' as const,
        width: 12,
        start: 9,
        end: 12,
      }, // sum
      {
        type: 'glue' as const,
        width: 4,
        stretch: 10000,
        shrink: 0,
        start: 12,
        end: 13,
      }, // <space>
      {
        type: 'box' as const,
        width: 8,
        start: 13,
        end: 15,
      }, // do
      {
        type: 'penalty' as const,
        width: 2,
        penalty: 100,
      }, // -
      {
        type: 'box' as const,
        width: 12,
        start: 15,
        end: 18,
      }, // lor
      {
        type: 'glue' as const,
        width: 0,
        stretch: 10000,
        shrink: 0,
        start: 18,
        end: 18,
      }, // KP mandatory end
      {
        type: 'penalty' as const,
        width: 0,
        penalty: -10000,
      }, // KP mandatory end
    ];

    const breakpoints = applyKnuthPlass(node, [width]);
    expect(breakpoints.length).toBe(3);
    expect(breakpoints).toEqual([0, 7, 12]);
  });
});

describe('linebreaker kinsoku', () => {
  const linebreaker = linebreakerFactory({});

  // Every character is 6 wide, so a width of 18 fits three of them
  const layout = (
    syllables: string[],
    lineWidth = 18,
    hyphen: '-' | null = null,
  ) => {
    const string = syllables.join('');
    const indices = Array.from({ length: string.length }, (_, index) => index);

    const attributedString = {
      string,
      syllables: syllables.map((part) => ({ string: part, hyphen })),
      runs: [
        {
          start: 0,
          end: string.length,
          attributes: { align: 'left' as const, font: [font] },
          stringIndices: indices,
          glyphIndices: indices,
          positions: Array.from(string, (character) => ({
            xAdvance: character === ' ' ? 3 : 6,
            yAdvance: 0,
            xOffset: 0,
            yOffset: 0,
            advanceWidth: character === ' ' ? 3 : 6,
          })),
          glyphs: [],
        },
      ],
    };

    return linebreaker(attributedString, [lineWidth]).map((l) => l.string);
  };

  test('should not end a line with an opening bracket', () => {
    expect(layout(['日', '本', '語', '「', '組', '版'], 24)).toEqual([
      '日本語',
      '「組版',
    ]);
  });

  test('should not start a line with closing punctuation', () => {
    expect(layout(['日', '本', '語', '」', '組', '版'])).toEqual([
      '日本',
      '語」組',
      '版',
    ]);
  });

  test('should not start a line with a prolonged sound mark or small kana', () => {
    expect(layout(['日', '本', '語', 'ー', '組', '版'])).toEqual([
      '日本',
      '語ー組',
      '版',
    ]);
    expect(layout(['日', '本', '語', 'ょ', '組', '版'])).toEqual([
      '日本',
      '語ょ組',
      '版',
    ]);
  });

  test('should keep consecutive opening brackets with what follows', () => {
    expect(layout(['日', '本', '「', '『', '組', '版'])).toEqual([
      '日本',
      '「『組',
      '版',
    ]);
  });

  test('should keep a closing mark that directly follows an opening one', () => {
    expect(layout(['日', '本', '「', '」', '組', '版'])).toEqual([
      '日本',
      '「」組',
      '版',
    ]);
  });

  test('should keep a bracket at the start and at the end of the text', () => {
    expect(layout(['「', '日', '本', '語', '」'])).toEqual(['「日本', '語」']);
    expect(layout(['「', '」'])).toEqual(['「」']);
  });

  test('should still produce lines when every break is forbidden', () => {
    const result = layout(['「', '「', '「', '「', '「', '「', '「']);

    expect(result.join('')).toBe('「「「「「「「');
    expect(result.length).toBeGreaterThan(1);
  });

  test('should still produce lines for an overlong closing cluster', () => {
    const result = layout(['日', '本', '語', '」', '」', '」', '」', '」']);

    expect(result.join('')).toBe('日本語」」」」」');
    expect(result.length).toBeGreaterThan(1);
  });

  test('should not break after an ASCII bracket next to an ideograph', () => {
    expect(layout(['日', '本', '(', '語', '組', '版'])).toEqual([
      '日本',
      '(語組',
      '版',
    ]);
  });

  test('should apply the rule to syllables coming from different runs', () => {
    // A Han run, whose trailing bracket stays with it, followed by a Latin run
    const wrap = wrapWords({}, {});
    const { syllables } = wrap({
      string: '日本「A」組版',
      runs: [
        { start: 0, end: 3, attributes: { script: 'Han' } },
        { start: 3, end: 5, attributes: { script: 'Latin' } },
        { start: 5, end: 7, attributes: { script: 'Han' } },
      ],
    });

    expect(syllables.map((s) => s.string)).toEqual([
      '日',
      '本「',
      'A」',
      '組',
      '版',
    ]);

    expect(
      layout(
        syllables.map((s) => s.string),
        24,
      ),
    ).toEqual(['日', '本「A」', '組版']);
  });

  test('should leave Latin breaks and hyphenation untouched', () => {
    const syllables = ['hy', 'phen', 'a', 'tion', ' ', '(', 'ab', ')', 'c'];

    expect(layout(syllables, 30, '-')).toEqual([
      'hy-',
      'phen-',
      'a-',
      'tion ',
      '(ab)c',
    ]);
  });
});
