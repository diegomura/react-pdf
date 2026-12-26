import * as P from '@react-pdf/primitives';
import FontStore from '@react-pdf/font';
import resolveStyle, { transformColor } from '@react-pdf/stylesheet';
import {
  pick,
  evolve,
  compose,
  mapValues,
  matchPercent,
  parseFloat,
} from '@react-pdf/fns';
import { SvgImage } from '@react-pdf/image';

import layoutText from '../svg/layoutText';
import replaceDefs from '../svg/replaceDefs';
import getContainer from '../svg/getContainer';
import parseViewbox from '../svg/parseViewbox';
import inheritProps from '../svg/inheritProps';
import parseAspectRatio from '../svg/parseAspectRatio';
import {
  SafeNode,
  SafeImageNode,
  SafeSvgNode,
  SafeTextInstanceNode,
  SafeTextNode,
  SafeTspanNode,
} from '../types';

const isMarker = (node: SafeNode) => node.type === P.Marker;

type Container = { width: number; height: number };

const STYLE_PROPS = [
  'width',
  'height',
  'color',
  'stroke',
  'strokeWidth',
  'opacity',
  'fillOpacity',
  'strokeOpacity',
  'fill',
  'fillRule',
  'clipPath',
  'offset',
  'transform',
  'strokeLinejoin',
  'strokeLinecap',
  'strokeDasharray',
  'gradientUnits',
  'gradientTransform',
  'stopColor',
  'stopOpacity',
];

const VERTICAL_PROPS = ['y', 'y1', 'y2', 'height', 'cy', 'ry'];
const HORIZONTAL_PROPS = ['x', 'x1', 'x2', 'width', 'cx', 'rx'];

const isSvg = (node: SafeNode): node is SafeSvgNode => node.type === P.Svg;

const isText = (node: SafeNode): node is SafeTextNode => node.type === P.Text;

const isTextInstance = (node: SafeNode): node is SafeTextInstanceNode =>
  node.type === P.TextInstance;

const transformPercent = (container: Container) => (props) =>
  mapValues(props, (value, key) => {
    const match = matchPercent(value);

    if (match && VERTICAL_PROPS.includes(key)) {
      return match.percent * container.height;
    }

    if (match && HORIZONTAL_PROPS.includes(key)) {
      return match.percent * container.width;
    }

    return value;
  });

const parsePercent = (value) => {
  const match = matchPercent(value);
  return match ? match.percent : parseFloat(value);
};

const TEXT_OFFSET = /^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)(%|[a-z]+)?$/;

const parseTextOffset =
  (container: Container, axis: 'width' | 'height') =>
  (value: string | number) => {
    if (typeof value !== 'string')
      return Number.isFinite(value) ? value : undefined;

    const raw = value.trim().toLowerCase();
    const match = TEXT_OFFSET.exec(raw);
    if (!match) return undefined;

    const [, amount, unit] = match;
    // The element's font size is only known after SVG prop inheritance.
    if (unit === 'em') return raw;

    let offset = Number(amount);
    if (unit === '%') {
      offset *= container[axis] / 100;
    } else if (unit && unit !== 'px') {
      const scale = resolveStyle(container, { [axis]: `1${unit}` })[axis];
      if (typeof scale !== 'number') return undefined;
      offset *= scale;
    }

    return Number.isFinite(offset) ? offset : undefined;
  };

const parseTransform = (container: Container) => (value) => {
  return resolveStyle(container, { transform: value }).transform;
};

