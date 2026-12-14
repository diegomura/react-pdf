import { describe, expect, test } from 'vitest';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

import { Document, Page, renderToBuffer, renderToString } from '../src/node';

const encode = (text) => new TextEncoder().encode(text);

const getAttachments = async (props) => {
  const buffer = await renderToBuffer(
    <Document {...props}>
      <Page />
    </Document>,
  );
  const document = await getDocument({
    data: new Uint8Array(buffer),
    password: props.userPassword,
    verbosity: 0,
  }).promise;

  try {
    const attachments = (await document.getAttachments()) ?? {};

    return Object.fromEntries(
      Object.entries(attachments).map(([name, { content, description }]) => [
        name,
        { content: new TextDecoder().decode(content), description },
      ]),
    );
  } finally {
    await document.destroy();
  }
};

describe('attachments', () => {
  test.each([
    ['Uint8Array', encode('Hello')],
    ['ArrayBuffer', encode('Hello').buffer],
    ['data URI', `data:text/plain;base64,${btoa('Hello')}`],
  ])('should embed %s sources', async (_, src) => {
    const attachments = await getAttachments({
      attachments: [{ src, name: 'hello.txt' }],
    });

    expect(attachments).toMatchObject({ 'hello.txt': { content: 'Hello' } });
  });

  test.each([{}, { userPassword: 'secret' }])(
    'should embed every attachment with its name and description for %j',
    async (props) => {
      const attachments = await getAttachments({
        ...props,
        attachments: [
          { src: encode('First'), name: 'first.txt', description: 'One' },
          { src: encode('Second'), name: 'second.txt', description: 'Two' },
        ],
      });

      expect(attachments).toEqual({
        'first.txt': { content: 'First', description: 'One' },
        'second.txt': { content: 'Second', description: 'Two' },
      });
    },
  );

  test('should not list hidden attachments', async () => {
    const attachments = await getAttachments({
      attachments: [
        { src: encode('Visible'), name: 'visible.txt' },
        { src: encode('Hidden'), name: 'hidden.txt', hidden: true },
      ],
    });

    expect(Object.keys(attachments)).toEqual(['visible.txt']);
  });

  test('should write the attachment type and relationship', async () => {
    const document = await renderToString(
      <Document
        attachments={[
          {
            src: encode('<Invoice />'),
            name: 'invoice.xml',
            type: 'text/xml',
            relationship: 'Alternative',
          },
        ]}
      >
        <Page />
      </Document>,
    );

    expect(document).toContain('/Subtype /text#2Fxml');
    expect(document).toContain('/AFRelationship /Alternative');
    expect(document).toMatch(/\/AF \[\d+ 0 R\]/);
  });

  test('should not mutate the attachments', async () => {
    const attachment = { src: encode('Hello'), name: 'hello.txt' };

    await getAttachments({ attachments: [attachment] });

    expect(attachment).toEqual({ src: encode('Hello'), name: 'hello.txt' });
  });
});
