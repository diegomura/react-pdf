import { SafeNode } from '../types';

/**
 * Checks if node places its children side by side
 *
 * @param node
 * @returns Is node a row?
 */
const isRow = (node: SafeNode) => {
  const direction = node.style?.flexDirection;
  return direction === 'row' || direction === 'row-reverse';
};

export default isRow;
