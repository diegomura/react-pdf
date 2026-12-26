import { expect, test } from 'vitest';

import { Document, Page, Text, View } from '@react-pdf/renderer';
import renderToImage from './renderComponent';

const text =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. ';

const Heading = ({ children }) => (
  <Text style={{ fontSize: 13, marginBottom: 4 }} minPresenceAhead={30}>
    {children}
  </Text>
);

const Paragraph = ({ repeat = 1 }) => (
  <Text style={{ fontSize: 9, marginBottom: 6, textAlign: 'justify' }}>
    {text.repeat(repeat)}
  </Text>
);

test('a block with columns continues on the next page and ends balanced', async () => {
  const image = await renderToImage(
    <Document>
      <Page size={[400, 300]} style={{ padding: 20 }}>
        <Text style={{ fontSize: 18, marginBottom: 8 }}>Two columns</Text>

        <View
          style={{
            columnCount: 2,
            columnGap: 16,
            padding: 8,
            marginBottom: 10,
            backgroundColor: '#eef3fb',
          }}
        >
          <Heading>First</Heading>
          <Paragraph repeat={2} />
          <Paragraph />
          <Heading>Second</Heading>
          <Paragraph />
          <View
            wrap={false}
            style={{ padding: 6, marginBottom: 6, backgroundColor: '#f7d9c4' }}
          >
            <Text style={{ fontSize: 9 }}>
              This box does not break: it goes to the next column.
            </Text>
          </View>
          <Paragraph repeat={2} />
          <Text
            style={{ fontSize: 9 }}
            render={({ pageNumber }) => `The text ends on page ${pageNumber}.`}
          />
        </View>

        <Text style={{ fontSize: 18, marginBottom: 8 }}>Three columns</Text>

        <View style={{ columnCount: 3, columnGap: 10 }}>
          <Paragraph />
        </View>
      </Page>
    </Document>,
  );

  expect(image).toMatchImageSnapshot();
});
