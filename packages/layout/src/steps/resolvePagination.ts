import * as P from '@react-pdf/primitives';
import { castArray, isNil, omit } from '@react-pdf/fns';
import FontStore from '@react-pdf/font';

import isFixed from '../node/isFixed';
import isRow from '../node/isRow';
import splitText from '../text/splitText';
import splitNode from '../node/splitNode';
import clonesEdges from '../node/clonesEdges';
import withoutClonedEdges from '../node/withoutClonedEdges';
import getVerticalEdges from '../node/getVerticalEdges';
import canNodeWrap from '../node/getWrap';
import getWrapArea from '../page/getWrapArea';
import getContentArea from '../page/getContentArea';
import shouldNodeBreak from '../node/shouldBreak';
import relayoutPage from './relayoutPage';
import {
  DynamicPageProps,
  SafeDocumentNode,
  SafeLinkNode,
  SafeNode,
  SafePageNode,
  SafeTextNode,
  SafeViewNode,
  YogaInstance,
} from '../types';

const isText = (node: SafeNode): node is SafeTextNode => node.type === P.Text;

// Prevent splitting elements by low decimal numbers
const SAFETY_THRESHOLD = 0.001;

const assingChildren = <T>(children: SafeNode[], node: T): T =>
  Object.assign({}, node, { children });

const getTop = (node: SafeNode) => node.box?.top || 0;

const allFixed = (nodes: SafeNode[]) => nodes.every(isFixed);

const isInFlow = (node: SafeNode) =>
  !isFixed(node) && node.style?.position !== 'absolute';

const isDynamic = (
  node: SafeNode,
): node is SafeLinkNode | SafeTextNode | SafeViewNode => {
  return node.props && 'render' in node.props && !!node.props.render;
};

const warnUnavailableSpace = (node: SafeNode) => {
  console.warn(
    `Node of type ${node.type} can't wrap between pages and it's bigger than available page height`,
  );
};

const hasClonedEdges = (node: SafeNode): boolean =>
  clonesEdges(node) || !!(node.children as SafeNode[])?.some(hasClonedEdges);

// The current part, the part for the next page, and whether the current one
// shows any content
type Split = [SafeNode, SafeNode, boolean];

type PageSpace = {
  contentArea: number;
  // First node whose cloned edges leave no room for content
  crowded: SafeNode | null;
  // Whether edges were cloned here or on a page before
  usesClone: boolean;
  // Nodes around the current one that clone their edges
  cloningParents: number;
};

// All that's left of the node are its edges
const isSpent = (node: SafeNode) =>
  isNil(node.style?.height) &&
  (isText(node)
    ? node.lines?.length === 0
    : allFixed((node.children || []) as SafeNode[]));

// No other page has content or edges to show
const isDone = (node: SafeNode) =>
  isSpent(node) && (clonesEdges(node) || getVerticalEdges(node).bottom === 0);

