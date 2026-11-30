import { describe, expect, test } from 'vitest';

import {
  Circle,
  Document,
  Page,
  Rect,
  Svg,
  Text,
  View,
} from '@react-pdf/renderer';
import renderToImage from './renderComponent';

const PageLayout = ({ children, pageNumber }) => (
  <>
    <View
      style={{
        height: 40,
        backgroundColor: pageNumber === 1 ? '#facc15' : '#fde68a',
      }}
    />
    <View style={{ flexDirection: 'row', flexGrow: 1 }}>
      <View style={{ width: 120, backgroundColor: '#bae6fd' }} />
      <View style={{ flexGrow: 1, flexShrink: 1 }}>{children}</View>
    </View>
    <View
      style={{
        height: 30,
        backgroundColor: '#e5e7eb',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text
        render={({ pageNumber: n, totalPages }) => `${n} / ${totalPages}`}
      />
    </View>
  </>
);

const blocks = Array.from({ length: 10 }, (_, index) => (
  <View
    key={index}
    style={{
      height: 180,
      margin: 10,
      backgroundColor: index % 2 ? '#bbf7d0' : '#fecaca',
    }}
  />
));

const LayoutDocument = () => (
  <Document>
    <Page size="A4" layout={PageLayout}>
      {blocks}
    </Page>
  </Document>
);

// The shapes sit away from the origin and use a percent, so they only show
// where they should once the viewBox and the props are pre-processed.
const Mark = () => (
  <Svg viewBox="0 0 400 100" style={{ width: 120 }}>
    <Circle cx="100" cy="50" r="40" fill="#3b82f6" />
    <Rect x="50%" y="25" width="150" height="50" fill="#ef4444" />
  </Svg>
);

const MarkLayout = ({ children }) => (
  <>
    <View style={{ padding: 10, backgroundColor: '#e5e7eb' }}>
      <Mark />
    </View>
    {children}
  </>
);

const SvgLayoutDocument = () => (
  <Document>
    <Page size={[200, 160]} layout={MarkLayout}>
      <View style={{ height: 150, margin: 10, backgroundColor: '#bbf7d0' }} />
      <View style={{ marginLeft: 10 }} render={() => <Mark />} />
    </Page>
  </Document>
);

describe('page layout', () => {
  test('should match snapshot', async () => {
    const image = await renderToImage(<LayoutDocument />);

    expect(image).toMatchImageSnapshot();
  });

  test('should draw svgs from the layout and from render props', async () => {
    const image = await renderToImage(<SvgLayoutDocument />);

    expect(image).toMatchImageSnapshot();
  });
});
