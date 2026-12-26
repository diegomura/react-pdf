import { describe, expect, test, vi } from 'vitest';

import * as P from '@react-pdf/primitives';

import createCTX from '../ctx';
import renderCanvas from '../../src/primitives/renderCanvas';
import { Box, SafeCanvasNode } from '@react-pdf/layout';

describe('primitive renderCanvas', () => {
  test('should be scoped operation', () => {
    const ctx = createCTX();
    const box = { top: 20, left: 40, width: 140, height: 200 };
    const node = { type: P.Canvas, box, props: {} } as SafeCanvasNode;

    renderCanvas(ctx, node);

    expect(ctx.save.mock.calls).toHaveLength(1);
    expect(ctx.restore.mock.calls).toHaveLength(1);
  });

  test('should call paint method with ctx', () => {
    const ctx = createCTX();
    const box = { top: 20, left: 40, width: 140, height: 200 } as Box;
    const paint = (p) => expect(p).toBeTruthy();
    const node: SafeCanvasNode = {
      type: P.Canvas,
      box,
      props: { paint },
    } as SafeCanvasNode;

    renderCanvas(ctx, node);
  });

  test.each([
    { type: 'TTF', fullName: 'Sarabun-Regular' },
    { type: 'STANDARD', fullName: 'Helvetica-Bold' },
  ])(
    'uses the resolved $type font for text until the painter selects another',
    (font) => {
      const ctx = createCTX();
      const box = { top: 20, left: 40, width: 140, height: 200 };
      const paint: SafeCanvasNode['props']['paint'] = (p) => {
        p.rect(0, 0, 5, 5).fill();
        expect(ctx.font).not.toHaveBeenCalled();
        p.text('first').font('Courier').text('second');
        return null;
      };
      const node = {
        type: P.Canvas,
        box,
        font,
        props: { paint },
      } as SafeCanvasNode;

      renderCanvas(ctx, node);

      expect(ctx.font.mock.calls).toEqual([
        [font.type === 'TTF' ? font : 'Helvetica-Bold'],
        ['Courier'],
      ]);
    },
  );

  test('does not select the style font if the painter sets its own first', () => {
    const ctx = createCTX();
    const box = { top: 20, left: 40, width: 140, height: 200 };
    const font = { type: 'STANDARD', fullName: 'Helvetica-Bold' };
    const paint: SafeCanvasNode['props']['paint'] = (p) =>
      p.font('Courier').text('hello');
    const node = {
      type: P.Canvas,
      box,
      font,
      props: { paint },
    } as SafeCanvasNode;

    renderCanvas(ctx, node);

    expect(ctx.font.mock.calls).toEqual([['Courier']]);
  });

  test('uses the default font for an unstyled canvas after a styled one', () => {
    const ctx = createCTX();
    const box = { top: 20, left: 40, width: 140, height: 200 };
    const paint: SafeCanvasNode['props']['paint'] = (p) => p.text('hello');
    const node = { type: P.Canvas, box, props: { paint } } as SafeCanvasNode;
    const font = { type: 'STANDARD', fullName: 'Courier' };

    renderCanvas(ctx, { ...node, font } as SafeCanvasNode);
    renderCanvas(ctx, node);

    expect(ctx.font.mock.calls).toEqual([['Courier'], ['Helvetica']]);
  });

  test('should remove dangerous methods from passed ctx', () => {
    const ctx = createCTX();
    const box = { top: 20, left: 40, width: 140, height: 200 };
    const paint = (p) => expect(p.registerFont).toBeFalsy();
    const node = { type: P.Canvas, box, props: { paint } } as SafeCanvasNode;

    renderCanvas(ctx, node);
  });

  test('should get correct available width and height', () => {
    const ctx = createCTX();
    const box = { top: 20, left: 40, width: 140, height: 200 };
    const paint = (_, width, height) => {
      expect(width).toBe(140);
      expect(height).toBe(200);
    };
    const node = { type: P.Canvas, box, props: { paint } } as SafeCanvasNode;

    renderCanvas(ctx, node);
  });

  test('should get correct available width and height with paddings', () => {
    const ctx = createCTX();
    const box = {
      top: 20,
      left: 40,
      width: 140,
      height: 200,
      paddingTop: 10,
      paddingLeft: 20,
      paddingBottom: 30,
      paddingRight: 40,
    };
    const paint = (_, width, height) => {
      expect(width).toBe(80);
      expect(height).toBe(160);
    };
    const node = { type: P.Canvas, box, props: { paint } } as SafeCanvasNode;

    renderCanvas(ctx, node);
  });

  test('should return gradients so stops can be added', () => {
    const ctx = createCTX();
    const gradient = { stop: vi.fn() };
    gradient.stop.mockReturnValue(gradient);
    ctx.linearGradient = vi.fn().mockReturnValue(gradient);

    const box = { top: 20, left: 40, width: 140, height: 200 };
    const paint = (p) => {
      const grad = p.linearGradient(0, 0, 100, 0);
      grad.stop(0, 'red').stop(1, 'blue');
      p.rect(0, 0, 100, 100).fill(grad);
    };
    const node = { type: P.Canvas, box, props: { paint } } as SafeCanvasNode;

    renderCanvas(ctx, node);

    expect(gradient.stop.mock.calls).toEqual([
      [0, 'red'],
      [1, 'blue'],
    ]);
    expect(ctx.fill).toHaveBeenCalledWith(gradient);
  });

  test('should expose closePath and transform', () => {
    const ctx = createCTX();
    ctx.transform = vi.fn().mockReturnValue(ctx);

    const box = { top: 20, left: 40, width: 140, height: 200 };
    const paint = (p) => {
      p.moveTo(0, 0).lineTo(10, 0).lineTo(10, 10).closePath();
      p.transform(1, 0, 0, 1, 5, 5);
    };
    const node = { type: P.Canvas, box, props: { paint } } as SafeCanvasNode;

    renderCanvas(ctx, node);

    expect(ctx.closePath).toHaveBeenCalledTimes(1);
    expect(ctx.transform).toHaveBeenCalledWith(1, 0, 0, 1, 5, 5);
  });
});