const splitNodes = (
  height: number,
  space: PageSpace,
  nodes: SafeNode[],
  inRow = false,
  contentAbove = false,
): [SafeNode[], SafeNode[], boolean] => {
  const currentChildren: SafeNode[] = [];
  const nextChildren: SafeNode[] = [];

  const doneChildren: SafeNode[] = [];

  let hasContent = false;
  let isCrowded = false;

  for (let i = 0; i < nodes.length; i += 1) {
    const child = nodes[i];
    const futureNodes = nodes.slice(i + 1);
    const futureFixedNodes = futureNodes.filter(isFixed);

    // Empty cells come back on every page, so waiting for a page without them
    // would never end
    const placedChildren =
      space.usesClone && inRow && !contentAbove && !hasContent
        ? []
        : currentChildren;

    const nodeTop = getTop(child);
    const nodeHeight = child.box.height;
    const isOutside = height <= nodeTop;
    const shouldBreak = shouldNodeBreak(
      child,
      futureNodes,
      height,
      placedChildren,
    );
    const shouldSplit = height + SAFETY_THRESHOLD < nodeTop + nodeHeight;
    const canWrap = canNodeWrap(child);
    const fitsInsidePage = nodeHeight <= space.contentArea;

    if (isFixed(child)) {
      nextChildren.push(child);
      currentChildren.push(child);
      continue;
    }

    if (isOutside) {
      const box = Object.assign({}, child.box, { top: child.box.top - height });
      const next = Object.assign({}, child, { box });
      nextChildren.push(next);
      continue;
    }

    if (!fitsInsidePage && !canWrap) {
      hasContent = true;
      currentChildren.push(child);
      nextChildren.push(...futureNodes);
      warnUnavailableSpace(child);
      break;
    }

    if (shouldBreak) {
      const box = Object.assign({}, child.box, { top: child.box.top - height });
      const props = Object.assign({}, child.props, {
        wrap: true,
        break: false,
      });
      const next = Object.assign({}, child, { box, props });

      isCrowded = inRow;
      currentChildren.push(...futureFixedNodes);
      nextChildren.push(next, ...futureNodes);
      break;
    }

    if (shouldSplit) {
      // Row children are next to each other, not above
      const hasContentAbove =
        contentAbove || (!inRow && currentChildren.some(isInFlow));

      const [currentChild, nextChild, childHasContent] = split(
        child,
        height,
        space,
        hasContentAbove,
      );

      // Cloned edges would draw an empty box at the end of the page
      const isEmptyClone =
        hasContentAbove && !childHasContent && hasClonedEdges(child);

      // Cells break together, so an empty one moves the whole row
      if (isEmptyClone && inRow) return [[], nodes, false];

      hasContent = hasContent || (childHasContent && isInFlow(child));

      // The cells next to it don't give this one more room
      isCrowded = isCrowded || (inRow && !childHasContent && !isSpent(child));

      const isEmpty =
        child.children.length > 0 && currentChild.children.length === 0;

      // All children are moved to the next page, it doesn't make sense to show the parent on the current page
      if (isEmpty || isEmptyClone) {
        // But if the current page is empty then we can just include the parent on the current page.
        // Fixed nodes don't count: they come back on every page, so moving the parent would repeat forever
        if (allFixed(placedChildren) && !isEmptyClone) {
          currentChildren.push(child, ...futureFixedNodes);
          nextChildren.push(...futureNodes);
        } else {
          const box = Object.assign({}, child.box, {
            top: child.box.top - height,
          });
          const next = Object.assign({}, child, { box });

          currentChildren.push(...futureFixedNodes);
          nextChildren.push(next, ...futureNodes);
        }
        break;
      }

      if (currentChild) currentChildren.push(currentChild);

      const isChildDone = isDone(nextChild);
      if (isChildDone) doneChildren.push(nextChild);

      // An empty cell keeps its place for as long as the row goes on
      if (inRow || !isChildDone || !space.usesClone) {
        nextChildren.push(nextChild);
      }

      continue;
    }

    hasContent = hasContent || isInFlow(child);
    currentChildren.push(child);
  }

  const isRowDone =
    space.usesClone &&
    inRow &&
    nextChildren.every((node) => isFixed(node) || doneChildren.includes(node));

  return [
    currentChildren,
    isRowDone ? [] : nextChildren,
    hasContent && (contentAbove || !isCrowded),
  ];
};

const splitView = (
  node: SafeNode,
  height: number,
  space: PageSpace,
  contentAbove: boolean,
): Split => {
  const children = (node.children || []) as SafeNode[];
  const { top, bottom } = getVerticalEdges(node);
  const cloned = clonesEdges(node);
  const availableHeight = height - getTop(node) - (cloned ? bottom : 0);

  const [currentNode, nextNode] = splitNode(node, height);

  if (cloned) space.cloningParents += 1;

  const [currentChildren, nextChildren, hasContent] = splitNodes(
    availableHeight,
    space,
    children,
    isRow(node),
    contentAbove,
  );

  if (cloned) space.cloningParents -= 1;

  return [
    assingChildren(currentChildren, currentNode),
    assingChildren(nextChildren, nextNode),
    children.some(isInFlow)
      ? hasContent
      : !isSpent(node) &&
        availableHeight > top &&
        node.box.height > top + bottom,
  ];
};

