import { SafeTextNode, SafeTspanNode } from '@react-pdf/layout';
import { Run } from '@react-pdf/textkit';

import { Context } from '../types';
import renderGlyphs from './renderGlyphs';

const renderRun = (ctx: Context, run: Run) => {
  if (!run.glyphs) return;
  if (!run.positions) return;

  const runAdvanceWidth = run.xAdvance;
  const font = run.attributes.font?.[0];
  const { fontSize, color } = run.attributes;

  if (color) ctx.fillColor(color);

  if (font) {
    ctx.font(font.type === 'STANDARD' ? font.fullName : font, fontSize);
  }

  try {
    renderGlyphs(ctx, run.glyphs, run.positions, 0, 0, run.attributes);
  } catch (error) {
    console.log(error);
  }

  ctx.translate(runAdvanceWidth!, 0);
};

const renderSpan = (ctx: Context, span: SafeTspanNode) => {
  const line = span.lines![0];
  const { textAnchor, dominantBaseline, stroke, strokeWidth } = span.props;
  const { opacity, fillOpacity, strokeOpacity } = span.props;
  const x = line.box?.x || 0;
  const y = line.box?.y || 0;
  const font = line.runs[0]?.attributes.font?.[0];
  const scale = line.runs[0]?.attributes?.scale || 1;
  const width = line.xAdvance!;

  if (!font) return;

  ctx.save();

  if (opacity != null || fillOpacity != null) {
    ctx.fillOpacity((opacity ?? 1) * (fillOpacity ?? 1));
  }

  if (stroke) {
    if (typeof stroke === 'string') ctx.strokeColor(stroke);
    if (strokeWidth) ctx.lineWidth(strokeWidth);
    if (opacity != null || strokeOpacity != null) {
      ctx.strokeOpacity((opacity ?? 1) * (strokeOpacity ?? 1));
    }
  }

  const ascent = font.ascent * scale;
  const xHeight = font.xHeight * scale;
  const descent = font.descent * scale;
  const capHeight = font.capHeight * scale;

  let xTranslate = x;
  let yTranslate = y;

  switch (textAnchor) {
    case 'middle':
      xTranslate = x - width / 2;
      break;
    case 'end':
      xTranslate = x - width;
      break;
    default:
      xTranslate = x;
      break;
  }

  switch (dominantBaseline) {
    case 'middle':
    case 'central':
      yTranslate = y + capHeight / 2;
      break;
    case 'hanging':
      yTranslate = y + capHeight;
      break;
    case 'mathematical':
      yTranslate = y + xHeight;
      break;
    case 'text-after-edge':
      yTranslate = y + descent;
      break;
    case 'text-before-edge':
      yTranslate = y + ascent;
      break;
    default:
      yTranslate = y;
      break;
  }

  ctx.translate(xTranslate, yTranslate);

  line.runs.forEach((run) => renderRun(ctx, run));

  ctx.restore();
};

const renderSvgText = (ctx: Context, node: SafeTextNode) => {
  const children = node.children as SafeTspanNode[];

  children.forEach((span) => renderSpan(ctx, span));
};

export default renderSvgText;
