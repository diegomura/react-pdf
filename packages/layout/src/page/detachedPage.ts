import * as P from '@react-pdf/primitives';

import { SafeNode, SafePageNode } from '../types';

// A throwaway page that measures nodes at a width. It has no height
// constraint, so content can be any length.
const detachedPage = (
  page: SafePageNode,
  width: number,
  children: SafeNode[],
) =>
  ({
    type: P.Page,
    props: { dpi: (page.props as any)?.dpi },
    style: {
      width,
      height: page.style?.height,
      fontSize: page.style?.fontSize,
    },
    box: { width },
    children,
  }) as unknown as SafePageNode;

export default detachedPage;
