import { describe, expect, test } from 'vitest';

import * as P from '@react-pdf/primitives';
import { SafeImageNode, SafeSvgNode } from '@react-pdf/layout';

import createCTX from '../ctx';
import renderSvg from '../../src/primitives/renderSvg';

describe('SVG opacity', () => {
  test.each([0, 0.5])('applies a fill opacity of %s', (fillOpacity) => {
    const ctx = createCTX();
    const node = {
      type: P.Svg,
      props: {},
      children: [
        {
          type: P.Rect,
          props: { width: 10, height: 10, fill: 'red', fillOpacity },
        },
      ],
    } as SafeSvgNode;

    renderSvg(ctx, node);

    expect(ctx.fillOpacity).toHaveBeenCalledWith(fillOpacity);
  });

  test.each([
    { opacity: 0, inherited: false },
    { opacity: 0, inherited: true },
    { opacity: 0.5, inherited: true },
  ])(
    'keeps an image opacity of $opacity (inherited: $inherited)',
    ({ opacity, inherited }) => {
      const ctx = createCTX();
      const data = Buffer.from('image');
      const node = {
        type: P.Svg,
        props: {},
        children: [
          {
            type: P.Image,
            wasSplit: false,
            box: {
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              width: 10,
              height: 10,
            },
            props: { src: data, opacity },
            style: {
              width: 10,
              height: 10,
              opacity: inherited ? undefined : opacity,
            },
            image: { data, width: 1, height: 1, format: 'png' },
          } as SafeImageNode,
        ],
      } as SafeSvgNode;

      renderSvg(ctx, node);

      expect(ctx.opacity).toHaveBeenCalledWith(opacity);
      expect(ctx.fillOpacity).not.toHaveBeenCalledWith(1);
      expect(ctx.image).toHaveBeenCalledOnce();
    },
  );
});
