import { isNil } from '@react-pdf/fns';

import { SafeNode } from '../types';
import clonesEdges from './clonesEdges';
import getVerticalEdges from './getVerticalEdges';
import { getBottomCut, getTopCut } from './splitEdges';

const getTop = (node: SafeNode) => node.box?.top || 0;

const hasFixedHeight = (node: SafeNode) => !isNil(node.style?.height);

const splitNode = (node: SafeNode, height: number) => {
  if (!node) return [null, null];

  const cloned = clonesEdges(node);
  const { top, bottom } = getVerticalEdges(node);
  const currentHeight = height - getTop(node);

  const current: SafeNode = Object.assign({}, node, {
    box: {
      ...node.box,
      ...(cloned ? {} : { borderBottomWidth: 0 }),
    },
    style: {
      ...node.style,
      ...getBottomCut(cloned).style,
    },
  });

  current.style.height = currentHeight;

  const nextHeight = hasFixedHeight(node)
    ? node.box.height - currentHeight + (cloned ? top + bottom : 0)
    : null;

  const next: SafeNode = Object.assign({}, node, {
    box: {
      ...node.box,
      top: 0,
      ...(cloned ? {} : { borderTopWidth: 0 }),
    },
    style: {
      ...node.style,
      ...getTopCut(cloned).style,
    },
    props: {
      ...node.props,
      bookmark: null,
    },
    ...(cloned ? { isContinuation: true } : {}),
  });

  if (nextHeight) {
    next.style.height = nextHeight;
  }

  return [current, next];
};

export default splitNode;
