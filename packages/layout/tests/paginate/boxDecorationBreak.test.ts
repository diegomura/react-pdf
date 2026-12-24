import { describe, expect, test } from 'vitest';
import FontStore from '@react-pdf/font';

import { loadYoga } from '../../src/yoga';
import resolveDimensions from '../../src/steps/resolveDimensions';
import resolveStyles from '../../src/steps/resolveStyles';
import resolveInheritance from '../../src/steps/resolveInheritance';
import resolvePageTemplates from '../../src/steps/resolvePageTemplates';
import defaultPagination from '../../src/steps/resolvePagination';
import experimentalPagination from '../../src/paginate';
import { SafeNode } from '../../src/types';

const fontStore = new FontStore();

const PAGE = { width: 200, height: 100 };

const CLONE = {
  boxDecorationBreak: 'clone',
  padding: 8,
  borderWidth: 2,
  borderRadius: 4,
};

const view = (style, children: any[] = [], props = {}): any => ({
  type: 'VIEW',
  props,
  style,
  children,
});

const block = (height, props = {}) =>
  view({ height }, [], { wrap: false, ...props });

const row = (...cells) => view({ flexDirection: 'row' }, cells);

const canvas = (height): any => ({
  type: 'CANVAS',
  props: { paint: () => null },
  style: { height, flexShrink: 0 },
  children: [],
});

const text = (value: string, style = {}): any => ({
  type: 'TEXT',
  props: {},
  style: { fontSize: 10, lineHeight: 2, ...style },
  children: [{ type: 'TEXT_INSTANCE', value }],
});

const lines = (count: number) => Array(count).fill('line').join('\n');

const layout = async (paginate, children) => {
  const document: any = {
    type: 'DOCUMENT',
    yoga: await loadYoga(),
    props: {},
    children: [{ type: 'PAGE', props: {}, style: PAGE, children }],
  };

  const styled = resolvePageTemplates(
    resolveInheritance(resolveStyles(document) as any) as any,
  );

  return paginate(resolveDimensions(styled as any, fontStore), fontStore)
    .children as SafeNode[];
};

const round = (value = 0) => Math.round(value * 100) / 100;

const linesOf = (pages: any[]) =>
  pages.flatMap(function count(node): number[] {
    return node.lines ? [node.lines.length] : node.children?.flatMap(count);
  });

// "[top height]" of every box, with its children inside
const shape = ({ box, children = [] }: any): string => {
  const inner = children.filter((child) => child.box).map(shape);
  return `[${[round(box.top), round(box.height), ...inner].join(' ')}]`;
};

const shapes = (pages: SafeNode[]) =>
  pages.map((page) => (page.children as SafeNode[]).map(shape).join(' '));

const edges = ({ box, style }: any) => ({
  top: [style.paddingTop, box.borderTopWidth, style.borderTopLeftRadius],
  bottom: [
    style.paddingBottom,
    box.borderBottomWidth,
    style.borderBottomLeftRadius,
  ],
});

const DRAWN = [8, 2, 4];
const CUT = [0, 0, 0];

