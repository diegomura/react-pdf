import { Image } from '@react-pdf/image';

import { Context, RenderOptions } from '../types';

/**
 * Embeds image in the document once per render, no matter how many times it is drawn.
 * Images without key (e.g. Buffer sources) are identified by their data object.
 *
 * @param ctx - Context
 * @param image - Image key and data
 * @param imageCache - Images already embedded in this render
 * @returns Embedded image
 */
const embedImage = (
  ctx: Context,
  image: Pick<Image, 'key' | 'data'>,
  imageCache: RenderOptions['imageCache'],
) => {
  const src = image.data;
  const cacheKey = image.key || src;

  let embeddedImage = imageCache.get(cacheKey);

  if (!embeddedImage) {
    embeddedImage =
      (typeof src === 'string' && ctx._imageRegistry[src]) ||
      ctx.openImage(src);

    if (!embeddedImage.obj) {
      embeddedImage.embed(ctx);
    }

    imageCache.set(cacheKey, embeddedImage);
  }

  return embeddedImage;
};

export default embedImage;
