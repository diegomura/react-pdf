import { SafeNode } from '../types';

/**
 * Get the height of node's borders and paddings, above and below its content
 *
 * @param node
 * @returns Top and bottom edges
 */
const getVerticalEdges = ({ box }: SafeNode) => ({
  top: (box?.borderTopWidth || 0) + (box?.paddingTop || 0),
  bottom: (box?.borderBottomWidth || 0) + (box?.paddingBottom || 0),
});

export default getVerticalEdges;
