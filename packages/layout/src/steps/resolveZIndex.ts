import * as P from '@react-pdf/primitives';

import { SafeDocumentNode, SafeNode } from '../types';

const getZIndex = (node: SafeNode) => node.style.zIndex || 0;

const shouldSort = (node: SafeNode) =>
  node.type !== P.Document && node.type !== P.Svg;

// Children are painted in order, so the highest zIndex has to come last
const sortZIndex = (a: SafeNode, b: SafeNode) => getZIndex(a) - getZIndex(b);

/**
 * Sort children by zIndex value
 *
 * @param node
 * @returns Node
 */
const resolveNodeZIndex = <T extends SafeNode>(node: T): T => {
  if (!node.children) return node;

  const sortedChildren = shouldSort(node)
    ? node.children.sort(sortZIndex)
    : node.children;

  const children = sortedChildren.map(resolveNodeZIndex);

  return Object.assign({}, node, { children });
};

/**
 * Sort children by zIndex value
 *
 * @param node
 * @returns Node
 */
const resolveZIndex = (root: SafeDocumentNode) => resolveNodeZIndex(root);

export default resolveZIndex;
