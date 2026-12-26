import { asyncCompose } from '@react-pdf/fns';

import resolveSvg from './steps/resolveSvg';
import resolveYoga from './steps/resolveYoga';
import resolveZIndex from './steps/resolveZIndex';
import resolveAssets from './steps/resolveAssets';
import resolveStyles from './steps/resolveStyles';
import resolveFloats from './steps/resolveFloats';
import balanceColumns from './steps/balanceColumns';
import resolveColumns, { hasColumns } from './steps/resolveColumns';
import resolveOrigins from './steps/resolveOrigins';
import resolveBookmarks from './steps/resolveBookmarks';
import resolvePageSizes from './steps/resolvePageSizes';
import resolvePagination from './steps/resolvePagination';
import resolveDimensions from './steps/resolveDimensions';
import resolveTextLayout from './steps/resolveTextLayout';
import resolveInheritance from './steps/resolveInheritance';
import resolvePagePaddings from './steps/resolvePagePaddings';
import resolvePageTemplates from './steps/resolvePageTemplates';
import resolvePercentRadius from './steps/resolvePercentRadius';
import resolvePercentHeight from './steps/resolvePercentHeight';
import resolveLinkSubstitution from './steps/resolveLinkSubstitution';
import resolvePaginationNext from './paginate';
import { SafeDocumentNode, SafeNode } from './types';

// The new engine is opt-in until the cutover major. Engines work on whole
// documents, so any page asking for it — or using `layout`, which requires
// it — switches the document. Columns continue on the next page only there.
const wantsNextPagination = (root: SafeDocumentNode) =>
  root.children.some(
    (page) =>
      (page.props as any)?.experimentalPagination ||
      (page.props as any)?.layout ||
      hasColumns(page as unknown as SafeNode),
  );

const paginationStep = (root: SafeDocumentNode, fontStore) =>
  wantsNextPagination(root)
    ? resolvePaginationNext(root, fontStore)
    : resolvePagination(root, fontStore);

const layout = asyncCompose(
  resolveZIndex,
  resolveOrigins,
  resolveAssets,
  paginationStep,
  resolveTextLayout,
  resolveFloats,
  resolvePercentRadius,
  resolveDimensions,
  balanceColumns,
  resolveSvg,
  resolveAssets,
  resolveInheritance,
  resolvePercentHeight,
  resolvePagePaddings,
  resolveColumns,
  resolveStyles,
  resolveLinkSubstitution,
  resolveBookmarks,
  resolvePageTemplates,
  resolvePageSizes,
  resolveYoga,
);

export * from './types';

export default layout;
