import lineIndexAtHeight from './lineIndexAtHeight';
import heightAtLineIndex from './heightAtLineIndex';
import hasDynamic from '../node/hasDynamic';
import { SafeNode, SafeTextNode } from '../types';

const getLineBreak = (node: SafeTextNode, height: number) => {
  const top = node.box?.top || 0;
  const widows = node.props.widows || 2;
  const orphans = node.props.orphans || 2;
  const linesQuantity = node.lines.length;
  const slicedLine = lineIndexAtHeight(node, height - top);

  if (slicedLine === 0) {
    return 0;
  }

  if (linesQuantity < orphans) {
    return linesQuantity;
  }

  if (slicedLine < orphans || linesQuantity < orphans + widows) {
    return 0;
  }

  if (linesQuantity === orphans + widows) {
    return orphans;
  }

  if (linesQuantity - slicedLine < widows) {
    return linesQuantity - widows;
  }

  return slicedLine;
};

const hasBookmark = (node: SafeNode): boolean =>
  (node.children || []).some(
    (child) =>
      (child.props && 'bookmark' in child.props && !!child.props.bookmark) ||
      hasBookmark(child),
  );

// Also receives contentArea in case it's needed
const splitText = (node: SafeTextNode, height: number) => {
  const slicedLineIndex = getLineBreak(node, height);
  const currentHeight = heightAtLineIndex(node, slicedLineIndex);
  const nextHeight = node.box.height - currentHeight;

  const current: SafeTextNode = Object.assign({}, node, {
    box: {
      ...node.box,
      height: currentHeight,
      borderBottomWidth: 0,
    },
    style: {
      ...node.style,
      marginBottom: 0,
      paddingBottom: 0,
      borderBottomWidth: 0,
      borderBottomLeftRadius: 0,
      borderBottomRightRadius: 0,
    },
    lines: node.lines.slice(0, slicedLineIndex),
    exclusions: undefined,
    wasSplit: true,
  });

  // The lines are already laid out, so the next pages don't need the nested
  // texts, except to render them again or to add their bookmarks
  const nextChildren =
    hasDynamic(node) || hasBookmark(node) ? node.children : [];

  const next: SafeTextNode = Object.assign({}, node, {
    box: {
      ...node.box,
      top: 0,
      height: nextHeight,
      borderTopWidth: 0,
    },
    style: {
      ...node.style,
      marginTop: 0,
      paddingTop: 0,
      borderTopWidth: 0,
      borderTopLeftRadius: 0,
      borderTopRightRadius: 0,
    },
    children: nextChildren,
    lines: node.lines.slice(slicedLineIndex),
    exclusions: undefined,
    wasSplit: true,
  });

  return [current, next];
};

export default splitText;
