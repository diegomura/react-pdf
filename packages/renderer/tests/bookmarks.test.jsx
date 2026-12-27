import { describe, expect, test } from 'vitest';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { Document, Page, View, renderToBuffer } from '@react-pdf/renderer';

const toTree = (items) =>
  items.map(({ title, items: children }) => [title, toTree(children)]);

const renderOutline = async (children, props) => {
  const buffer = await renderToBuffer(
    <Document>
      <Page size={[200, 100]} {...props}>
        {children}
      </Page>
    </Document>,
  );
  const document = await getDocument({
    data: new Uint8Array(buffer),
    verbosity: 0,
  }).promise;

  try {
    return toTree(await document.getOutline());
  } finally {
    await document.destroy();
  }
};

describe('bookmarks', () => {
  test.each([false, true])(
    'nests bookmarks from render output with experimentalPagination %j',
    async (experimentalPagination) => {
      const outline = await renderOutline(
        <>
          <View bookmark="Chapter">
            <View style={{ height: 90 }} />
            <View
              style={{ height: 20 }}
              wrap={false}
              render={() => <View render={() => <View bookmark="Section" />} />}
            />
          </View>
          <View bookmark="Next" style={{ height: 10 }} />
        </>,
        { experimentalPagination },
      );

      expect(outline).toEqual([
        ['Chapter', [['Section', []]]],
        ['Next', []],
      ]);
    },
  );

  test('nests bookmarks from a page layout under the page', async () => {
    const layout = ({ children }) => (
      <>
        <View bookmark="Layout" style={{ height: 10 }} />
        <View style={{ flexGrow: 1 }}>{children}</View>
      </>
    );

    const outline = await renderOutline(
      <View bookmark="Content" style={{ height: 10 }} />,
      { bookmark: 'Page', layout },
    );

    expect(outline).toEqual([
      [
        'Page',
        [
          ['Layout', []],
          ['Content', []],
        ],
      ],
    ]);
  });
});
