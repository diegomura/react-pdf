import { isNil } from '@react-pdf/fns';
import type { PlacedNode } from '@react-pdf/paginate';

import { getBottomCut, getTopCut } from '../node/splitEdges';
import { SafeNode } from '../types';

const numeric = (value: unknown): number =>
  typeof value === 'number' ? value : 0;

const marginTop = (node: SafeNode) => numeric(node.box?.marginTop);

const marginBottom = (node: SafeNode) => numeric(node.box?.marginBottom);

// A container that starts and ends here keeps its subtree untouched: the yoga
// boxes below it are still valid, and out-of-flow children the engine never
// saw stay where they are.
const isWhole = ({ part, children = [] }: PlacedNode): boolean =>
  part.isFirst && part.isLast && children.every(isWhole);

const rebuild = (placed: PlacedNode): SafeNode[] => {
  const node = placed.data as SafeNode | undefined;

  if (!node) return (placed.children || []).flatMap(rebuild);

  // An absolute rode the stream as a zero-height marker: its box carries
  // page coordinates, not a flow position, and passes through untouched.
  if (node.style?.position === 'absolute') {
    return [{ ...node } as SafeNode];
  }

  const { isFirst, isLast } = placed.part;

  // Placed tops are margin-box tops; the node's border box starts below.
  const lead = isFirst ? marginTop(node) : 0;
  const borderTop = placed.box.top + lead;

  if (!placed.children || isWhole(placed)) {
    return [{ ...node, box: { ...node.box, top: borderTop } } as SafeNode];
  }

  // The engine reports what the fragment occupied, and a fragment that
  // continues occupied the rest of the page — so a split container's
  // background and border run to the page edge for free.
  const trail = isLast ? marginBottom(node) : 0;
  const height = Math.max(0, placed.box.height - lead - trail);

  const topCut = getTopCut(!!placed.clonedEdges);
  const bottomCut = getBottomCut(!!placed.clonedEdges);

  return [
    {
      ...node,
      box: {
        ...node.box,
        top: borderTop,
        height,
        ...(isFirst ? {} : topCut.box),
        ...(isLast ? {} : bottomCut.box),
      },
      style: {
        ...node.style,
        // Pinned so the page relayout keeps the stretch. The final fragment
        // stays unpinned, like legacy's splitNode: its height follows from
        // its children, and it may still grow into the page's free space.
        // Unless its height was set: what's left of it is what counts.
        ...(isLast && isNil(node.style?.height) ? {} : { height }),
        ...(isFirst ? {} : topCut.style),
        ...(isLast ? {} : bottomCut.style),
      },
      ...(isFirst ? {} : { props: { ...node.props, bookmark: null } }),
      children: placed.children.flatMap(rebuild),
    } as SafeNode,
  ];
};

const fromPage = (placed: PlacedNode[]): SafeNode[] => placed.flatMap(rebuild);

export default fromPage;