describe.each([
  ['default', defaultPagination],
  ['experimental', experimentalPagination],
])('boxDecorationBreak in %s pagination', (_, paginate) => {
  test('slice draws edges where the node starts and ends', async () => {
    const pages = await layout(paginate, [
      view(
        { ...CLONE, boxDecorationBreak: 'slice' },
        [40, 40, 40, 40, 40].map((height) => block(height)),
      ),
    ]);

    expect(pages.map((page) => edges(page.children![0]))).toEqual([
      { top: DRAWN, bottom: CUT },
      { top: CUT, bottom: CUT },
      { top: CUT, bottom: DRAWN },
    ]);
  });

  test('clone draws edges on every page', async () => {
    const pages = await layout(paginate, [
      view(
        CLONE,
        [40, 40, 40, 40, 40].map((height) => block(height)),
      ),
    ]);

    expect(shapes(pages)).toEqual([
      '[0 100 [10 40] [50 40]]',
      '[0 100 [10 40] [50 40]]',
      '[0 60 [10 40]]',
    ]);
    expect(pages.map((page) => edges(page.children![0]))).toEqual([
      { top: DRAWN, bottom: DRAWN },
      { top: DRAWN, bottom: DRAWN },
      { top: DRAWN, bottom: DRAWN },
    ]);
  });

  test('margins are not cloned', async () => {
    const pages = await layout(paginate, [
      view({ ...CLONE, marginTop: 10, marginBottom: 10 }, [
        block(60),
        block(20),
      ]),
      block(20),
    ]);

    expect(shapes(pages)).toEqual([
      '[10 90 [10 60]]',
      '[0 40 [10 20]] [50 20]',
    ]);
  });

  test('nested nodes clone their edges inside each other', async () => {
    const pages = await layout(paginate, [
      view(CLONE, [view(CLONE, [block(50), block(50)])]),
    ]);

    expect(shapes(pages)).toEqual([
      '[0 100 [10 80 [10 50]]]',
      '[0 90 [10 70 [10 50]]]',
    ]);
  });

  test('text keeps its lines between the edges', async () => {
    const pages = await layout(paginate, [text(lines(6), CLONE)]);

    expect(linesOf(pages)).toEqual([4, 2]);
    expect(shapes(pages)).toEqual(['[0 100]', '[0 60]']);
    expect(pages.map((page) => edges(page.children![0]))).toEqual([
      { top: DRAWN, bottom: DRAWN },
      { top: DRAWN, bottom: DRAWN },
    ]);
  });

  test('row cells clone their edges side by side', async () => {
    const pages = await layout(paginate, [
      row(
        view({ ...CLONE, width: 100 }, [block(60), block(60)]),
        view({ ...CLONE, width: 100 }, [block(20)]),
      ),
    ]);

    expect(shapes(pages)).toEqual([
      '[0 100 [0 100 [10 60]] [0 100 [10 20]]]',
      '[0 80 [0 80 [10 60]] [0 80]]',
    ]);
  });

  test('a set height counts the edges of every page', async () => {
    const pages = await layout(paginate, [view({ ...CLONE, height: 180 })]);

    // 160 of content, 80 on each page
    expect(shapes(pages)).toEqual(['[0 100]', '[0 100]']);
  });

  test('a fixed child repeats between the edges', async () => {
    const pages = await layout(paginate, [
      view(CLONE, [block(20, { fixed: true }), block(50), block(50)]),
    ]);

    expect(shapes(pages)).toEqual([
      '[0 100 [10 20] [30 50]]',
      '[0 90 [10 20] [30 50]]',
    ]);
  });

  test('moves to the next page when only its edges fit', async () => {
    const pages = await layout(paginate, [
      block(75),
      view(CLONE, [text(lines(2))]),
    ]);

    expect(shapes(pages)).toEqual(['[0 75]', '[0 60 [10 40]]']);
  });

  test('moves to the next page when only edges inside it fit', async () => {
    const pages = await layout(paginate, [
      block(75),
      view({ ...CLONE, padding: 3 }, [view({ padding: 15 }, [text(lines(2))])]),
    ]);

    expect(shapes(pages)).toEqual(['[0 75]', '[0 80 [5 70 [15 40]]]']);
  });

  test('a row moves whole when one cell has only its edges to show', async () => {
    const pages = await layout(paginate, [
      block(75),
      row(
        view({ width: 100 }, [block(10)]),
        view({ ...CLONE, width: 100 }, [text(lines(2))]),
      ),
    ]);

    expect(shapes(pages)).toEqual([
      '[0 75]',
      '[0 60 [0 60 [0 10]] [0 60 [10 40]]]',
    ]);
  });

  test('stops cloning when a page has no room between the edges', async () => {
    const pages = await layout(paginate, [
      view({ ...CLONE, paddingTop: 58, paddingBottom: 58 }, [
        block(30),
        block(30),
      ]),
    ]);

    expect(shapes(pages)).toEqual(['[0 100 [60 30]]', '[0 90 [0 30]]']);
    expect(edges(pages[0].children![0]).bottom).toEqual(CUT);
    expect(edges(pages[1].children![0]).top).toEqual(CUT);
  });

  test('stops cloning around content that only fits without edges', async () => {
    const pages = await layout(paginate, [view(CLONE, [block(85), block(20)])]);

    expect(shapes(pages)).toEqual(['[0 100 [10 85]]', '[0 30 [0 20]]']);
  });

  test('stops cloning on a later page when content needs it', async () => {
    const pages = await layout(paginate, [
      view(CLONE, [block(50), canvas(95), block(30)]),
    ]);

    expect(shapes(pages)).toEqual([
      '[0 100 [10 50]]',
      '[0 100 [0 95]]',
      '[0 40 [0 30]]',
    ]);
  });

  test('stops cloning edges that fill the page by themselves', async () => {
    const style = { ...CLONE, paddingTop: 58, paddingBottom: 58 };

    const pages = await layout(paginate, [text(lines(6), style)]);
    const empty = await layout(paginate, [view({ ...style, height: 180 })]);

    expect(linesOf(pages)).toEqual([4, 2]);
    expect(shapes(pages)).toEqual(['[0 100]', '[0 100]']);
    expect(shapes(empty)).toEqual(['[0 100]', '[0 80]']);
  });

  test('a margin is cut at the page end, not the edges around it', async () => {
    const style = { ...CLONE, flexShrink: 0 };

    const pages = await layout(paginate, [
      view(style, [view({ ...style, marginBottom: 30 }, [block(60)])]),
    ]);

    expect(shapes(pages)).toEqual(['[0 100 [10 80 [10 60]]]']);
  });

  test('a cut margin does not make the box taller', async () => {
    const style = { ...CLONE, marginBottom: 30, flexShrink: 0 };

    const pages = await layout(paginate, [view(style, [block(65)]), block(10)]);

    expect(shapes(pages)).toEqual(['[0 85 [10 65]]', '[0 10]']);
  });

  test('a finished cell keeps its margin for the last page of the row', async () => {
    const cell = { ...CLONE, width: 100 };

    const pages = await layout(paginate, [
      row(
        view({ ...cell, marginBottom: 25 }, [block(20)]),
        view(cell, [block(60), block(60), block(60)]),
      ),
    ]);

    expect(shapes(pages)).toEqual([
      '[0 100 [0 100 [10 20]] [0 100 [10 60]]]',
      '[0 100 [0 100] [0 100 [10 60]]]',
      '[0 80 [0 55] [0 80 [10 60]]]',
    ]);
  });

  test('an absolute child does not hold its parent on a page', async () => {
    const position = { position: 'absolute', top: 0, right: 0 };

    const pages = await layout(paginate, [
      block(75),
      view(CLONE, [view({ ...position, width: 20, height: 20 }), block(60)]),
    ]);

    expect(shapes(pages)).toEqual(['[0 75]', '[0 80 [2 20] [10 60]]']);
  });

  test('an absolute child does not count as content between the edges', async () => {
    const position = { position: 'absolute', top: 0, right: 0 };

    const pages = await layout(paginate, [
      view(CLONE, [view({ ...position, width: 20, height: 20 }), block(85)]),
    ]);

    expect(shapes(pages)).toEqual(['[0 100 [2 20] [10 85]]', '[0 10]']);
  });

  test('row cells stay together when one needs the room of the edges', async () => {
    const pages = await layout(paginate, [
      view({ ...CLONE, flexDirection: 'row' }, [
        view({ width: 90 }, [block(20)]),
        canvas(85),
      ]),
    ]);

    expect(pages[0].children![0].children).toHaveLength(2);
    expect(shapes(pages)[0]).toContain('[10 85]');
  });

  test('nodes below fill the room of edges that stopped cloning', async () => {
    const pages = await layout(paginate, [
      view({ ...CLONE, paddingTop: 48 }, [block(30), canvas(55)]),
      view({ flexGrow: 1 }, [block(10)]),
    ]);

    expect(shapes(pages)).toEqual([
      '[0 100 [50 30]]',
      '[0 65 [0 55]] [65 35 [0 10]]',
    ]);
  });
});

