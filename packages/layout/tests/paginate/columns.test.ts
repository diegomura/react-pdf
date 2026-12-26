import { describe, expect, test } from 'vitest';
import FontStore from '@react-pdf/font';

import { loadYoga } from '../../src/yoga';
import resolvePagination from '../../src/paginate';
import balanceColumns from '../../src/steps/balanceColumns';
import resolveColumns from '../../src/steps/resolveColumns';
import resolveDimensions from '../../src/steps/resolveDimensions';
import resolvePageTemplates from '../../src/steps/resolvePageTemplates';
import resolvePercentRadius from '../../src/steps/resolvePercentRadius';

const fontStore = new FontStore();

const view = (style: any, children: any[] = [], props: any = {}): any => ({
  type: 'VIEW',
  props,
  style,
  children,
});

const pageText = (pageNumber: number) => ({
  type: 'TEXT_INSTANCE',
  value: `${pageNumber}`,
});

const boxes = (count: number, height: number, props: any = {}) =>
  Array.from({ length: count }, (_, index) =>
    view({ height }, [], { ...props, id: `${index + 1}` }),
  );

const columns = (children: any[], props: any = {}, style: any = {}) =>
  view({ columnCount: 2, columnGap: 20, ...style }, children, props);

const paginate = async (children: any[], pageProps: any = {}) => {
  const root: any = {
    type: 'DOCUMENT',
    props: {},
    yoga: await loadYoga(),
    children: [
      {
        type: 'PAGE',
        props: pageProps,
        style: { width: 220, height: 100 },
        children,
      },
    ],
  };
  const measured: any = resolveDimensions(
    balanceColumns(resolveColumns(resolvePageTemplates(root)), fontStore),
    fontStore,
  );

  return resolvePagination(resolvePercentRadius(measured) as any, fontStore)
    .children as any[];
};

const find = (node: any, matches: (node: any) => boolean): any[] => [
  ...(matches(node) ? [node] : []),
  ...(node.children || []).flatMap((child: any) => find(child, matches)),
];

const byId = (node: any, id: string) =>
  find(node, (child) => child.props?.id === id)[0];

/** The ids in each column of each block with columns on the page */
const idsOf = (page: any): string[][] =>
  find(page, (node) => node.isColumns).flatMap((block) =>
    block.children.map((column: any) =>
      find(column, (node) => node.props?.id).map((node) => node.props.id),
    ),
  );

