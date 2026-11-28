import { describe, expect, test } from 'vitest';
import * as P from '@react-pdf/primitives';

import measureCanvas from '../../src/canvas/measureCanvas';
import { SafeCanvasNode, SafePageNode } from '../../src/types';

const page = {
  type: P.Page,
  props: {},
  style: {},
  box: { height: 800 },
} as SafePageNode;

describe('measureCanvas', () => {
  test('should measure paint functions that use closePath and transform', () => {
    const paint = (p) => {
      p.transform(1, 0, 0, 1, 5, 5);
      p.moveTo(0, 0).lineTo(40, 0).lineTo(40, 30).closePath().fill();
    };
    const node = { type: P.Canvas, props: { paint }, style: {} } as any;

    const measure = measureCanvas(page, node as SafeCanvasNode);

    expect(measure(0, 0, 0, 0)).toEqual({ width: 40, height: 30 });
  });
});
