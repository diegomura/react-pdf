import { SafeNode } from '../types';
import clonesEdges from './clonesEdges';
import getVerticalEdges from './getVerticalEdges';
import { getBottomCut, getTopCut } from './splitEdges';

// Cut a childless box `height` into its content, yielding the part above the
// cut and the remainder. Heights are pinned in style as well as box so the
// page relayout keeps the cut instead of restoring the unsplit size.
const splitBox = (node: SafeNode, height: number): [SafeNode, SafeNode] => {
  const cloned = clonesEdges(node);
  const { top, bottom } = getVerticalEdges(node);

  const topCut = getTopCut(cloned);
  const bottomCut = getBottomCut(cloned);

  const nextHeight =
    (node.box?.height || 0) - height + (cloned ? top + bottom : 0);

  const current = {
    ...node,
    box: { ...node.box, height, ...bottomCut.box },
    style: { ...node.style, height, ...bottomCut.style },
    wasSplit: true,
  } as SafeNode;

  const next = {
    ...node,
    box: { ...node.box, top: 0, height: nextHeight, ...topCut.box },
    style: { ...node.style, height: nextHeight, ...topCut.style },
    wasSplit: true,
  } as SafeNode;

  return [current, next];
};

export default splitBox;
