import { isNil } from '@react-pdf/fns';
import { Image } from '@react-pdf/image';

import embedImage from './embedImage';
import resolveObjectFit from '../utils/resolveObjectFit';
import { Context, RenderOptions } from '../types';

type DrawImageOptions = {
  x: number;
  y: number;
  width: number;
  height: number;
  image: Image;
  opacity?: number;
  objectFit?: string;
  objectPositionX?: number | string;
  objectPositionY?: number | string;
  imageCache?: RenderOptions['imageCache'];
};

const drawImage = (ctx: Context, options: DrawImageOptions) => {
  const {
    x,
    y,
    width: containerWidth,
    height: containerHeight,
    image,
    opacity,
    objectFit,
    objectPositionX,
    objectPositionY,
    imageCache = new Map(),
  } = options;

  const { width, height, xOffset, yOffset } = resolveObjectFit(
    objectFit,
    containerWidth,
    containerHeight,
    image.width,
    image.height,
    objectPositionX,
    objectPositionY,
  );

  if (!image.data) return;

  if (width === 0 || height === 0) return;

  const embeddedImage = embedImage(ctx, image, imageCache);

  const imageOpacity = isNil(opacity) ? 1 : opacity;

  ctx
    .fillOpacity(imageOpacity)
    .image(embeddedImage, x + xOffset, y + yOffset, { width, height });
};

export default drawImage;
