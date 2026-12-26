import * as P from '@react-pdf/primitives';
import { castArray, omit } from '@react-pdf/fns';

import isColumns from './isColumns';
import isDynamic from './isDynamic';
import hasDynamic from './hasDynamic';
import { DynamicPageProps, SafeNode, SafeViewNode } from '../types';

// Rendered content has another size, so columns next to it or around it get
// spread again.
const gatherColumns = (node: SafeNode): SafeNode => {
  const rest = omit('pinnedWidth', node) as SafeViewNode;

  if (isColumns(node) && node.flow) {
    const flow = (node.flow as SafeNode[]).map(gatherColumns);

    return {
      ...rest,
      flow: undefined,
      children: node.children.map((column, index) => ({
        ...column,
        children: index === 0 ? flow : [],
      })),
    } as SafeNode;
  }

  if (!node.children) return node;

  const children = (node.children as SafeNode[]).map(gatherColumns);

  return { ...rest, children } as SafeNode;
};

// Call render props recursively, splicing their output in as children. The
// render prop is dropped from the result so downstream passes treat the
// subtree as static content. Render props arrive pre-wrapped by the
// reconciler host config, so they return instances, not React elements.
const renderNode = (props: DynamicPageProps, node: SafeNode): SafeNode => {
  if (!isDynamic(node)) {
    const children = (node.children || []).map((child) =>
      renderNode(props, child),
    );

    // A text holding dynamic texts was measured before they rendered
    if (node.type === P.Text && hasDynamic(node)) {
      return {
        ...node,
        box: { ...node.box, height: 0 },
        lines: null,
        children,
      } as SafeNode;
    }

    return { ...node, children } as SafeNode;
  }

  const children = castArray((node.props as any).render(props))
    .filter(Boolean)
    .map((child) => renderNode(props, child as SafeNode));

  // Dynamic text remeasures from scratch
  const box = node.type === P.Text ? { ...node.box, height: 0 } : node.box;

  return {
    ...node,
    box,
    lines: null,
    props: omit('render', node.props),
    children,
  } as SafeNode;
};

const renderDynamic = (props: DynamicPageProps, node: SafeNode): SafeNode =>
  renderNode(props, hasDynamic(node) ? gatherColumns(node) : node);

export default renderDynamic;
