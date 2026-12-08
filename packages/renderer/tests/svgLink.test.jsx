import { expect, test } from 'vitest';
import { fileURLToPath } from 'node:url';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import {
  Document,
  G,
  Image,
  Line,
  Link,
  Page,
  Rect,
  Svg,
  Text,
  View,
  renderToBuffer,
} from '@react-pdf/renderer';

test('links SVG artwork without linking the surrounding canvas', async () => {
  const buffer = await renderToBuffer(
    <Document>
      <Page size={[200, 100]}>
        <Svg width={200} height={100} viewBox="0 0 100 50">
          <G transform="translate(10, 5)">
            <Link href="https://example.com/café">
              <Rect x={2} y={3} width={5} height={6} fill="red" />
            </Link>
            <Link src="#details">
              <G transform="translate(12, 0)">
                <Rect x={4} y={5} width={5} height={6} fill="green" />
              </G>
            </Link>
          </G>
          <Rect x={70} y={10} width={5} height={5} fill="blue" />
        </Svg>
      </Page>
      <Page size={[200, 100]}>
        <View id="details" />
      </Page>
    </Document>,
  );
  const pdf = await getDocument({ data: new Uint8Array(buffer), verbosity: 0 })
    .promise;
  try {
    const page = await pdf.getPage(1);
    const links = await page.getAnnotations();
    expect(links).toHaveLength(2);
    expect(links[0]).toMatchObject({
      url: 'https://example.com/caf%C3%A9',
      rect: [24, 72, 34, 84],
    });
    expect(links[1]).toMatchObject({
      dest: 'details',
      rect: [52, 68, 62, 80],
    });
  } finally {
    await pdf.destroy();
  }
});

test('keeps SVG text visible and places its link at the anchored span', async () => {
  const buffer = await renderToBuffer(
    <Document>
      <Page size={[200, 100]}>
        <Svg width={200} height={100}>
          <Link href="#details">
            <Text x={100} y={50} textAnchor="end" fontSize={12}>
              Open
            </Text>
          </Link>
        </Svg>
        <View id="details" />
      </Page>
    </Document>,
  );
  const pdf = await getDocument({ data: new Uint8Array(buffer), verbosity: 0 })
    .promise;
  try {
    const page = await pdf.getPage(1);
    const { items } = await page.getTextContent();
    expect(items.map((item) => item.str).join('')).toBe('Open');
    const links = await page.getAnnotations();
    expect(links).toHaveLength(1);
    expect(links[0].dest).toBe('details');
    const [left, bottom, right, top] = links[0].rect;
    expect(left).toBeLessThan(100);
    expect(right).toBeCloseTo(100);
    expect(bottom).toBeLessThan(50);
    expect(top).toBeGreaterThan(50);
  } finally {
    await pdf.destroy();
  }
});

test('links individual pieces of artwork, including strokes and images', async () => {
  const image = fileURLToPath(
    new URL('./images/srcset-small.png', import.meta.url),
  );
  const buffer = await renderToBuffer(
    <Document>
      <Page size={[100, 100]}>
        <Svg width={100} height={100}>
          <Link href="https://example.com/" hitSlop={1}>
            <Line
              x1={8}
              x2={18}
              y1={10}
              y2={10}
              stroke="black"
              strokeWidth={2}
            />
            <Image src={image} x={40} y={30} width={8} height={6} />
          </Link>
          <Link href="https://example.net/">
            <G />
          </Link>
        </Svg>
      </Page>
    </Document>,
  );
  const pdf = await getDocument({ data: new Uint8Array(buffer), verbosity: 0 })
    .promise;
  try {
    const links = await (await pdf.getPage(1)).getAnnotations();
    expect(links.map(({ url, rect }) => [url, rect])).toEqual([
      ['https://example.com/', [6, 88, 20, 92]],
      ['https://example.com/', [39, 63, 49, 71]],
    ]);
  } finally {
    await pdf.destroy();
  }
});
