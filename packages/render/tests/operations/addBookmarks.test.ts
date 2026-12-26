import { describe, expect, test } from 'vitest';

import * as P from '@react-pdf/primitives';
import { SafeDocumentNode } from '@react-pdf/layout';

import createCTX from '../ctx';
import addBookmarks from '../../src/operations/addBookmarks';

describe('operations addBookmarks', () => {
  test.each([
    { position: { top: 0, left: 0 }, top: 0, left: 0 },
    { position: { left: 0 }, top: 80, left: 0 },
    { position: { top: 0 }, top: 0, left: 40 },
    { position: {}, top: 80, left: 40 },
    { position: { top: 60, left: 30 }, top: 60, left: 30 },
  ])(
    'should respect the bookmark position $position',
    ({ position, top, left }) => {
      const ctx = createCTX();
      const node = {
        type: P.View,
        props: { bookmark: { title: 'Section', ...position } },
        box: { top: 80, left: 40 },
      };
      const doc = {
        type: P.Document,
        children: [{ type: P.Page, props: {}, box: {}, children: [node] }],
      } as SafeDocumentNode;

      addBookmarks(ctx, doc);

      expect(ctx.outline.addItem).toHaveBeenCalledWith(
        'Section',
        expect.objectContaining({ top, left }),
      );
    },
  );
});
