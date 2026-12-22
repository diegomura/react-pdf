import { MeasureFunction, YogaNode } from 'yoga-layout/load';

import { YogaInstance } from '../types';

// Yoga treats undefined, NaN and negative sizes as 0, but logs a warning for each that is never flushed nor freed.
const toValidSize = (value?: number) => (value > 0 ? value : 0);

/**
 * Owns the yoga nodes of a single layout pass.
 *
 * Errors thrown by a measure function must not unwind through yoga: WASM does
 * not restore its stack, and enough of them break every later layout. They are
 * held back and rethrown once yoga returns.
 *
 * @param yoga - Yoga instance
 * @returns Layout scope
 */
const createScope = (yoga: YogaInstance) => {
  const nodes: YogaNode[] = [];

  let failure: { error: unknown } | null = null;

  const createNode = () => {
    const node = yoga.node.create();
    nodes.push(node);
    return node;
  };

  const setMeasureFunc = (node: YogaNode, measure: MeasureFunction) => {
    node.setMeasureFunc((...args) => {
      if (failure) return { width: 0, height: 0 };

      try {
        const size = measure(...args);

        return {
          width: toValidSize(size?.width),
          height: toValidSize(size?.height),
        };
      } catch (error) {
        failure = { error };
        return { width: 0, height: 0 };
      }
    });
  };

  const calculateLayout = (node: YogaNode) => {
    node.calculateLayout();
    if (failure) throw failure.error;
  };

  const free = () => {
    nodes.forEach((node) => node.free());
    nodes.length = 0;
  };

  return { createNode, setMeasureFunc, calculateLayout, free };
};

export type YogaScope = ReturnType<typeof createScope>;

export default createScope;
