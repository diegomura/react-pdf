import {
  DominantBaseline,
  SafeLinkNode,
  SafeTextNode,
  SafeTspanNode,
  TextAnchor,
} from '@react-pdf/layout';
import { AttributedString, Run } from '@react-pdf/textkit';

import { Context } from '../types';
import renderGlyphs from './renderGlyphs';
import { setLinkRect } from '../operations/setLink';

const renderRun = (ctx: Context, run: Run) => {
  if (!run.glyphs) return;
  if (!run.positions) return;

  const runAdvanceWidth = run.xAdvance;
  const font = run.attributes.font?.[0];
  const { fontSize, color, opacity } = run.attributes;

  if (color) ctx.fillColor(color);
  ctx.fillOpacity(opacity!);

  if (font) {
    ctx.font(font.type === 'STANDARD' ? font.fullName : font, fontSize);
  }

  try {
    renderGlyphs(ctx, run.glyphs!, run.positions!, 0, 0);
  } catch (error) {
    console.log(error);
  }

  ctx.translate(runAdvanceWidth!, 0);
};

const renderSpan = (
  ctx: Context,
  line: AttributedString,
  textAnchor?: TextAnchor,
  dominantBaseline?: DominantBaseline,
  link?: SafeLinkNode,
) => {
  ctx.save();

  const x = line.box?.x || 0;
  const y = line.box?.y || 0;
  const font = line.runs[0]?.attributes.font?.[0];
  const scale = line.runs[0]?.attributes?.scale || 1;
  const width = line.xAdvance!;

  if (!font) return;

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

  if (link && width > 0) {
    setLinkRect(ctx, link, {
      left: 0,
      top: -ascent,
      width,
      height: ascent - descent,
    });
  }

  line.runs.forEach((run) => renderRun(ctx, run));

  ctx.restore();
};

const renderSvgText = (
  ctx: Context,
  node: SafeTextNode,
  link?: SafeLinkNode,
) => {
  const children = node.children as SafeTspanNode[];

  children.forEach((span) =>
    renderSpan(
      ctx,
      span.lines![0],
      span.props.textAnchor,
      span.props.dominantBaseline,
      link,
    ),
  );
};

export default renderSvgText;
