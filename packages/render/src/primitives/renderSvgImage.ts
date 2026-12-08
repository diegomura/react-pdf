import { SafeImageNode, SafeLinkNode } from '@react-pdf/layout';

import { Context } from '../types';
import { setLinkRect } from '../operations/setLink';

const renderImage = (
  ctx: Context,
  node: SafeImageNode,
  link?: SafeLinkNode,
) => {
  if (!node.box) return;
  if (!node.image?.data) return;

  const { x = 0, y = 0 } = node.props;
  const { width, height, opacity } = node.style;
  const paddingTop = node.box.paddingLeft || 0;
  const paddingLeft = node.box.paddingLeft || 0;

  if (width === 0 || height === 0) {
    console.warn(
      `Image with src '${
        (node.props as any).href
      }' skipped due to invalid dimensions`,
    );
    return;
  }

  if (typeof width === 'string' || typeof height === 'string') {
    console.warn(
      `Image with src '${
        (node.props as any).href
      }' skipped due to percentage width or height`,
    );
    return;
  }

  ctx.save();

  ctx
    .fillOpacity(opacity || 1)
    .image(node.image.data, x + paddingLeft, y + paddingTop, {
      width,
      height,
    });

  if (link) {
    const image = node.image;
    const w =
      width ?? (height ? (height * image.width) / image.height : image.width);
    const h =
      height ?? (width ? (width * image.height) / image.width : image.height);
    if (w > 0 && h > 0) {
      setLinkRect(ctx, link, {
        left: x + paddingLeft,
        top: y + paddingTop,
        width: w,
        height: h,
      });
    }
  }

  ctx.restore();
};

export default renderImage;
