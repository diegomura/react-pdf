import { isNil } from '@react-pdf/fns';

import { SafeNode } from '../types';
import getVerticalEdges from './getVerticalEdges';
import { getTopCut } from './splitEdges';

/**
 * Stops cloning node's edges. The ones that other pages show already are cut
 *
 * @param node
 * @returns Node with sliced edges
 */
const withoutClonedEdges = (node: SafeNode): SafeNode => {
  const style = { ...node.style, boxDecorationBreak: 'slice' };

  if (!('isContinuation' in node)) return Object.assign({}, node, { style });

  const topCut = getTopCut(false);
  const { top } = getVerticalEdges(node);
  const height = Math.max(0, (node.box?.height || 0) - top);

  return Object.assign({}, node, {
    box: { ...node.box, ...topCut.box },
    style: {
      ...style,
      ...topCut.style,
      ...(isNil(node.style?.height) ? {} : { height }),
    },
  });
};

export default withoutClonedEdges;
