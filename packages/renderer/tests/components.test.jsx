// Note that this file is ran using a separate Vitest configuration
import { describe, expect, it, vi } from 'vitest';
import { render, waitFor, screen } from '@testing-library/react';
import {
  BlobProvider,
  PDFViewer,
  PDFDownloadLink,
  Document,
  Page,
  Text,
} from '@react-pdf/renderer';

const TestDocument = ({ title = 'Default' }) => (
  <Document title={title}>
    <Page>
      <Text>Hello tests</Text>
    </Page>
  </Document>
);

describe('BlobProvider', () => {
  it('calls render function', async () => {
    const renderFunction = vi.fn();

    render(
      <BlobProvider document={<TestDocument />}>{renderFunction}</BlobProvider>,
    );

    await waitFor(() => expect(renderFunction).toBeCalledTimes(3));

    expect(renderFunction).toHaveBeenCalledWith(
      expect.objectContaining({
        blob: expect.anything(),
        url: expect.anything(),
        error: null,
        loading: false,
      }),
    );
  });

  it('renders iframe', async () => {
    const { container } = render(
      <PDFViewer>
        <TestDocument />
      </PDFViewer>,
    );

    await waitFor(() => expect(container.querySelector('iframe')).toBeTruthy());
  });
});

describe('PDFViewer', () => {
  const renderViewer = async (props) => {
    const { container } = render(
      <PDFViewer {...props}>
        <TestDocument />
      </PDFViewer>,
    );

    await waitFor(() =>
      expect(container.querySelector('iframe[src]')).toBeTruthy(),
    );

    return container.querySelector('iframe');
  };

  const getFragment = (iframe) =>
    iframe.getAttribute('src').split('#').slice(1).join('#');

  it('only sets toolbar in the url fragment by default', async () => {
    const iframe = await renderViewer();

    expect(getFragment(iframe)).toBe('toolbar=1');
  });

  it.each([50, '50', 'FitH'])(
    'adds zoom %j to the url fragment',
    async (zoom) => {
      const iframe = await renderViewer({ zoom });

      expect(getFragment(iframe)).toBe(`toolbar=1&zoom=${zoom}`);
      expect(iframe.hasAttribute('zoom')).toBe(false);
    },
  );

  it('combines zoom with a hidden toolbar', async () => {
    const iframe = await renderViewer({ zoom: 50, showToolbar: false });

    expect(getFragment(iframe)).toBe('toolbar=0&zoom=50');
  });
});

describe('PDFDownloadLink', () => {
  it('works', async () => {
    render(<PDFDownloadLink document={<TestDocument />}>test</PDFDownloadLink>);

    const link = await screen.findByText('test');
    expect(link.getAttribute('download')).toBe('document.pdf');
  });
});
