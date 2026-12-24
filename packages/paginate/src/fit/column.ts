import fillColumn from './fillColumn';
import repeatFragments from '../fragment/repeatFragments';
import hasContentAbove from '../fill/hasContentAbove';
import { CONTINUE, DECLINE, DONE } from '../step';
import { Fragment, State, StepResult } from '../types';

// Fill the column's children into the space left on the page. Declines when
// nothing places, so the column moves whole to the next page.
const fit = (state: State, fragment: Fragment, index: number): StepResult => {
  const { isFirst } = fragment;

  const availableHeight = state.height - state.usedHeight;

  if (availableHeight <= 0) return DECLINE();

  // Children may only force-place if this column is the first thing on the
  // page; anywhere else, moving to the next page is still an option.
  const canForce = state.canForce && state.placed.length === 0;

  const contentAbove = hasContentAbove(state);

  const inner = fillColumn(
    fragment,
    availableHeight,
    state.pageNumber,
    canForce,
    contentAbove,
  );

  const { item, children } = inner.fragment;
  const broke = inner.remaining.length > 0;

  if (broke && inner.placed.length === 0) {
    // Nothing placed. If every child remains, the column doesn't fit here — decline.
    if (inner.remaining.length === children.length) return DECLINE();

    // Fewer remaining means a forced break fired before anything
    // placed: end the page, keeping isFirst for the continuation.
    const remaining = [
      { item, isFirst, children: inner.remaining },
      ...state.fragments.slice(index + 1),
    ];

    return DONE({ placed: state.placed, remaining });
  }

  // A column split is a break at the page bottom — not allowed inside a window.
  if (broke && state.height < state.forbidUntil) return DECLINE();

  state.placed.push({
    item,
    y: state.usedHeight,
    height: broke ? availableHeight : inner.height,
    part: { isFirst, isLast: !broke },
    boxHeight: inner.boxHeight,
    children: inner.placed,
  });

  if (!broke) return CONTINUE();

  const repeats = repeatFragments(inner.fragment, inner, contentAbove);

  const continuation: Fragment = {
    item,
    isFirst: false,
    children: [...repeats, ...inner.remaining],
  };

  return DONE({
    placed: state.placed,
    remaining: [continuation, ...state.fragments.slice(index + 1)],
  });
};

export default fit;
