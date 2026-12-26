import { describe, expect, test, vi } from 'vitest';

import * as P from '@react-pdf/primitives';
import { SafeSvgNode } from '@react-pdf/layout';

import createCTX from '../ctx';
import renderSvg from '../../src/primitives/renderSvg';

describe('primitive renderSvg', () => {
  test.each([
    { props: { x1: 1, x2: 0 }, coords: [110, 20, 10, 20] },
    { props: { x2: 0, y2: 1 }, coords: [10, 20, 10, 70] },
    { props: {}, coords: [10, 20, 110, 20] },
  ])('should position a linear gradient with $props', ({ props, coords }) => {
    const ctx = createCTX();
    ctx.linearGradient.mockReturnValue({ setTransform: vi.fn() });
    const fill = {
      type: P.LinearGradient,
      props: { id: 'gradient', ...props },
    };
    const node = {
      type: P.Svg,
      props: {},
      children: [
        {
          type: P.Rect,
          props: { x: 10, y: 20, width: 100, height: 50, fill },
        },
      ],
    } as SafeSvgNode;

    renderSvg(ctx, node);

    expect(ctx.linearGradient).toHaveBeenCalledWith(...coords);
  });
});
