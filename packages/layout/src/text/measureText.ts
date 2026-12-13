import * as Yoga from 'yoga-layout/load';
import FontStore from '@react-pdf/font';

import layoutText from './layoutText';
import linesWidth from './linesWidth';
import linesHeight from './linesHeight';
import { SafePageNode, SafeTextNode } from '../types';

const ALIGNMENT_FACTORS = { center: 0.5, right: 1 };

/**
 * Yoga text measure function
 *
 * @param page
 * @param node
 * @param fontStore
 * @returns {MeasureText} measure text function
 */
const measureText =
  (
    page: SafePageNode,
    node: SafeTextNode,
    fontStore: FontStore,
  ): Yoga.MeasureFunction =>
  (width, widthMode, height) => {
    if (
      widthMode !== Yoga.MeasureMode.Exactly &&
      widthMode !== Yoga.MeasureMode.AtMost
    ) {
      return {};
    }

    // Yoga measures at the available width, then again at the flexed width.
    // Caching the first lines paints an unwrapped run inside the shrunk box,
    // so keep the lines of each width and use those of the width requested.
    // A split fragment already owns its line slice: laying the whole string
    // out again would glue the page break back and pagination never ends.
    if (!node.wasSplit) {
      // Lines reset to null (dynamic content, relayout) drop the cache too.
      if (!node.linesByWidth || !node.lines) node.linesByWidth = new Map();

      const key = Number.isFinite(width) && width > 0 ? Math.round(width) : 0;

      if (key > 0 && !node.linesByWidth.has(key)) {
        node.linesByWidth.set(key, layoutText(node, width, height, fontStore));
      }

      const lines = key > 0 ? node.linesByWidth.get(key) : null;

      if (lines) node.lines = lines;
    }

    if (widthMode === Yoga.MeasureMode.Exactly) {
      return { height: node.lines ? linesHeight(node) : 0, width };
    }

    const alignFactor = ALIGNMENT_FACTORS[node.style?.textAlign] || 0;

    if (node.lines && !node.wasSplit) {
      node.alignOffset = (width - linesWidth(node)) * alignFactor; // Compensate align in variable width containers
    }

    return {
      height: node.lines ? linesHeight(node) : 0,
      width: Math.min(width, node.lines ? linesWidth(node) : 0),
    };
  };

export default measureText;
