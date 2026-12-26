import * as P from '@react-pdf/primitives';
import { SafeStyle } from '@react-pdf/stylesheet';

import isColumns from '../node/isColumns';
import isDynamic from '../node/isDynamic';
import { isContent, isProbe } from '../page/template';
import {
  SafeColumnsNode,
  SafeDocumentNode,
  SafeNode,
  SafePageNode,
} from '../types';

const childrenOf = (node: SafeNode) => (node.children || []) as SafeNode[];

// A float gets its place between its siblings, so it stays with them.
const isAbsolute = ({ style }: SafeNode) =>
  style?.position === 'absolute' && (style.float ?? 'none') === 'none';

const countOf = (node: SafeNode) =>
  node.type === P.View ? Math.floor(node.style?.columnCount || 1) : 1;

export const hasColumns = (node: SafeNode): boolean =>
  countOf(node) > 1 || childrenOf(node).some(hasColumns);

// The content of a page around which its `layout` puts columns gets its width
// from there, so it can't move into them.
const holdsPage = (node: SafeNode): boolean =>
  isContent(node) || isProbe(node) || childrenOf(node).some(holdsPage);

const columnsOf = (
  { columnGap, rowGap, alignItems }: SafeStyle,
  count: number,
  content: SafeNode[],
) =>
  ({
    type: P.View,
    isColumns: true,
    props: {},
    style: {
      flexDirection: 'row',
      flexShrink: 0,
      alignItems: 'flex-start',
      alignSelf: 'stretch',
      columnGap,
    },
    children: Array.from({ length: count }, (_, index) => ({
      type: P.View,
      props: {},
      style: { flexGrow: 1, flexShrink: 1, flexBasis: 0, rowGap, alignItems },
      children: index === 0 ? content : [],
    })),
  }) as unknown as SafeColumnsNode;

/**
 * Puts the content of a view with `columnCount` into the first of its columns.
 *
 * @param node - Node with resolved styles
 * @returns Node with columns
 */
const resolveNodeColumns = (node: SafeNode): SafeNode => {
  if (!node.children) return node;

  const children = childrenOf(node).map(resolveNodeColumns);
  const content = children.filter((child) => !isAbsolute(child));
  const count = countOf(node);

  if (
    count < 2 ||
    content.length === 0 ||
    isDynamic(node) ||
    content.some((child) => isColumns(child) || holdsPage(child))
  ) {
    return { ...node, children } as SafeNode;
  }

  const start = children.indexOf(content[0]);

  return {
    ...node,
    style: { ...node.style, flexDirection: 'column', flexWrap: 'nowrap' },
    children: [
      ...children.slice(0, start),
      columnsOf(node.style, count, content),
      ...children.slice(start).filter(isAbsolute),
    ],
  } as SafeNode;
};

export const resolvePageColumns = (page: SafePageNode) => {
  const node = page as unknown as SafeNode;

  return hasColumns(node)
    ? (resolveNodeColumns(node) as unknown as SafePageNode)
    : page;
};

const resolveColumns = (root: SafeDocumentNode): SafeDocumentNode => ({
  ...root,
  children: root.children.map(resolvePageColumns),
});

export default resolveColumns;
