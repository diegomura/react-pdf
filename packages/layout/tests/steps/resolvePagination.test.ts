import { describe, expect, test } from 'vitest';
import FontStore from '@react-pdf/font';

import { loadYoga } from '../../src/yoga';
import resolvePagination from '../../src/steps/resolvePagination';
import resolveDimensions from '../../src/steps/resolveDimensions';
import { SafeDocumentNode } from '../../src/types';

const fontStore = new FontStore();

// dimensions is required by pagination step and them are calculated here
const calcLayout = (node: SafeDocumentNode) =>
  resolvePagination(resolveDimensions(node, fontStore), fontStore);

describe('pagination step', () => {
  test('should stretch absolute block to full page size', async () => {
    const yoga = await loadYoga();

    const layout = calcLayout({
      type: 'DOCUMENT',
      yoga,
      props: {},
      children: [
        {
          type: 'PAGE',
          props: {},
          style: {
            width: 100,
            height: 100,
          },
          children: [
            {
              type: 'VIEW',
              style: {
                position: 'absolute',
                width: '50%',
                top: 0,
                bottom: 0,
              },
              props: {},
              children: [],
            },
            {
              type: 'TEXT',
              style: {},
              props: {},
              children: [
                {
                  type: 'TEXT_INSTANCE',
                  value: 'hello world',
                },
              ],
            },
          ],
        },
      ],
    });

    const page = layout.children[0];
    const view = layout.children[0]!.children![0];

    expect(page.box!.height).toBe(100);
    expect(view.box!.height).toBe(100);
  });

  test('should force new height for split nodes', async () => {
    const yoga = await loadYoga();

    const layout = calcLayout({
      type: 'DOCUMENT',
      yoga,
      props: {},
      children: [
        {
          type: 'PAGE',
          props: {},
          style: {
            width: 13,
            height: 60,
          },
          children: [
            {
              type: 'VIEW',
              style: {},
              props: {},
              children: [
                {
                  type: 'TEXT',
                  style: {},
                  props: {},
                  children: [
                    {
                      type: 'TEXT_INSTANCE',
                      value: 'a a a a',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    });

    const view1 = layout.children[0].children![0];
    const view2 = layout.children[1].children![0];

    expect(view1.box!.height).toBe(60);
    expect(view2.box!.height).not.toBe(60);
  });

  test('should force new height for split nodes with fixed height', async () => {
    const yoga = await loadYoga();

    const layout = calcLayout({
      type: 'DOCUMENT',
      yoga,
      props: {},
      children: [
        {
          type: 'PAGE',
          props: {},
          style: {
            width: 5,
            height: 60,
          },

          children: [
            {
              type: 'VIEW',
              style: { height: 130 },
              props: {},
              children: [],
            },
          ],
        },
      ],
    });

    const view1 = layout.children[0].children![0];
    const view2 = layout.children[1].children![0];
    const view3 = layout.children[2].children![0];

    expect(view1.box!.height).toBe(60);
    expect(view2.box!.height).toBe(60);
    expect(view3.box!.height).toBe(10);
  });

  test('should not wrap page with false wrap prop', async () => {
    const yoga = await loadYoga();

    const layout = calcLayout({
      type: 'DOCUMENT',
      yoga,
      props: {},
      children: [
        {
          type: 'PAGE',
          style: {
            width: 5,
            height: 60,
          },
          props: {
            wrap: false,
          },
          children: [
            {
              type: 'VIEW',
              style: { height: 130 },
              props: {},
              children: [],
            },
          ],
        },
      ],
    });

    expect(layout.children.length).toBe(1);
  });

  test('should break on a container whose children can not fit on a page', async () => {
    const yoga = await loadYoga();

    const layout = calcLayout({
      type: 'DOCUMENT',
      yoga,
      props: {},
      children: [
        {
          type: 'PAGE',
          props: {},
          style: {
            width: 5,
            height: 60,
          },

          children: [
            {
              type: 'VIEW',
              style: {
                width: 5,
                height: 40,
              },
              props: {},
              children: [],
            },
            {
              type: 'VIEW',
              style: {
                width: 5,
              },
              props: {},
              children: [
                {
                  type: 'VIEW',
                  style: {
                    height: 40,
                  },
                  props: {
                    wrap: false,
                  },
                  children: [],
                },
              ],
            },
          ],
        },
      ],
    });

    const page1 = layout.children[0];
    const page2 = layout.children[1];

    // Only the first view is displayed on the first page
    expect(page1.children!.length).toBe(1);
    // The second page displays the second wrapper, with its full height
    expect(page2.children!.length).toBe(1);
    expect(page2.children![0].box!.height).toBe(40);
  });

  test('should not infinitely loop on a break after a fixed node', async () => {
    const yoga = await loadYoga();

    // The fixed node comes back on every page, so it can't make the page
    // count as non-empty: the wrapper has nowhere better to go.
    const layout = calcLayout({
      type: 'DOCUMENT',
      yoga,
      props: {},
      children: [
        {
          type: 'PAGE',
          props: {},
          style: { width: 100, height: 100 },
          children: [
            {
              type: 'VIEW',
              style: { height: 10 },
              props: { fixed: true },
              children: [],
            },
            {
              type: 'VIEW',
              style: { width: 50 },
              props: {},
              children: [
                {
                  type: 'VIEW',
                  style: { height: 20 },
                  props: { break: true },
                  children: [],
                },
                {
                  type: 'VIEW',
                  style: { height: 60 },
                  props: {},
                  children: [],
                },
                {
                  type: 'VIEW',
                  style: { height: 60 },
                  props: {},
                  children: [],
                },
              ],
            },
          ],
        },
      ],
    });

    expect(layout.children.length).toBe(1);
  });

  test('should not infinitely loop when splitting pages', async () => {
    const yoga = await loadYoga();

    calcLayout({
      type: 'DOCUMENT',
      yoga,
      props: {},
      children: [
        {
          type: 'PAGE',
          props: {},
          style: {
            height: 400,
          },
          children: [
            {
              type: 'VIEW',
              style: { height: 401 },
              props: {},
              children: [
                {
                  type: 'VIEW',
                  style: {
                    height: 400,
                  },
                  props: { wrap: false, break: true },
                },
              ],
            },
          ],
        },
      ],
    });

    // If calcLayout returns then we did not hit an infinite loop
    expect(true).toBe(true);
  });

  test('should take padding into account when splitting pages', async () => {
    const yoga = await loadYoga();

    const root = {
      type: 'DOCUMENT' as const,
      yoga,
      props: {},
      style: {},
      children: [
        {
          type: 'PAGE' as const,
          box: {
            width: 612,
            height: 792,
            top: 0,
            left: 0,
            right: 612,
            bottom: 792,
          },
          style: {
            paddingTop: 30,
            width: 612,
            height: 792,
          },
          props: { wrap: true },
          children: [
            {
              type: 'VIEW' as const,
              box: {
                width: 612,
                height: 761,
                top: 0,
                left: 0,
                right: 612,
                bottom: 761,
              },
              style: { height: 761, marginBottom: 24 },
              props: { wrap: true, break: false },
            },
            {
              type: 'VIEW' as const,
              box: {
                width: 612,
                height: 80,
                top: 761,
                left: 0,
                right: 612,
                bottom: 841,
              },
              style: { height: 80 },
              props: { wrap: true, break: false },
            },
          ],
        },
      ],
    };

    calcLayout(root);

    // If calcLayout returns then we did not hit an infinite loop
    expect(true).toBe(true);
  });

  test('should not duplicate bookmarks', async () => {
    const yoga = await loadYoga();

    const bookmarkChapter1 = {
      ref: 0,
      title: 'chapter 1',
      fit: false,
      expanded: false,
    };
    const bookmarkChapter2 = {
      ref: 1,
      title: 'chapter 2',
      fit: false,
      expanded: false,
    };
    const bookmarkSubChapter1 = {
      ref: 2,
      parent: 1,
      title: 'sub chapter 2',
      fit: false,
      expanded: false,
    };
    const bookmarkSubChapter2 = {
      ref: 3,
      parent: 1,
      title: 'sub chapter 2',
      fit: false,
      expanded: false,
    };
    const bookmarkSubChapter3 = {
      ref: 4,
      parent: 1,
      title: 'sub chapter 2',
      fit: false,
      expanded: false,
    };

    const result = calcLayout({
      type: 'DOCUMENT',
      yoga,
      props: {},
      style: {},
      children: [
        {
          type: 'PAGE',
          props: {},
          style: { width: 5, height: 60 },
          children: [
            {
              type: 'VIEW',
              props: { bookmark: bookmarkChapter1 },
              style: {
                height: 30,
              },
            },
            {
              type: 'VIEW',
              props: { bookmark: bookmarkChapter2 },
              style: {},
              children: [
                {
                  type: 'VIEW',
                  props: {
                    bookmark: bookmarkSubChapter1,
                  },
                  style: {
                    height: 20,
                  },
                  children: [],
                },
                {
                  type: 'VIEW',
                  props: {
                    bookmark: bookmarkSubChapter2,
                  },
                  style: {
                    height: 20,
                  },
                  children: [],
                },
                {
                  type: 'VIEW',
                  props: {
                    bookmark: bookmarkSubChapter3,
                  },
                  style: {
                    height: 20,
                  },
                  children: [],
                },
              ],
            },
          ],
        },
      ],
    });

    const page1 = result.children[0];
    const page2 = result.children[1];
    const chapter1 = page1.children![0];
    const chapter2page1 = page1.children![1];
    const chapter2page2 = page2.children![0];
    const subChapter1 = chapter2page1.children![0];
    const subChapter2page1 = chapter2page1.children![1];
    const subChapter2page2 = chapter2page2.children![0];
    const subChapter3 = chapter2page2.children![1];

    expect(chapter1.props.bookmark).toEqual(bookmarkChapter1);

    expect(chapter2page1.props.bookmark).toEqual(bookmarkChapter2);
    expect(chapter2page2.props.bookmark).toEqual(null);

    expect(subChapter1.props!.bookmark).toEqual(bookmarkSubChapter1);

    expect(subChapter2page1.props!.bookmark).toEqual(bookmarkSubChapter2);
    expect(subChapter2page2.props!.bookmark).toEqual(null);

    expect(subChapter3.props!.bookmark).toEqual(bookmarkSubChapter3);
  });

  test('should keep the id of a split page and view on their first fragment only', async () => {
    const yoga = await loadYoga();

    const block = () => ({
      type: 'VIEW',
      props: {},
      style: { height: 40 },
      children: [],
    });

    const result = calcLayout({
      type: 'DOCUMENT',
      yoga,
      props: {},
      children: [
        {
          type: 'PAGE',
          props: { id: 'chapter' },
          style: { width: 100, height: 100 },
          children: [
            {
              type: 'VIEW',
              props: { id: 'section' },
              style: {},
              children: [block(), block(), block()],
            },
          ],
        },
      ],
    });

    const [page1, page2] = result.children;

    expect(result.children).toHaveLength(2);
    expect(page1.props.id).toBe('chapter');
    expect(page2.props).not.toHaveProperty('id');
    expect(page1.children![0].props.id).toBe('section');
    expect(page2.children![0].props).not.toHaveProperty('id');
  });

  test('should keep the id of a split text on its first lines only', async () => {
    const yoga = await loadYoga();

    const text = (id: string, value: string) => ({
      type: 'TEXT',
      style: { fontSize: 10, lineHeight: 10 },
      props: { id },
      children: [{ type: 'TEXT_INSTANCE', value }],
    });

    const lines = (prefix: string, length: number) =>
      Array.from({ length }, (_, i) => `${prefix}${i}`).join('\n');

    const result = calcLayout({
      type: 'DOCUMENT',
      yoga,
      props: {},
      children: [
        {
          type: 'PAGE',
          props: {},
          style: { width: 300, height: 100 },
          children: [text('split', lines('L', 16))],
        },
        {
          type: 'PAGE',
          props: {},
          style: { width: 300, height: 100 },
          // One line fits below the view, so orphan control moves every line
          // of the text to the next page and leaves an empty stub behind
          children: [
            { type: 'VIEW', props: {}, style: { height: 90 }, children: [] },
            text('moved', lines('M', 4)),
          ],
        },
      ],
    });

    const pages = result.children as any[];
    const split1 = pages[0].children[0];
    const split2 = pages[1].children[0];
    const stub = pages[2].children[1];
    const moved = pages[3].children[0];

    expect(pages).toHaveLength(4);
    expect(split1.lines).toHaveLength(10);
    expect(split1.props.id).toBe('split');
    expect(split2.lines).toHaveLength(6);
    expect(split2.props).not.toHaveProperty('id');
    expect(stub.lines).toHaveLength(0);
    expect(stub.props).not.toHaveProperty('id');
    expect(moved.lines).toHaveLength(4);
    expect(moved.props.id).toBe('moved');
  });

  test('should keep on the page the lines that fit it exactly', async () => {
    const yoga = await loadYoga();
    const lineHeight = 13.7;

    const layout = calcLayout({
      type: 'DOCUMENT',
      yoga,
      props: {},
      children: [
        {
          type: 'PAGE',
          props: {},
          // Room for exactly 6 lines. Yoga stores it as a float32, which is
          // slightly smaller than 6 * 13.7
          style: { width: 300, height: 6 * lineHeight },
          children: [
            {
              type: 'TEXT',
              style: { fontSize: 10, lineHeight },
              props: {},
              children: [
                {
                  type: 'TEXT_INSTANCE',
                  value: Array.from({ length: 12 }, (_, i) => `L${i}`).join(
                    '\n',
                  ),
                },
              ],
            },
          ],
        },
      ],
    });

    const lines = layout.children.map(
      (page) => (page.children![0] as any).lines.length,
    );

    expect(lines).toEqual([6, 6]);
  });

  test('should lay out the result of a render prop on a nested text', async () => {
    const yoga = await loadYoga();

    const layout = calcLayout({
      type: 'DOCUMENT',
      yoga,
      props: {},
      children: [
        {
          type: 'PAGE',
          props: {},
          style: { width: 300, height: 300 },
          children: [
            {
              type: 'TEXT',
              style: { fontSize: 10 },
              props: {},
              children: [
                { type: 'TEXT_INSTANCE', value: 'before ' },
                {
                  type: 'TEXT',
                  style: {},
                  props: {
                    render: () => ({ type: 'TEXT_INSTANCE', value: 'NESTED' }),
                  },
                  children: [],
                },
              ],
            },
          ],
        },
      ],
    });

    const text = layout.children[0].children![0] as any;
    const content = text.lines.map((line) => line.string).join('');

    expect(content).toBe('before NESTED');
    expect(text.box.height).toBeGreaterThan(0);
  });
});
