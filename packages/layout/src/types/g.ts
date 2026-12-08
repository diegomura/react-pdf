import { SafeStyle, StyleProp } from '@react-pdf/stylesheet';
import * as P from '@react-pdf/primitives';

import { LineNode, SafeLineNode } from './line';
import { LinkNode, SafeLinkNode } from './link';
import { PolylineNode, SafePolylineNode } from './polyline';
import { PolygonNode, SafePolygonNode } from './polygon';
import { PathNode, SafePathNode } from './path';
import { RectNode, SafeRectNode } from './rect';
import { CircleNode, SafeCircleNode } from './circle';
import { EllipseNode, SafeEllipseNode } from './ellipse';
import { SafeTspanNode, TspanNode } from './tspan';
import { ImageNode, SafeImageNode } from './image';
import { SafeTextNode, TextNode } from './text';
import {
  SVGPresentationAttributes,
  SafeSVGPresentationAttributes,
} from './base';

interface GProps extends SVGPresentationAttributes {
  style?: StyleProp;
}

interface SafeGProps extends SafeSVGPresentationAttributes {
  style?: SafeStyle;
}

export type GNode = {
  type: typeof P.G;
  props: GProps;
  style?: StyleProp;
  box?: never;
  origin?: never;
  yogaNode?: never;
  children?: (
    | LinkNode
    | LineNode
    | PolylineNode
    | PolygonNode
    | PathNode
    | RectNode
    | CircleNode
    | EllipseNode
    | ImageNode
    | TextNode
    | TspanNode
    | GNode
  )[];
};

export type SafeGNode = Omit<GNode, 'style' | 'props' | 'children'> & {
  style: SafeStyle;
  props: SafeGProps;
  wasSplit: boolean;
  children?: (
    | SafeLinkNode
    | SafeLineNode
    | SafePolylineNode
    | SafePolygonNode
    | SafePathNode
    | SafeRectNode
    | SafeCircleNode
    | SafeEllipseNode
    | SafeImageNode
    | SafeTextNode
    | SafeTspanNode
    | SafeGNode
  )[];
};
