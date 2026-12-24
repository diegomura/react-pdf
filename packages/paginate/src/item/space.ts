import { SpacerItem } from '../types';

// Node-less blank space; edges carry across breaks, collapsing gaps drop.
const space = (height: number, collapse = false): SpacerItem => ({
  kind: 'spacer',
  height,
  split: (avail) => {
    if (!collapse && avail <= 0) return null;

    return {
      current: { kind: 'spacer', height: avail },
      next: collapse ? { kind: 'spacer', height: 0 } : space(height - avail),
    };
  },
});

export default space;
