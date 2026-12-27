import { describe, expect, test } from 'vitest';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import {
  Document,
  Page,
  Text,
  View,
  renderToBuffer,
} from '@react-pdf/renderer';

const renderTexts = async (children, experimentalPagination) => {
  const buffer = await renderToBuffer(
    <Document>
      <Page size={[200, 100]} experimentalPagination={experimentalPagination}>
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
        return content.items.map((item) => item.str).join('');
      }),
    );
  } finally {
    await document.destroy();
  }
};

describe.each([false, true])(
  'display none with experimentalPagination %j',
  (experimentalPagination) => {
    test('does not draw hidden texts', async () => {
      const pages = await renderTexts(
        <>
          <View style={{ display: 'none' }}>
            <Text>hidden</Text>
          </View>
          <View
            render={() => <Text style={{ display: 'none' }}>hidden</Text>}
          />
          <Text>visible</Text>
        </>,
        experimentalPagination,
      );

      expect(pages).toEqual(['visible']);
    });

    test('does not affect page breaks', async () => {
      const pages = await renderTexts(
        <View>
          <View style={{ height: 70 }} />
          <View style={{ display: 'none' }} />
          <View style={{ height: 40 }} />
          <Text>after</Text>
        </View>,
        experimentalPagination,
      );

      expect(pages).toEqual(['', 'after']);
    });
  },
);
