import { describe, expect, test } from 'vitest';

import * as P from '@react-pdf/primitives';
import { SafeImageNode } from '@react-pdf/layout';

import createCTX from '../ctx';
import renderSvgImage from '../../src/primitives/renderSvgImage';

describe('primitive renderSvgImage', () => {
  test.each([
    { paddingLeft: 20, paddingTop: 4, x: 30, y: 14 },
    { paddingLeft: 4, paddingTop: 20, x: 14, y: 30 },
    { paddingLeft: 0, paddingTop: 0, x: 10, y: 10 },
  ])(
    'uses each axis of padding for an image at ($x, $y)',
    ({ paddingLeft, paddingTop, x, y }) => {
      const ctx = createCTX();
      const data = Buffer.from('image');
      const node = {
        type: P.Image,
        box: { paddingLeft, paddingTop },
        props: { x: 10, y: 10 },
        style: { width: 40, height: 40 },
        image: { data },
      } as SafeImageNode;

      renderSvgImage(ctx, node);

      expect(ctx.image).toHaveBeenCalledWith(data, x, y, {
        width: 40,
        height: 40,
      });
    },
  );
});
