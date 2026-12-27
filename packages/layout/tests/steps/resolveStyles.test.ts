import { describe, expect, test } from 'vitest';

import resolveStyles from '../../src/steps/resolveStyles';

describe('layout resolveStyles', () => {
  test('Should resolve page styles', () => {
    const result = resolveStyles({
      type: 'DOCUMENT',
      props: {},
      children: [
        {
          type: 'PAGE',
          props: {},
          style: {
            paddingHorizontal: '10in',
            paddingVertical: '10mm',
            backgroundColor: 'red',
            border: '1cm dotted green',
          },
        },
      ],
    });

    expect(result).toMatchSnapshot();
  });

  test('Should resolve several pages styles', () => {
    const result = resolveStyles({
      type: 'DOCUMENT',
      props: {},
      children: [
        {
          type: 'PAGE',
          props: {},
          style: {
            paddingHorizontal: '10in',
            paddingVertical: '10mm',
            borderTop: '4 solid #FF00000',
          },
        },
        {
          type: 'PAGE',
          props: {},
          style: {
            backgroundColor: 'red',
            border: '1cm dotted green',
            fontWeight: 'bold',
          },
        },
      ],
    });

    expect(result).toMatchSnapshot();
  });

  test('Should resolve page styles array', () => {
    const result = resolveStyles({
      type: 'DOCUMENT',
      props: {},
      children: [
        {
          type: 'PAGE',
          props: {},
          style: [
            {
              paddingHorizontal: '10in',
              paddingVertical: '10mm',
            },
            {
              backgroundColor: 'red',
              border: '1cm dotted green',
            },
          ],
        },
      ],
    });

    expect(result).toMatchSnapshot();
  });

  test('Should resolve nested node styles', () => {
    const result = resolveStyles({
      type: 'DOCUMENT',
      props: {},
      children: [
        {
          type: 'PAGE',
          props: {},
          box: {
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            width: 100,
            height: 200,
          },
          children: [
            {
              type: 'VIEW',
              props: {},
              style: {
                paddingHorizontal: '10in',
                paddingVertical: '10mm',
                backgroundColor: 'red',
                border: '1cm dotted green',
              },
            },
          ],
        },
      ],
    });

    expect(result).toMatchSnapshot();
  });

  test('Should resolve nested node styles media queries', () => {
    const result = resolveStyles({
      type: 'DOCUMENT',
      props: {},
      children: [
        {
          type: 'PAGE',
          props: {},
          box: {
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            width: 100,
            height: 200,
          },
          children: [
            {
              type: 'VIEW',
              props: {},
              style: {
                backgroundColor: 'red',
                '@media max-width: 500': {
                  backgroundColor: 'green',
                },
              },
            },
            {
              type: 'VIEW',
              props: {},
              style: {
                backgroundColor: 'red',
                '@media min-width: 500': {
                  backgroundColor: 'green',
                },
              },
            },
          ],
        },
      ],
    });

    expect(result).toMatchSnapshot();
  });

  test('Should resolve nested node styles media queries with page style', () => {
    const result = resolveStyles({
      type: 'DOCUMENT',
      props: {},
      children: [
        {
          type: 'PAGE',
          props: {},
          style: { width: 100, height: 200 },
          children: [
            {
              type: 'VIEW',
              props: {},
              style: {
                backgroundColor: 'red',
                '@media max-width: 500': {
                  backgroundColor: 'green',
                },
              },
            },
            {
              type: 'VIEW',
              props: {},
              style: {
                backgroundColor: 'red',
                '@media min-width: 500': {
                  backgroundColor: 'green',
                },
              },
            },
          ],
        },
      ],
    });

    expect(result).toMatchSnapshot();
  });

  test('Should resolve nested node styles array', () => {
    const result = resolveStyles({
      type: 'DOCUMENT',
      props: {},
      children: [
        {
          type: 'PAGE',
          props: {},
          box: {
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            width: 100,
            height: 200,
          },
          children: [
            {
              type: 'VIEW',
              props: {},
              style: [
                {
                  paddingHorizontal: '10in',
                  paddingVertical: '10mm',
                },
                {
                  backgroundColor: 'red',
                  border: '1cm dotted green',
                },
              ],
            },
          ],
        },
      ],
    });

    expect(result).toMatchSnapshot();
  });

  test('Should resolve default link styles', () => {
    const result = resolveStyles({
      type: 'DOCUMENT',
      props: {},
      children: [
        {
          type: 'PAGE',
          props: {},
          box: {
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            width: 100,
            height: 200,
          },
          children: [
            {
              type: 'LINK',
              props: {},
              style: {},
            },
          ],
        },
      ],
    });

    expect(result).toMatchSnapshot();
  });

  test('Should overide default link styles', () => {
    const result = resolveStyles({
      type: 'DOCUMENT',
      props: {},
      children: [
        {
          type: 'PAGE',
          props: {},
          box: {
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            width: 100,
            height: 200,
          },
          children: [
            {
              type: 'LINK',
              props: {},
              style: { color: 'wheat', textDecoration: 'none' },
            },
          ],
        },
      ],
    });

    expect(result).toMatchSnapshot();
  });

  test('Should overide default link styles with array', () => {
    const result = resolveStyles({
      type: 'DOCUMENT',
      props: {},
      children: [
        {
          type: 'PAGE',
          props: {},
          box: {
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            width: 100,
            height: 200,
          },
          children: [
            {
              type: 'LINK',
              props: {},
              style: [{ color: 'wheat', textDecoration: 'none' }],
            },
          ],
        },
      ],
    });

    expect(result).toMatchSnapshot();
  });

  describe('inherited font size', () => {
    const resolvePage = (page, document = {}) =>
      resolveStyles({
        type: 'DOCUMENT',
        props: {},
        ...document,
        children: [{ type: 'PAGE', props: {}, ...page }],
      } as any).children[0] as any;

    const text = (style = {}, children = []) => ({
      type: 'TEXT',
      props: {},
      style,
      children,
    });

    test('Should resolve line height with the page font size', () => {
      const page = resolvePage({
        style: { fontSize: 10 },
        children: [text({ lineHeight: 1.5 })],
      });

      expect(page.children[0].style.lineHeight).toBe(15);
    });

    test('Should resolve percentage letter spacing with the page font size', () => {
      const page = resolvePage({
        style: { fontSize: 10 },
        children: [text({ letterSpacing: '10%' })],
      });

      expect(page.children[0].style.letterSpacing).toBe(1);
    });

    test('Should use the closest ancestor font size', () => {
      const page = resolvePage({
        style: { fontSize: 10 },
        children: [
          {
            type: 'VIEW',
            props: {},
            style: { fontSize: 20 },
            children: [
              {
                type: 'VIEW',
                props: {},
                style: {},
                children: [text({ lineHeight: 1.5 })],
              },
            ],
          },
          text({ lineHeight: 1.5 }),
        ],
      });

      expect(page.children[0].children[0].children[0].style.lineHeight).toBe(
        30,
      );
      expect(page.children[1].style.lineHeight).toBe(15);
    });

    test('Should resolve units of the inherited font size', () => {
      const page = resolvePage({
        style: { fontSize: '1in' },
        children: [text({ lineHeight: 2 })],
      });

      expect(page.children[0].style.lineHeight).toBe(144);
    });

    test('Should use the document font size', () => {
      const page = resolvePage(
        { style: {}, children: [text({ lineHeight: 1.5 })] },
        { style: { fontSize: 10 } },
      );

      expect(page.children[0].style.lineHeight).toBe(15);
    });

    test('Should not add the inherited font size to the node style', () => {
      const page = resolvePage({
        style: { fontSize: 10 },
        children: [text({ lineHeight: 1.5 })],
      });

      expect(page.children[0].style).not.toHaveProperty('fontSize');
    });

    test('Should not use the page font size inside svg', () => {
      const page = resolvePage({
        style: { fontSize: 10 },
        children: [
          {
            type: 'SVG',
            props: {},
            style: {},
            children: [text({ letterSpacing: '10%' })],
          },
        ],
      });

      expect(page.children[0].children[0].style.letterSpacing).toBeCloseTo(1.8);
    });

    test('Should use the font size set inside svg', () => {
      const page = resolvePage({
        style: { fontSize: 30 },
        children: [
          {
            type: 'SVG',
            props: {},
            style: {},
            children: [
              {
                type: 'G',
                props: {},
                style: { fontSize: 10 },
                children: [text({ letterSpacing: '10%' })],
              },
            ],
          },
        ],
      });
      const [group] = page.children[0].children;

      expect(group.children[0].style.letterSpacing).toBe(1);
    });
  });
});
