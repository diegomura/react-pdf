import { SafeCanvasNode } from '@react-pdf/layout';
import { Context } from '../types';

const availableMethods = [
  'dash',
  'clip',
  'save',
  'path',
  'fill',
  'font',
  'text',
  'rect',
  'scale',
  'moveTo',
  'lineTo',
  'stroke',
  'rotate',
  'circle',
  'lineCap',
  'opacity',
  'ellipse',
  'polygon',
  'restore',
  'lineJoin',
  'fontSize',
  'fillColor',
  'lineWidth',
  'translate',
  'miterLimit',
  'strokeColor',
  'fillOpacity',
  'roundedRect',
  'fillAndStroke',
  'strokeOpacity',
  'bezierCurveTo',
  'quadraticCurveTo',
  'linearGradient',
  'radialGradient',
  'closePath',
  'transform',
];

// Gradients are returned so stops can be added before passing them to fill
const gradientMethods = ['linearGradient', 'radialGradient'];

const painter = (ctx: Context, font?: SafeCanvasNode['font']) => {
  let defaultFont: string | SafeCanvasNode['font'] =
    font?.type === 'STANDARD' ? font.fullName : (font ?? 'Helvetica');

  const p = availableMethods.reduce(
    (acc, prop) => ({
      ...acc,
      [prop]: (...args: any) => {
        // Only select a font when drawing text, and respect explicit font calls.
        if (prop === 'font') defaultFont = undefined;
        if (prop === 'text' && defaultFont) {
          ctx.font(defaultFont);
          defaultFont = undefined;
        }

        // @ts-expect-error ctx[prop] is a function
        const result = ctx[prop](...args);
        return gradientMethods.includes(prop) ? result : p;
      },
    }),
    {},
  );

  return p;
};

const renderCanvas = (ctx: Context, node: SafeCanvasNode) => {
  if (!node.box) return;

  const { top, left, width, height } = node.box;

  const paddingTop = node.box.paddingTop || 0;
  const paddingLeft = node.box.paddingLeft || 0;
  const paddingRight = node.box.paddingRight || 0;
  const paddingBottom = node.box.paddingBottom || 0;

  const availableWidth = width - paddingLeft - paddingRight;
  const availableHeight = height - paddingTop - paddingBottom;

  if (!availableWidth || !availableHeight) {
    console.warn(
      'Canvas element has null width or height. Please provide valid values via the `style` prop in order to correctly render it.',
    );
  }

  ctx.save().translate(left + paddingLeft, top + paddingTop);

  if (node.props.paint) {
    node.props.paint(painter(ctx, node.font), availableWidth, availableHeight);
  }

  ctx.restore();
};

export default renderCanvas;
