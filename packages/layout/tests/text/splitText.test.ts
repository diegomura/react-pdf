import { describe, expect, test } from 'vitest';

import splitText from '../../src/text/splitText';
import { SafeTextNode } from '../../src/types';

const LINES = Array.from({ length: 10 }, (_, index) => ({
  string: `line ${index}`,
  runs: [],
  box: { x: 0, y: index * 10, width: 100, height: 10 },
}));

const createText = (nestedProps = {}) =>
  ({
    type: 'TEXT',
    props: {},
    style: {},
    wasSplit: false,
    box: { top: 0, height: 100 },
    lines: LINES,
    children: [
      { type: 'TEXT_INSTANCE', value: 'plain', wasSplit: false },
      {
        type: 'TEXT',
        props: nestedProps,
        style: {},
        wasSplit: false,
        children: [{ type: 'TEXT_INSTANCE', value: 'nested', wasSplit: false }],
      },
    ],
  }) as unknown as SafeTextNode;

describe('text splitText', () => {
  test('Should split lines and keep nested texts on the first page only', () => {
    const node = createText();
    const [current, next] = splitText(node, 50);

    expect(current.lines).toEqual(LINES.slice(0, 5));
    expect(current.children).toEqual(node.children);
    expect(next.lines).toEqual(LINES.slice(5));
    expect(next.children).toEqual([]);
  });

  test('Should keep nested texts with a render prop', () => {
    const node = createText({ render: () => 'dynamic' });
    const [, next] = splitText(node, 50);

    expect(next.children).toEqual(node.children);
  });

  test('Should keep nested texts with a bookmark', () => {
    const node = createText({ bookmark: 'Chapter 1' });
    const [, next] = splitText(node, 50);

    expect(next.children).toEqual(node.children);
  });
});
