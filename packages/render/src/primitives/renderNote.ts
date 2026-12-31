import { SafeNoteNode } from '@react-pdf/layout';

import { Context } from '../types';
import { annotationStructure } from '../operations/structure';

const renderNote = (ctx: Context, node: SafeNoteNode) => {
  if (!node.box) return;

  const { top, left } = node.box;
  const value = node?.children?.[0].value || '';
  const color = node.style?.backgroundColor;

  // In a tagged document, the note belongs to an Annot element. pdfkit
  // accepts structParent, which its type definitions do not list.
  const structParent = annotationStructure(ctx);
  const options: any = structParent ? { color, structParent } : { color };

  ctx.note(left, top, 0, 0, value, options);
};

export default renderNote;
