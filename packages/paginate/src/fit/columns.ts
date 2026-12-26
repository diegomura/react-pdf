import fill from '../fill/fill';
import hasContentAbove from '../fill/hasContentAbove';
import reach from '../fragment/reach';
import repeatFragments from '../fragment/repeatFragments';
import isRepeat from '../item/isRepeat';
import isRepeatPlaced from '../item/isRepeatPlaced';
import { CONTINUE, DECLINE, DONE } from '../step';
import {
  ColumnsItem,
  Fragment,
  Item,
  PlacedItem,
  State,
  StepResult,
} from '../types';

interface ColumnsFill {
  columns: PlacedItem[][];
  remaining: Fragment[];
  /** A column has nothing but repeats, and the content is in the next one. */
  stranded: boolean;
  hasContent: boolean;
}

// A fill replaces the lazies in its fragments, and balancing fills the same
// fragments many times.
const copy = (fragments: Fragment[]): Fragment[] =>
  fragments.map((fragment) => ({
    ...fragment,
    children: copy(fragment.children),
  }));

const withoutLooseSplits = (item: Item): Item => {
  if (item.kind === 'leaf' && item.splitsAnywhere) {
    return { ...item, split: undefined };
  }

  if (item.kind === 'lazy') {
    return {
      ...item,
      materialize: (ctx) => item.materialize(ctx).map(withoutLooseSplits),
    };
  }

  return 'children' in item
    ? { ...item, children: item.children.map(withoutLooseSplits) }
    : item;
};

const wholeFragments = (fragments: Fragment[]): Fragment[] =>
  fragments.map((fragment) => ({
    ...fragment,
    item: withoutLooseSplits(fragment.item),
    children: wholeFragments(fragment.children),
  }));

// The space in front of a break isn't content.
const contentReach = (placed: PlacedItem[]) =>
  reach(placed.filter(({ item }) => item.kind !== 'spacer'));

const hasOnlyRepeats = (placed: PlacedItem[], fragments: Fragment[]) =>
  placed.every(
    (child) =>
      isRepeatPlaced(child) ||
      fragments.some(
        ({ item, origin }) =>
          item === child.item && origin !== undefined && isRepeat(origin),
      ),
  );

const fillColumns = (
  fragment: Fragment,
  height: number,
  state: State,
  canForce: boolean,
): ColumnsFill => {
  const contentAbove = hasContentAbove(state);
  const { columns } = fragment.item as ColumnsItem;

  let remaining = copy(fragment.children);
  let stranded = false;
  let hasContent = false;

  const filled = columns.map((_, index) => {
    if (remaining.length === 0) return [];

    const children = remaining;
    const inner = fill(
      children,
      height,
      state.pageNumber,
      canForce && index === 0,
      contentAbove,
    );
    const broke = inner.remaining.length > 0;
    const repeats = broke
      ? repeatFragments({ ...fragment, children }, inner, contentAbove)
      : [];

    const onlyRepeats = hasOnlyRepeats(inner.placed, children);

    remaining = [...repeats, ...inner.remaining];
    stranded = stranded || (broke && onlyRepeats);
    hasContent = hasContent || !onlyRepeats;

    return inner.placed;
  });

  return { columns: filled, remaining, stranded, hasContent };
};

const holdsAll = ({ remaining, stranded }: ColumnsFill) =>
  remaining.length === 0 && !stranded;

const TOLERANCE = 0.5;

// The lowest columns that still hold everything.
const balance = (
  fragment: Fragment,
  filled: ColumnsFill,
  availableHeight: number,
  state: State,
) => {
  const whole = { ...fragment, children: wholeFragments(fragment.children) };
  const filledWhole = fillColumns(whole, availableHeight, state, false);
  const canStayWhole = holdsAll(filledWhole);
  const source = canStayWhole ? whole : fragment;

  let best = canStayWhole ? filledWhole : filled;
  let max = Math.max(...best.columns.map(contentReach));
  let min = 0;

  while (max - min > TOLERANCE) {
    const height = (min + max) / 2;
    const next = fillColumns(source, height, state, false);

    if (holdsAll(next)) {
      best = next;
      max = Math.max(...next.columns.map(contentReach));
    } else {
      min = height;
    }
  }

  return { ...best, height: max };
};

const fit = (state: State, fragment: Fragment, index: number): StepResult => {
  const { isFirst } = fragment;
  const item = fragment.item as ColumnsItem;

  const availableHeight = state.height - state.usedHeight;

  if (availableHeight <= 0) return DECLINE();

  if (isFirst && item.height !== undefined && item.height <= availableHeight) {
    fragment.height = item.height;
    state.placed.push({
      item,
      y: state.usedHeight,
      height: item.height,
      part: { isFirst, isLast: true },
    });

    return CONTINUE();
  }

  const canForce = state.canForce && state.placed.length === 0;
  const filled = fillColumns(fragment, availableHeight, state, canForce);
  const broke = filled.remaining.length > 0;

  if (broke && !filled.hasContent) {
    const isEmpty = filled.columns.every((placed) => placed.length === 0);

    // A forced break fired before anything placed: go on after it.
    if (isEmpty && filled.remaining.length < fragment.children.length) {
      const remaining = [
        { item, isFirst: false, children: filled.remaining },
        ...state.fragments.slice(index + 1),
      ];

      return DONE({ placed: state.placed, remaining });
    }

    if (isEmpty || hasContentAbove(state)) return DECLINE();
  }

  if (broke && state.height < state.forbidUntil) return DECLINE();

  const { columns, height } = broke
    ? { ...filled, height: availableHeight }
    : balance(fragment, filled, availableHeight, state);

  fragment.height = height;
  state.placed.push({
    item,
    y: state.usedHeight,
    height,
    part: { isFirst, isLast: !broke },
    children: columns.map((children, column) => ({
      item: item.columns[column],
      y: 0,
      height,
      part: {
        isFirst: isFirst && column === 0,
        isLast: !broke && column === columns.length - 1,
      },
      children,
    })),
  });

  if (!broke) return CONTINUE();

  return DONE({
    placed: state.placed,
    remaining: [
      { item, isFirst: false, children: filled.remaining },
      ...state.fragments.slice(index + 1),
    ],
  });
};

export default fit;