const splitTextNode = (
  node: SafeTextNode,
  height: number,
  space: PageSpace,
  contentAbove: boolean,
): Split => {
  const parts = splitText(node, height);

  // No page has more room, so waiting for one would never end
  const isLastResort =
    !contentAbove &&
    parts[0].lines.length === 0 &&
    (clonesEdges(node) || (space.usesClone && space.cloningParents === 0));

  const [current, next] = isLastResort ? splitText(node, height, true) : parts;

  return [current, next, current.lines.length > 0];
};

const split = (
  node: SafeNode,
  height: number,
  space: PageSpace,
  contentAbove: boolean,
): Split => {
  const parts: Split = isText(node)
    ? splitTextNode(node, height, space, contentAbove)
    : splitView(node, height, space, contentAbove);

  if (clonesEdges(node) && !contentAbove && !parts[2] && !isSpent(node))
    space.crowded ??= node;

  return parts;
};

const replaceNode = (
  node: SafeNode,
  target: SafeNode,
  replacement: SafeNode,
): SafeNode => {
  if (node === target) return replacement;
  if (!node.children) return node;

  const children = (node.children as SafeNode[]).map((child) =>
    replaceNode(child, target, replacement),
  );

  return assingChildren(children, node);
};

// Edges stop being cloned when no page has room for content between them. The
// page has to be laid out again without them, one node at a time: the nodes
// around it may have enough room then.
const splitContent = (
  page: SafePageNode,
  relayout: (page: SafePageNode) => SafePageNode,
  usesClone: boolean,
): [SafeNode[], SafeNode[]] => {
  const children = page.children as SafeNode[];
  const space: PageSpace = {
    contentArea: getContentArea(page),
    crowded: null,
    usesClone,
    cloningParents: 0,
  };

  const [currentChildren, nextChildren] = splitNodes(
    getWrapArea(page),
    space,
    children,
  );

  const { crowded } = space;

  if (!crowded) return [currentChildren, nextChildren];

  const sliced = withoutClonedEdges(crowded);
  const roomierPage = Object.assign({}, page, {
    box: omit('height', page.box),
    children: children.map((child) => replaceNode(child, crowded, sliced)),
  });

  return splitContent(relayout(roomierPage), relayout, usesClone);
};

const shouldResolveDynamicNodes = (node: SafeNode) => {
  const children = node.children || [];
  return isDynamic(node) || children.some(shouldResolveDynamicNodes);
};

const resolveDynamicNodes = (props: DynamicPageProps, node: SafeNode) => {
  const isNodeDynamic = isDynamic(node);

  // Call render prop on dynamic nodes and append result to children
  const resolveChildren = (children = []) => {
    if (isNodeDynamic) {
      const res = node.props.render(props);
      return castArray(res)
        .filter(Boolean)
        .map((n) => resolveDynamicNodes(props, n));
    }

    return children.map((c) => resolveDynamicNodes(props, c));
  };

  // We reset dynamic text box so it can be computed again later on. A text that
  // only contains dynamic nested texts needs it too, as its lines were measured
  // before the nested render props ran.
  const resetText = isText(node) && shouldResolveDynamicNodes(node);
  const box = resetText ? { ...node.box, height: 0 } : node.box;

  const children = resolveChildren(node.children);

  // @ts-expect-error handle text here specifically
  const lines = isNodeDynamic || resetText ? null : node.lines;

  return Object.assign({}, node, { box, lines, children });
};

