import { expect, test } from 'vitest';
import { getDocument, OPS } from 'pdfjs-dist/legacy/build/pdf.mjs';
import {
  Document,
  Page,
  Svg,
  Text,
  Tspan,
  renderToBuffer,
} from '@react-pdf/renderer';

test('SVG text applies stroke per span without changing subsequent text', async () => {
  const buffer = await renderToBuffer(
    <Document>
      <Page size={[340, 120]}>
        <Svg width={340} height={90}>
          <Text x={10} y={24} stroke="red" fill="black" strokeWidth="1">
            test
          </Text>
          <Text x={10} y={50} stroke="blue" strokeWidth={2}>
            <Tspan x={10} fill="none" stroke="green" strokeWidth={3}>
              outline
            </Tspan>
            <Tspan x={100} stroke="none">
              plain
            </Tspan>
            <Tspan x={170}>inherited</Tspan>
          </Text>
          <Text x={10} y={76} fill="none" stroke="red" strokeWidth={0}>
            hidden
          </Text>
        </Svg>
        <Text>normal</Text>
      </Page>
    </Document>,
  );

  const doc = await getDocument({ data: new Uint8Array(buffer), verbosity: 0 })
    .promise;

  try {
    const page = await doc.getPage(1);
    const { fnArray, argsArray } = await page.getOperatorList();
    const stack = [];
    const paints = [];
    let state = { mode: 0 };

    fnArray.forEach((op, i) => {
      const value = argsArray[i]?.[0];
      if (op === OPS.save) stack.push({ ...state });
      if (op === OPS.restore) state = stack.pop();
      if (op === OPS.setTextRenderingMode) state.mode = value;
      if (op === OPS.setStrokeRGBColor) state.stroke = value;
      if (op === OPS.setLineWidth) state.width = value;
      if (op === OPS.showText) paints.push({ ...state });
    });

    expect(paints).toEqual([
      { mode: 2, stroke: '#ff0000', width: 1 },
      { mode: 1, stroke: '#008000', width: 3 },
      expect.objectContaining({ mode: 0 }),
      { mode: 2, stroke: '#0000ff', width: 2 },
      expect.objectContaining({ mode: 3 }),
      expect.objectContaining({ mode: 0 }),
    ]);
    expect(stack).toHaveLength(0);
  } finally {
    await doc.destroy();
  }
});
