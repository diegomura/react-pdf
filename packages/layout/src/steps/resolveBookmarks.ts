import { castArray } from '@react-pdf/fns';

import { Bookmark, DocumentNode, Node } from '../types';

type Parent = Bookmark & { ref: number; parent: number | null };

type Item = {
  value: Node;
  parent: Parent | null;
};

/**
 * Normalize bookmark value, expanding a plain string title into a full
 * bookmark object with default fit and expanded values
 *
 * @param bookmark - Bookmark value
 * @returns Normalized bookmark object
 */
const getBookmarkValue = (bookmark: string | Bookmark) => {
  return typeof bookmark === 'string'
    ? { title: bookmark, fit: false, expanded: false }
    : bookmark;
};

// The document instance outlives a render, so its nodes can't be changed
const copyNode = (node: Node): Node => {
  const copy: any = Object.assign({}, node);

  if (node.props) copy.props = Object.assign({}, node.props);
  if (node.children) copy.children = node.children.map(copyNode);

  return copy;
};

const resolveNodes = (
  nodes: Node[],
  ancestor: Parent | null,
  nextRef: () => number,
) => {
  const resolved = nodes.map(copyNode);

  const listToExplore: Item[] = resolved.map((value) => ({
    value,
    parent: ancestor,
  }));

  for (let index = 0; index < listToExplore.length; index += 1) {
    const element = listToExplore[index];

    const child = element.value;

    let parent = element.parent;

    if (child.props && 'bookmark' in child.props && child.props.bookmark) {
      const bookmark = getBookmarkValue(child.props.bookmark);
      const ref = nextRef();
      const newHierarchy = { ref, parent: parent?.ref, ...bookmark };

      child.props.bookmark = newHierarchy;
      parent = newHierarchy;
    }

    // Render props and page layouts run during pagination, when a split
    // ancestor may have lost its bookmark, so resolve what they return then
    ['render', 'layout'].forEach((name) => {
      const fn = child.props?.[name];

      if (!fn) return;

      child.props[name] = (...args) =>
        resolveNodes(castArray(fn(...args)).filter(Boolean), parent, nextRef);
    });

    if (child.children) {
      child.children.forEach((childNode) => {
        listToExplore.push({ value: childNode, parent });
      });
    }
  }

  return resolved;
};

/**
 * Traverse document tree and resolve bookmark hierarchy, assigning each
 * bookmark a ref index and a reference to its nearest bookmark ancestor
 *
 * @param node - Document node
 * @returns Document node with resolved bookmarks
 */
const resolveBookmarks = (node: DocumentNode): DocumentNode => {
  if (!node.children) return node;

  let refs = 0;

  const children = resolveNodes(node.children, null, () => refs++);

  return Object.assign({}, node, { children });
};

export default resolveBookmarks;