// Skip transformColor for url() references (gradients, patterns)
const URL_REGEX = /^url\(/;
const transformColorSafe = (value) => {
  if (typeof value === 'string' && URL_REGEX.test(value)) {
    return value;
  }
  return transformColor(value);
};

const parseProps =
  (container: Container) =>
  (node: SafeNode): SafeNode => {
    let props = transformPercent(container)(node.props);

    props = evolve(
      {
        x: parseFloat,
        x1: parseFloat,
        x2: parseFloat,
        y: parseFloat,
        y1: parseFloat,
        y2: parseFloat,
        dx: parseTextOffset(container, 'width'),
        dy: parseTextOffset(container, 'height'),
        r: parseFloat,
        rx: parseFloat,
        ry: parseFloat,
        cx: parseFloat,
        cy: parseFloat,
        width: parseFloat,
        height: parseFloat,
        fontSize: parseFloat,
        strokeWidth: parseFloat,
        strokeMiterlimit: parseFloat,
        strokeDashoffset: parseFloat,
        offset: parsePercent,
        fill: transformColorSafe,
        fillOpacity: parsePercent,
        opacity: parsePercent,
        stroke: transformColorSafe,
        strokeOpacity: parsePercent,
        stopOpacity: parsePercent,
        stopColor: transformColor,
        transform: parseTransform(container),
        gradientTransform: parseTransform(container),
      },
      props,
    );

    return Object.assign({}, node, { props });
  };

// SVG spec: if rx is specified but ry is not, ry defaults to rx (and vice versa)
const resolveRectRadius = (node: SafeNode): SafeNode => {
  if (node.type !== P.Rect || !node.props) return node;

  const { rx, ry } = node.props as { rx?: number; ry?: number };

  // If both are specified or neither is specified, no change needed
  if ((rx && ry) || (!rx && !ry)) return node;

  const newProps = Object.assign({}, node.props, {
    rx: rx ?? ry,
    ry: ry ?? rx,
  });

  return Object.assign({}, node, { props: newProps });
};

const mergeStyles = (node: SafeNode): SafeNode => {
  const style = node.style || {};
  const props = Object.assign({}, style, node.props);

  return Object.assign({}, node, { props });
};

const removeNoneValues = (node: SafeNode): SafeNode => {
  const removeNone = (value) => (value === 'none' ? null : value);
  const props = mapValues(node.props, removeNone);

  return Object.assign({}, node, { props });
};

const pickStyleProps = (node: SafeNode): SafeNode => {
  const props = node.props || {};
  const styleProps = pick(STYLE_PROPS, props);
  const style = Object.assign({}, styleProps, node.style || {});

  return Object.assign({}, node, { style });
};

const parseSvgProps = (node: SafeSvgNode) => {
  const props = evolve(
    {
      width: parseFloat,
      height: parseFloat,
      viewBox: parseViewbox,
      preserveAspectRatio: parseAspectRatio,
    },
    node.props,
  );

  return Object.assign({}, node, { props });
};

const wrapBetweenTspan = (node: SafeTextInstanceNode): SafeTspanNode => ({
  type: P.Tspan,
  props: {},
  style: {},
  wasSplit: false,
  children: [node],
});

const addMissingTspan = (node: SafeNode): SafeNode => {
  if (!isText(node)) return node;
  if (!node.children) return node;

  const resolveChild = (child) =>
    isTextInstance(child) ? wrapBetweenTspan(child) : child;

  const children = node.children.map(resolveChild);

  return Object.assign({}, node, { children });
};

const parseText =
  (fontStore: FontStore) =>
  (node: SafeNode): SafeNode => {
    if (isText(node)) return layoutText(fontStore, node);

    if (!node.children) return node;

    const children = node.children.map(parseText(fontStore));

    return Object.assign({}, node, { children });
  };

const resolveSvgNode = (container: Container) =>
  compose(
    pickStyleProps,
    resolveRectRadius,
    parseProps(container),
    addMissingTspan,
    removeNoneValues,
    mergeStyles,
  );

// Gradient transforms typically don't use percentages, so use minimal container
const ZERO_CONTAINER: Container = { width: 0, height: 0 };
const parseGradientTransform = parseTransform(ZERO_CONTAINER);

// Process DEFS children (LINEAR_GRADIENT, RADIAL_GRADIENT, STOP) without container-based percent transform
const parseDefsProps = (node: SafeNode): SafeNode => {
  const props = evolve(
    {
      // Gradient coordinates (percent becomes 0-1 range)
      x1: parsePercent,
      y1: parsePercent,
      x2: parsePercent,
      y2: parsePercent,
      cx: parsePercent,
      cy: parsePercent,
      fx: parsePercent,
      fy: parsePercent,
      r: parsePercent,
      gradientTransform: parseGradientTransform,
      // Stop properties
      offset: parsePercent,
      stopColor: transformColor,
      stopOpacity: parsePercent,
      // Marker properties
      refX: parseFloat,
      refY: parseFloat,
      markerWidth: parseFloat,
      markerHeight: parseFloat,
      viewBox: parseViewbox,
    } as any,
    node.props || {},
  );

  return Object.assign({}, node, { props });
};

const getMarkerContainer = (node: SafeNode): Container => {
  const props = node.props || {};

  const viewBox =
    'viewBox' in props
      ? (props.viewBox as {
          minX: number;
          minY: number;
          maxX: number;
          maxY: number;
        } | null)
      : null;

  if (viewBox) {
    return { width: viewBox.maxX, height: viewBox.maxY };
  }

  const markerWidth =
    'markerWidth' in props ? (props.markerWidth as number) : 3;
  const markerHeight =
    'markerHeight' in props ? (props.markerHeight as number) : 3;

  return { width: markerWidth, height: markerHeight };
};

const resolveMarkerChildren = (node: SafeNode): SafeNode => {
  if (!node.children) return node;

  const container = getMarkerContainer(node);

  const resolveChild = compose(
    resolveChildren(container),
    resolveSvgNode(container),
  );

  const children = node.children.map(resolveChild);

  return Object.assign({}, node, { children });
};

const resolveDefsChildren = (node: SafeNode): SafeNode => {
  if (!node.children) return node;

  const children = node.children.map((child) => {
    const parsed = parseDefsProps(child);

    if (isMarker(parsed)) return resolveMarkerChildren(parsed);

    return resolveDefsChildren(parsed);
  });

  return Object.assign({}, node, { children });
};

const isDefs = (node: SafeNode) => node.type === P.Defs;

const resolveChildren =
  (container: Container) =>
  (node: SafeNode): SafeNode => {
    if (!node.children) return node;

    const resolveChild = compose(
      resolveChildren(container),
      resolveSvgNode(container),
    );

    // Process DEFS separately without container-based percent transform
    const children = node.children.map((child) =>
      isDefs(child) ? resolveDefsChildren(child) : resolveChild(child),
    );

    return Object.assign({}, node, { children });
  };

const buildXLinksIndex = (node: SafeSvgNode) => {
  const idIndex: Record<string, SafeNode> = {};
  const listToExplore: SafeNode[] = node.children?.slice(0) || [];

  for (let index = 0; index < listToExplore.length; index += 1) {
    const child = listToExplore[index];

    if (child.props && 'id' in child.props) {
      idIndex[child.props.id] = child;
    }

    for (const grandchild of child.children || []) {
      listToExplore.push(grandchild);
    }
  }

  return idIndex;
};

const replaceXLinks = (node: SafeNode, idIndex: Record<string, SafeNode>) => {
  if (node.props && 'xlinkHref' in node.props) {
    const linkedNode = idIndex[node.props.xlinkHref.replace(/^#/, '')];

    // No node to extend from
    if (!linkedNode) return node;

    const newProps = Object.assign({}, linkedNode.props, node.props);

    delete newProps.xlinkHref;

    return Object.assign({}, linkedNode, { props: newProps });
  }

  const children = node.children?.map((child) => replaceXLinks(child, idIndex));

  return Object.assign({}, node, { children });
};

export const resolveXLinks = (node: SafeSvgNode): SafeSvgNode => {
  const idIndex = buildXLinksIndex(node);

  return replaceXLinks(node, idIndex);
};

const resolveSvgRoot = (node: SafeSvgNode, fontStore: FontStore) => {
  const container = getContainer(node);

  return compose(
    replaceDefs,
    parseText(fontStore),
    parseSvgProps,
    pickStyleProps,
    inheritProps,
    resolveChildren(container),
    resolveXLinks,
  )(node);
};

const isSvgImage = (
  node: SafeNode,
): node is SafeImageNode & { image: SvgImage } =>
  node.type === P.Image && node.image?.format === 'svg';

type ParsedSvgNode = SvgImage['data'];

function convertParsedNode(node: ParsedSvgNode) {
  return {
    type: node.type,
    props: node.props,
    style: {},
    children: node.children?.map(convertParsedNode),
    ...('value' in node && { value: node.value as string }),
  };
}

function convertToSvgNode(imageNode: SafeImageNode): SafeSvgNode {
  const image = imageNode.image as SvgImage;
  const width = imageNode.style?.width ?? image.width;
  const height = imageNode.style?.height ?? image.height;
  const viewBox = parseViewbox(image.data.props.viewBox as string);

  return {
    type: P.Svg,
    props: {
      width,
      height,
      viewBox,
      preserveAspectRatio: { align: 'xMidYMid', meetOrSlice: 'meet' },
    },
    style: { ...imageNode.style, width, height },
    box: imageNode.box,
    origin: imageNode.origin,
    yogaNode: imageNode.yogaNode,
    wasSplit: false,
    children: image.data.children.map(convertParsedNode),
  };
}

/**
 * Pre-process SVG nodes so they can be rendered in the next steps.
 * Also converts Image nodes containing SVG data into SvgNodes.
 *
 * @param node - Root node
 * @param fontStore - Font store
 * @returns Root node
 */
const resolveSvg = (node: SafeNode, fontStore: FontStore) => {
  const resolved = isSvgImage(node) ? convertToSvgNode(node) : node;

  if (!('children' in resolved)) return resolved;

  const resolveChild = (child) => resolveSvg(child, fontStore);
  const root = isSvg(resolved) ? resolveSvgRoot(resolved, fontStore) : resolved;
  const children = root.children?.map(resolveChild);

  return Object.assign({}, root, { children });
};

export default resolveSvg;
