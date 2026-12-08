import * as P from '@react-pdf/primitives';
import { Box, SafeLinkNode, SafeNode } from '@react-pdf/layout';
import { Context } from '../types';
import resolveHitSlop from '../utils/resolveHitSlop';
import encodeUri from '../utils/encodeUri';

type LinkBox = Pick<Box, 'left' | 'top' | 'width' | 'height'>;

export const setLinkRect = (ctx: Context, node: SafeLinkNode, box: LinkBox) => {
  const { src, href, hitSlop } = node.props;
  const target = typeof src === 'string' ? src : href;
  if (typeof target !== 'string' || !target) return;

  const isId = /^#.+/.test(target);
  const method = isId ? 'goTo' : 'link';
  const value = isId ? target.slice(1) : encodeUri(target);
  const { top, left, width, height } = box;
  const slop = resolveHitSlop(hitSlop);

  ctx[method](
    left - slop.left,
    top - slop.top,
    width + slop.left + slop.right,
    height + slop.top + slop.bottom,
    value,
  );
};

const setLink = (ctx: Context, node: SafeNode) => {
  if (node.type === P.Link && node.box) setLinkRect(ctx, node, node.box);
};

export default setLink;
