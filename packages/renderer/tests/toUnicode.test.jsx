import { describe, expect, test } from 'vitest';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import {
  Document,
  Font,
  Page,
  Text,
  renderToBuffer,
} from '@react-pdf/renderer';

// Noto Sans Arabic draws letters that differ only in their dots (ب ت ث ن ي,
// ج ح خ) with one shared glyph plus separate dot glyphs.
Font.register({
  family: 'Noto Sans Arabic',
  src: 'https://fonts.gstatic.com/s/notosansarabic/v33/nwpxtLGrOAZMl5nJ_wfgRg3DrWFZWsnVBJ_sS6tlqHHFlhQ5l3sQWIHPqzCfyGyvuw.ttf',
});

const extractText = async (text) => {
  const buffer = await renderToBuffer(
    <Document>
      <Page size={[400, 100]}>
        <Text style={{ fontFamily: 'Noto Sans Arabic', fontSize: 12 }}>
          {text}
        </Text>
      </Page>
    </Document>,
  );

  const document = await getDocument({
    data: new Uint8Array(buffer),
    verbosity: 0,
  }).promise;

  try {
    const page = await document.getPage(1);
    const content = await page.getTextContent();
    return content.items.map((item) => item.str).join('');
  } finally {
    await document.destroy();
  }
};

// Compare the letters only, sorted: pdf.js reorders RTL text items and may add
// spaces where a mark glyph moves the pen, neither of which is under test here
const letters = (text) =>
  [...text]
    .filter((char) => /\p{L}/u.test(char))
    .sort()
    .join('');

describe('ToUnicode', () => {
  test('should extract each letter drawn with a shared glyph', async () => {
    // ت ث ب ن ي share a base glyph, as do ج ح خ
    const text = 'تقني ثوب بنت حجج خيمة';

    const extracted = await extractText(text);

    expect(letters(extracted)).toBe(letters(text));
  });
});
