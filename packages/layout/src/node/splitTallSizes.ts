import { SafeNode } from '../types';

/**
 * Split the sizes that make a node taller than a page. Kept as they are, they
 * would give the next part its full height back, on every page.
 *
 * @param node - Node to split
 * @param usedHeight - Height the node takes on the current page
 * @param contentArea - Height available for content on a page
 * @returns Styles for the current and next parts
 */
const splitTallSizes = (
  node: SafeNode,
  usedHeight: number,
  contentArea: number,
): [SafeNode['style'], SafeNode['style']] => {
  const { width, height, paddingBottom } = node.box;
  const { minHeight, aspectRatio } = node.style;
  const nextHeight = Math.max(height - usedHeight, 0);
  const current: SafeNode['style'] = {};
  const next: SafeNode['style'] = {};

  if ((node.style.height as number) > contentArea) {
    current.height = usedHeight;
    next.height = nextHeight;
  }

  if ((minHeight as number) > contentArea) {
    current.minHeight = usedHeight;
    next.minHeight = Math.max((minHeight as number) - usedHeight, 0);
  }

  if (aspectRatio && height > contentArea) {
    Object.assign(current, { width, height: usedHeight, aspectRatio: null });
    Object.assign(next, { width, height: nextHeight, aspectRatio: null });
  }

  if (paddingBottom > contentArea) {
    next.paddingBottom = Math.min(paddingBottom, nextHeight);
  }

  return [current, next];
};

export default splitTallSizes;
