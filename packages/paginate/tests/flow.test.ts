import { describe, expect, test } from 'vitest';

import createPaginator from '../src/paginator';
import toItems from '../src/paginator/toItems';
import {
  Box,
  ColumnsNode,
  ContainerNode,
  FlowNode,
  LazyNode,
  LeafNode,
} from '../src/paginator/types';
import { ColumnItem, LazyItem, LeafItem, RowItem } from '../src/types';

const box = (top: number, height: number, rest: Partial<Box> = {}): Box => ({
  top,
  height,
  ...rest,
});

const leaf = (
  top: number,
  height: number,
  rest: Partial<LeafNode> = {},
): LeafNode => ({ box: box(top, height), ...rest });

const kinds = (items: { kind: string }[]) => items.map((item) => item.kind);

describe('flow to items', () => {
  test('leaf carries margin-box height and the flow node as data', () => {
    const node = leaf(10, 100, {
      id: 'a',
      data: 'payload',
      box: box(10, 100, { marginTop: 10, marginBottom: 5 }),
    });

    const [item] = toItems([node]).children as LeafItem[];

    expect(item).toMatchObject({ kind: 'leaf', height: 115, id: 'a' });
    expect((item.data as LeafNode).data).toBe('payload');
  });

  test('space between siblings becomes a collapsing spacer', () => {
    const first = leaf(0, 100);
    const second = leaf(130, 80);

    const items = toItems([first, second]).children;

    expect(kinds(items)).toEqual(['leaf', 'spacer', 'leaf']);
    expect(items[1]).toMatchObject({ height: 30 });

    const spacer = items[1] as LeafItem;
    expect(spacer.split!(12)).toMatchObject({
      current: { height: 12 },
      next: { height: 0 },
    });
  });

  test('break becomes a force penalty, except before the first child', () => {
    const first = leaf(0, 100, { break: true });
    const second = leaf(100, 80, { break: true });

    const items = toItems([first, second]).children;

    expect(items).toMatchObject([
      { kind: 'leaf' },
      { kind: 'penalty', type: 'force' },
      { kind: 'leaf' },
    ]);
  });

  test('minPresenceAhead becomes a forbid window after the node', () => {
    const first = leaf(0, 100, { minPresenceAhead: 50 });
    const second = leaf(100, 80);

    const items = toItems([first, second]).children;

    expect(items).toMatchObject([
      { kind: 'leaf' },
      { kind: 'penalty', type: 'forbid', ahead: 50 },
      { kind: 'leaf' },
    ]);
  });

  test('repeat rides onto the item', () => {
    const [item] = toItems([leaf(0, 100, { repeat: true })]).children;

    expect(item).toMatchObject({ kind: 'leaf', repeat: true });
  });

  test('absolutes are zero-height leaves and stay out of the gap math', () => {
    const first = leaf(0, 100);
    const absolute = leaf(500, 50, { absolute: true, data: 'floating' });
    const second = leaf(100, 80);

    const items = toItems([first, absolute, second]).children;

    expect(kinds(items)).toEqual(['leaf', 'leaf', 'leaf']);
    expect(items[1]).toMatchObject({ kind: 'leaf', height: 0 });
    expect((items[1] as LeafItem).split).toBeUndefined();
  });

  test('split receives content height and returns converted leaves', () => {
    const seen: number[] = [];

    const node = leaf(0, 100, {
      box: box(0, 100, { marginTop: 10 }),
      split: (avail) => {
        seen.push(avail);
        return [
          leaf(0, avail, { data: 'current' }),
          leaf(0, 100 - avail, { data: 'next' }),
        ];
      },
    });

    const [item] = toItems([node]).children as LeafItem[];
    const result = item.split!(50);

    expect(seen).toEqual([40]);
    expect(result!.current).toMatchObject({ kind: 'leaf', height: 40 });
    expect((result!.current.data as LeafNode).data).toBe('current');
    expect((result!.next.data as LeafNode).data).toBe('next');
  });

  test('column edges stack as spacers around the body', () => {
    const container: ContainerNode = {
      box: box(0, 130, { marginTop: 10, edgeTop: 20 }),
      direction: 'column',
      children: [leaf(20, 100)],
    };

    const [column] = toItems([container]).children as ColumnItem[];

    expect(kinds(column.children)).toEqual(['spacer', 'leaf', 'spacer']);
    expect(column.children[0]).toMatchObject({ height: 30 });
    expect(column.children[2]).toMatchObject({ height: 10 });
  });

  test('row cells pushed down by alignment get a forbid-glued offset', () => {
    const container: ContainerNode = {
      box: box(0, 100),
      direction: 'row',
      children: [leaf(0, 100), leaf(20, 50)],
    };

    const [column] = toItems([container]).children as ColumnItem[];
    const [row] = column.children as RowItem[];

    expect(row.kind).toBe('row');
    expect(row.children[0]).toMatchObject({ kind: 'leaf', height: 100 });
    expect(row.children[1]).toMatchObject({
      kind: 'column',
      children: [
        { kind: 'spacer', height: 20 },
        { kind: 'penalty', type: 'forbid' },
        { kind: 'leaf', height: 50 },
      ],
    });
  });

  test('a column with vertically overlapping children demotes to a leaf', () => {
    const container: ContainerNode = {
      box: box(0, 100),
      direction: 'column',
      data: 'wrapped',
      children: [leaf(0, 80), leaf(30, 80)],
    };

    const [item] = toItems([container]).children as LeafItem[];

    expect(item).toMatchObject({ kind: 'leaf', height: 100 });
    expect((item.data as ContainerNode).data).toBe('wrapped');
    expect(item.split).toBeUndefined();
  });

  test('float32 rounding past 2^15 pt does not count as overlap', () => {
    const first = leaf(32_928.015625, Math.fround(47.064));
    const second = leaf(Math.fround(32_928.015625 + 47.064), 60);

    expect(second.box.top).toBeLessThan(first.box.top + first.box.height);

    const container: ContainerNode = {
      box: box(32_900, 200),
      direction: 'column',
      children: [first, second],
    };

    const [item] = toItems([container]).children;

    expect(item.kind).toBe('column');
  });

  test('a column wrapped past 2^15 pt still demotes to a leaf', () => {
    const container: ContainerNode = {
      box: box(32_900, 100),
      direction: 'column',
      children: [leaf(32_900, 80), leaf(32_930, 80)],
    };

    const [item] = toItems([container]).children;

    expect(item.kind).toBe('leaf');
  });

  test('lazy materializes into converted items', () => {
    const node: LazyNode = {
      box: box(0, 100),
      materialize: ({ pageNumber }) => leaf(0, 40, { data: pageNumber }),
    };

    const [item] = toItems([node]).children as LazyItem[];
    const [materialized] = item.materialize({ pageNumber: 3 });

    expect(materialized).toMatchObject({ kind: 'leaf', height: 40 });
    expect(((materialized as LeafItem).data as LeafNode).data).toBe(3);
  });

  test('a node with children and split is rejected', () => {
    const invalid = {
      box: box(0, 100),
      children: [leaf(0, 100)],
      split: () => null,
    } as unknown as FlowNode;

    expect(() => toItems([invalid])).toThrow(/children/);
  });
});

