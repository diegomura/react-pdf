import { describe, expect, test } from 'vitest';
import * as P from '@react-pdf/primitives';
import FontStore from '@react-pdf/font';

import resolveSvg from '../../src/steps/resolveSvg';

const fontStore = new FontStore();

const layoutSvgText = (textProps: Record<string, unknown>, value: string) => {
  const svg = {
    type: P.Svg,
    props: { width: 300, height: 100 },
    style: {},
    children: [
      {
        type: P.Text,
        props: { x: 0, y: 20, fontSize: 10, ...textProps },
        style: {},
        children: [{ type: P.TextInstance, value }],
      },
    ],
  };

  const resolved: any = resolveSvg(svg as any, fontStore);
  const [line] = resolved.children[0].children[0].lines;

  return line;
};

describe('svg layoutText', () => {
  test('should apply relative offsets to SVG text', () => {
    const line = layoutSvgText({ x: 10, dx: '10%', dy: -4 }, 'hello');

    expect(line.box).toMatchObject({ x: 40, y: 16 });
  });

  test('should carry the shifted position across spans until reset', () => {
    const span = (props: Record<string, unknown>) => ({
      type: P.Tspan,
      props,
      children: [{ type: P.TextInstance, value: 'ABC' }],
    });
    const svg = {
      type: P.Svg,
      props: { width: 300, height: 100 },
      children: [
        {
          type: P.Text,
          props: { x: 10, y: 10, dx: 5, dy: 5 },
          children: [
            span({ dx: '10', dy: '10' }),
            span({ dx: -5 }),
            span({ x: 0, dy: '5%' }),
            span({ x: 10, y: 10 }),
          ],
        },
      ],
    };

    const resolved: any = resolveSvg(svg as any, fontStore);
    const [first, second, third, last] = resolved.children[0].children.map(
      (child) => child.lines[0],
    );

    expect(first.box).toMatchObject({ x: 20, y: 20 });
    expect(second.box.x).toBeCloseTo(20 + first.xAdvance - 5);
    expect(second.box.y).toBe(20);
    expect(third.box).toMatchObject({ x: 0, y: 25 });
    expect(last.box).toMatchObject({ x: 10, y: 10 });
  });

  test('should apply textTransform', () => {
    const line = layoutSvgText({ textTransform: 'uppercase' }, 'hello');

    expect(line.string).toBe('HELLO');
  });

  test('should apply letterSpacing', () => {
    const plain = layoutSvgText({}, 'hello');
    const spaced = layoutSvgText({ letterSpacing: 5 }, 'hello');

    expect(spaced.xAdvance).toBeCloseTo(plain.xAdvance + 5 * 5);
  });
});
