import renderDynamic from '../node/renderDynamic';
import detachedPage from '../page/detachedPage';
import relayoutPage from '../steps/relayoutPage';
import { SafeNode, SafePageNode } from '../types';
import { PageCtx } from './types';

const numeric = (value: unknown): number =>
  typeof value === 'number' ? value : 0;

// Re-render a dynamic subtree and measure it at the width the first pass
// gave it. A throwaway page runs it through the standard style and yoga
// steps.
const measure = (
  node: SafeNode,
  ctx: PageCtx,
  pageNumber: number,
): SafeNode => {
  const { page } = ctx;
  const rendered = renderDynamic(ctx.props(pageNumber), node);

  const width =
    (node.box?.width || page.box?.width || 0) +
    numeric(node.box?.marginLeft) +
    numeric(node.box?.marginRight);

  const laid = relayoutPage(
    detachedPage(page, width, [rendered]) as any,
    ctx.fontStore,
    ctx.yoga,
  ) as SafePageNode;
  const measured = laid.children![0] as SafeNode;

  return { ...measured, box: { ...measured.box, top: 0 } } as SafeNode;
};

export default measure;
