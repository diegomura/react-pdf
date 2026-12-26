import { describe, expect, test } from 'vitest';

import sliceAtHeight from '../../src/paragraph/sliceAtHeight';

describe('sliceAtHeight', () => {
  const paragraph = ['Alpha', 'Bravo', 'Cedar'].map((string, i) => ({
    string,
    runs: [],
    box: { x: 0, y: i * 15, width: 42, height: 15 },
  }));

  test.each([
    [14.9, 0],
    [15, 1],
    [29.9, 1],
    [30, 2],
    [30.1, 2],
  ])('should keep the lines that fit in %s points', (height, count) => {
    expect(sliceAtHeight(height, paragraph)).toEqual(paragraph.slice(0, count));
  });
});
