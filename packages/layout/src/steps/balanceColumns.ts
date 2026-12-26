import { matchPercent } from '@react-pdf/fns';
import { createPaginator } from '@react-pdf/paginate';
import FontStore from '@react-pdf/font';

import isColumns from '../node/isColumns';
import detachedPage from '../page/detachedPage';
import fromPage from '../paginate/fromPage';
import toFlow from '../paginate/toFlow';
import {
  SafeColumnsNode,
  SafeDocumentNode,
  SafeNode,
  SafePageNode,
  SafeTextNode,
  SafeViewNode,
  YogaInstance,
} from '../types';
import { resolvePageDimensions } from './resolveDimensions';
import resolveFloats from './resolveFloats';
import resolveTextLayout from './resolveTextLayout';

const childrenOf = (node: SafeNode) => (node.children || []) as SafeNode[];

const isPending = (node: SafeNode): node is SafeColumnsNode =>
  isColumns(node) && node.flow === undefined;

const hasPending = (node: SafeNode): boolean =>
  isPending(node) || childrenOf(node).some(hasPending);

const mapPending = (
  node: SafeNode,
  map: (node: SafeColumnsNode) => SafeNode,
): SafeNode => {
  if (isPending(node)) return map(node);
  if (!hasPending(node)) return node;

  const children = childrenOf(node).map((child) => mapPending(child, map));

  return { ...node, children } as SafeNode;
};

const pinWidths = (node: SafeNode): SafeNode => {
  if (isPending(node) || !hasPending(node)) return node;

  return {
    ...node,
    pinnedWidth: node.box!.width,
    children: childrenOf(node).map(pinWidths),
  } as SafeNode;
};

const withContent = (node: SafeColumnsNode, content: SafeNode[][]) =>
  ({
    ...node,
    children: node.children.map((column, index) => ({
      ...column,
      children: content[index] || [],
    })),
  }) as SafeColumnsNode;

const columnWidth = (node: SafeColumnsNode, count: number) => {
  const width = node.box!.width;
  const gap = node.style.columnGap || 0;
  const percent = matchPercent(gap);
  const space = (percent ? percent.percent * width : Number(gap)) * (count - 1);

  return Math.max(0, (width - space) / count);
};

const hasExclusions = (node: SafeNode) =>
  !!(node as SafeTextNode).exclusions?.length;

// In its column, a node keeps the size that it has in the flow: floats can be
// in another column, and a percentage would get another base.
const settle = (node: SafeNode) => {
  const settled = hasExclusions(node)
    ? ({ ...node, exclusions: undefined } as SafeTextNode)
    : node;

  return matchPercent(node.style?.height)
    ? ({
        ...settled,
        style: { ...node.style, height: node.box!.height },
      } as SafeNode)
    : settled;
};

/**
 * Spreads the content of columns, which `resolveColumns` leaves in the first
 * one. Empty columns are enough to know their width. The content is measured
 * with it on its own, because the height of the page would cut it.
 *
 * @param page - Page with resolved styles
 * @param fontStore - Font store
 * @param yoga - Yoga instance
 * @returns Page with balanced columns
 */
export const balancePageColumns = (
  page: SafePageNode,
  fontStore: FontStore,
  yoga: YogaInstance,
): SafePageNode => {
  const root = page as unknown as SafeNode;

  if (!hasPending(root)) return page;

  const resolveSize = (node: SafeNode) =>
    resolvePageDimensions(
      node as unknown as SafePageNode,
      fontStore,
      yoga,
    ) as unknown as SafeNode;

  const measure = ({ style, ...column }: SafeViewNode, width: number) => {
    const { rowGap, alignItems } = style;
    const content = { ...column, style: { rowGap, alignItems } } as SafeNode;
    const detached = balancePageColumns(
      detachedPage(page, width, [content]),
      fontStore,
      yoga,
    ) as unknown as SafeNode;
    const laid = resolveTextLayout(
      resolveFloats(resolveSize(detached)),
      fontStore,
    );
    const isTaller = childrenOf(childrenOf(laid)[0]).some(hasExclusions);
    const [measured] = childrenOf(isTaller ? resolveSize(laid) : laid);

    return childrenOf(measured).map(settle);
  };

  const pending: SafeViewNode[][] = [];
  const empty = mapPending(root, (node) => {
    pending.push(node.children);

    return { ...node, children: [] } as SafeNode;
  });

  const balanced = mapPending(pinWidths(resolveSize(empty)), (node) => {
    const children = pending.shift()!;
    const flow = measure(children[0], columnWidth(node, children.length));
    const filled = { ...node, children };
    const [placed] = createPaginator(
      toFlow([withContent(filled, [flow])]),
    ).next(Infinity);
    const content = placed.children!.map((column) =>
      fromPage(column.children!),
    );

    return { ...withContent(filled, content), flow } as SafeNode;
  });

  // A page takes its height from its box
  return { ...balanced, box: page.box } as unknown as SafePageNode;
};

const balanceColumns = (root: SafeDocumentNode, fontStore: FontStore) => ({
  ...root,
  children: root.children.map((page) =>
    balancePageColumns(page, fontStore, root.yoga),
  ),
});

export default balanceColumns;
