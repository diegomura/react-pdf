import { describe, expect, test, vi } from 'vitest';

import * as P from '@react-pdf/primitives';

import createCTX from '../ctx';
import render from '../../src/index';

const createImageCTX = () => {
  const ctx = createCTX();
  ctx.openImage = vi.fn((src) => ({ src, embed: vi.fn() }));
  ctx.glyphs = vi.fn();
  return ctx;
};

const createImage = (data: Buffer, size = 10, key?: string): any => ({
  type: P.Image,
  box: { top: 0, left: 0, width: size, height: size },
  props: {},
  style: { width: size, height: size },
  image: { data, width: 10, height: 10, key },
});

const createSvg = (children: any[]): any => ({
  type: P.Svg,
  box: { top: 0, left: 0, width: 10, height: 10 },
  props: {},
  style: {},
  children,
});

const createText = (image: Buffer): any => {
  const font = {
    type: 'STANDARD',
    fullName: 'Helvetica',
    glyphForCodePoint: (id: number) => ({ id }),
    encode: () => [[], []],
  };

  const run = {
    start: 0,
    end: 1,
    attributes: {
      font: [font],
      fontSize: 10,
      attachment: { width: 10, height: 10, image },
    },
    glyphs: [{ id: 0xfffc }],
    positions: [{ xAdvance: 10 }],
  };

  return {
    type: P.Text,
    box: { top: 0, left: 0, width: 10, height: 10 },
    props: {},
    style: {},
    lines: [
      {
        string: '\ufffc',
        box: { x: 0, y: 0, width: 10, height: 10 },
        runs: [run],
      },
    ],
  };
};

const createDocument = (...pages: any[][]): any => ({
  type: P.Document,
  props: {},
  children: pages.map((children) => ({
    type: P.Page,
    box: { top: 0, left: 0, width: 100, height: 100 },
    props: {},
    style: {},
    children,
  })),
});

describe('operations embedImage', () => {
  test('should embed images sharing the same data once', () => {
    const ctx = createImageCTX();
    const data = Buffer.from('image');

    render(
      ctx,
      createDocument(
        [createImage(data), createImage(data, 20)],
        [createImage(data)],
      ),
    );

    expect(ctx.openImage).toHaveBeenCalledTimes(1);
    expect(ctx.image).toHaveBeenCalledTimes(3);
    expect(ctx.image.mock.calls[1][3]).toEqual({ width: 20, height: 20 });
  });

  test('should embed text attachments sharing the same data once', () => {
    const ctx = createImageCTX();
    const data = Buffer.from('image');

    render(ctx, createDocument([createText(data), createText(data)]));

    const embeddedImage = ctx.openImage.mock.results[0].value;

    expect(ctx.openImage).toHaveBeenCalledTimes(1);
    expect(ctx.image).toHaveBeenCalledTimes(2);
    expect(ctx.image).toHaveBeenLastCalledWith(embeddedImage, 0, 0, {
      fit: [10, 10],
      align: 'center',
      valign: 'bottom',
    });
  });

  test('should embed svg images sharing the same data once', () => {
    const ctx = createImageCTX();
    const data = Buffer.from('image');

    render(
      ctx,
      createDocument([
        createSvg([createImage(data), createImage(data)]),
        createSvg([createImage(data)]),
      ]),
    );

    expect(ctx.openImage).toHaveBeenCalledTimes(1);
    expect(ctx.image).toHaveBeenCalledTimes(3);
  });

  test('should embed images sharing the same key once', () => {
    const ctx = createImageCTX();

    render(
      ctx,
      createDocument([
        createImage(Buffer.from('image'), 10, 'key'),
        createImage(Buffer.from('image'), 10, 'key'),
      ]),
    );

    expect(ctx.openImage).toHaveBeenCalledTimes(1);
  });

  test('should embed images with different data separately', () => {
    const ctx = createImageCTX();
    const first = Buffer.from('first');
    const second = Buffer.from('second');

    render(ctx, createDocument([createImage(first), createImage(second)]));

    expect(ctx.openImage.mock.calls).toEqual([[first], [second]]);
    expect(ctx.image.mock.calls[0][0].src).toBe(first);
    expect(ctx.image.mock.calls[1][0].src).toBe(second);
  });

  test('should not share embedded images between renders', () => {
    const data = Buffer.from('image');
    const first = createImageCTX();
    const second = createImageCTX();

    render(first, createDocument([createImage(data)]));
    render(second, createDocument([createImage(data)]));

    expect(first.openImage).toHaveBeenCalledTimes(1);
    expect(second.openImage).toHaveBeenCalledTimes(1);
  });
});
