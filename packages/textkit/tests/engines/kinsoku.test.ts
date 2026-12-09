import { describe, expect, test } from 'vitest';

import canBreakBetween from '../../src/engines/linebreaker/kinsoku';

describe('canBreakBetween', () => {
  test.each([...'「『（【〔〈《［｛([{“‘'])(
    'should not break after the opening %s',
    (opening) => {
      expect(canBreakBetween(`日${opening}`, '語')).toBe(false);
      expect(canBreakBetween(`a${opening}`, 'b')).toBe(false);
      expect(canBreakBetween(opening, 'A')).toBe(false);
    },
  );

  test.each([
    ...'」』）】〕〉》、。，．・：；！？ー々ゝゞヽヾぁぃっゃょァィッャョヵヶ',
  ])('should not break before %s', (character) => {
    expect(canBreakBetween('日', character)).toBe(false);
    expect(canBreakBetween('A', character)).toBe(false);
  });

  test('should break between ordinary ideographs and kana', () => {
    expect(canBreakBetween('日', '本')).toBe(true);
    expect(canBreakBetween('日本', 'は')).toBe(true);
    expect(canBreakBetween('カ', 'ナ')).toBe(true);
  });

  test('should allow a break before an opening bracket but not inside a cluster', () => {
    expect(canBreakBetween('語」', '「')).toBe(true);
    expect(canBreakBetween('「', '「')).toBe(false);
    expect(canBreakBetween('「', '」')).toBe(false);
  });

  test.each([...')]},.:;!?”’'])(
    'should not break between an ideograph and the closing %s',
    (closing) => {
      expect(canBreakBetween('日本', closing)).toBe(false);
    },
  );

  test('should leave Latin text alone', () => {
    expect(canBreakBetween('foo', ')bar')).toBe(true);
    expect(canBreakBetween('“Hel', 'lo”')).toBe(true);
    expect(canBreakBetween('hy', 'phen.')).toBe(true);
    expect(canBreakBetween('Ab', 'c')).toBe(true);
    expect(canBreakBetween('ab', '.')).toBe(true);
  });

  test('should tolerate empty syllables and astral characters', () => {
    expect(canBreakBetween('', '。')).toBe(true);
    expect(canBreakBetween('日', '')).toBe(true);
    expect(canBreakBetween('𠀋', '本')).toBe(true);
    expect(canBreakBetween('𠀋', '。')).toBe(false);
  });
});
