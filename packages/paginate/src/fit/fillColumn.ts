import fill from '../fill/fill';
import reach from '../fragment/reach';
import isContentPlaced from '../item/isContentPlaced';
import isRepeatPlaced from '../item/isRepeatPlaced';
import NOISE from '../noise';
import { edgeAbove, withoutClonedEdges } from '../fragment/clonedEdges';
import { ColumnItem, FillResult, Fragment } from '../types';

interface ColumnFill extends FillResult {
  /** The fragment that was filled: its edges may have stopped cloning. */
  fragment: Fragment;
  /** Height of the column when nothing remains. */
  height: number;
  boxHeight?: number;
}

// Fill a column's children into `height`. Cloned edges take their room from
// every part, so a column fits exactly when its children fit between them.
const fillColumn = (
  fragment: Fragment,
  height: number,
  pageNumber: number,
  canForce: boolean,
  contentAbove: boolean,
): ColumnFill => {
  const { clonedEdges } = fragment.item as ColumnItem;

  if (!clonedEdges) {
    const inner = fill(
      fragment.children,
      height,
      pageNumber,
      canForce,
      contentAbove,
    );

    return { ...inner, fragment, height: reach(inner.placed) };
  }

  const above = edgeAbove(fragment);
  const room = height - above - clonedEdges.bottom;

  // Never forced: on a page with too little room between the edges, giving up
  // the edges is better than overflowing them.
  const { placed, remaining } = fill(
    fragment.children,
    room,
    pageNumber,
    false,
    contentAbove,
  );

  if (remaining.length > 0 && !placed.some(isContentPlaced)) {
    // An empty box is no use at the bottom of a page.
    if (contentAbove) {
      return { fragment, placed: [], remaining: fragment.children, height: 0 };
    }

    const isEmpty = placed.every(
      (item) => isRepeatPlaced(item) || item.height === 0,
    );

    if (room <= 0 || isEmpty) {
      return fillColumn(
        withoutClonedEdges(fragment),
        height,
        pageNumber,
        canForce,
        contentAbove,
      );
    }
  }

  const boxHeight = above + reach(placed) + clonedEdges.bottom;
  const end = boxHeight + clonedEdges.marginBottom;
  const isMarginCut =
    remaining.length === 0 &&
    clonedEdges.marginBottom > 0 &&
    end > height + NOISE;

  return {
    fragment,
    placed: placed.map((item) => ({ ...item, y: item.y + above })),
    remaining,
    height: Math.min(end, height),
    ...(isMarginCut ? { boxHeight } : {}),
  };
};

export default fillColumn;
