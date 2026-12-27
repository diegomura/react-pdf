import { describe, expect, test } from 'vitest';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import {
  Document,
  Page,
  Text,
  View,
  renderToBuffer,
} from '@react-pdf/renderer';

const WORDS = 'one two three four five six seven eight nine ten eleven twelve';
const LINES = Array.from({ length: 12 }, (_, i) => `line ${i}`).join('\n');

const renderLines = async (children, experimentalPagination) => {
  const buffer = await renderToBuffer(
    <Document>
      <Page
        size={[200, 200]}
        style={{ fontSize: 10, paddingBottom: 20 }}
        experimentalPagination={experimentalPagination}
      >
        {children}
      </Page>
    </Document>,
  );
  const document = await getDocument({
    data: new Uint8Array(buffer),
    verbosity: 0,
  }).promise;

  try {
    return await Promise.all(
      Array.from({ length: document.numPages }, async (_, index) => {
        const page = await document.getPage(index + 1);
        const content = await page.getTextContent();
        return content.items
          .filter((item) => item.str.trim())
          .map(({ str, transform }) => ({
            text: str,
            x: Math.round(transform[4]),
            y: Math.round(transform[5]),
          }));
      }),
    );
  } finally {
    await document.destroy();
  }
};

describe.each([false, true])(
  'text border with experimentalPagination %j',
  (experimentalPagination) => {
    test.each([
      ['auto size', (style) => <Text style={style}>{WORDS}</Text>],
      [
        'fixed size',
        (style) => (
          <Text style={{ ...style, width: 100, height: 60 }}>{WORDS}</Text>
        ),
      ],
      [
        'next to a float',
        (style) => (
          <View>
            <View style={{ float: 'left', width: 60, height: 25 }} />
            <Text style={style}>{WORDS}</Text>
          </View>
        ),
      ],
    ])('takes the same space as padding: %s', async (_, element) => {
      const border = element({ borderWidth: 10 });
      const padding = element({ padding: 10 });

      expect(await renderLines(border, experimentalPagination)).toEqual(
        await renderLines(padding, experimentalPagination),
      );
    });

    test.each([{ borderWidth: 10 }, { padding: 10 }])(
      'keeps split lines inside the page: %j',
      async (style) => {
        const pages = await renderLines(
          <>
            <View style={{ height: 100 }} />
            <Text style={style}>{LINES}</Text>
          </>,
          experimentalPagination,
        );

        expect(pages).toHaveLength(2);
        expect(Math.min(...pages[0].map(({ y }) => y))).toBeGreaterThan(20);
      },
    );
  },
);
