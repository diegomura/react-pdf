import { SafeNode } from '../types';

/**
 * Checks if node repeats its padding and borders on every page it spans
 *
 * @param node
 * @returns Whether edges are cloned
 */
const clonesEdges = (node: SafeNode) =>
  node.style?.boxDecorationBreak === 'clone';

export default clonesEdges;
