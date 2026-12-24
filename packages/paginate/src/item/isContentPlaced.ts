import isRepeat from './isRepeat';
import { PlacedItem } from '../types';

// Did anything worth looking at land on the page, or only space and repeats?
// Leaves without height are markers of content outside the flow.
const isContentPlaced = (placed: PlacedItem): boolean => {
  if (isRepeat(placed.item)) return false;
  if (placed.item.kind === 'leaf') return placed.item.height > 0;

  return !!placed.children?.some(isContentPlaced);
};

export default isContentPlaced;
