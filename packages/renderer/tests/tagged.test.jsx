import { afterEach, describe, expect, test, vi } from 'vitest';
import { OPS, getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import ReactPDF, { renderToBuffer } from '../src/node';

const {
  Document,
  Page,
  View,
  Text,
  Image,
  ImageBackground,
  Link,
  Note,
  Svg,
  Rect,
  Canvas,
  TextInput,
} = ReactPDF;

const image = `${__dirname}/images/srcset-medium.png`;

const svgImage = path.join(os.tmpdir(), 'react-pdf-tagged-test.svg');
fs.writeFileSync(
  svgImage,
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="blue"/></svg>',
);

const sentences = (count) =>
  Array.from(
    { length: count },
    (_, i) => `Sentence ${i + 1} is long enough to fill a line.`,
  ).join(' ');

const open = async (element) => {
  const buffer = await renderToBuffer(element);
  const pdf = await getDocument({
    data: new Uint8Array(buffer),
    verbosity: 0,
  }).promise;

  return { buffer, pdf };
};

// Structure tree of a page as roles and texts, from pdf.js
const structure = async (pdf, pageNumber = 1) => {
  const page = await pdf.getPage(pageNumber);
  const tree = await page.getStructTree();
  const content = await page.getTextContent({ includeMarkedContent: true });

  // Text of each marked-content sequence, by its id
  const texts = {};
  let current = null;
  content.items.forEach((item) => {
    if (item.type === 'beginMarkedContentProps') current = item.id;
    else if (item.type === 'endMarkedContent') current = null;
    else if (current && item.str) {
      texts[current] = (texts[current] || '') + item.str;
    }
  });

  const simplify = (node) => {
    if (node.type === 'content') return texts[node.id] || '';
    // A reference to an annotation (OBJR)
    if (node.type === 'object' || node.type === 'annotation') {
      return { annotation: node.id.replace('pdfjs_internal_id_', '') };
    }
    if (node.type) return null;

    const children = (node.children || []).map(simplify);
    const text = children
      .filter((c) => typeof c === 'string')
      .join('')
      .replace(/\s+/g, ' ')
      .trim();
    const elements = children.filter((c) => c && typeof c === 'object');
    const result = { role: node.role };
    if (node.alt) result.alt = node.alt;
    if (text) result.text = text;
    if (elements.length) result.children = elements;
    return result;
  };

  if (!tree) return null;

  expect(tree.children).toHaveLength(1);
  return simplify(tree).children[0];
};

// Texts in the structure tree of a page
const structureTexts = async (pdf, pageNumber = 1) => {
  const texts = [];
  const collect = (node) => {
    if (node.text) texts.push(node.text);
    (node.children || []).forEach(collect);
  };
  const tree = await structure(pdf, pageNumber);
  if (tree) collect(tree);
  return texts;
};

const PAINT = new Set(
  [
    OPS.showText,
    OPS.showSpacedText,
    OPS.nextLineShowText,
    OPS.nextLineSetSpacingShowText,
    OPS.fill,
    OPS.eoFill,
    OPS.stroke,
    OPS.fillStroke,
    OPS.eoFillStroke,
    OPS.closeStroke,
    OPS.closeFillStroke,
    OPS.closeEOFillStroke,
    OPS.shadingFill,
    OPS.paintImageXObject,
    OPS.paintInlineImageXObject,
    OPS.paintImageMaskXObject,
  ].filter((op) => op !== undefined),
);

// Painting operators outside marked content, and the marked-content tags
const markedContent = async (pdf, pageNumber = 1) => {
  const page = await pdf.getPage(pageNumber);
  const { fnArray, argsArray } = await page.getOperatorList();
  let depth = 0;
  let unmarked = 0;
  const tags = [];

  fnArray.forEach((fn, i) => {
    const args = argsArray[i];
    if (fn === OPS.beginMarkedContent || fn === OPS.beginMarkedContentProps) {
      depth += 1;
      tags.push(args[0]);
    } else if (fn === OPS.endMarkedContent) {
      depth -= 1;
    } else if (depth === 0) {
      // pdf.js folds path painting into constructPath, with the paint op first
      const op = fn === OPS.constructPath ? args[0] : fn;
      if (PAINT.has(op)) unmarked += 1;
    }
  });

  return { unmarked, tags };
};

const allPages = async (pdf, fn) => {
  const results = [];
  for (let i = 1; i <= pdf.numPages; i += 1) results.push(await fn(pdf, i));
  return results;
};

const TaggedDocument = ({ children, pageProps, ...props }) => (
  <Document tagged {...props}>
    <Page size="A6" {...pageProps}>
      {children}
    </Page>
  </Document>
);

const engines = [
  ['legacy pagination', {}],
  ['new pagination', { experimentalPagination: true }],
];

describe('tagged PDF', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test('should leave documents that are not tagged unchanged', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const { buffer, pdf } = await open(
      <Document>
        <Page size="A6">
          <Text fixed>Running header</Text>
          <View debug style={{ backgroundColor: 'yellow', borderWidth: 1 }}>
            <Text style={{ textDecoration: 'underline' }}>
              A <Text style={{ backgroundColor: 'red' }}>highlighted</Text> word
              and <Link src="https://react-pdf.org">a link</Link>
            </Text>
          </View>
          <Link src="#end">
            <Text>Internal link</Text>
          </Link>
          <Image src={image} style={{ width: 20 }} />
          <Svg width={20} height={20}>
            <Rect x={0} y={0} width={20} height={20} fill="blue" />
          </Svg>
          <Canvas
            style={{ width: 20, height: 20 }}
            paint={(painter) => painter.rect(0, 0, 10, 10).fill('green')}
          />
          <Note>A note</Note>
          <Text id="end">The end</Text>
        </Page>
      </Document>,
    );

    const source = buffer.toString('latin1');

    expect(source).not.toContain('/StructTreeRoot');
    expect(source).not.toContain('/StructParent');
    expect(await pdf.getMarkInfo()).toBeNull();
    expect((await markedContent(pdf)).tags).toEqual([]);
    expect(warn).not.toHaveBeenCalled();
  });

  test('should describe text as paragraphs of a document', async () => {
    const { pdf } = await open(
      <TaggedDocument>
        <Text>First paragraph</Text>
        <Text>
          Second <Text style={{ fontWeight: 'bold' }}>paragraph</Text>
        </Text>
      </TaggedDocument>,
    );

    expect(await pdf.getMarkInfo()).toEqual(
      expect.objectContaining({ Marked: true }),
    );
    expect(await structure(pdf)).toEqual({
      role: 'Document',
      children: [
        { role: 'P', text: 'First paragraph' },
        { role: 'P', text: 'Second paragraph' },
      ],
    });
  });

  test('should mark everything that is not content as an artifact', async () => {
    const { pdf } = await open(
      <TaggedDocument>
        <Text fixed>Running header</Text>
        <View
          debug
          style={{ backgroundColor: 'yellow', borderWidth: 1, padding: 4 }}
        >
          <Text style={{ textDecoration: 'underline' }}>Boxed</Text>
          <Text>
            A <Text style={{ backgroundColor: 'red' }}>highlighted</Text> word
          </Text>
        </View>
        <Image src={image} alt="" style={{ width: 20 }} />
        <Canvas
          alt=""
          style={{ width: 20, height: 20 }}
          paint={(painter) => painter.rect(0, 0, 10, 10).fill('green')}
        />
        <ImageBackground src={image} style={{ width: 120, height: 30 }}>
          <Text>Caption</Text>
        </ImageBackground>
      </TaggedDocument>,
    );

    const { unmarked, tags } = await markedContent(pdf);

    expect(unmarked).toBe(0);
    expect(tags).toContain('Artifact');
    expect(await structure(pdf)).toEqual({
      role: 'Document',
      children: [
        { role: 'P', text: 'Boxed' },
        { role: 'P', text: 'A highlighted word' },
        { role: 'P', text: 'Caption' },
      ],
    });
  });

  test('should describe images and drawings as figures with alternate text', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const { pdf } = await open(
      <TaggedDocument>
        <Image src={image} alt="A test image" style={{ width: 20 }} />
        <Image src={svgImage} alt="An SVG image" style={{ width: 20 }} />
        <Svg width={20} height={20} alt="A blue square">
          <Rect x={0} y={0} width={20} height={20} fill="blue" />
        </Svg>
        <Canvas
          alt="A green square"
          style={{ width: 20, height: 20 }}
          paint={(painter) => painter.rect(0, 0, 10, 10).fill('green')}
        />
        <ImageBackground
          src={image}
          alt="A background photo"
          style={{ width: 120, height: 30 }}
        >
          <Text>Caption</Text>
        </ImageBackground>
      </TaggedDocument>,
    );

    expect(warn).not.toHaveBeenCalled();
    expect((await markedContent(pdf)).unmarked).toBe(0);
    expect(await structure(pdf)).toEqual({
      role: 'Document',
      children: [
        { role: 'Figure', alt: 'A test image' },
        { role: 'Figure', alt: 'An SVG image' },
        { role: 'Figure', alt: 'A blue square' },
        { role: 'Figure', alt: 'A green square' },
        { role: 'Figure', alt: 'A background photo' },
        { role: 'P', text: 'Caption' },
      ],
    });
  });

  test('should warn once about images without alternate text', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const { pdf } = await open(
      <TaggedDocument>
        <Image src={image} style={{ width: 20 }} />
        <Image src={svgImage} style={{ width: 20 }} />
      </TaggedDocument>,
    );

    expect(warn).toHaveBeenCalledTimes(1);
    expect(await structure(pdf)).toEqual({
      role: 'Document',
      children: [{ role: 'Figure' }, { role: 'Figure' }],
    });
  });

  test('should warn that form fields are not tagged', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    await open(
      <TaggedDocument>
        <TextInput name="name" style={{ width: 50, height: 12 }} />
      </TaggedDocument>,
    );

    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toContain('form fields');
  });

  test('should tie links to their annotations', async () => {
    const { pdf } = await open(
      <TaggedDocument>
        <Text>
          Read <Link src="https://react-pdf.org">the docs</Link>.
        </Text>
        <Link src="https://example.org">
          <Text>Block link</Text>
        </Link>
      </TaggedDocument>,
    );

    const page = await pdf.getPage(1);
    const annotations = await page.getAnnotations();
    const tree = await structure(pdf);

    expect(annotations.map((a) => a.contentsObj.str)).toEqual([
      'the docs',
      'Block link',
    ]);
    expect(tree).toEqual({
      role: 'Document',
      children: [
        {
          role: 'P',
          text: 'Read.',
          children: [
            {
              role: 'Link',
              text: 'the docs',
              children: [{ annotation: annotations[0].id }],
            },
          ],
        },
        {
          role: 'Link',
          text: 'Block link',
          children: [{ annotation: annotations[1].id }],
        },
      ],
    });
  });

  test('should describe every annotation of a wrapped link by the whole link', async () => {
    const text = 'a link whose text is long enough to wrap onto more lines';

    const { pdf } = await open(
      <TaggedDocument>
        <Text style={{ width: 80 }}>
          Here is <Link src="https://react-pdf.org">{text}</Link>.
        </Text>
      </TaggedDocument>,
    );

    const annotations = await (await pdf.getPage(1)).getAnnotations();
    const tree = await structure(pdf);
    const links = tree.children[0].children;

    expect(annotations.length).toBeGreaterThan(1);
    annotations.forEach((a) => expect(a.contentsObj.str).toBe(text));
    expect(links).toHaveLength(1);
    expect(links[0].children).toEqual(
      annotations.map((a) => ({ annotation: a.id })),
    );
  });

  test('should keep annotations of artifacts in the structure tree', async () => {
    const { pdf } = await open(
      <TaggedDocument>
        <Text fixed style={{ position: 'absolute', bottom: 10, left: 10 }}>
          See <Link src="https://react-pdf.org">react-pdf.org</Link>
        </Text>
        <View fixed style={{ position: 'absolute', top: 5, left: 10 }}>
          <Note>A note in the header</Note>
        </View>
        <Text>{sentences(40)}</Text>
      </TaggedDocument>,
    );

    expect(pdf.numPages).toBeGreaterThan(1);

    for (let i = 1; i <= pdf.numPages; i += 1) {
      const page = await pdf.getPage(i);
      const annotations = await page.getAnnotations();
      const tree = JSON.stringify(await structure(pdf, i));

      expect(annotations).toHaveLength(2);
      annotations.forEach((a) => expect(tree).toContain(`"${a.id}"`));
      expect(annotations[0].contentsObj.str).toBe('react-pdf.org');
      expect((await markedContent(pdf, i)).unmarked).toBe(0);
    }
  });

  test('should keep the first header of a table and mark its repetitions as artifacts', async () => {
    const rows = Array.from({ length: 40 }, (_, i) => (
      <Text key={i}>Row {i + 1}</Text>
    ));

    const { pdf } = await open(
      <TaggedDocument>
        <View>
          <Text fixed>Table header</Text>
          {rows}
        </View>
      </TaggedDocument>,
    );

    expect(pdf.numPages).toBeGreaterThan(1);

    const texts = (await allPages(pdf, structureTexts)).flat();

    expect(texts.filter((t) => t === 'Table header')).toHaveLength(1);
    expect(texts.filter((t) => t.startsWith('Row '))).toHaveLength(40);
  });

  describe.each(engines)('with %s', (_, pageProps) => {
    test('should keep text that breaks across pages in one paragraph', async () => {
      const { buffer, pdf } = await open(
        <TaggedDocument pageProps={pageProps}>
          <Text>{sentences(80)}</Text>
        </TaggedDocument>,
      );

      expect(pdf.numPages).toBeGreaterThan(1);

      // The document element has a single paragraph, with content on more pages
      const source = buffer.toString('latin1');
      const objects = new Map(
        [...source.matchAll(/(\d+) 0 obj\n([\s\S]*?)\nendobj/g)].map((m) => [
          m[1],
          m[2],
        ]),
      );
      const root = objects.get(source.match(/\/StructTreeRoot (\d+) 0 R/)[1]);
      const documentElement = objects.get(root.match(/\/K \[?(\d+) 0 R/)[1]);
      const paragraphs = [...documentElement.matchAll(/(\d+) 0 R/g)]
        .map((m) => objects.get(m[1]))
        .filter((body) => /\/S \/P\b/.test(body));

      expect(paragraphs).toHaveLength(1);
      expect(paragraphs[0]).toMatch(/\/Type \/MCR/);
    });

    test('should mark the chrome of a page layout as an artifact', async () => {
      const PageLayout = ({ children, pageNumber }) => (
        <>
          <View style={{ backgroundColor: '#ddd' }}>
            <Text>Layout header {pageNumber}</Text>
          </View>
          <View style={{ flexGrow: 1, flexShrink: 1 }}>{children}</View>
          <Text>Layout footer</Text>
        </>
      );

      const { pdf } = await open(
        <TaggedDocument pageProps={{ ...pageProps, layout: PageLayout }}>
          <View>
            <Text>Section heading</Text>
            <Text>{sentences(30)}</Text>
          </View>
          <Link src="https://react-pdf.org">
            <Text>A link</Text>
          </Link>
        </TaggedDocument>,
      );

      expect(pdf.numPages).toBeGreaterThan(1);

      const pages = await allPages(pdf, structureTexts);
      const texts = pages.flat();

      expect(texts.some((t) => t.startsWith('Layout'))).toBe(false);
      expect(texts).toContain('Section heading');
      expect(texts).toContain('A link');
      expect(pages[1].some((t) => t.includes('Sentence'))).toBe(true);
      (await allPages(pdf, markedContent)).forEach(({ unmarked }) =>
        expect(unmarked).toBe(0),
      );
    });
  });

  test('should put notes in the structure tree', async () => {
    const { pdf } = await open(
      <TaggedDocument>
        <Note>A note</Note>
      </TaggedDocument>,
    );

    const [annotation] = await (await pdf.getPage(1)).getAnnotations();

    expect(await structure(pdf)).toEqual({
      role: 'Document',
      children: [{ role: 'Annot', children: [{ annotation: annotation.id }] }],
    });
  });

  test('should write PDF/UA metadata for PDF/UA conformance', async () => {
    const document = await ReactPDF.renderToString(
      <Document conformance="PDF/UA" title="Accessible" language="en-US">
        <Page>
          <Text>Hello</Text>
        </Page>
      </Document>,
    );

    expect(document.indexOf('%PDF-1.7')).toBe(0);
    expect(document).toContain('/StructTreeRoot');
    expect(document).toContain('<pdfuaid:part>1</pdfuaid:part>');
    expect(document).toContain('/DisplayDocTitle true');
  });
});
