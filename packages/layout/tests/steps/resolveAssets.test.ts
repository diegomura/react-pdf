import { expect, test } from 'vitest';
import FontStore from '@react-pdf/font';

import resolveAssets from '../../src/steps/resolveAssets';
import { SafeCanvasNode, SafeDocumentNode } from '../../src/types';

test('resolves the first font family and weight for a canvas', async () => {
  const canvas = {
    type: 'CANVAS',
    style: { fontFamily: ['Helvetica', 'Courier'], fontWeight: 700 },
    props: {},
  } as SafeCanvasNode;
  const root = {
    type: 'DOCUMENT',
    children: [{ type: 'PAGE', children: [canvas] }],
  } as SafeDocumentNode;

  await resolveAssets(root, new FontStore());

  expect(canvas.font?.fullName).toBe('Helvetica-Bold');
});
