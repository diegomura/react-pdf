import lineIndexAtHeight from './lineIndexAtHeight';
import heightAtLineIndex from './heightAtLineIndex';
import clonesEdges from '../node/clonesEdges';
import getVerticalEdges from '../node/getVerticalEdges';
import { getBottomCut, getTopCut } from '../node/splitEdges';
import { SafeTextNode } from '../types';

const getLineBreak = (
  node: SafeTextNode,
  height: number,
  breakAnywhere: boolean,
) => {
  const top = node.box?.top || 0;
  const widows = node.props.widows || 2;
  const orphans = node.props.orphans || 2;
  const linesQuantity = node.lines.length;
  const slicedLine = lineIndexAtHeight(node, height - top);

  if (slicedLine === 0 || breakAnywhere) {
    return slicedLine;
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

// Also receives contentArea in case it's needed
const splitText = (
  node: SafeTextNode,
  height: number,
  breakAnywhere = false,
) => {
  const cloned = clonesEdges(node);
  const { top, bottom } = getVerticalEdges(node);
  const edges = cloned ? top + bottom : 0;

  const topCut = getTopCut(cloned);
  const bottomCut = getBottomCut(cloned);

  const slicedLineIndex = getLineBreak(node, height - edges, breakAnywhere);
  const linesHeight = heightAtLineIndex(node, slicedLineIndex);
  const currentHeight = linesHeight + edges;
  const nextHeight = node.box.height - linesHeight;

  const current: SafeTextNode = Object.assign({}, node, {
    box: {
      ...node.box,
      height: currentHeight,
      ...(cloned ? {} : { borderBottomWidth: 0 }),
    },
    style: { ...node.style, ...bottomCut.style },
    lines: node.lines.slice(0, slicedLineIndex),
    exclusions: undefined,
    wasSplit: true,
  });

  const next: SafeTextNode = Object.assign({}, node, {
    box: {
      ...node.box,
      top: 0,
      height: nextHeight,
      ...(cloned ? {} : { borderTopWidth: 0 }),
    },
    style: { ...node.style, ...topCut.style },
    lines: node.lines.slice(slicedLineIndex),
    exclusions: undefined,
    wasSplit: true,
    ...(cloned ? { isContinuation: true } : {}),
  });

  return [current, next];
};

export default splitText;
