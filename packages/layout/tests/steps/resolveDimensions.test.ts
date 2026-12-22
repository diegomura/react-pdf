import { describe, expect, test, vi } from 'vitest';
import FontStore from '@react-pdf/font';

import { loadYoga } from '../../src/yoga';
import { resolvePageDimensions } from '../../src/steps/resolveDimensions';
import { SafePageNode, YogaInstance } from '../../src/types';

const fontStore = new FontStore();

// Records every size handed to yoga and every node still allocated
const trackYoga = (yoga: YogaInstance) => {
  const sizes: { width?: number; height?: number }[] = [];
  const live = new Set();

  const create = () => {
    const node = yoga.node.create();
    const { setMeasureFunc, free } = node;

    live.add(node);

    node.setMeasureFunc = (measure) =>
      setMeasureFunc.call(node, (...args) => {
        const size = measure(...args);
        sizes.push(size);
        return size;
      });

    node.free = () => {
      live.delete(node);
      free.call(node);
    };

    return node;
  };

  return { yoga: { node: { create } }, sizes, live };
};

const createPage = (children: any[], style = {}) =>
  ({
    type: 'PAGE',
    props: {},
    style: { width: 200, height: 200, ...style },
    box: { width: 200, height: 200 },
    children,
  }) as unknown as SafePageNode;

const view = (style: any, children: any[]) => ({
  type: 'VIEW',
  props: {},
  style,
  children,
});

const image = (style: any) => ({
  type: 'IMAGE',
  props: {},
  style,
  image: { width: 20, height: 10, data: Buffer.alloc(0), format: 'png' },
});

const canvas = (paint: any) => ({
  type: 'CANVAS',
  props: { paint },
  style: {},
});

const svg = (style: any) => ({
  type: 'SVG',
  props: { viewBox: { minX: 0, minY: 0, maxX: 10, maxY: 10 } },
  style,
  children: [],
});

const row = { flexDirection: 'row' };

describe('resolveDimensions', () => {
  // Yoga leaks a log message for every invalid size it gets
  test.each([
    ['image with width', image({ width: 40 })],
    ['image with height in a row', view(row, [image({ height: 20 })])],
    [
      'image with margins larger than the page',
      view({}, [image({ width: 40, marginTop: 150, marginBottom: 150 })]),
    ],
    ['canvas with nothing painted', canvas(() => null)],
    ['svg with height in a row', view(row, [svg({ height: 20 })])],
  ])('should only give yoga valid sizes for %s', async (_, node) => {
    const { yoga, sizes } = trackYoga(await loadYoga());

    resolvePageDimensions(createPage([node]), fontStore, yoga);

    expect(sizes.length).toBeGreaterThan(0);

    for (const { width, height } of sizes) {
      expect(width).toBeGreaterThanOrEqual(0);
      expect(height).toBeGreaterThanOrEqual(0);
    }
  });

  test('should free all yoga nodes', async () => {
    const { yoga, live } = trackYoga(await loadYoga());
    const page = createPage([view(row, [image({ width: 40 }), view({}, [])])]);

    resolvePageDimensions(page, fontStore, yoga);

    expect(live.size).toBe(0);
  });

  test('should free all yoga nodes when a measure function throws', async () => {
    const { yoga, live } = trackYoga(await loadYoga());
    const error = new Error('paint failed');
    const page = createPage([
      view({}, [
        canvas(() => {
          throw error;
        }),
      ]),
    ]);

    expect(() => resolvePageDimensions(page, fontStore, yoga)).toThrow(error);
    expect(live.size).toBe(0);
  });

  test('should free all yoga nodes when a style is invalid', async () => {
    const { yoga, live } = trackYoga(await loadYoga());
    const page = createPage([view({}, [view({ width: 'invalid' }, [])])]);

    expect(() => resolvePageDimensions(page, fontStore, yoga)).toThrow();
    expect(live.size).toBe(0);
  });

  test('should keep working after many measure functions threw', async () => {
    const yoga = await loadYoga();
    const paint = vi.fn(() => {
      throw new Error('paint failed');
    });

    for (let i = 0; i < 500; i += 1) {
      expect(() =>
        resolvePageDimensions(createPage([canvas(paint)]), fontStore, yoga),
      ).toThrow('paint failed');
    }

    const page = createPage([view({ height: 50 }, [])]);
    const result = resolvePageDimensions(page, fontStore, yoga);

    expect(paint).toHaveBeenCalledTimes(500);
    expect(result.children[0].box.height).toBe(50);
  });
});