const resolveDynamicPage = (
  props: DynamicPageProps,
  page: SafePageNode,
  fontStore: FontStore,
  yoga: YogaInstance,
) => {
  if (shouldResolveDynamicNodes(page)) {
    const resolvedPage = resolveDynamicNodes(props, page);
    return relayoutPage(resolvedPage, fontStore, yoga);
  }

  return page;
};

const splitPage = (
  page: SafePageNode,
  pageNumber: number,
  fontStore: FontStore,
  yoga: YogaInstance,
  usesClone: boolean,
): SafePageNode[] => {
  const dynamicPage = resolveDynamicPage(
    { pageNumber },
    page,
    fontStore,
    yoga,
  ) as SafePageNode;
  const height = page.style.height;

  const relayout = (node: SafePageNode): SafePageNode =>
    // @ts-expect-error rework pagination
    relayoutPage(node, fontStore, yoga) as SafePageNode;

  const [currentChilds, nextChilds] = splitContent(
    dynamicPage,
    relayout,
    usesClone || hasClonedEdges(dynamicPage),
  );

  const currentBox = { ...page.box, height };
  const currentPage = relayout(
    Object.assign({}, page, { box: currentBox, children: currentChilds }),
  );

  if (nextChilds.length === 0 || allFixed(nextChilds))
    return [currentPage, null];

  const nextBox = omit('height', page.box);
  const nextProps = omit('bookmark', page.props);

  const nextPage = relayout(
    Object.assign({}, page, {
      props: nextProps,
      box: nextBox,
      children: nextChilds,
    }),
  );

  return [currentPage, nextPage];
};

const resolvePageIndices = (fontStore, yoga, page, pageNumber, pages) => {
  const totalPages = pages.length;

  const props = {
    totalPages,
    pageNumber: pageNumber + 1,
    subPageNumber: page.subPageNumber + 1,
    subPageTotalPages: page.subPageTotalPages,
  };

  return resolveDynamicPage(props, page, fontStore, yoga);
};

const assocSubPageData = (subpages) => {
  return subpages.map((page, i) => ({
    ...page,
    subPageNumber: i,
    subPageTotalPages: subpages.length,
  }));
};

const dissocSubPageData = (page) => {
  return omit(['subPageNumber', 'subPageTotalPages'], page);
};

const paginate = (
  page: SafePageNode,
  pageNumber: number,
  fontStore: FontStore,
  yoga: YogaInstance,
) => {
  if (!page) return [];

  if (page.props?.wrap === false) return [page];

  const usesClone = hasClonedEdges(page);

  let splittedPage = splitPage(page, pageNumber, fontStore, yoga, usesClone);

  const pages = [splittedPage[0]];
  let nextPage = splittedPage[1];

  while (nextPage !== null) {
    splittedPage = splitPage(
      nextPage,
      pageNumber + pages.length,
      fontStore,
      yoga,
      usesClone,
    );

    pages.push(splittedPage[0]);
    nextPage = splittedPage[1];
  }

  return pages;
};

/**
 * Performs pagination. This is the step responsible of breaking the whole document
 * into pages following pagiation rules, such as `fixed`, `break` and dynamic nodes.
 *
 * @param root - Document node
 * @param fontStore - Font store
 * @returns Layout node
 */
const resolvePagination = (
  root: SafeDocumentNode,
  fontStore: FontStore,
): SafeDocumentNode => {
  let pages = [];
  let pageNumber = 1;

  for (let i = 0; i < root.children.length; i += 1) {
    const page = root.children[i];
    let subpages = paginate(page, pageNumber, fontStore, root.yoga);

    subpages = assocSubPageData(subpages);
    pageNumber += subpages.length;
    pages = pages.concat(subpages);
  }

  pages = pages.map((...args) =>
    dissocSubPageData(resolvePageIndices(fontStore, root.yoga, ...args)),
  );

  return assingChildren(pages, root);
};

export default resolvePagination;
