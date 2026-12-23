import { describe, expect, test } from 'vitest';

import resolveZIndex from '../../src/steps/resolveZIndex';

const view = (id: string, zIndex?: number, children: any[] = []) => ({
  type: 'VIEW',
  props: { id },
  style: zIndex === undefined ? {} : { zIndex },
  children,
});

const sort = (children: any[], type = 'PAGE') => {
  const root = {
    type: 'DOCUMENT',
    props: {},
    children: [{ type, props: {}, style: {}, children }],
  };

  return resolveZIndex(root as any).children[0].children as any[];
};

const ids = (nodes: any[]) => nodes.map((node) => node.props.id);

// Children are painted in order, so the last one ends up on top
describe('layout resolveZIndex', () => {
  test('Should paint positive zIndex above siblings without zIndex', () => {
    const result = sort([view('positive', 1), view('unset')]);

    expect(ids(result)).toEqual(['unset', 'positive']);
  });

  test('Should paint higher zIndex above lower zIndex', () => {
    const result = sort([view('3', 3), view('1', 1), view('2', 2)]);

    expect(ids(result)).toEqual(['1', '2', '3']);
  });

  test('Should paint negative zIndex below siblings without zIndex', () => {
    const result = sort([
      view('positive', 1),
      view('unset'),
      view('-1', -1),
      view('-2', -2),
    ]);

    expect(ids(result)).toEqual(['-2', '-1', 'unset', 'positive']);
  });

  test('Should keep document order for equal, zero and missing zIndex', () => {
    const result = sort([
      view('a', 1),
      view('b'),
      view('c', 0),
      view('d', 1),
      view('e'),
    ]);

    expect(ids(result)).toEqual(['b', 'c', 'e', 'a', 'd']);
  });

  test('Should sort nested children', () => {
    const [parent] = sort([
      view('parent', undefined, [view('positive', 1), view('unset')]),
    ]);

    expect(ids(parent.children)).toEqual(['unset', 'positive']);
  });

  test('Should not sort svg children', () => {
    const result = sort([view('positive', 1), view('unset')], 'SVG');

    expect(ids(result)).toEqual(['positive', 'unset']);
  });
});