describe('flow output', () => {
  test('placed nodes carry margin-box tops and the original data', () => {
    const paginator = createPaginator([
      leaf(0, 60, { data: 'a' }),
      leaf(60, 60, { data: 'b' }),
    ]);

    const first = paginator.next(100);
    expect(first).toMatchObject([
      {
        box: { top: 0, height: 60 },
        data: 'a',
        part: { isFirst: true, isLast: true },
      },
    ]);

    const second = paginator.next(100);
    expect(second).toMatchObject([{ box: { top: 0, height: 60 }, data: 'b' }]);
    expect(paginator.done).toBe(true);
  });

  test('split containers dissolve spacers into child positions', () => {
    const container: ContainerNode = {
      box: box(0, 120, { marginTop: 10 }),
      direction: 'column',
      data: 'parent',
      children: [leaf(0, 60, { data: 'a' }), leaf(60, 60, { data: 'b' })],
    };

    const paginator = createPaginator([container]);
    const [first] = paginator.next(80);

    expect(first).toMatchObject({
      data: 'parent',
      box: { top: 0 },
      part: { isFirst: true, isLast: false },
      children: [{ data: 'a', box: { top: 0, height: 60 } }],
    });

    const [second] = paginator.next(80);
    expect(second).toMatchObject({
      data: 'parent',
      part: { isFirst: false, isLast: true },
      children: [{ data: 'b', box: { top: 0, height: 60 } }],
    });
  });
});

describe('columns', () => {
  const columns = (
    top: number,
    children: FlowNode[],
    rest: Partial<ColumnsNode> = {},
  ): ColumnsNode => ({
    box: box(top, 0),
    data: 'columns',
    children,
    columns: [
      { box: box(0, 0), data: 'left' },
      { box: box(0, 0), data: 'right' },
    ],
    ...rest,
  });

  const leaves = (count: number, height: number) =>
    Array.from({ length: count }, (_, i) =>
      leaf(i * height, height, { data: i }),
    );

  const paginate = (nodes: FlowNode[], height: number) => {
    const paginator = createPaginator(nodes);
    const pages = [];

    while (!paginator.done) pages.push(paginator.next(height));

    return pages.map((page) =>
      page.map(({ data, box: { top, height: h }, children }) => ({
        data,
        top,
        height: h,
        columns: children?.map((column) =>
          column.children!.map((child) => child.data),
        ),
      })),
    );
  };

  test('fill one after another, continue, and end balanced', () => {
    expect(paginate([columns(0, leaves(12, 20))], 100)).toEqual([
      [
        {
          data: 'columns',
          top: 0,
          height: 100,
          columns: [
            [0, 1, 2, 3, 4],
            [5, 6, 7, 8, 9],
          ],
        },
      ],
      [{ data: 'columns', top: 0, height: 20, columns: [[10], [11]] }],
    ]);
  });

  test('stay as they are if they are balanced and fit', () => {
    const balanced = { balanced: true, box: box(0, 40) };
    const node = columns(0, leaves(4, 20), balanced);

    expect(paginate([node, leaf(40, 60, { data: 'below' })], 100)).toEqual([
      [
        { data: 'columns', top: 0, height: 40, columns: [] },
        { data: 'below', top: 40, height: 60 },
      ],
    ]);
    expect(paginate([node], 30)[0][0].columns).toEqual([[0], [1]]);
  });

  test('move on if only a repeated header fits below other content', () => {
    const [header, body] = leaves(2, 30);
    const pages = paginate(
      [
        leaf(0, 60, { data: 'above' }),
        columns(60, [{ ...header, repeat: true }, body]),
      ],
      100,
    );

    expect(pages.map((page) => page.map(({ data }) => data))).toEqual([
      ['above'],
      ['columns'],
    ]);
    expect(pages[1][0].columns).toEqual([[0, 1], []]);
  });

  test('continue after a forced break before content that does not fit', () => {
    const [first, ...rest] = leaves(3, 80);
    const pages = paginate(
      [columns(0, [first, ...rest.map((node) => ({ ...node, break: true }))])],
      50,
    );

    expect(pages.flatMap(([node]) => node.columns!.flat())).toEqual([0, 1, 2]);
  });
});
