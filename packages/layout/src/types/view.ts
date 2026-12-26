import * as P from '@react-pdf/primitives';
import { SafeStyle, StyleProp } from '@react-pdf/stylesheet';
import { YogaNode } from 'yoga-layout/load';

import { Box, NodeProps, Origin, RenderProp } from './base';
import { ImageNode, SafeImageNode } from './image';
import {
  ImageBackgroundNode,
  SafeImageBackgroundNode,
} from './image-background';
import { SafeTextNode, TextNode } from './text';
import { LinkNode, SafeLinkNode } from './link';
import { CanvasNode, SafeCanvasNode } from './canvas';
import { FieldSetNode, SafeFieldSetNode } from './field-set';
import { SafeTextInputNode, TextInputNode } from './text-input';
import { ListNode, SafeListNode, SafeSelectNode, SelectNode } from './select';
import { CheckboxNode } from './checkbox';
import { NoteNode, SafeNoteNode } from './note';

interface ViewProps extends NodeProps {
  id?: string;
  /**
   * Enable/disable page wrapping for element.
   * @see https://react-pdf.org/components#page-wrapping
   */
  wrap?: boolean;
  render?: RenderProp;
}

export type ViewNode = {
  type: typeof P.View;
  props: ViewProps;
  style?: StyleProp;
  box?: Box;
  origin?: Origin;
  yogaNode?: YogaNode;
  children?: (
    | ViewNode
    | ImageNode
    | ImageBackgroundNode
    | TextNode
    | LinkNode
    | CanvasNode
    | FieldSetNode
    | TextInputNode
    | SelectNode
    | ListNode
    | CheckboxNode
    | NoteNode
  )[];
};

export type SafeViewNode = Omit<ViewNode, 'style' | 'children'> & {
  style: SafeStyle;
  wasSplit: boolean;
  /** The width with which the columns in this view were measured. */
  pinnedWidth?: number;
  children?: (
    | SafeViewNode
    | SafeImageNode
    | SafeImageBackgroundNode
    | SafeTextNode
    | SafeLinkNode
    | SafeCanvasNode
    | SafeFieldSetNode
    | SafeTextInputNode
    | SafeSelectNode
    | SafeListNode
    | SafeCanvasNode
    | SafeNoteNode
  )[];
};

/** The row of columns in a view with `columnCount`. */
export type SafeColumnsNode = Omit<SafeViewNode, 'children'> & {
  isColumns: true;
  children: SafeViewNode[];
  /**
   * The content before it was spread over the columns. It is not set until
   * then, and `null` for the part of the columns on one page.
   */
  flow?: SafeViewNode['children'] | null;
};