describe('boxDecorationBreak in default pagination only', () => {
  const rigid = { height: 50, marginBottom: 15, flexShrink: 0 };

  test('a part with only cloned edges is dropped', async () => {
    const pages = await layout(defaultPagination, [
      view(CLONE, [view({ ...rigid, height: 70 }, [], { wrap: false })]),
      block(20),
    ]);

    expect(shapes(pages)).toEqual(['[0 100 [10 70]]', '[0 20]']);
  });

  test('a row ends when its cells have only cloned edges left', async () => {
    const pages = await layout(defaultPagination, [
      block(30),
      row(
        view({ ...CLONE, width: 100 }, [view(rigid, [], { wrap: false })]),
        view({ ...CLONE, width: 100 }, [block(50)]),
      ),
    ]);

    expect(shapes(pages)).toEqual([
      '[0 30] [30 70 [0 70 [10 50]] [0 70 [10 50]]]',
    ]);
  });

  test('a cell with only cloned edges left keeps its place in the row', async () => {
    const pages = await layout(defaultPagination, [
      block(30),
      row(
        view({ ...CLONE, width: 100 }, [view(rigid, [], { wrap: false })]),
        view({ width: 100 }, [block(50), block(50)]),
      ),
    ]);

    expect(shapes(pages)).toEqual([
      '[0 30] [30 70 [0 70 [10 50]] [0 70 [0 50]]]',
      '[0 50 [0 50] [0 50 [0 50]]]',
    ]);
  });

  test('a row stops cloning when one of its cells gets no room', async () => {
    const style = { ...CLONE, paddingTop: 28, paddingBottom: 28 };

    const pages = await layout(defaultPagination, [
      view({ ...style, flexDirection: 'row' }, [
        view({ width: 100 }, [block(20), text(lines(3), { lineHeight: 1.5 })]),
        view({ width: 100 }, [block(20)]),
      ]),
    ]);

    expect(shapes(pages)).toEqual([
      '[0 100 [30 40 [0 20] [20 0]] [30 40 [0 20]]]',
      '[0 75 [0 45 [0 45]] [0 45]]',
    ]);
  });

  test('three last lines split in a parent that stopped cloning', async () => {
    const pages = await layout(defaultPagination, [
      view({ ...CLONE, paddingTop: 48 }, [
        text(lines(3), { lineHeight: 1.8, paddingBottom: 60 }),
      ]),
    ]);

    expect(linesOf(pages)).toEqual([2, 1]);
  });

  test('an empty cell does not hold back the one next to it', async () => {
    const pages = await layout(defaultPagination, [
      block(80),
      row(
        view({ width: 100 }, [canvas(24)]),
        view({ ...CLONE, width: 100, marginTop: 10 }, [canvas(85)]),
      ),
    ]);

    expect(shapes(pages)).toEqual([
      '[0 80]',
      '[0 100 [0 100 [0 24]]]',
      '[0 100 [0 100] [10 90 [10 85]]]',
    ]);
  });

  test('three last lines split when only two fit between the edges', async () => {
    const pages = await layout(defaultPagination, [
      text(lines(7), { ...CLONE, paddingTop: 23, paddingBottom: 23 }),
    ]);

    expect(linesOf(pages)).toEqual([2, 2, 2, 1]);
  });
});

test('text clones its edges when its first lines fit between them', async () => {
  const clone = (padding) =>
    layout(experimentalPagination, [text(lines(6), { ...CLONE, padding })]);

  expect(linesOf(await clone(28))).toEqual([2, 2, 2]);
  expect(linesOf(await clone(38))).toEqual([4, 2]);
});

test('nodes follow a container that stopped cloning', async () => {
  const pages = await layout(experimentalPagination, [
    view({ ...CLONE, paddingTop: 48 }, [block(30), block(45)]),
    block(30),
  ]);

  expect(shapes(pages)).toEqual(['[0 100 [50 30]]', '[0 55 [0 45]] [55 30]']);
});
