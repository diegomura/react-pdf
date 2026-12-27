import { describe, expect, test } from 'vitest';

import { tagContent } from '../../src/page/template';
import resolveBookmarks from '../../src/steps/resolveBookmarks';
import { DocumentNode, ViewNode } from '../../src/types';

describe('layout resolveBookmarks', () => {
  test('should keep nodes the same if no bookmark passed', () => {
    const root = {
      type: 'DOCUMENT',
      props: {},
      children: [
        {
          type: 'PAGE',
          children: [{ type: 'VIEW', props: {} }],
        },
      ],
    } as DocumentNode;

    const result = resolveBookmarks(root);

    expect(result).toEqual({
      type: 'DOCUMENT',
      props: {},
      children: [
        {
          type: 'PAGE',
          children: [{ type: 'VIEW', props: {} }],
        },
      ],
    });
  });

  test('should keep nodes the same if an undefined bookmark passed', () => {
    const root = {
      type: 'DOCUMENT',
      props: {},
      children: [
        {
          type: 'PAGE',
          props: { bookmark: undefined },
          children: [{ type: 'VIEW', props: {} }],
        },
      ],
    } as DocumentNode;

    const result = resolveBookmarks(root);

    expect(result).toEqual({
      type: 'DOCUMENT',
      props: {},
      children: [
        {
          type: 'PAGE',
          props: { bookmark: undefined },
          children: [{ type: 'VIEW', props: {} }],
        },
      ],
    });
  });

  test('should keep nodes the same if a null bookmark passed', () => {
    const root = {
      type: 'DOCUMENT',
      props: {},
      children: [
        {
          type: 'PAGE',
          props: { bookmark: null },
          children: [{ type: 'VIEW', props: {} }],
        },
      ],
    } as unknown as DocumentNode;

    const result = resolveBookmarks(root);

    expect(result).toEqual({
      type: 'DOCUMENT',
      props: {},
      children: [
        {
          type: 'PAGE',
          props: { bookmark: null },
          children: [{ type: 'VIEW', props: {} }],
        },
      ],
    });
  });

  test('should resolve bookmark in page node', () => {
    const result = resolveBookmarks({
      type: 'DOCUMENT',
      props: {},
      children: [
        {
          type: 'PAGE',
          props: { bookmark: 'page' },
          children: [{ type: 'VIEW', props: {} }],
        },
      ],
    });

    expect(result.children?.[0]?.props?.bookmark).toEqual({
      ref: 0,
      title: 'page',
      fit: false,
      expanded: false,
    });
  });

  test('should resolve bookmark hierarchy', () => {
    const result = resolveBookmarks({
      type: 'DOCUMENT',
      props: {},
      children: [
        {
          type: 'PAGE',
          props: { bookmark: 'page' },
          children: [
            {
              type: 'VIEW',
              children: [
                {
                  type: 'VIEW',
                  children: [
                    {
                      type: 'VIEW',
                      props: {
                        bookmark: 'sub chapter',
                      },
                    },
                  ],
                  props: {
                    bookmark: 'chapter 1',
                  },
                },
              ],
              props: {},
            },
            {
              type: 'VIEW',
              props: {
                bookmark: 'chapter 2',
              },
            },
          ],
        },
      ],
    });

    const page = result.children[0];
    const view = page.children![1];
    const nestedView = page.children![0].children![0] as ViewNode;
    const subNestedView = nestedView!.children![0] as ViewNode;

    expect(page.props.bookmark).toEqual({
      ref: 0,
      title: 'page',
      fit: false,
      expanded: false,
    });

    expect(view.props.bookmark).toEqual({
      ref: 1,
      parent: 0,
      title: 'chapter 2',
      fit: false,
      expanded: false,
    });

    expect(nestedView.props!.bookmark).toEqual({
      ref: 2,
      parent: 0,
      title: 'chapter 1',
      fit: false,
      expanded: false,
    });

    expect(subNestedView!.props!.bookmark).toEqual({
      ref: 3,
      parent: 2,
      title: 'sub chapter',
      fit: false,
      expanded: false,
    });
  });

  test('should resolve bookmark object prop', () => {
    const result = resolveBookmarks({
      type: 'DOCUMENT',
      props: {},
      children: [
        {
          type: 'PAGE',
          props: {
            bookmark: {
              title: 'page',
              top: 20,
              left: 10,
              zoom: 5,
              expanded: true,
            },
          },
          children: [{ type: 'VIEW', props: {} }],
        },
      ],
    });

    expect(result.children[0].props.bookmark).toEqual({
      ref: 0,
      title: 'page',
      expanded: true,
      top: 20,
      left: 10,
      zoom: 5,
    });
  });

  test('should preserve breadth-first bookmark order in wide trees', () => {
    const result = resolveBookmarks({
      type: 'DOCUMENT',
      props: {},
      children: [
        {
          type: 'PAGE',
          props: {},
          children: Array.from({ length: 100 }, (_, index) => ({
            type: 'VIEW' as const,
            props: { bookmark: `chapter ${index}` },
            children: [
              {
                type: 'VIEW' as const,
                props: { bookmark: `section ${index}` },
              },
            ],
          })),
        },
      ],
    });

    const chapters = result.children[0].children!;

    expect(chapters[0].props!.bookmark).toMatchObject({ ref: 0 });
    expect(chapters[99].props!.bookmark).toMatchObject({ ref: 99 });
    expect(chapters[0].children![0].props!.bookmark).toMatchObject({
      ref: 100,
      parent: 0,
    });
    expect(chapters[99].children![0].props!.bookmark).toMatchObject({
      ref: 199,
      parent: 99,
    });
  });

  test('should resolve bookmarks in render output', () => {
    const inner = { type: 'VIEW', props: { bookmark: 'inner' } };
    const render = () => ({ type: 'VIEW', props: { render: () => inner } });

    const result = resolveBookmarks({
      type: 'DOCUMENT',
      props: {},
      children: [
        {
          type: 'PAGE',
          props: { bookmark: 'page' },
          children: [{ type: 'VIEW', props: { render } }],
        },
      ],
    } as any);

    const view = result.children[0].children![0] as any;
    const renderInner = () => view.props.render()[0].props.render()[0];

    expect(renderInner().props.bookmark).toEqual({
      ref: 1,
      parent: 0,
      title: 'inner',
      fit: false,
      expanded: false,
    });
    expect(renderInner().props.bookmark.ref).toBe(2);
    expect(inner.props.bookmark).toBe('inner');
  });

  test('should resolve bookmarks in page layout output, but not in its content', () => {
    const layout = (_: any, content: any[]) => [
      { type: 'VIEW', props: { bookmark: 'header' } },
      ...content,
    ];

    const result = resolveBookmarks({
      type: 'DOCUMENT',
      props: {},
      children: [
        {
          type: 'PAGE',
          props: { layout },
          children: [
            tagContent({ type: 'VIEW', props: { bookmark: 'content' } } as any),
          ],
        },
      ],
    } as any);

    const page = result.children[0] as any;
    const [header, content] = page.props.layout({}, page.children);

    expect(header.props.bookmark).toMatchObject({ ref: 1, title: 'header' });
    expect(content.props.bookmark).toMatchObject({ ref: 0, title: 'content' });
  });
});