describe('columns', () => {
  test('fill one after another and go on on the next page', async () => {
    const pages = await paginate([columns(boxes(14, 20))]);

    expect(pages.map(idsOf)).toEqual([
      [
        ['1', '2', '3', '4', '5'],
        ['6', '7', '8', '9', '10'],
      ],
      [
        ['11', '12'],
        ['13', '14'],
      ],
    ]);
  });

  test('share the width without the gap', async () => {
    const [page] = await paginate([columns(boxes(2, 20))]);
    const [first, second] = page.children[0].children[0].children;

    expect([first.box.left, first.box.width]).toEqual([0, 100]);
    expect([second.box.left, second.box.width]).toEqual([120, 100]);
  });

  test('end at the same height, and the content below follows', async () => {
    const [page] = await paginate([
      columns(boxes(5, 10)),
      view({ height: 10 }, [], { id: 'below' }),
    ]);
    const [block, below] = page.children;

    expect(idsOf(page)).toEqual([
      ['1', '2', '3'],
      ['4', '5'],
    ]);
    expect(block.box.height).toBe(30);
    expect(below.box.top).toBe(30);
  });

  test('split a text between two columns', async () => {
    const lines = Array.from({ length: 12 }, (_, i) => `line ${i}`).join('\n');
    const text = {
      type: 'TEXT',
      props: { orphans: 1, widows: 1 },
      style: { fontSize: 10, lineHeight: 1 },
      children: [{ type: 'TEXT_INSTANCE', value: lines }],
    };
    const [page] = await paginate([columns([text])]);
    const [first, second] = page.children[0].children[0].children;
    const read = (column: any) =>
      column.children[0].lines.map((line: any) => line.string.trim());

    expect(read(first)).toEqual([0, 1, 2, 3, 4, 5].map((i) => `line ${i}`));
    expect(read(second)).toEqual([6, 7, 8, 9, 10, 11].map((i) => `line ${i}`));
  });

  test('stay together with wrap={false}', async () => {
    const pages = await paginate([
      view({ height: 80 }),
      columns(boxes(6, 20), { wrap: false }),
    ]);

    expect(pages.map(idsOf)).toEqual([
      [],
      [
        ['1', '2', '3'],
        ['4', '5', '6'],
      ],
    ]);
  });

  test('stay together in a parent with wrap={false}', async () => {
    const parent = (count: number) =>
      view({ flexDirection: 'row' }, [
        view({ width: 220 }, [
          view({}, [view({ height: 10 }), columns(boxes(count, 20))], {
            wrap: false,
          }),
        ]),
      ]);
    const [first] = await paginate([view({ height: 30 }), parent(6)]);
    const moved = await paginate([view({ height: 40 }), parent(6)]);

    expect(idsOf(first)).toEqual([
      ['1', '2', '3'],
      ['4', '5', '6'],
    ]);
    expect(moved.map(idsOf)).toEqual([[], idsOf(first)]);
  });

  test('keep a heading with the text after it', async () => {
    const [first, second, third, ...rest] = boxes(8, 20);
    const heading = {
      ...rest[0],
      props: { ...rest[0].props, minPresenceAhead: 20 },
    };
    const [page] = await paginate([
      view({ height: 20 }),
      columns([first, second, third, heading, ...rest.slice(1)]),
    ]);

    expect(idsOf(page)[0]).toEqual(['1', '2', '3']);
    expect(idsOf(page)[1][0]).toBe('4');
  });

  test('contain a block with columns', async () => {
    const [page] = await paginate([columns([columns(boxes(8, 20))])]);

    expect(idsOf(page).slice(-4)).toEqual([
      ['1', '2'],
      ['3', '4'],
      ['5', '6'],
      ['7', '8'],
    ]);
  });

  test('do not change a view with one column', async () => {
    const [page] = await paginate([
      columns(boxes(2, 20), {}, { columnCount: 1 }),
    ]);

    expect(page.children[0].children).toHaveLength(2);
  });

  test('keep every box next to content that is taller than the page', async () => {
    const pages = await paginate([
      view({ flexDirection: 'row' }, [
        view({ width: 20, height: 110 }, [], { wrap: false }),
        columns(boxes(7, 40, { wrap: false }), {}, { width: 200 }),
      ]),
    ]);

    expect(pages.flatMap(idsOf).flat()).toHaveLength(7);
  });

  test('keep an absolute view next to them', async () => {
    const [page] = await paginate([
      view({ flexDirection: 'row' }, [
        columns(boxes(4, 20), {}, { width: 200 }),
        view({ position: 'absolute', width: 5, height: 5 }, [], { id: 'mark' }),
      ]),
    ]);

    expect(byId(page, 'mark')).toBeDefined();
  });

  test('give their height to a row around them', async () => {
    const row = (count: number) =>
      view({ flexDirection: 'row' }, [
        columns(boxes(count, 20), {}, { width: 200 }),
        view({ width: 20 }, [view({ height: 20 })]),
      ]);
    const [page, ...rest] = await paginate([
      row(6),
      view({ height: 20 }, [], { id: 'below' }),
    ]);

    expect(byId(page, 'below').box.top).toBe(60);
    expect(rest).toHaveLength(0);
    expect(await paginate([row(10)])).toHaveLength(1);
  });

  test('take at least the height from their style', async () => {
    const below = [0, 1, 2].map(() =>
      view({ height: 15 }, [], { wrap: false }),
    );
    const [first, second] = await paginate([
      columns(boxes(2, 10), {}, { height: 80 }),
      ...below,
    ]);

    expect(first.children[0].box.height).toBe(80);
    expect([first, second].map((page) => page.children.length)).toEqual([2, 2]);
  });

  test.each([
    ['a row', { flexDirection: 'row' }, {}, 200],
    ['a view in a row', { flexDirection: 'row' }, null, 200],
    ['a centered view', { alignItems: 'center' }, null, 220],
    ['an absolute view', { position: 'absolute', left: 0 }, null, 220],
  ])('take the width that they get in %s', async (_, style, inner, width) => {
    const block = columns(boxes(2, 10), { id: 'columns' });
    const [page] = await paginate([
      view(style, [
        inner ? block : view({}, [block]),
        ...(width === 200 ? [view({ width: 20, flexShrink: 0 })] : []),
      ]),
    ]);

    expect(byId(page, 'columns').box.width).toBe(width);
    expect(find(page, (node) => node.isColumns)[0].children[0].box.width).toBe(
      (width - 20) / 2,
    );
  });

  test('keep the gap and the alignment of their content', async () => {
    const [page] = await paginate([
      columns(
        boxes(4, 10).map((box) => ({
          ...box,
          style: { height: 10, width: 20 },
        })),
        {},
        { rowGap: 5, alignItems: 'center' },
      ),
    ]);

    expect(byId(page, '2').box).toMatchObject({ top: 15, left: 40 });
    expect(byId(page, '3').box).toMatchObject({ top: 0, left: 40 });
    expect(page.children[0].box.height).toBe(25);
  });

  test('keep a float next to its text', async () => {
    const text = (id: string) => ({
      type: 'TEXT',
      props: { id },
      style: { fontSize: 10 },
      children: [{ type: 'TEXT_INSTANCE', value: 'lorem ipsum '.repeat(6) }],
    });
    const float = {
      position: 'absolute',
      float: 'left',
      width: 30,
      height: 20,
    };
    const [page] = await paginate([
      columns([view(float, [], { id: 'float' }), text('a'), text('b')]),
    ]);
    const [first, second] = find(page, (node) => node.isColumns)[0].children;

    expect(first.children[0].props.id).toBe('float');
    expect(byId(first, 'a').lines[0].box.x).toBe(30);
    expect(byId(second, 'b').lines[0].box.x).toBe(0);
  });

  test('leave no space next to a percentage of the height', async () => {
    const [page] = await paginate([
      columns([view({ height: '50%' }), ...boxes(2, 20)]),
    ]);
    const [row] = find(page, (node) => node.isColumns);
    const [column] = row.children;

    const [percent, box] = column.children;

    expect(page.children[0].box.height).toBe(column.box.height);
    expect(percent.box.height + box.box.height).toBeCloseTo(column.box.height);
  });

  test('do not repeat text next to content from render', async () => {
    const render = () => boxes(1, 120);
    const pages = await paginate([
      columns([
        view({ height: 150 }, [], { id: 'before' }),
        view({}, [view({}, [], { render, wrap: false })]),
      ]),
    ]);

    expect(find(pages.at(-1), ({ props }) => props?.id === 'before')).toEqual(
      [],
    );
  });

  test('spread content from render', async () => {
    const render = () => boxes(4, 20);
    const [page] = await paginate([
      view({ columnCount: 2, columnGap: 20 }, [], { render }),
      columns([view({}, [], { render })]),
    ]);

    expect(idsOf(page)).toEqual([
      ['1', '2'],
      ['3', '4'],
      ['1', '2'],
      ['3', '4'],
    ]);
    expect(page.children[1].box.top).toBe(40);
  });

  test('show the page number of the page that a text lands on', async () => {
    const mark = {
      type: 'TEXT',
      props: { render: ({ pageNumber }: any) => [pageText(pageNumber)] },
      style: { fontSize: 10, lineHeight: 1 },
      children: [],
    };
    const pages = await paginate([columns([mark, ...boxes(12, 20), mark])]);

    expect(
      pages.map((page) =>
        find(page, ({ type }) => type === 'TEXT_INSTANCE').map(
          ({ value }) => value,
        ),
      ),
    ).toEqual([['1'], ['2']]);
  });

  test.each([
    ['an absolute view', { position: 'absolute', width: 220 }, {}],
    ['a reversed view', { flexDirection: 'column-reverse' }, {}],
    ['a view that does not break', {}, { wrap: false }],
  ])('spread in %s', async (_, style, props) => {
    const [page] = await paginate([
      view(style, [columns(boxes(4, 20)), view({ height: 10 })], props),
    ]);

    expect(idsOf(page)).toEqual([
      ['1', '2'],
      ['3', '4'],
    ]);
  });

  test('keep a text that is taller than the space in one column', async () => {
    const lines = Array.from({ length: 14 }, (_, i) => `${i}`);
    const text = (props: any, children: any[]) => ({
      type: 'TEXT',
      props,
      style: { fontSize: 10, lineHeight: 1 },
      children,
    });
    const content = [{ type: 'TEXT_INSTANCE', value: lines.join('\n') }];
    const [first, second] = await paginate([
      columns([text({}, content)], {}, { height: 80 }),
      view({}, [
        view({}, [columns([text({ render: () => content }, [])])], {
          wrap: false,
        }),
      ]),
    ]);
    const read = (page: any) =>
      find(page, ({ type }) => type === 'TEXT').flatMap((node) =>
        node.lines.map(({ string }: any) => string.trim()),
      );

    expect(read(first)).toEqual(lines);
    expect(read(second)).toEqual(lines);
  });

  test('wrap a text at the width of a column next to a sidebar', async () => {
    const value = 'lorem ipsum '.repeat(10);
    const [page] = await paginate([
      view({ flexDirection: 'row' }, [
        view({ flexGrow: 1 }, [
          columns([
            {
              type: 'TEXT',
              props: {},
              style: { fontSize: 10 },
              children: [{ type: 'TEXT_INSTANCE', value }],
            },
          ]),
        ]),
        view({ width: 60, height: 20 }),
      ]),
    ]);
    const lines = find(page, ({ type }) => type === 'TEXT').flatMap(
      (node) => node.lines,
    );

    expect(lines.map(({ string }) => string).join('')).toContain(value.trim());
    expect(lines.length).toBeLessThan(12);
  });

  test('keep the widows of a text together', async () => {
    const value = ['1', '2', '3', '4', '5', '6', '7'].join('\n');
    const [page] = await paginate([
      columns([
        {
          type: 'TEXT',
          props: { widows: 4 },
          style: { fontSize: 10 },
          children: [{ type: 'TEXT_INSTANCE', value }],
        },
      ]),
    ]);
    const parts = find(page, ({ type }) => type === 'TEXT');

    expect(parts.map(({ lines }) => lines.length)).toEqual([3, 4]);
  });

  test('spread in the layout of a page', async () => {
    const layout = (_: any, children: any[]) => [
      columns(boxes(4, 10)),
      ...children,
    ];
    const pages = await paginate([view({ height: 160 })], { layout });

    expect(pages.map(idsOf)).toEqual([
      [
        ['1', '2'],
        ['3', '4'],
      ],
      [
        ['1', '2'],
        ['3', '4'],
      ],
    ]);
  });

  test('are the box for their absolute children', async () => {
    const cover = {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
    };
    const [page] = await paginate([
      columns([view(cover, [], { id: 'cover' }), ...boxes(4, 20)]),
    ]);

    expect(byId(page, 'cover').box).toMatchObject({ width: 220, height: 40 });
    expect(page.children[0].children[0].props.id).toBe('cover');
  });

  test('do not leave a repeated header alone', async () => {
    const [page] = await paginate([
      columns([
        view({ height: 20 }, [], { id: 'header', fixed: true }),
        view({ height: 30 }, [], { id: 'body', wrap: false }),
      ]),
    ]);

    expect(idsOf(page)).toEqual([['header', 'body'], []]);
  });
});
