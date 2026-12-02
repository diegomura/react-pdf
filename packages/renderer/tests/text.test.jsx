import { describe, expect, test } from 'vitest';

import {
  Document,
  Page,
  View,
  Text,
  Link,
  Font,
  StyleSheet,
} from '@react-pdf/renderer';
import renderToImage from './renderComponent';

Font.register({
  family: 'NotoSansJP',
  src: 'https://fonts.gstatic.com/s/notosansjp/v52/-F6jfjtqLzI2JPCgQBnw7HFyzSD-AsregP8VFBEj75s.ttf',
});

const styles = StyleSheet.create({
  title: {
    margin: 20,
    fontSize: 25,
    textAlign: 'center',
    backgroundColor: '#e4e4e4',
    textTransform: 'uppercase',
    fontFamily: 'Oswald',
  },
  body: {
    flexGrow: 1,
  },
  row: {
    flexGrow: 1,
    flexDirection: 'row',
  },
  block: {
    flexGrow: 1,
  },
  text: {
    width: '60%',
    margin: 10,
    fontFamily: 'Oswald',
    textAlign: 'justify',
  },
  fill1: {
    width: '40%',
    backgroundColor: '#e14427',
  },
  fill2: {
    flexGrow: 2,
    backgroundColor: '#e6672d',
  },
  fill3: {
    flexGrow: 2,
    backgroundColor: '#e78632',
  },
  fill4: {
    flexGrow: 2,
    backgroundColor: '#e29e37',
  },
});

Font.register({
  family: 'Oswald',
  src: 'https://fonts.gstatic.com/s/oswald/v13/Y_TKV6o8WovbUd3m_X9aAA.ttf',
});

const TextTest = () => (
  <Document>
    <Page size="A4">
      <Link
        style={styles.title}
        href="https://es.wikipedia.org/wiki/Lorem_ipsum"
      >
        Lorem Ipsum
      </Link>
      <View style={styles.body}>
        <View style={styles.row}>
          <Text style={styles.text}>
            Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do
            eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim
            ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut
            aliquip ex ea commodo consequat. Duis aute irure dolor in
            reprehenderit in voluptate velit esse cillum.
          </Text>
          <View style={styles.fill1} />
        </View>
        <View style={styles.row}>
          <View style={styles.fill2} />
          <Text style={styles.text}>
            Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do
            eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim
            ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut
            aliquip ex ea commodo consequat. Duis aute irure dolor in
            reprehenderit in voluptate velit esse cillum.
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.text}>
            Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do
            eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim
            ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut
            aliquip ex ea commodo consequat. Duis aute irure dolor in
            reprehenderit in voluptate velit esse cillum.
          </Text>
          <View style={styles.fill3} />
        </View>
      </View>
    </Page>
  </Document>
);

describe('text', () => {
  test('should match snapshot', async () => {
    const image = await renderToImage(<TextTest />);

    expect(image).toMatchImageSnapshot();
  });

  test('should support verticalAlign super and sub', async () => {
    const image = await renderToImage(
      <Document>
        <Page size={[90, 35]}>
          <Text style={{ fontFamily: 'Oswald' }}>
            Lorem
            <Text style={{ verticalAlign: 'super', fontSize: 10 }}>ipsum</Text>
            <Text style={{ verticalAlign: 'sub', fontSize: 10 }}>dolor</Text>
          </Text>
        </Page>
      </Document>,
    );

    expect(image).toMatchImageSnapshot();
  });

  test('should synthesize superscripts and subscripts the font lacks', async () => {
    const image = await renderToImage(
      <Document>
        <Page size={[220, 70]} style={{ padding: 8, fontSize: 18 }}>
          <Text>x², x³, x⁴, x¹⁰, xⁿ, x⁻¹</Text>
          <Text>H₂O, x₀, x₍₁₎, xₐ, xₙ</Text>
        </Page>
      </Document>,
    );

    expect(image).toMatchImageSnapshot();
  });

  test('should hyphenate text with soft hyphen', async () => {
    const shy = '\u00ad';

    const style = {
      text: {
        fontFamily: 'Oswald',
        fontSize: 20,
        width: 100,
        border: '1px solid red',
      },
    };

    const image = await renderToImage(
      <Document>
        <Page style={{ padding: 20 }}>
          <Text
            style={style.text}
          >{`Potentieel broeikas${shy}gas${shy}emissie${shy}rapport`}</Text>

          <Text
            style={style.text}
          >{`Potentieel broeikas${shy}gasemissie${shy}rapport`}</Text>
        </Page>
      </Document>,
    );

    expect(image).toMatchImageSnapshot();
  });

  test('should wrap CJK text at character boundaries', async () => {
    const image = await renderToImage(
      <Document>
        <Page size={[200, 120]} style={{ padding: 10 }}>
          <View style={{ width: 80, padding: 5, border: '1px solid #ccc' }}>
            <Text style={{ fontFamily: 'NotoSansJP', fontSize: 12 }}>
              本当に長いテキスト
            </Text>
          </View>
        </Page>
      </Document>,
    );

    expect(image).toMatchImageSnapshot();
  });

  test('should wrap mixed CJK and Latin text', async () => {
    const image = await renderToImage(
      <Document>
        <Page size={[200, 120]} style={{ padding: 10 }}>
          <View style={{ width: 100, padding: 5, border: '1px solid #ccc' }}>
            <Text style={{ fontFamily: 'NotoSansJP', fontSize: 12 }}>
              Hello世界！これはテストです。
            </Text>
          </View>
        </Page>
      </Document>,
    );

    expect(image).toMatchImageSnapshot();
  });

  describe('textWrap', () => {
    const paragraph =
      'Lorem ipsum dolor sit amet consectetur adipisicing elit. ' +
      'Voluptatem aut cum eum id quos est.';

    const noHyphenate = (word) => [word];

    const style = {
      fontSize: 11,
      lineHeight: 1.5,
      width: 230,
      marginBottom: 10,
      border: '1px solid red',
    };

    const renderTextWrap = (textWrap) =>
      renderToImage(
        <Document>
          <Page size={[260, 160]} style={{ padding: 10 }}>
            <Text style={style} hyphenationCallback={noHyphenate}>
              {paragraph}
            </Text>
            <Text
              style={{ ...style, textWrap }}
              hyphenationCallback={noHyphenate}
            >
              {paragraph}
            </Text>
          </Page>
        </Document>,
      );

    test('should avoid an orphan word with pretty', async () => {
      const image = await renderTextWrap('pretty');

      expect(image).toMatchImageSnapshot();
    });

    test('should balance line lengths with balance', async () => {
      const image = await renderTextWrap('balance');

      expect(image).toMatchImageSnapshot();
    });

    test('should not wrap with nowrap', async () => {
      const image = await renderTextWrap('nowrap');

      expect(image).toMatchImageSnapshot();
    });
  });
});
