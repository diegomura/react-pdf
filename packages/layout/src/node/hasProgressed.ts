import { SafeNode } from '../types';
import hasDynamic from './hasDynamic';
import isFixed from './isFixed';

const getFlowChildren = (node: SafeNode): SafeNode[] =>
  ((node.children || []) as SafeNode[]).filter((child) => !isFixed(child));

const getProp = (node: SafeNode, name: string) => node.props?.[name];

/**
 * Checks if the content left for the next page is any smaller than the content
 * it was split from. If it isn't, splitting it again would never end.
 * Dynamic nodes always count as progress, since they can render something else
 * on each page.
 *
 * @param node - Node before the split
 * @param next - Remaining part of the node
 * @returns Whether there is less content left
 */
const hasProgressed = (node: SafeNode, next: SafeNode): boolean => {
  const children = getFlowChildren(node);
  const nextChildren = getFlowChildren(next);

  return (
    children.length !== nextChildren.length ||
    children.some((child, i) => {
      const nextChild = nextChildren[i];

      return (
        nextChild.box?.top < child.box?.top ||
        nextChild.box?.height < child.box?.height ||
        getProp(nextChild, 'break') !== getProp(child, 'break') ||
        getProp(nextChild, 'wrap') !== getProp(child, 'wrap') ||
        hasDynamic(child) ||
        hasProgressed(child, nextChild)
      );
    })
  );
};

export default hasProgressed;
