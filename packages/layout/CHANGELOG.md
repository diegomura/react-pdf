# @react-pdf/layout

## 5.2.3

### Patch Changes

- [#3072](https://github.com/diegomura/react-pdf/pull/3072) [`07efc15d5de19b5ee4987468e8286bc8b1875b4e`](https://github.com/diegomura/react-pdf/commit/07efc15d5de19b5ee4987468e8286bc8b1875b4e) Thanks [@geonhwiii](https://github.com/geonhwiii)! - fix: return gradients from the Canvas painter so stops can be added

- [#3629](https://github.com/diegomura/react-pdf/pull/3629) [`05068896547f0595cefa6a3bb73799b11543bd22`](https://github.com/diegomura/react-pdf/commit/05068896547f0595cefa6a3bb73799b11543bd22) Thanks [@adarshsm](https://github.com/adarshsm)! - Lay out the result of a `render` prop on a `<Text>` nested inside another `<Text>`, which was dropped from the output

- [#3080](https://github.com/diegomura/react-pdf/pull/3080) [`705a8b63d71d6543179204c95738dfd1b09394b0`](https://github.com/diegomura/react-pdf/commit/705a8b63d71d6543179204c95738dfd1b09394b0) Thanks [@RNm-dove](https://github.com/RNm-dove)! - feat: add closePath and transform in renderCanvas available methods

- [#3674](https://github.com/diegomura/react-pdf/pull/3674) [`eedd64b2e37fa1d0ea9d207ba0b13f0518e995ae`](https://github.com/diegomura/react-pdf/commit/eedd64b2e37fa1d0ea9d207ba0b13f0518e995ae) Thanks [@diegomura](https://github.com/diegomura)! - fix: lay out render props of texts nested in a text with the new pagination engine

- [#3670](https://github.com/diegomura/react-pdf/pull/3670) [`63373cbf8853a3bf4e1a93037cf124f9adc687ba`](https://github.com/diegomura/react-pdf/commit/63373cbf8853a3bf4e1a93037cf124f9adc687ba) Thanks [@diegomura](https://github.com/diegomura)! - fix: apply letterSpacing and textTransform to SVG text

- [#3673](https://github.com/diegomura/react-pdf/pull/3673) [`f6d4ea7295d9a5f3a7131041aa93a394cd259b4b`](https://github.com/diegomura/react-pdf/commit/f6d4ea7295d9a5f3a7131041aa93a394cd259b4b) Thanks [@diegomura](https://github.com/diegomura)! - fix: render Unicode superscript and subscript characters (U+2070 to U+209F) the font lacks as smaller raised or lowered base characters, and stop standard fonts from drawing unrelated characters for code points outside their encoding

- Updated dependencies [[`b79b312d015382b6331c8f79c0df0e6e7c72c0b7`](https://github.com/diegomura/react-pdf/commit/b79b312d015382b6331c8f79c0df0e6e7c72c0b7), [`b730d151e2c9173409875317210cb476197d7480`](https://github.com/diegomura/react-pdf/commit/b730d151e2c9173409875317210cb476197d7480), [`90a31bd2acf34f12a29630ba679295110a4404cc`](https://github.com/diegomura/react-pdf/commit/90a31bd2acf34f12a29630ba679295110a4404cc), [`2089b23a9bed6e763e5392c5178982c40d78b137`](https://github.com/diegomura/react-pdf/commit/2089b23a9bed6e763e5392c5178982c40d78b137), [`3b82f95af862af40c413605e6ba367922c0678d6`](https://github.com/diegomura/react-pdf/commit/3b82f95af862af40c413605e6ba367922c0678d6), [`3162dd7f5508b5fe1081e458e4d492dc525849fa`](https://github.com/diegomura/react-pdf/commit/3162dd7f5508b5fe1081e458e4d492dc525849fa), [`f6d4ea7295d9a5f3a7131041aa93a394cd259b4b`](https://github.com/diegomura/react-pdf/commit/f6d4ea7295d9a5f3a7131041aa93a394cd259b4b), [`1b0edcfee1de76dffa866295fb967bb46a37f70e`](https://github.com/diegomura/react-pdf/commit/1b0edcfee1de76dffa866295fb967bb46a37f70e)]:
  - @react-pdf/stylesheet@6.3.5
  - @react-pdf/textkit@7.1.1
  - @react-pdf/font@4.3.0
  - @react-pdf/paginate@1.0.3
  - @react-pdf/types@2.15.1

## 5.2.2

### Patch Changes

- [#3654](https://github.com/diegomura/react-pdf/pull/3654) [`9c0d37f1b84d9398cce8ffb61b66b22df517e077`](https://github.com/diegomura/react-pdf/commit/9c0d37f1b84d9398cce8ffb61b66b22df517e077) Thanks [@zeitderforschung](https://github.com/zeitderforschung)! - Render an Svg with a group of hundreds of thousands of shapes instead of throwing "Maximum call stack size exceeded"

- [#3656](https://github.com/diegomura/react-pdf/pull/3656) [`d81d40771e8bec7f7e0c70aeda7913e7ecee2f42`](https://github.com/diegomura/react-pdf/commit/d81d40771e8bec7f7e0c70aeda7913e7ecee2f42) Thanks [@zeitderforschung](https://github.com/zeitderforschung)! - Draw svg strokes with a linear or radial gradient given as `stroke="url(#id)"` instead of black

- Updated dependencies [[`890aba0f7b5c272e80700f9fb89af2274c40ab6f`](https://github.com/diegomura/react-pdf/commit/890aba0f7b5c272e80700f9fb89af2274c40ab6f), [`270f3bd214fe3da2e25e46414846e6ae268f5b71`](https://github.com/diegomura/react-pdf/commit/270f3bd214fe3da2e25e46414846e6ae268f5b71), [`90340c45026f1d9c6eeb9666d139b6dbe5d3fa4e`](https://github.com/diegomura/react-pdf/commit/90340c45026f1d9c6eeb9666d139b6dbe5d3fa4e), [`633a0b024cd349121a528a253a92c600b3b37016`](https://github.com/diegomura/react-pdf/commit/633a0b024cd349121a528a253a92c600b3b37016)]:
  - @react-pdf/textkit@7.1.0
  - @react-pdf/font@4.2.0
  - @react-pdf/types@2.15.0
  - @react-pdf/stylesheet@6.3.4

## 5.2.1

### Patch Changes

- [#3610](https://github.com/diegomura/react-pdf/pull/3610) [`50f4fb95d6c241b657b8d9db1675a76b38660f04`](https://github.com/diegomura/react-pdf/commit/50f4fb95d6c241b657b8d9db1675a76b38660f04) Thanks [@adarshsm](https://github.com/adarshsm)! - Fix pagination looping forever when the first child of a container has `break` and the page has a `fixed` element

- [#3604](https://github.com/diegomura/react-pdf/pull/3604) [`7ca50af3fd5746955ba18cab7f815f1d62d53813`](https://github.com/diegomura/react-pdf/commit/7ca50af3fd5746955ba18cab7f815f1d62d53813) Thanks [@adarshsm](https://github.com/adarshsm)! - Fix `flexShrink: 0` (and `flex: 'none'`, Tailwind `shrink-0`) being reset to `1`, so the node still shrank.

- [#3602](https://github.com/diegomura/react-pdf/pull/3602) [`ec92c81d74c4a24cc4f706e3cd49691252b93ef4`](https://github.com/diegomura/react-pdf/commit/ec92c81d74c4a24cc4f706e3cd49691252b93ef4) Thanks [@iliev-blnk](https://github.com/iliev-blnk)! - fix: declare the packages imported by published type declarations as dependencies (`@types/fontkit` in font and textkit, `@react-pdf/font` in textkit and layout), so they type-check with `skipLibCheck: false`

- [#3628](https://github.com/diegomura/react-pdf/pull/3628) [`1092d61de79bcc1f43164428c75eef0584707d08`](https://github.com/diegomura/react-pdf/commit/1092d61de79bcc1f43164428c75eef0584707d08) Thanks [@peterolkhov](https://github.com/peterolkhov)! - Honor `fixed={false}` when deciding page breaks and measuring the presence of following siblings.

- [#3574](https://github.com/diegomura/react-pdf/pull/3574) [`18b6740a0086cae6aa8a01f0d1385c5e03276d82`](https://github.com/diegomura/react-pdf/commit/18b6740a0086cae6aa8a01f0d1385c5e03276d82) Thanks [@philippelef](https://github.com/philippelef)! - Improve layout performance for documents with many nodes by using linear-time tree traversal queues.

- [#3151](https://github.com/diegomura/react-pdf/pull/3151) [`940747b20aedf57705a9deccb599d258aa0a3ea5`](https://github.com/diegomura/react-pdf/commit/940747b20aedf57705a9deccb599d258aa0a3ea5) Thanks [@EvHaus](https://github.com/EvHaus)! - Treat an explicit `wrap={undefined}` like an omitted `wrap` prop (default `true`). `null` and `false` still disable wrapping.

- [#3625](https://github.com/diegomura/react-pdf/pull/3625) [`eeae3fecfddeb680fb09264ad2bed0b1a83b6c73`](https://github.com/diegomura/react-pdf/commit/eeae3fecfddeb680fb09264ad2bed0b1a83b6c73) Thanks [@ntltd](https://github.com/ntltd)! - Fix the `Buffer is not defined` warning logged in browsers for each image: `fetchImage` no longer reads the `Buffer` global once the image is loaded, so images from a url or a data URI get their cache key again.

- [#3149](https://github.com/diegomura/react-pdf/pull/3149) [`e75eb325dd759edd152dbfe7da44b43092516aab`](https://github.com/diegomura/react-pdf/commit/e75eb325dd759edd152dbfe7da44b43092516aab) Thanks [@plckr](https://github.com/plckr)! - Render prop can now be passed as undefined

- [#3608](https://github.com/diegomura/react-pdf/pull/3608) [`7d86485b65aefefde1e5e811edeae135ca42c557`](https://github.com/diegomura/react-pdf/commit/7d86485b65aefefde1e5e811edeae135ca42c557) Thanks [@Seybel](https://github.com/Seybel)! - Fix SVG definitions being ignored when an `<Svg>` has more than one `<Defs>`. Gradients, clip paths and markers are now read from every top-level `<Defs>`, not just the first one. If the same id is defined more than once, the first definition is used, like in browsers.

- [#3630](https://github.com/diegomura/react-pdf/pull/3630) [`eb3ec5cdeac32f080903803622a6d57de1543241`](https://github.com/diegomura/react-pdf/commit/eb3ec5cdeac32f080903803622a6d57de1543241) Thanks [@adarshsm](https://github.com/adarshsm)! - Keep the last line of a text on the page when it fits exactly, instead of moving it (or the whole text) to the next page because of float rounding

- Updated dependencies [[`5dbd6d82686c8819c011a55960161fa27e4de47a`](https://github.com/diegomura/react-pdf/commit/5dbd6d82686c8819c011a55960161fa27e4de47a), [`4d40a836ef2540b6512071fa6fb58ff5be24ea2e`](https://github.com/diegomura/react-pdf/commit/4d40a836ef2540b6512071fa6fb58ff5be24ea2e), [`ec92c81d74c4a24cc4f706e3cd49691252b93ef4`](https://github.com/diegomura/react-pdf/commit/ec92c81d74c4a24cc4f706e3cd49691252b93ef4), [`38b573aea445d9acb91bf64ea8b1753a9848ed0b`](https://github.com/diegomura/react-pdf/commit/38b573aea445d9acb91bf64ea8b1753a9848ed0b), [`c987d165e1a13da7bcbd606ec0ca5bad5727ef6b`](https://github.com/diegomura/react-pdf/commit/c987d165e1a13da7bcbd606ec0ca5bad5727ef6b), [`afb755da20838f931d826a91b1b41d48518c0439`](https://github.com/diegomura/react-pdf/commit/afb755da20838f931d826a91b1b41d48518c0439), [`f26e3187e2f4daab14f02d71e41e1eb8a2d17bc3`](https://github.com/diegomura/react-pdf/commit/f26e3187e2f4daab14f02d71e41e1eb8a2d17bc3)]:
  - @react-pdf/font@4.1.3
  - @react-pdf/image@3.1.3
  - @react-pdf/textkit@7.0.2
  - @react-pdf/paginate@1.0.2
  - @react-pdf/stylesheet@6.3.3
  - @react-pdf/types@2.14.1

## 5.2.0

### Minor Changes

- [#3529](https://github.com/diegomura/react-pdf/pull/3529) [`10d8365e2eb8fc3987cf94d4d61a7559f4ba1dfb`](https://github.com/diegomura/react-pdf/commit/10d8365e2eb8fc3987cf94d4d61a7559f4ba1dfb) Thanks [@diegomura](https://github.com/diegomura)! - feat: add `conformance` Document prop for PDF/A output

  Produces PDF/A-1/2/3 (b-level) output with XMP conformance metadata and an sRGB OutputIntent. `pdfVersion` defaults to what the chosen level requires. Fonts must be registered (not the built-in standard 14) to fully validate.

### Patch Changes

- Updated dependencies [[`10d8365e2eb8fc3987cf94d4d61a7559f4ba1dfb`](https://github.com/diegomura/react-pdf/commit/10d8365e2eb8fc3987cf94d4d61a7559f4ba1dfb)]:
  - @react-pdf/types@2.14.0
  - @react-pdf/stylesheet@6.3.2

## 5.1.1

### Patch Changes

- Updated dependencies [[`df39d4cf2f18ee234b4f6c7674d94bdfc4742489`](https://github.com/diegomura/react-pdf/commit/df39d4cf2f18ee234b4f6c7674d94bdfc4742489), [`6dc0901c26354dc5a38ed302ef76d371d74d8d61`](https://github.com/diegomura/react-pdf/commit/6dc0901c26354dc5a38ed302ef76d371d74d8d61), [`a291d4fb45b6260861868b973b24e9a49915f6a0`](https://github.com/diegomura/react-pdf/commit/a291d4fb45b6260861868b973b24e9a49915f6a0)]:
  - @react-pdf/textkit@7.0.1
  - @react-pdf/types@2.13.1
  - @react-pdf/stylesheet@6.3.1

## 5.1.0

### Minor Changes

- [#3506](https://github.com/diegomura/react-pdf/pull/3506) [`1606f73d1073b9885a922abdc245a233d49ab25d`](https://github.com/diegomura/react-pdf/commit/1606f73d1073b9885a922abdc245a233d49ab25d) Thanks [@diegomura](https://github.com/diegomura)! - Mark pagination split fragments with a required `wasSplit` flag on node types

- [#3440](https://github.com/diegomura/react-pdf/pull/3440) [`06dfada8630d00005752eec711219cf290ce76ea`](https://github.com/diegomura/react-pdf/commit/06dfada8630d00005752eec711219cf290ce76ea) Thanks [@manuelmeister](https://github.com/manuelmeister)! - Add support for fontFeatureSettings to customize ligatures, tabular number display, and other font features.

- [#3514](https://github.com/diegomura/react-pdf/pull/3514) [`ab80c0a2e1200ac6d4fd63e911e9c676d6e22f09`](https://github.com/diegomura/react-pdf/commit/ab80c0a2e1200ac6d4fd63e911e9c676d6e22f09) Thanks [@diegomura](https://github.com/diegomura)! - feat: shape-outside support for floats (circle, ellipse, polygon, inset)

- [#3286](https://github.com/diegomura/react-pdf/pull/3286) [`a56871451b3161f96c53e5ced866ac1b0a288ff1`](https://github.com/diegomura/react-pdf/commit/a56871451b3161f96c53e5ced866ac1b0a288ff1) Thanks [@exoego](https://github.com/exoego)! - feat: wrapping text around image and view (float)

### Patch Changes

- [#3511](https://github.com/diegomura/react-pdf/pull/3511) [`d3c4667617c1b97c638a6e89e638879e902c9c52`](https://github.com/diegomura/react-pdf/commit/d3c4667617c1b97c638a6e89e638879e902c9c52) Thanks [@diegomura](https://github.com/diegomura)! - Support ellipse and polygon exclusion shapes for text wrapping, groundwork for CSS `shape-outside`. Breaking: the `Container.excludeRects` prop is renamed to `exclusions` and now accepts `ExclusionShape[]` (rect, ellipse, or polygon, each with an optional `extend` side)

- Updated dependencies [[`533340e6ae0908732612d4e5350a69dcb70e76db`](https://github.com/diegomura/react-pdf/commit/533340e6ae0908732612d4e5350a69dcb70e76db), [`76620f6208365e0e0863787e06bbd78f61c8e1fb`](https://github.com/diegomura/react-pdf/commit/76620f6208365e0e0863787e06bbd78f61c8e1fb), [`d3c4667617c1b97c638a6e89e638879e902c9c52`](https://github.com/diegomura/react-pdf/commit/d3c4667617c1b97c638a6e89e638879e902c9c52), [`06dfada8630d00005752eec711219cf290ce76ea`](https://github.com/diegomura/react-pdf/commit/06dfada8630d00005752eec711219cf290ce76ea), [`ab80c0a2e1200ac6d4fd63e911e9c676d6e22f09`](https://github.com/diegomura/react-pdf/commit/ab80c0a2e1200ac6d4fd63e911e9c676d6e22f09), [`a56871451b3161f96c53e5ced866ac1b0a288ff1`](https://github.com/diegomura/react-pdf/commit/a56871451b3161f96c53e5ced866ac1b0a288ff1)]:
  - @react-pdf/textkit@7.0.0
  - @react-pdf/paginate@1.0.1
  - @react-pdf/stylesheet@6.3.0
  - @react-pdf/types@2.13.0

## 5.0.0

### Major Changes

- [#3500](https://github.com/diegomura/react-pdf/pull/3500) [`572cedc23493e4a3085e259bf129ceec458418bd`](https://github.com/diegomura/react-pdf/commit/572cedc23493e4a3085e259bf129ceec458418bd) Thanks [@diegomura](https://github.com/diegomura)! - Move render-prop element conversion from layout to the renderer

  Render props are now wrapped at the reconciler boundary: by the time layout
  calls them they return internal instances, not React elements. Layout's
  `createInstances` is deleted and `resolvePagination` consumes instances
  directly.

  **Breaking (layout):** anyone calling `@react-pdf/layout` directly with
  trees whose render props return React elements must convert the result
  before handing it to layout — the contract is now instance arrays. Users of
  `@react-pdf/renderer` are unaffected: the renderer performs the conversion.

### Minor Changes

- [#3505](https://github.com/diegomura/react-pdf/pull/3505) [`ae9a9983e8bd8b63c3873000531a8307e22c7bae`](https://github.com/diegomura/react-pdf/commit/ae9a9983e8bd8b63c3873000531a8307e22c7bae) Thanks [@diegomura](https://github.com/diegomura)! - Experimental pagination engine, opt-in per page

  A new pagination engine ships alongside the current one: content is
  measured once and packed into pages instead of relayouting on every split,
  making long documents paginate orders of magnitude faster (a 300-page
  document drops from ~40s to ~200ms).

  Opt in with `<Page experimentalPagination>` — any page opting in switches
  the whole document. The default behavior is unchanged.

  Under the new engine:

  - `<Page layout={Layout}>` renders per-page chrome (headers, footers,
    sidebars) around the content. The layout component receives
    `{ pageNumber, totalPages, subPageNumber, subPageTotalPages }` and the
    page content as `children`, and runs once per output page. Using `layout`
    implies `experimentalPagination`.
  - One `fixed` semantic: in-flow fixed elements repeat at the top of every
    page they span; footers are the layout's job.
  - `minPresenceAhead` is supported, with one refinement: a trailing element
    with nothing after it stays in place instead of moving to its own page.

  The current engine remains the default until the next major, when the new
  engine takes over.

### Patch Changes

- Updated dependencies [[`d38d17759b3856ab64c69101bd359aace4b532fc`](https://github.com/diegomura/react-pdf/commit/d38d17759b3856ab64c69101bd359aace4b532fc), [`ae9a9983e8bd8b63c3873000531a8307e22c7bae`](https://github.com/diegomura/react-pdf/commit/ae9a9983e8bd8b63c3873000531a8307e22c7bae), [`482d7cd600ffa28c60b5db46e7eb1466398feb7b`](https://github.com/diegomura/react-pdf/commit/482d7cd600ffa28c60b5db46e7eb1466398feb7b), [`cb445c063adf87c2f250d11f7c36a71c7695bc61`](https://github.com/diegomura/react-pdf/commit/cb445c063adf87c2f250d11f7c36a71c7695bc61), [`cf1348df7bfbc8091ff495320a3ae798569ccc4e`](https://github.com/diegomura/react-pdf/commit/cf1348df7bfbc8091ff495320a3ae798569ccc4e)]:
  - @react-pdf/stylesheet@6.2.4
  - @react-pdf/primitives@4.4.0
  - @react-pdf/types@2.12.0
  - @react-pdf/paginate@1.0.0
  - @react-pdf/textkit@6.4.2
  - @react-pdf/image@3.1.2

## 4.7.1

### Patch Changes

- Updated dependencies [[`6f94a82ea4306b0fd9c7c161f9c44609be7f6f39`](https://github.com/diegomura/react-pdf/commit/6f94a82ea4306b0fd9c7c161f9c44609be7f6f39)]:
  - @react-pdf/textkit@6.4.1
  - @react-pdf/types@2.11.3
  - @react-pdf/stylesheet@6.2.3

## 4.7.0

### Minor Changes

- [#3458](https://github.com/diegomura/react-pdf/pull/3458) [`627acbe0`](https://github.com/diegomura/react-pdf/commit/627acbe082414a7d7e0f9bf0cba8c3a8be8fa8d6) Thanks [@Codex-](https://github.com/Codex-)! - feat: expose `hyphenationPenalty` on `Text` props

### Patch Changes

- Updated dependencies [[`aeaa7a76`](https://github.com/diegomura/react-pdf/commit/aeaa7a76b92e6d7b79617418e10e1ca784509cee), [`06c188bd`](https://github.com/diegomura/react-pdf/commit/06c188bd1365a85a9935597c5e4b6402584f2427), [`6d7c2b79`](https://github.com/diegomura/react-pdf/commit/6d7c2b79187a85d0da7e3b45bd65373fdd7e928e), [`111503c2`](https://github.com/diegomura/react-pdf/commit/111503c244615c98d35c958351beef4c61a0244d), [`86c9fd88`](https://github.com/diegomura/react-pdf/commit/86c9fd8867b694eb607d8ae7df9145e86d8c8465)]:
  - @react-pdf/textkit@6.4.0
  - @react-pdf/image@3.1.1
  - @react-pdf/types@2.11.2
  - @react-pdf/stylesheet@6.2.2

## 4.6.1

### Patch Changes

- Updated dependencies [[`143af597`](https://github.com/diegomura/react-pdf/commit/143af597ead7f59f695785a622b030749d2e8dae), [`5689bc18`](https://github.com/diegomura/react-pdf/commit/5689bc1824c760d3cee2f31c8d983d78d3067d63)]:
  - @react-pdf/textkit@6.3.0
  - @react-pdf/types@2.11.1
  - @react-pdf/stylesheet@6.2.1

## 4.6.0

### Minor Changes

- [#3281](https://github.com/diegomura/react-pdf/pull/3281) [`0138fddd`](https://github.com/diegomura/react-pdf/commit/0138fddd1696780774ebe322d30c3210a5924a7d) Thanks [@exoego](https://github.com/exoego)! - feat: Support loading external SVG file via <Image src="foo.svg" />

- [#3365](https://github.com/diegomura/react-pdf/pull/3365) [`27d1b487`](https://github.com/diegomura/react-pdf/commit/27d1b4877507b874a6cd7face5e86cd236d2a42f) Thanks [@diegomura](https://github.com/diegomura)! - feat(svg): extract svg parser

- [#3366](https://github.com/diegomura/react-pdf/pull/3366) [`4444f355`](https://github.com/diegomura/react-pdf/commit/4444f3555e3381397b33297e3f121a81db06a370) Thanks [@diegomura](https://github.com/diegomura)! - feat: svg markers support

### Patch Changes

- Updated dependencies [[`ccfcc632`](https://github.com/diegomura/react-pdf/commit/ccfcc632313152a7752bbe76c6a81c27efc93ef4), [`0138fddd`](https://github.com/diegomura/react-pdf/commit/0138fddd1696780774ebe322d30c3210a5924a7d), [`b01f5b72`](https://github.com/diegomura/react-pdf/commit/b01f5b72243661606238954922e74ec394ed23bb), [`27d1b487`](https://github.com/diegomura/react-pdf/commit/27d1b4877507b874a6cd7face5e86cd236d2a42f), [`4444f355`](https://github.com/diegomura/react-pdf/commit/4444f3555e3381397b33297e3f121a81db06a370)]:
  - @react-pdf/image@3.1.0
  - @react-pdf/stylesheet@6.2.0
  - @react-pdf/primitives@4.3.0
  - @react-pdf/types@2.11.0

## 4.5.1

### Patch Changes

- Updated dependencies [[`f30cf001`](https://github.com/diegomura/react-pdf/commit/f30cf0013336d0f6ccfd7b103fee66a203ac6b07), [`7fa9c06e`](https://github.com/diegomura/react-pdf/commit/7fa9c06e65760272e0994d0a61dc4a53b081a816), [`7b37bc8c`](https://github.com/diegomura/react-pdf/commit/7b37bc8c744d3805fd696f7d961d70cf47258dcf), [`b28b61cf`](https://github.com/diegomura/react-pdf/commit/b28b61cf2ce5b1f0ae5b78551cf987d06df8c6c0)]:
  - @react-pdf/textkit@6.2.0

## 4.5.0

### Minor Changes

- [#3344](https://github.com/diegomura/react-pdf/pull/3344) [`a70013e7`](https://github.com/diegomura/react-pdf/commit/a70013e7457a28bd4fbda53a5cecfc219da5e1ea) Thanks [@diegomura](https://github.com/diegomura)! - feat: password protection support

- [#3336](https://github.com/diegomura/react-pdf/pull/3336) [`342938a4`](https://github.com/diegomura/react-pdf/commit/342938a45ede4e57f969a2861f11c64e2ca48575) Thanks [@diegomura](https://github.com/diegomura)! - feat: add link hitslop

- [#3342](https://github.com/diegomura/react-pdf/pull/3342) [`aa3ccf4c`](https://github.com/diegomura/react-pdf/commit/aa3ccf4c2abadb528fd6073e2dceb2a03db27c7d) Thanks [@diegomura](https://github.com/diegomura)! - feat: add image background

- [#3339](https://github.com/diegomura/react-pdf/pull/3339) [`6109b424`](https://github.com/diegomura/react-pdf/commit/6109b424a42f7e83510539592afcab1824560715) Thanks [@diegomura](https://github.com/diegomura)! - feat: responsive images

### Patch Changes

- Updated dependencies [[`a70013e7`](https://github.com/diegomura/react-pdf/commit/a70013e7457a28bd4fbda53a5cecfc219da5e1ea), [`342938a4`](https://github.com/diegomura/react-pdf/commit/342938a45ede4e57f969a2861f11c64e2ca48575), [`aa3ccf4c`](https://github.com/diegomura/react-pdf/commit/aa3ccf4c2abadb528fd6073e2dceb2a03db27c7d), [`6109b424`](https://github.com/diegomura/react-pdf/commit/6109b424a42f7e83510539592afcab1824560715)]:
  - @react-pdf/types@2.10.0
  - @react-pdf/primitives@4.2.0
  - @react-pdf/stylesheet@6.1.4

## 4.4.3

### Patch Changes

- [#3321](https://github.com/diegomura/react-pdf/pull/3321) [`39886cd7`](https://github.com/diegomura/react-pdf/commit/39886cd77b9bad2b7012eba31778dfcce1983562) Thanks [@StephaneRavet](https://github.com/StephaneRavet)! - fix(layout): fix minPresenceAhead ignored when element has no future siblings

- [#3328](https://github.com/diegomura/react-pdf/pull/3328) [`7d05a6d9`](https://github.com/diegomura/react-pdf/commit/7d05a6d9898fb555f45e108e61dc69c24a7ea1a6) Thanks [@diegomura](https://github.com/diegomura)! - feat(layout): ignore word joiner codepoint

- Updated dependencies [[`16cf5bd7`](https://github.com/diegomura/react-pdf/commit/16cf5bd7006ee1f64d37d3b9ee72e576ee03e343), [`c40bfdec`](https://github.com/diegomura/react-pdf/commit/c40bfdec3485b00844d9fffeab06d173e2d14dcf), [`5b6a6a4a`](https://github.com/diegomura/react-pdf/commit/5b6a6a4a67fc5156b5d937e4a59a4ab9e5150785), [`2ca8ae83`](https://github.com/diegomura/react-pdf/commit/2ca8ae83fcc113b44b28b5397099bfda9d142212), [`c4a9e4c0`](https://github.com/diegomura/react-pdf/commit/c4a9e4c0b7f1eb2aef885dffb4505f4204f7ce55), [`01e1fbbe`](https://github.com/diegomura/react-pdf/commit/01e1fbbe5a214744b7e4607e65fa45b3554390b2)]:
  - @react-pdf/textkit@6.1.1
  - @react-pdf/fns@3.1.3
  - @react-pdf/stylesheet@6.1.3
  - @react-pdf/types@2.9.3

## 4.4.2

### Patch Changes

- [#3254](https://github.com/diegomura/react-pdf/pull/3254) [`cc1aff24`](https://github.com/diegomura/react-pdf/commit/cc1aff2454263f64d1f79c9df051d21d74f8d7cf) Thanks [@rafw87](https://github.com/rafw87)! - fix duplicated bookmarks when View is spanning multiple pages

- Updated dependencies [[`a5979c15`](https://github.com/diegomura/react-pdf/commit/a5979c1568761107076172e4c1843e66f62a08ab), [`f034491b`](https://github.com/diegomura/react-pdf/commit/f034491b1f77ce6f18a5db88e70b10b9c502ca35), [`04922fea`](https://github.com/diegomura/react-pdf/commit/04922fea2e60930ac550ec31beaeb7f20551cf63)]:
  - @react-pdf/image@3.0.4
  - @react-pdf/textkit@6.1.0
  - @react-pdf/types@2.9.2
  - @react-pdf/stylesheet@6.1.2

## 4.4.1

### Patch Changes

- [#3152](https://github.com/diegomura/react-pdf/pull/3152) [`beaffd3d`](https://github.com/diegomura/react-pdf/commit/beaffd3d2bb5ac81033ef53421413662d6d71158) Thanks [@Namchee](https://github.com/Namchee)! - chore: replace emoji-regex with emoji-regex-xs

- [#3190](https://github.com/diegomura/react-pdf/pull/3190) [`a99d10fb`](https://github.com/diegomura/react-pdf/commit/a99d10fb2fbb6bfeb233ccb9bf0b703ed092e8d5) Thanks [@carlobeltrame](https://github.com/carlobeltrame)! - Fix yoga error Invalid array length at Array.push(<anonymous>)
  Fix infinite loop while wrapping pages

- [#3203](https://github.com/diegomura/react-pdf/pull/3203) [`ec063bec`](https://github.com/diegomura/react-pdf/commit/ec063bec8d6a56df42849a8e66521fad7719dc29) Thanks [@100Gyeon](https://github.com/100Gyeon)! - fix: prevent unhandled promise rejections when loading emoji images

- Updated dependencies []:
  - @react-pdf/types@2.9.1
  - @react-pdf/stylesheet@6.1.1

## 4.4.0

### Minor Changes

- [#3112](https://github.com/diegomura/react-pdf/pull/3112) [`f89f75c1`](https://github.com/diegomura/react-pdf/commit/f89f75c1f132ba19b54847c3ac23efec675f8d0a) Thanks [@diegomura](https://github.com/diegomura)! - feat: add xLinkHref, gradientTransform and gradientUnits support

### Patch Changes

- Updated dependencies [[`f89f75c1`](https://github.com/diegomura/react-pdf/commit/f89f75c1f132ba19b54847c3ac23efec675f8d0a)]:
  - @react-pdf/stylesheet@6.1.0
  - @react-pdf/types@2.9.0

## 4.3.1

### Patch Changes

- [`e257f7ee`](https://github.com/diegomura/react-pdf/commit/e257f7ee18ff09f4895cd16c0b21b824678384c8) Thanks [@diegomura](https://github.com/diegomura)! - fix: font store types

- Updated dependencies []:
  - @react-pdf/types@2.8.2
  - @react-pdf/stylesheet@6.0.2

## 4.3.0

### Minor Changes

- [#3100](https://github.com/diegomura/react-pdf/pull/3100) [`a9ef6416`](https://github.com/diegomura/react-pdf/commit/a9ef6416473c86f6d8fe35c3d7231e642d6ae265) Thanks [@diegomura](https://github.com/diegomura)! - feat: support percentage gap

- [#3102](https://github.com/diegomura/react-pdf/pull/3102) [`24690f52`](https://github.com/diegomura/react-pdf/commit/24690f5238e4eacf28351cf9996856a7d196d29e) Thanks [@diegomura](https://github.com/diegomura)! - feat: handle standard fonts in fonts package

- [#3092](https://github.com/diegomura/react-pdf/pull/3092) [`481b536f`](https://github.com/diegomura/react-pdf/commit/481b536f4ad145fb227829399b85a35838a506f8) Thanks [@diegomura](https://github.com/diegomura)! - refactor: convert layout package to TS

- [#3103](https://github.com/diegomura/react-pdf/pull/3103) [`b06d3a0f`](https://github.com/diegomura/react-pdf/commit/b06d3a0f64593ac18097efd061334f1e5bd70095) Thanks [@diegomura](https://github.com/diegomura)! - refactor: unify font substitution engines

### Patch Changes

- [#3104](https://github.com/diegomura/react-pdf/pull/3104) [`ddfa3675`](https://github.com/diegomura/react-pdf/commit/ddfa367587618b313b4b0b3b57a9a7631e8e7604) Thanks [@diegomura](https://github.com/diegomura)! - feat(textkit): expect font array

- [#3098](https://github.com/diegomura/react-pdf/pull/3098) [`bfb51ec0`](https://github.com/diegomura/react-pdf/commit/bfb51ec09b851c52659ce16fed1286173e9516a9) Thanks [@diegomura](https://github.com/diegomura)! - refactor: convert render package to TS

- [#3101](https://github.com/diegomura/react-pdf/pull/3101) [`fce45ea5`](https://github.com/diegomura/react-pdf/commit/fce45ea5860038e7f3b227cabf0dd6212f4404b8) Thanks [@diegomura](https://github.com/diegomura)! - fix: layout package types

- Updated dependencies [[`2a4f1bfc`](https://github.com/diegomura/react-pdf/commit/2a4f1bfca6b84e6c6bbde683447ce8079a1febbe), [`7cd66e4f`](https://github.com/diegomura/react-pdf/commit/7cd66e4fc37cd1393adc6250a919fe2629812082), [`ddfa3675`](https://github.com/diegomura/react-pdf/commit/ddfa367587618b313b4b0b3b57a9a7631e8e7604), [`3fb01a90`](https://github.com/diegomura/react-pdf/commit/3fb01a90e590a31c097b3422fc911af61d65420a), [`c7b74963`](https://github.com/diegomura/react-pdf/commit/c7b749632f07db7808d58d99357dc830d4895da8), [`bfb51ec0`](https://github.com/diegomura/react-pdf/commit/bfb51ec09b851c52659ce16fed1286173e9516a9), [`24690f52`](https://github.com/diegomura/react-pdf/commit/24690f5238e4eacf28351cf9996856a7d196d29e), [`481b536f`](https://github.com/diegomura/react-pdf/commit/481b536f4ad145fb227829399b85a35838a506f8), [`b06d3a0f`](https://github.com/diegomura/react-pdf/commit/b06d3a0f64593ac18097efd061334f1e5bd70095)]:
  - @react-pdf/stylesheet@6.0.1
  - @react-pdf/types@2.8.1
  - @react-pdf/textkit@6.0.0
  - @react-pdf/image@3.0.3
  - @react-pdf/fns@3.1.2

## 4.2.3

### Patch Changes

- [#3082](https://github.com/diegomura/react-pdf/pull/3082) [`24fe4bf8`](https://github.com/diegomura/react-pdf/commit/24fe4bf894fff055121926488b30d0bf212a9c45) Thanks [@diegomura](https://github.com/diegomura)! - feat: rework and type stylesheet package

- [#3077](https://github.com/diegomura/react-pdf/pull/3077) [`442ce355`](https://github.com/diegomura/react-pdf/commit/442ce35534f916b9146a35fd03870387ed488d92) Thanks [@diegomura](https://github.com/diegomura)! - refactor: convert textkit package to TS

- Updated dependencies [[`226467e3`](https://github.com/diegomura/react-pdf/commit/226467e39443d3690b8f8c3298aa8278b43fbfa6), [`96c2464d`](https://github.com/diegomura/react-pdf/commit/96c2464dfaa7294e0d79b7ed64743bfd7b1a8c72), [`24fe4bf8`](https://github.com/diegomura/react-pdf/commit/24fe4bf894fff055121926488b30d0bf212a9c45), [`700535c5`](https://github.com/diegomura/react-pdf/commit/700535c57ff1b105d923be70f4fc4bfdf4479f91), [`442ce355`](https://github.com/diegomura/react-pdf/commit/442ce35534f916b9146a35fd03870387ed488d92), [`8d39fc46`](https://github.com/diegomura/react-pdf/commit/8d39fc4602730755ee63824ad4ed6ecd1bcd059f), [`3007d34a`](https://github.com/diegomura/react-pdf/commit/3007d34ad3e10bf32ada3631938f5bb08e1c549f)]:
  - @react-pdf/pdfkit@4.0.2
  - @react-pdf/primitives@4.1.1
  - @react-pdf/types@2.8.0
  - @react-pdf/stylesheet@6.0.0
  - @react-pdf/fns@3.1.1
  - @react-pdf/textkit@5.0.3
  - @react-pdf/image@3.0.2

## 4.2.2

### Patch Changes

- Updated dependencies [[`d36ace66`](https://github.com/diegomura/react-pdf/commit/d36ace66c77d57d845894e89772be7ae0cdd25ee)]:
  - @react-pdf/fns@3.1.0
  - @react-pdf/stylesheet@5.2.2
  - @react-pdf/textkit@5.0.2

## 4.2.1

### Patch Changes

- [`fabecc56`](https://github.com/diegomura/react-pdf/commit/fabecc56727dfb6d590a3fa1e11f50250ecbbea1) Thanks [@diegomura](https://github.com/diegomura)! - chore: bump yoga-layout

- Updated dependencies [[`7cd71714`](https://github.com/diegomura/react-pdf/commit/7cd7171472b0f300db56b7805c5f966bf4ced6e2), [`01944231`](https://github.com/diegomura/react-pdf/commit/01944231a342d502b832aeecb4c313020b8360c8), [`6d875056`](https://github.com/diegomura/react-pdf/commit/6d875056a07e8479ef695416c1fed575491b6ff1), [`49daae8f`](https://github.com/diegomura/react-pdf/commit/49daae8fdfba672a3e828847232ee9b70bb51711), [`5cc47319`](https://github.com/diegomura/react-pdf/commit/5cc47319bb428f6d4bcad21cd6dba9afca5cdc17), [`aa0f6725`](https://github.com/diegomura/react-pdf/commit/aa0f672589683a66abc79f838291996ae9aaffb8)]:
  - @react-pdf/primitives@4.1.0
  - @react-pdf/types@2.7.1
  - @react-pdf/pdfkit@4.0.1
  - @react-pdf/stylesheet@5.2.1

## 4.2.0

### Minor Changes

- [#2773](https://github.com/diegomura/react-pdf/pull/2773) [`18834efa`](https://github.com/diegomura/react-pdf/commit/18834efac2787a636c378718fee40cbe74f01ab8) Thanks [@nikischin](https://github.com/nikischin)! - Changed unit behavior according to PDF spec. Please note that all unitless values are considered as user unit which is a 72dpi equality of the value. This is according to PDF spec and ensures a consistent layout independent of the dpi setting.

### Patch Changes

- Updated dependencies [[`18834efa`](https://github.com/diegomura/react-pdf/commit/18834efac2787a636c378718fee40cbe74f01ab8)]:
  - @react-pdf/stylesheet@5.2.0

## 4.1.3

### Patch Changes

- Updated dependencies [[`00bfdc1e`](https://github.com/diegomura/react-pdf/commit/00bfdc1e5a6c673d2de7b3ab09d5020e932562fb)]:
  - @react-pdf/textkit@5.0.1

## 4.1.2

### Patch Changes

- [#2955](https://github.com/diegomura/react-pdf/pull/2955) [`425f1183`](https://github.com/diegomura/react-pdf/commit/425f1183bba9a83fd5712a1371abb6cea2ed8fca) Thanks [@diegomura](https://github.com/diegomura)! - feat: support rem units

- [#2952](https://github.com/diegomura/react-pdf/pull/2952) [`2c3c887e`](https://github.com/diegomura/react-pdf/commit/2c3c887ea2d3aed2863f49bff375d08feaf975aa) Thanks [@diegomura](https://github.com/diegomura)! - feat: support multiple line-height units

- Updated dependencies [[`425f1183`](https://github.com/diegomura/react-pdf/commit/425f1183bba9a83fd5712a1371abb6cea2ed8fca), [`2c3c887e`](https://github.com/diegomura/react-pdf/commit/2c3c887ea2d3aed2863f49bff375d08feaf975aa)]:
  - @react-pdf/stylesheet@5.1.0

## 4.1.1

### Patch Changes

- [#2947](https://github.com/diegomura/react-pdf/pull/2947) [`ed562b9b`](https://github.com/diegomura/react-pdf/commit/ed562b9b7f14bc76a1cd83aaaf1dab966bd7540b) Thanks [@diegomura](https://github.com/diegomura)! - feat: remove cross-fetch

- Updated dependencies [[`ed562b9b`](https://github.com/diegomura/react-pdf/commit/ed562b9b7f14bc76a1cd83aaaf1dab966bd7540b), [`77e480cd`](https://github.com/diegomura/react-pdf/commit/77e480cdd161270ac07453525dfaf993e2d3f17f)]:
  - @react-pdf/image@3.0.1
  - @react-pdf/stylesheet@5.0.1

## 4.1.0

### Minor Changes

- [#2736](https://github.com/diegomura/react-pdf/pull/2736) [`b242e59a`](https://github.com/diegomura/react-pdf/commit/b242e59a14a856e280c9fcbad81f707248819721) Thanks [@siketyan](https://github.com/siketyan)! - Use monochrome emojis contained in the font family if no emoji source available

## 4.0.1

### Patch Changes

- [#2878](https://github.com/diegomura/react-pdf/pull/2878) [`58f9a047`](https://github.com/diegomura/react-pdf/commit/58f9a04740ed1331ef1dfa9999fb43c0ee10fa5b) Thanks [@jmezzacappa](https://github.com/jmezzacappa)! - Prevent Yoga init from running more than once

## 4.0.0

### Major Changes

- [#2711](https://github.com/diegomura/react-pdf/pull/2711) [`42570321`](https://github.com/diegomura/react-pdf/commit/42570321af54bf331ca81f09a102664cd9f7c46a) Thanks [@wojtekmaj](https://github.com/wojtekmaj)! - Update Yoga to 3.0

- [#2871](https://github.com/diegomura/react-pdf/pull/2871) [`70f29a04`](https://github.com/diegomura/react-pdf/commit/70f29a0407b1d56e9a7932b25c0d69132e9b4119) Thanks [@diegomura](https://github.com/diegomura)! - feat!: drop cjs support

### Minor Changes

- [#2876](https://github.com/diegomura/react-pdf/pull/2876) [`afe4bcfe`](https://github.com/diegomura/react-pdf/commit/afe4bcfe6f4b991cf22341242fc27d169b758d47) Thanks [@diegomura](https://github.com/diegomura)! - feat: add gap percentage support

- [#2875](https://github.com/diegomura/react-pdf/pull/2875) [`46c3047d`](https://github.com/diegomura/react-pdf/commit/46c3047de56ae82f062b72c4910a4e6096eee99f) Thanks [@diegomura](https://github.com/diegomura)! - feat: add position: static support

- [#2874](https://github.com/diegomura/react-pdf/pull/2874) [`55973278`](https://github.com/diegomura/react-pdf/commit/55973278ac8bc8f703b63844f57d6f155ae8d86f) Thanks [@diegomura](https://github.com/diegomura)! - feat: add align-content: space-evenly support

### Patch Changes

- Updated dependencies [[`fdcef566`](https://github.com/diegomura/react-pdf/commit/fdcef5666e4eeed542b625d394cdfe60d6346600), [`46c3047d`](https://github.com/diegomura/react-pdf/commit/46c3047de56ae82f062b72c4910a4e6096eee99f), [`55973278`](https://github.com/diegomura/react-pdf/commit/55973278ac8bc8f703b63844f57d6f155ae8d86f), [`70f29a04`](https://github.com/diegomura/react-pdf/commit/70f29a0407b1d56e9a7932b25c0d69132e9b4119)]:
  - @react-pdf/pdfkit@4.0.0
  - @react-pdf/image@3.0.0
  - @react-pdf/types@2.7.0
  - @react-pdf/primitives@4.0.0
  - @react-pdf/stylesheet@5.0.0
  - @react-pdf/textkit@5.0.0
  - @react-pdf/fns@3.0.0

## 3.13.0

### Minor Changes

- [#2771](https://github.com/diegomura/react-pdf/pull/2771) [`8e6a832`](https://github.com/diegomura/react-pdf/commit/8e6a8320f86354aff950c296a96bc41a33e9dab2) Thanks [@nikischin](https://github.com/nikischin)! - fix: fix dpi

### Patch Changes

- [#2864](https://github.com/diegomura/react-pdf/pull/2864) [`e425ca4`](https://github.com/diegomura/react-pdf/commit/e425ca4add7eb353b6282a40fd1020aad0da36c4) Thanks [@nnaku](https://github.com/nnaku)! - Prevent loading yoga-layout wasm binaries more than once

- [#2822](https://github.com/diegomura/react-pdf/pull/2822) [`e42a79a`](https://github.com/diegomura/react-pdf/commit/e42a79a3857932a4ebc89feb6e4d2c891280d633) Thanks [@mantljosh](https://github.com/mantljosh)! - fix: prevent infinite loop while splitting pages

- [#2747](https://github.com/diegomura/react-pdf/pull/2747) [`5af35ec`](https://github.com/diegomura/react-pdf/commit/5af35ec9743cc0d7bf75f5ca789627517ff35816) Thanks [@andrew-spare](https://github.com/andrew-spare)! - fix: font selection regression

- Updated dependencies [[`8e6a832`](https://github.com/diegomura/react-pdf/commit/8e6a8320f86354aff950c296a96bc41a33e9dab2), [`4bafab8`](https://github.com/diegomura/react-pdf/commit/4bafab8455c9003759f48bad20a720baf4ed189b)]:
  - @react-pdf/pdfkit@3.2.0
  - @react-pdf/stylesheet@4.3.0
  - @react-pdf/types@2.6.0

## 3.12.1

### Patch Changes

- Updated dependencies [[`22a34a9`](https://github.com/diegomura/react-pdf/commit/22a34a91b16a201cd8288e0dbea9368b12ca73f5)]:
  - @react-pdf/types@2.5.0
  - @react-pdf/stylesheet@4.2.5

## 3.12.0

### Minor Changes

- [#2640](https://github.com/diegomura/react-pdf/pull/2640) [`67c265a`](https://github.com/diegomura/react-pdf/commit/67c265a7e39cc0baa319f49137219677904695e6) Thanks [@nikgraf](https://github.com/nikgraf)! - Add support for fontFamily fallbacks e.g. fontFamily: ['Roboto', 'NotoSansArabic']

### Patch Changes

- Updated dependencies [[`713690c`](https://github.com/diegomura/react-pdf/commit/713690cca266116bb7e80d13cf84bc843f9dfd52)]:
  - @react-pdf/pdfkit@3.1.10

## 3.11.5

### Patch Changes

- Updated dependencies [[`e2d21a4`](https://github.com/diegomura/react-pdf/commit/e2d21a433b881bb96ea4d0b3a01a7297dd1f4a94)]:
  - @react-pdf/pdfkit@3.1.9

## 3.11.4

### Patch Changes

- Updated dependencies [[`68bfc57`](https://github.com/diegomura/react-pdf/commit/68bfc575adfb95302e320019715d1eec5398259f)]:
  - @react-pdf/pdfkit@3.1.8
  - @react-pdf/image@2.3.6

## 3.11.3

### Patch Changes

- [#2629](https://github.com/diegomura/react-pdf/pull/2629) [`087ee22`](https://github.com/diegomura/react-pdf/commit/087ee22f63a922a2d3ee01bae3b0351f99cb9021) Thanks [@diegomura](https://github.com/diegomura)! - fix: resolve styles on dynamic elements

- Updated dependencies [[`da10a9b`](https://github.com/diegomura/react-pdf/commit/da10a9bb43dc4c4765687850444a24cbc4eb402a)]:
  - @react-pdf/pdfkit@3.1.7
  - @react-pdf/image@2.3.5

## 3.11.2

### Patch Changes

- Updated dependencies [[`dc54c13`](https://github.com/diegomura/react-pdf/commit/dc54c13625510482e93f80ed5cc07cf3a6a6d34c)]:
  - @react-pdf/pdfkit@3.1.6

## 3.11.1

### Patch Changes

- [#2605](https://github.com/diegomura/react-pdf/pull/2605) [`f7505ed`](https://github.com/diegomura/react-pdf/commit/f7505ed453a1a0ae960d0e5e4a1d155803861b71) Thanks [@wojtekmaj](https://github.com/wojtekmaj)! - fix: fix CJS compatibility

- Updated dependencies [[`f7505ed`](https://github.com/diegomura/react-pdf/commit/f7505ed453a1a0ae960d0e5e4a1d155803861b71)]:
  - @react-pdf/stylesheet@4.2.4
  - @react-pdf/textkit@4.4.1
  - @react-pdf/image@2.3.4
  - @react-pdf/fns@2.2.1
  - @react-pdf/pdfkit@3.1.5

## 3.11.0

### Minor Changes

- [#2600](https://github.com/diegomura/react-pdf/pull/2600) [`8350154`](https://github.com/diegomura/react-pdf/commit/83501541e3a050021e18e112bb472b2dabc142a7) Thanks [@diegomura](https://github.com/diegomura)! - feat: bidi support

### Patch Changes

- [#2573](https://github.com/diegomura/react-pdf/pull/2573) [`9af07fe`](https://github.com/diegomura/react-pdf/commit/9af07feb59c2fe9c1d8960ac95f6fa6e03d16235) Thanks [@davbrito](https://github.com/davbrito)! - feat: add support for resolving blob images

- Updated dependencies [[`9af07fe`](https://github.com/diegomura/react-pdf/commit/9af07feb59c2fe9c1d8960ac95f6fa6e03d16235), [`8350154`](https://github.com/diegomura/react-pdf/commit/83501541e3a050021e18e112bb472b2dabc142a7)]:
  - @react-pdf/image@2.3.3
  - @react-pdf/types@2.4.1
  - @react-pdf/textkit@4.4.0
  - @react-pdf/fns@2.2.0
  - @react-pdf/pdfkit@3.1.4
  - @react-pdf/stylesheet@4.2.3

## 3.10.4

### Patch Changes

- Updated dependencies [[`0590324`](https://github.com/diegomura/react-pdf/commit/0590324d7a6d75c0a49520b3f99cfb6594239390)]:
  - @react-pdf/image@2.3.2
  - @react-pdf/pdfkit@3.1.3

## 3.10.3

### Patch Changes

- Updated dependencies [[`44bd45b`](https://github.com/diegomura/react-pdf/commit/44bd45b1961ca8bae4a2f84cc77db945e5c43419)]:
  - @react-pdf/pdfkit@3.1.2

## 3.10.2

### Patch Changes

- Updated dependencies [[`fb5273d`](https://github.com/diegomura/react-pdf/commit/fb5273d8d80d919f7b9c214e02d67b79ce23fa19)]:
  - @react-pdf/types@2.4.0
  - @react-pdf/stylesheet@4.2.2

## 3.10.1

### Patch Changes

- Updated dependencies [[`36c6ba3`](https://github.com/diegomura/react-pdf/commit/36c6ba30ae73a512f19fe5bc47ac8c304887c0da), [`a35b1ba`](https://github.com/diegomura/react-pdf/commit/a35b1ba18d293df51293600d8d56015094d222d8)]:
  - @react-pdf/pdfkit@3.1.1
  - @react-pdf/image@2.3.1

## 3.10.0

### Minor Changes

- [#2505](https://github.com/diegomura/react-pdf/pull/2505) [`0f5c43f`](https://github.com/diegomura/react-pdf/commit/0f5c43fa6f3c0b53c067200cc1ac21e651504760) Thanks [@diegomura](https://github.com/diegomura)! - feat: wasm yoga

### Patch Changes

- Updated dependencies [[`9e5842b`](https://github.com/diegomura/react-pdf/commit/9e5842bbecca6e249af2c5fc50078bb7ddd5420f)]:
  - @react-pdf/types@2.3.6
  - @react-pdf/stylesheet@4.2.1

## 3.9.1

### Patch Changes

- Updated dependencies [[`42bbbda`](https://github.com/diegomura/react-pdf/commit/42bbbda48058acd2d36d7a92c812d133608c459e)]:
  - @react-pdf/primitives@3.1.1

## 3.9.0

### Minor Changes

- [#2409](https://github.com/diegomura/react-pdf/pull/2409) [`b6a14fd`](https://github.com/diegomura/react-pdf/commit/b6a14fd160fab26a49f798e5294b0e361e67fe37) Thanks [@wojtekmaj](https://github.com/wojtekmaj)! - Add support for native ESM

### Patch Changes

- [#2504](https://github.com/diegomura/react-pdf/pull/2504) [`e705d98`](https://github.com/diegomura/react-pdf/commit/e705d9862e3364fde00cbe6cdaf06d492bf58526) Thanks [@diegomura](https://github.com/diegomura)! - feat: nested text inherit background color

* [#2496](https://github.com/diegomura/react-pdf/pull/2496) [`c8fe2c8`](https://github.com/diegomura/react-pdf/commit/c8fe2c86639cb8e44f26f78e62fc67379a8e3ceb) Thanks [@diegomura](https://github.com/diegomura)! - fix: copyright and registered symbol rendering

- [#2502](https://github.com/diegomura/react-pdf/pull/2502) [`96ea576`](https://github.com/diegomura/react-pdf/commit/96ea5764cbe4e6e3869cd0fe6620e5216f94ffc0) Thanks [@DominikMeca](https://github.com/DominikMeca)! - feat: include text preceeding special case emojis, include ™ symbol in excluded emojis

- Updated dependencies [[`6bfe7e8`](https://github.com/diegomura/react-pdf/commit/6bfe7e8a30d96c04a1552800159992705f3605b1), [`b6a14fd`](https://github.com/diegomura/react-pdf/commit/b6a14fd160fab26a49f798e5294b0e361e67fe37)]:
  - @react-pdf/stylesheet@4.2.0
  - @react-pdf/primitives@3.1.0
  - @react-pdf/textkit@4.3.0
  - @react-pdf/pdfkit@3.1.0
  - @react-pdf/image@2.3.0
  - @react-pdf/fns@2.1.0

## 3.8.0

### Minor Changes

- [#2400](https://github.com/diegomura/react-pdf/pull/2400) [`0538bd9`](https://github.com/diegomura/react-pdf/commit/0538bd900e5490a5ef81bcdbd1676fc9f9ae6acb) Thanks [@carlobeltrame](https://github.com/carlobeltrame)! - Rework minPresenceAhead detection and add tests

## 3.7.0

### Minor Changes

- [#2473](https://github.com/diegomura/react-pdf/pull/2473) [`b227e0e`](https://github.com/diegomura/react-pdf/commit/b227e0e303da8bca754910f55f5d27dd18f3a874) Thanks [@mskec](https://github.com/mskec)! - Upgraded yoga to v2 and dropped bundled yoga v1 package

### Patch Changes

- [#2479](https://github.com/diegomura/react-pdf/pull/2479) [`45b2bd3`](https://github.com/diegomura/react-pdf/commit/45b2bd37037c605727ad5783f2f2a438dc19cac4) Thanks [@diegomura](https://github.com/diegomura)! - fix linting

* [#2467](https://github.com/diegomura/react-pdf/pull/2467) [`1f987cc`](https://github.com/diegomura/react-pdf/commit/1f987cc27c3fd1ef1b6748ebe58a289a78b538d2) Thanks [@JaeSeoKim](https://github.com/JaeSeoKim)! - feat: add withVariationSelectors option to registerEmojiSource [#2466](https://github.com/diegomura/react-pdf/issues/2466)

* Updated dependencies [[`e5c8fde`](https://github.com/diegomura/react-pdf/commit/e5c8fde9379a9a85ecac7e3d6273953e39d65f8d), [`45b2bd3`](https://github.com/diegomura/react-pdf/commit/45b2bd37037c605727ad5783f2f2a438dc19cac4), [`b457a0c`](https://github.com/diegomura/react-pdf/commit/b457a0cc1c1352325e6c633af3000a3c9241f7f7), [`1f987cc`](https://github.com/diegomura/react-pdf/commit/1f987cc27c3fd1ef1b6748ebe58a289a78b538d2), [`4c40b14`](https://github.com/diegomura/react-pdf/commit/4c40b149cfed42f2513e1dd330a92ccc3363c04f)]:
  - @react-pdf/types@2.3.5
  - @react-pdf/textkit@4.2.1
  - @react-pdf/pdfkit@3.0.4
  - @react-pdf/image@2.2.3
  - @react-pdf/stylesheet@4.1.9

## 3.6.4

### Patch Changes

- Updated dependencies [[`4cfb84d`](https://github.com/diegomura/react-pdf/commit/4cfb84d9f3d2301720b68b4c40a0257b9520c6e1)]:
  - @react-pdf/pdfkit@3.0.3

## 3.6.3

### Patch Changes

- Updated dependencies [[`4a55c1b`](https://github.com/diegomura/react-pdf/commit/4a55c1b2ed19e460ccae6e749ed94c16729a23c4)]:
  - @react-pdf/image@2.2.2
  - @react-pdf/types@2.3.4
  - @react-pdf/stylesheet@4.1.8

## 3.6.2

### Patch Changes

- Updated dependencies [[`1e1fbdc`](https://github.com/diegomura/react-pdf/commit/1e1fbdc3c33ced46d8c7ebba7a196733cb789d59), [`8636812`](https://github.com/diegomura/react-pdf/commit/86368122ed87621d19ae3bc248080e17703d9fcb)]:
  - @react-pdf/types@2.3.3
  - @react-pdf/stylesheet@4.1.7

## 3.6.1

### Patch Changes

- Updated dependencies [[`a25dbcb`](https://github.com/diegomura/react-pdf/commit/a25dbcb32b65c300f5b088e8b210bb0c1abca5c2)]:
  - @react-pdf/types@2.3.2
  - @react-pdf/stylesheet@4.1.6

## 3.6.0

### Minor Changes

- [#2254](https://github.com/diegomura/react-pdf/pull/2254) [`d48039c`](https://github.com/diegomura/react-pdf/commit/d48039c9e224346fd22395f48eb03ceffa5e3dd6) Thanks [@carlobeltrame](https://github.com/carlobeltrame)! - Enable more modern emoji (Unicode 13+)

## 3.5.1

### Patch Changes

- [#2252](https://github.com/diegomura/react-pdf/pull/2252) [`47e91cb`](https://github.com/diegomura/react-pdf/commit/47e91cbd8016046bb4e8389ba0d1c7ede9edce59) Thanks [@jeetiss](https://github.com/jeetiss)! - implement function as emoji source to build more complex urls

- Updated dependencies [[`47e91cb`](https://github.com/diegomura/react-pdf/commit/47e91cbd8016046bb4e8389ba0d1c7ede9edce59)]:
  - @react-pdf/types@2.3.1
  - @react-pdf/stylesheet@4.1.5

## 3.5.0

### Minor Changes

- [#2214](https://github.com/diegomura/react-pdf/pull/2214) [`2db67a3`](https://github.com/diegomura/react-pdf/commit/2db67a38b9be98b7816a2b5aa4733446b95e3724) Thanks [@KODIKAS-NL](https://github.com/KODIKAS-NL)! - added base support for verticalAlign "super" and "sub"

### Patch Changes

- Updated dependencies [[`2db67a3`](https://github.com/diegomura/react-pdf/commit/2db67a38b9be98b7816a2b5aa4733446b95e3724), [`eff1ff0`](https://github.com/diegomura/react-pdf/commit/eff1ff0fefcd710994e4654904ef55843af76a17), [`c5b21fc`](https://github.com/diegomura/react-pdf/commit/c5b21fc97b704b3616522b897847a9d3c9dc0052)]:
  - @react-pdf/textkit@4.2.0
  - @react-pdf/types@2.3.0
  - @react-pdf/fns@2.0.1
  - @react-pdf/yoga@4.1.2
  - @react-pdf/stylesheet@4.1.4

## 3.4.1

### Patch Changes

- [#2205](https://github.com/diegomura/react-pdf/pull/2205) [`9a5e0be`](https://github.com/diegomura/react-pdf/commit/9a5e0befb89756db07ce053192a136df9d4ba905) Thanks [@jeetiss](https://github.com/jeetiss)! - update babel

- Updated dependencies [[`9a5e0be`](https://github.com/diegomura/react-pdf/commit/9a5e0befb89756db07ce053192a136df9d4ba905)]:
  - @react-pdf/stylesheet@4.1.3
  - @react-pdf/textkit@4.1.1
  - @react-pdf/pdfkit@3.0.2
  - @react-pdf/image@2.2.1
  - @react-pdf/yoga@4.1.1

## 3.4.0

### Minor Changes

- [#2198](https://github.com/diegomura/react-pdf/pull/2198) [`c981784`](https://github.com/diegomura/react-pdf/commit/c981784b172e9a7631edb7a1fe41ce77bc6ccdee) Thanks [@Solpatium](https://github.com/Solpatium)! - Break on containers whose children can not fit on a page

## 3.3.1

### Patch Changes

- [#2186](https://github.com/diegomura/react-pdf/pull/2186) [`72435bd`](https://github.com/diegomura/react-pdf/commit/72435bd81afdada5b811a1d82af0c873cfb62fa0) Thanks [@jeetiss](https://github.com/jeetiss)! - update yoga-layout to support flexBasis auto

- Updated dependencies [[`72435bd`](https://github.com/diegomura/react-pdf/commit/72435bd81afdada5b811a1d82af0c873cfb62fa0)]:
  - @react-pdf/stylesheet@4.1.1
  - @react-pdf/yoga@4.1.0

## 3.3.0

### Minor Changes

- [#2160](https://github.com/diegomura/react-pdf/pull/2160) [`a743c90`](https://github.com/diegomura/react-pdf/commit/a743c905fb5d201d2382bc9175fa36b83cc47284) Thanks [@jeetiss](https://github.com/jeetiss)! - implement flex gap

### Patch Changes

- Updated dependencies [[`a743c90`](https://github.com/diegomura/react-pdf/commit/a743c905fb5d201d2382bc9175fa36b83cc47284), [`a14ca9e`](https://github.com/diegomura/react-pdf/commit/a14ca9e62c9edc37f239558f8dbae29212b0da4d)]:
  - @react-pdf/stylesheet@4.1.0
  - @react-pdf/types@2.2.0
  - @react-pdf/yoga@4.0.0

## 3.2.2

### Patch Changes

- [#2141](https://github.com/diegomura/react-pdf/pull/2141) [`0000d34`](https://github.com/diegomura/react-pdf/commit/0000d347d5b2fec33ee213da4ba637f06be78fae) Thanks [@jeetiss](https://github.com/jeetiss)! - fix rendering freeze when `<Text>` is empty

## 3.2.1

### Patch Changes

- [#2056](https://github.com/diegomura/react-pdf/pull/2056) [`2ebba93`](https://github.com/diegomura/react-pdf/commit/2ebba93c43608a31655e99f226f1cf2d7006ac39) Thanks [@jasnross](https://github.com/jasnross)! - fix: TypeError when returning fragments or arrays from render prop

* [#2034](https://github.com/diegomura/react-pdf/pull/2034) [`992b91b`](https://github.com/diegomura/react-pdf/commit/992b91b3866e8e24efa014eef4d3eeec6a40f9a5) Thanks [@imatwork](https://github.com/imatwork)! - fix: page wrap=false not preventing page from breaking

## 3.2.0

### Minor Changes

- [#1891](https://github.com/diegomura/react-pdf/pull/1891) [`a5a933c`](https://github.com/diegomura/react-pdf/commit/a5a933c9733e4c77338ef76a2b3545b84a646a81) Thanks [@carlobeltrame](https://github.com/carlobeltrame)! - feat: compatibility with modern web bundlers and browsers

### Patch Changes

- [#1911](https://github.com/diegomura/react-pdf/pull/1911) [`5fe9754`](https://github.com/diegomura/react-pdf/commit/5fe9754f21f103e17d1b70498ee7961cde779b22) Thanks [@diegomura](https://github.com/diegomura)! - refactor: yoga node prop name

- Updated dependencies [[`a5a933c`](https://github.com/diegomura/react-pdf/commit/a5a933c9733e4c77338ef76a2b3545b84a646a81), [`4bb97c3`](https://github.com/diegomura/react-pdf/commit/4bb97c3b92e82d7d7be2698c770f42560c6fcab6), [`001a208`](https://github.com/diegomura/react-pdf/commit/001a20812fa039d09931b22eb97a8869e3b31cc5), [`d1f3d5b`](https://github.com/diegomura/react-pdf/commit/d1f3d5b9b4103705e95e2160347ee253d842ed5d), [`9996158`](https://github.com/diegomura/react-pdf/commit/9996158636edf2118c4a6dcce08a00408b982993)]:
  - @react-pdf/fns@2.0.0
  - @react-pdf/pdfkit@3.0.0
  - @react-pdf/stylesheet@4.0.0
  - @react-pdf/yoga@3.0.0
  - @react-pdf/image@2.2.0
  - @react-pdf/textkit@4.1.0

## 3.1.2

### Patch Changes

- [#1910](https://github.com/diegomura/react-pdf/pull/1910) [`e94e50a`](https://github.com/diegomura/react-pdf/commit/e94e50a931df7347a8febc717ca76843502826c8) Thanks [@diegomura](https://github.com/diegomura)! - fix: media queries computing

* [#1906](https://github.com/diegomura/react-pdf/pull/1906) [`884695b`](https://github.com/diegomura/react-pdf/commit/884695b44feb974f155c83e0714e8e939b4f641b) Thanks [@diegomura](https://github.com/diegomura)! - feat: build textkit with rollup & define public api

* Updated dependencies [[`035d3f8`](https://github.com/diegomura/react-pdf/commit/035d3f8d24fa4f4af9f350950d81b51547858367), [`9527fe4`](https://github.com/diegomura/react-pdf/commit/9527fe4c9087818421eca4753172b06e3c0cb934), [`0fcc594`](https://github.com/diegomura/react-pdf/commit/0fcc594310d5af30ca1e752b3efc7a047e813dcb), [`37a9a74`](https://github.com/diegomura/react-pdf/commit/37a9a747f7677fa05e3ddf5669c0379aa65c1e39), [`884695b`](https://github.com/diegomura/react-pdf/commit/884695b44feb974f155c83e0714e8e939b4f641b)]:
  - @react-pdf/pdfkit@2.4.0
  - @react-pdf/stylesheet@3.2.0
  - @react-pdf/textkit@4.0.0

## 3.1.1

### Patch Changes

- [#1874](https://github.com/diegomura/react-pdf/pull/1874) [`84d94a8`](https://github.com/diegomura/react-pdf/commit/84d94a885e5140c38e31fc843340b8f09682c923) Thanks [@jeetiss](https://github.com/jeetiss)! - fixed path to es module bundle

* [#1875](https://github.com/diegomura/react-pdf/pull/1875) [`03d80a7`](https://github.com/diegomura/react-pdf/commit/03d80a71b487007a49694e1f6cf3c1136b50a688) Thanks [@jeetiss](https://github.com/jeetiss)! - fixed overwriting for default link style

## 3.1.0

### Minor Changes

- [#1862](https://github.com/diegomura/react-pdf/pull/1862) [`1411d16`](https://github.com/diegomura/react-pdf/commit/1411d162e04ca237bad93729695c363fdf4bdbeb) Thanks [@diegomura](https://github.com/diegomura)! - feat: bookmarks support

* [#1871](https://github.com/diegomura/react-pdf/pull/1871) [`22fb0f0`](https://github.com/diegomura/react-pdf/commit/22fb0f008ac2a2e251657e9cbd97ccedb4ff67db) Thanks [@jeetiss](https://github.com/jeetiss)! - added esm bundle

- [#1869](https://github.com/diegomura/react-pdf/pull/1869) [`5d2c308`](https://github.com/diegomura/react-pdf/commit/5d2c3088cf438a8abf1038b14a21117fecf59d57) Thanks [@diegomura](https://github.com/diegomura)! - feat: variable dpi

### Patch Changes

- [#1858](https://github.com/diegomura/react-pdf/pull/1858) [`70c3c9f`](https://github.com/diegomura/react-pdf/commit/70c3c9f52517dc2820765e657dd2bff6b47d1ef2) Thanks [@diegomura](https://github.com/diegomura)! - fix: line width computation

* [#1857](https://github.com/diegomura/react-pdf/pull/1857) [`d958b0a`](https://github.com/diegomura/react-pdf/commit/d958b0ae06a61c157b2581488a9121a0464222f4) Thanks [@diegomura](https://github.com/diegomura)! - feat: embed same image once in final document

* Updated dependencies [[`1411d16`](https://github.com/diegomura/react-pdf/commit/1411d162e04ca237bad93729695c363fdf4bdbeb), [`4fadb48`](https://github.com/diegomura/react-pdf/commit/4fadb48983d7269452f89f80c7e341ece859aaee), [`d958b0a`](https://github.com/diegomura/react-pdf/commit/d958b0ae06a61c157b2581488a9121a0464222f4), [`24f5c77`](https://github.com/diegomura/react-pdf/commit/24f5c77706e12dbab45053cb704a2fe7cf60eb53), [`ce8762f`](https://github.com/diegomura/react-pdf/commit/ce8762f6de5c796e69ec5a225c7f3ff9c619a960), [`5d2c308`](https://github.com/diegomura/react-pdf/commit/5d2c3088cf438a8abf1038b14a21117fecf59d57)]:
  - @react-pdf/pdfkit@2.3.0
  - @react-pdf/types@2.1.0
  - @react-pdf/stylesheet@3.1.0

## 3.0.0

### Major Changes

- [#1827](https://github.com/diegomura/react-pdf/pull/1827) [`7c1d373`](https://github.com/diegomura/react-pdf/commit/7c1d373a06b04369e762069be4b96d4e40371ecc) Thanks [@diegomura](https://github.com/diegomura)! - refactor: remove ramda from layout package

### Minor Changes

- [#1841](https://github.com/diegomura/react-pdf/pull/1841) [`25a80eb`](https://github.com/diegomura/react-pdf/commit/25a80ebd5f96ade7101883624010bad51474967c) Thanks [@diegomura](https://github.com/diegomura)! - feat: support bold-italic standard fonts

### Patch Changes

- [#1829](https://github.com/diegomura/react-pdf/pull/1829) [`5458a00`](https://github.com/diegomura/react-pdf/commit/5458a00979d883341c6df094243cae859344d2b9) Thanks [@diegomura](https://github.com/diegomura)! - refactor: remove ramda from stylesheet package

* [#1838](https://github.com/diegomura/react-pdf/pull/1838) [`9bdb5c9`](https://github.com/diegomura/react-pdf/commit/9bdb5c934a822340754cd4c892d399f91f6218de) Thanks [@diegomura](https://github.com/diegomura)! - feat: create fns package

- [#1830](https://github.com/diegomura/react-pdf/pull/1830) [`9a2b935`](https://github.com/diegomura/react-pdf/commit/9a2b935cfe173f80425ed87d9f474da271c050d2) Thanks [@diegomura](https://github.com/diegomura)! - refactor: remove ramda from textkit package

- Updated dependencies [[`e938df0`](https://github.com/diegomura/react-pdf/commit/e938df0857642707b10b7f65f17ed22dc394ac1b), [`5458a00`](https://github.com/diegomura/react-pdf/commit/5458a00979d883341c6df094243cae859344d2b9), [`9bdb5c9`](https://github.com/diegomura/react-pdf/commit/9bdb5c934a822340754cd4c892d399f91f6218de), [`fe0f214`](https://github.com/diegomura/react-pdf/commit/fe0f214dbbf2f632b852ebfe65f886ecc4dd6953), [`9a2b935`](https://github.com/diegomura/react-pdf/commit/9a2b935cfe173f80425ed87d9f474da271c050d2), [`25a80eb`](https://github.com/diegomura/react-pdf/commit/25a80ebd5f96ade7101883624010bad51474967c)]:
  - @react-pdf/primitives@3.0.0
  - @react-pdf/stylesheet@3.0.0
  - @react-pdf/fns@1.0.0
  - @react-pdf/textkit@3.0.0
  - @react-pdf/types@2.0.9
  - @react-pdf/pdfkit@2.2.0

## 2.1.1

### Patch Changes

- [#1685](https://github.com/diegomura/react-pdf/pull/1685) [`90ab2f8`](https://github.com/diegomura/react-pdf/commit/90ab2f8c040afc3d42961404bdf2ae09fac599eb) Thanks [@jeetiss](https://github.com/jeetiss)! - updated cross-fetch

- Updated dependencies [[`90ab2f8`](https://github.com/diegomura/react-pdf/commit/90ab2f8c040afc3d42961404bdf2ae09fac599eb)]:
  - @react-pdf/image@2.1.1

## 2.1.0

### Minor Changes

- [#1654](https://github.com/diegomura/react-pdf/pull/1654) [`ccf3bf2`](https://github.com/diegomura/react-pdf/commit/ccf3bf22867a9bd49668cdd3543ec32492a40e4b) Thanks [@jeetiss](https://github.com/jeetiss)! - added `@babel/runtime` to dependencies

### Patch Changes

- [#1659](https://github.com/diegomura/react-pdf/pull/1659) [`6f0e8d2`](https://github.com/diegomura/react-pdf/commit/6f0e8d2a130d39350cc4f61ff5c743b4b262c98a) Thanks [@jeetiss](https://github.com/jeetiss)! - use styles for forcing nodes height after split

* [#1581](https://github.com/diegomura/react-pdf/pull/1581) [`04449ab`](https://github.com/diegomura/react-pdf/commit/04449ab352db0cca2155024dd3e8c690e42193ca) Thanks [@jeetiss](https://github.com/jeetiss)! - added changelog with changesets

* Updated dependencies [[`1f0eb6e`](https://github.com/diegomura/react-pdf/commit/1f0eb6e0d4e75480de6745a204924d5075859db7), [`4c5d527`](https://github.com/diegomura/react-pdf/commit/4c5d52721d29d843f1d09c3fd74370832429f70e), [`d341ae6`](https://github.com/diegomura/react-pdf/commit/d341ae66e91774e95e82deb8d9162bf458688768), [`04449ab`](https://github.com/diegomura/react-pdf/commit/04449ab352db0cca2155024dd3e8c690e42193ca), [`5d2d688`](https://github.com/diegomura/react-pdf/commit/5d2d688e18c830bb96c6e08446437d29f9f9c65f), [`ccf3bf2`](https://github.com/diegomura/react-pdf/commit/ccf3bf22867a9bd49668cdd3543ec32492a40e4b), [`a592e99`](https://github.com/diegomura/react-pdf/commit/a592e99f7df7481697582c2a12f31ce7f9559c66)]:
  - @react-pdf/stylesheet@2.1.0
  - @react-pdf/image@2.1.0
  - @react-pdf/pdfkit@2.1.0
  - @react-pdf/primitives@2.0.2
  - @react-pdf/textkit@2.1.0
  - @react-pdf/types@2.0.8
  - @react-pdf/yoga@2.0.4
