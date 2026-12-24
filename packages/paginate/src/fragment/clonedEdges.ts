import space from '../item/space';
import { ColumnItem, Fragment } from '../types';

const spaceFragment = (height: number): Fragment => ({
  item: space(height),
  isFirst: true,
  children: [],
});

// Margins only show at the very start and end of a node.
export const edgeAbove = ({ item, isFirst }: Fragment): number => {
  const { clonedEdges } = item as ColumnItem;

  if (!clonedEdges) return 0;

  return clonedEdges.top + (isFirst ? clonedEdges.marginTop : 0);
};

export const edgeBelow = ({ item }: Fragment): number => {
  const { clonedEdges } = item as ColumnItem;

  return clonedEdges ? clonedEdges.bottom + clonedEdges.marginBottom : 0;
};

// The same fragment with edges that are spent once, like any other column.
export const withoutClonedEdges = (fragment: Fragment): Fragment => ({
  ...fragment,
  item: { ...(fragment.item as ColumnItem), clonedEdges: undefined },
  children: [
    ...(fragment.isFirst ? [spaceFragment(edgeAbove(fragment))] : []),
    ...fragment.children,
    spaceFragment(edgeBelow(fragment)),
  ],
});
