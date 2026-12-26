import { describe, expect, test } from 'vitest';
import * as P from '@react-pdf/primitives';
import FontStore from '@react-pdf/font';

import resolveSvg from '../../src/steps/resolveSvg';

const fontStore = new FontStore();

const span = (props: Record<string, unknown>) => ({
  type: P.Tspan,
  props,
  children: [{ type: P.TextInstance, value: 'ABC' }],
});

const layoutSvgLines = (
  textProps: Record<string, unknown>,
  children: unknown[],
) => {
  const svg = {
    type: P.Svg,
    props: { width: 300, height: 100 },
    style: {},
    children: [
      {
        type: P.Text,
        props: { x: 0, y: 20, fontSize: 10, ...textProps },
        style: {},
        children,
      },
    ],
  };

  const resolved: any = resolveSvg(svg as any, fontStore);
  return resolved.children[0].children.map((child) => child.lines[0]);
};

const layoutSvgText = (textProps: Record<string, unknown>, value: string) =>
  layoutSvgLines(textProps, [{ type: P.TextInstance, value }])[0];

describe('svg layoutText', () => {
  test('should apply relative offsets to SVG text', () => {
    const line = layoutSvgText({ x: 10, dx: '10%', dy: -4 }, 'hello');

    expect(line.box).toMatchObject({ x: 40, y: 16 });
  });

  test('should resolve signed fractional percentages on the correct axis', () => {
    const line = layoutSvgText({ x: 10, dx: '-.5%', dy: '+.5%' }, 'ABC');

    expect(line.box).toMatchObject({ x: 8.5, y: 20.5 });
  });

  test('should resolve absolute lengths and preserve fractional pixels', () => {
    const line = layoutSvgText({ dx: ' +1in ', dy: '-.5px' }, 'ABC');

    expect(line.box).toMatchObject({ x: 72, y: 19.5 });
  });

  test('should resolve em against the font size of the element setting the offset', () => {
    const [first, inherited, resized] = layoutSvgLines(
      { x: 10, fontSize: 20, dx: '1em', dy: '0.35em' },
      [
        span({ fontSize: 10 }),
        span({ dx: '-.5em', dy: '1em' }),
        span({ fontSize: 12, dx: '1em', dy: '-.5em' }),
      ],
    );

    expect(first.box).toMatchObject({ x: 30, y: 27 });
    expect(inherited.box.x).toBeCloseTo(30 + first.xAdvance - 10);
    expect(inherited.box.y).toBe(47);
    expect(resized.box.x).toBeCloseTo(
      inherited.box.x + inherited.xAdvance + 12,
    );
    expect(resized.box.y).toBe(41);
  });

  test('should ignore invalid offsets without losing the current position', () => {
    const [first, next, reset] = layoutSvgLines({ x: 10, dx: '', dy: 5 }, [
      span({ dx: '10garbage', dy: ' ' }),
      span({ dx: '10 20', dy: Infinity }),
      span({ x: 0, y: 0, dx: '1e309', dy: NaN }),
    ]);

    expect(first.box).toMatchObject({ x: 10, y: 25 });
    expect(next.box.x).toBeCloseTo(10 + first.xAdvance);
    expect(next.box.y).toBe(25);
    expect(reset.box).toMatchObject({ x: 0, y: 0 });
  });

  test('should carry the shifted position across spans until reset', () => {
    const [first, second, third, last] = layoutSvgLines(
      { x: 10, y: 10, dx: 5, dy: 5 },
      [
        span({ dx: '10', dy: '10' }),
        span({ dx: -5 }),
        span({ x: 0, dy: '5%' }),
        span({ x: 10, y: 10 }),
      ],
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
