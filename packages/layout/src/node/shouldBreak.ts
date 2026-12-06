import { SafeNode } from '../types';
import getWrap from './getWrap';
import isFixed from './isFixed';

const getBreak = (node: SafeNode) =>
  'break' in node.props ? node.props.break : false;

const getMinPresenceAhead = (node: SafeNode) =>
  'minPresenceAhead' in node.props ? node.props.minPresenceAhead : 0;

const getFurthestEnd = (elements: SafeNode[]) => {
  if (elements.length === 0) return null;
  return Math.max(...elements.map((node) => node.box.top + node.box.height));
};

const getEndOfMinPresenceAhead = (child: SafeNode) => {
  const end = child.box.top + child.box.height;
  const minPresenceAhead = getMinPresenceAhead(child);

  // The bottom margin only counts when presence is requested after it.
  // A node that fits should not move just because its margin crosses the page end
  if (!minPresenceAhead) return end;

  return end + child.box.marginBottom + minPresenceAhead;
};

const getEndOfPresence = (child: SafeNode, futureElements: SafeNode[]) => {
  const afterMinPresenceAhead = getEndOfMinPresenceAhead(child);
  const nonFixedFuture = futureElements.filter((node) => !isFixed(node));
  const endOfFurthestFutureElement = getFurthestEnd(nonFixedFuture);

  // When there are no future non-fixed siblings, use only minPresenceAhead
  if (endOfFurthestFutureElement === null) return afterMinPresenceAhead;

  return Math.min(afterMinPresenceAhead, endOfFurthestFutureElement);
};

const shouldBreak = (
  child: SafeNode,
  futureElements: SafeNode[],
  height: number,
  previousElements: SafeNode[],
) => {
  if (isFixed(child)) return false;

  const shouldSplit = height < child.box.top + child.box.height;
  const canWrap = getWrap(child);

  // Calculate the y coordinate where the desired presence of the child ends
  const endOfPresence = getEndOfPresence(child, futureElements);

  // If the child is already at the top of the page, breaking won't improve its presence
  // (as long as react-pdf does not support breaking into differently sized containers)
  const breakingImprovesPresence =
    previousElements.filter((node: SafeNode) => !isFixed(node)).length > 0;

  return (
    getBreak(child) ||
    (shouldSplit && !canWrap) ||
    (!shouldSplit && endOfPresence > height && breakingImprovesPresence)
  );
};

export default shouldBreak;
