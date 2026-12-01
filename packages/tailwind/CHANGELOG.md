# @react-pdf/tailwind

## 0.2.3

### Patch Changes

- Updated dependencies [[`1b0edcfee1de76dffa866295fb967bb46a37f70e`](https://github.com/diegomura/react-pdf/commit/1b0edcfee1de76dffa866295fb967bb46a37f70e)]:
  - @react-pdf/types@2.15.1

## 0.2.2

### Patch Changes

- Updated dependencies [[`90340c45026f1d9c6eeb9666d139b6dbe5d3fa4e`](https://github.com/diegomura/react-pdf/commit/90340c45026f1d9c6eeb9666d139b6dbe5d3fa4e)]:
  - @react-pdf/types@2.15.0

## 0.2.1

### Patch Changes

- [#3631](https://github.com/diegomura/react-pdf/pull/3631) [`e78865a6067dafc0c9462111ac7a2640cce44a1e`](https://github.com/diegomura/react-pdf/commit/e78865a6067dafc0c9462111ac7a2640cce44a1e) Thanks [@maiconhenriquefa](https://github.com/maiconhenriquefa)! - Explain why box-shadow utilities (`shadow-*`, `ring-*`) are skipped instead of calling them invalid

- Updated dependencies []:
  - @react-pdf/types@2.14.1

## 0.2.0

### Minor Changes

- [#3536](https://github.com/diegomura/react-pdf/pull/3536) [`9c2e5119ee47e3e92beede0a12870f1ebe3ecc8e`](https://github.com/diegomura/react-pdf/commit/9c2e5119ee47e3e92beede0a12870f1ebe3ecc8e) Thanks [@diegomura](https://github.com/diegomura)! - Add `@react-pdf/tailwind`, a Tailwind CSS to react-pdf style converter. Migrated from [`react-pdf-tailwind`](https://github.com/aanckar/react-pdf-tailwind) by Andreas Anckar, with the author's permission.

  On top of the original: breakpoint and orientation variants map onto react-pdf's media queries (`lg:p-4`, `portrait:`), colour opacity is supported wherever a colour is accepted (`bg-red-500/50`, `text-black/25`), and utilities were added for react-pdf style properties that had no Tailwind mapping — `aspect-*`, `line-clamp-*`, `float-*` / `clear-*`, `skew-*`, `size-*`, and the `font-variant-numeric` utilities. Anything react-pdf can't draw — state variants like `hover:`, lengths like `w-fit`, the default `font-sans` stacks — is reported as an unsupported class rather than emitted and crashing layout.

### Patch Changes

- Updated dependencies [[`10d8365e2eb8fc3987cf94d4d61a7559f4ba1dfb`](https://github.com/diegomura/react-pdf/commit/10d8365e2eb8fc3987cf94d4d61a7559f4ba1dfb)]:
  - @react-pdf/types@2.14.0
