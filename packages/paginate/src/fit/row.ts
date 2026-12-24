import isRow from '../item/isRow';
import isColumn from '../item/isColumn';
import isLeaf from '../item/isLeaf';
import hasContentAbove from '../fill/hasContentAbove';
import fillColumn from './fillColumn';
import fragmentHeight from '../fragment/height';
import repeatFragments from '../fragment/repeatFragments';
import {
  FillResult,
  Fragment,
  PlacedItem,
  RowItem,
  State,
  StepResult,
} from '../types';
import { CONTINUE, DECLINE, DONE } from '../step';

interface RowPart {
  placed: PlacedItem;
  remaining: Fragment | null;
  repeats: Fragment[];
}

// A stretched cell out of children goes on, empty, for as long as its row:
// dropping it would move the cells next to it into its place.
const stretch = (part: RowPart, height: number): RowPart => {
  const { placed, remaining, repeats } = part;
  const { item } = placed;

  if (remaining || !isColumn(item) || !item.stretched) return part;

  return {
    placed: {
      ...placed,
      height,
      boxHeight: undefined,
      part: { ...placed.part, isLast: false },
    },
    remaining: { item, isFirst: false, children: repeats },
    repeats,
  };
};

// Place every row child side by side at y=0. A break is one horizontal cut
// through all children at `height`: each keeps what fits above the line, and
// only children with leftovers reappear in the continuation. Returns null
// when a child can't fit or break — the whole row moves together.
export const place = (
  rowFragment: Fragment,
  height: number,
  pageNumber: number,
  canForce = false,
  contentAbove = false,
): FillResult | null => {
  const parts: RowPart[] = [];

  for (const childFragment of rowFragment.children) {
    const child = childFragment.item;
    const { isFirst } = childFragment;

    if (isRow(child) || isColumn(child)) {
      const inner = fillColumn(
        childFragment,
        height,
        pageNumber,
        canForce,
        contentAbove,
      );
      const broke = inner.remaining.length > 0;

      // Children sit side by side, so one contributing nothing can't be
      // fixed by breaking — the whole row has to move.
      if (broke && inner.placed.length === 0) return null;

      const { item } = inner.fragment;

      const placed = {
        item,
        y: 0,
        height: broke ? height : inner.height,
        part: { isFirst, isLast: !broke },
        boxHeight: inner.boxHeight,
        children: inner.placed,
      };

      // A cell that's done goes on only if the ones next to it advance, so it
      // can repeat even when it has nothing else to show.
      const repeats = repeatFragments(
        inner.fragment,
        inner,
        contentAbove || !broke,
      );

      const remaining = broke
        ? { item, isFirst: false, children: [...repeats, ...inner.remaining] }
        : null;

      parts.push({ placed, remaining, repeats });

      continue;
    }

    // A leaf taller than the cut line must split exactly there; declining
    // would leave this child behind while its siblings move on.
    if (isLeaf(child) && child.height > height) {
      const split = child.split?.(height) ?? null;

      if (split === null) return null;

      parts.push({
        placed: {
          item: split.current,
          y: 0,
          height,
          part: { isFirst, isLast: false },
        },
        remaining: { item: split.next, isFirst: false, children: [] },
        repeats: [],
      });

      continue;
    }

    parts.push({
      placed: {
        item: child,
        y: 0,
        height: fragmentHeight({ item: child, isFirst, children: [] }),
        part: { isFirst, isLast: true },
      },
      remaining: null,
      repeats: [],
    });
  }

  const broke = parts.some((part) => part.remaining !== null);
  const aligned = broke ? parts.map((part) => stretch(part, height)) : parts;

  return {
    placed: aligned.map((part) => part.placed),
    remaining: aligned.flatMap((part) => part.remaining ?? []),
  };
};

// Place the row's children into the space left on the page. Declines when
// any child can't fit or break, so the row moves whole to the next page.
const fit = (state: State, fragment: Fragment, index: number): StepResult => {
  const { isFirst } = fragment;
  const item = fragment.item as RowItem;

  const availableHeight = state.height - state.usedHeight;

  if (availableHeight <= 0) return DECLINE();

  const canForce = state.canForce && state.placed.length === 0;
  const contentAbove = hasContentAbove(state);
  const inner = place(
    fragment,
    availableHeight,
    state.pageNumber,
    canForce,
    contentAbove,
  );

  if (inner === null) return DECLINE();

  const broke = inner.remaining.length > 0;

  // A row slice is a break at the page bottom — not allowed inside a window.
  if (broke && state.height < state.forbidUntil) return DECLINE();

  state.placed.push({
    item,
    y: state.usedHeight,
    height: broke
      ? availableHeight
      : inner.placed.reduce((acc, child) => Math.max(acc, child.height), 0),
    part: { isFirst, isLast: !broke },
    children: inner.placed,
  });

  if (!broke) return CONTINUE();

  const continuation: Fragment = {
    item,
    isFirst: false,
    children: inner.remaining,
  };

  return DONE({
    placed: state.placed,
    remaining: [continuation, ...state.fragments.slice(index + 1)],
  });
};

export default fit;
