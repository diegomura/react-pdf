import * as P from '@react-pdf/primitives';
import { SafeNode } from '@react-pdf/layout';

import { Context } from '../types';

/**
 * Tagged PDF (logical structure) support.
 *
 * When the document is tagged, every piece of page content is either part of
 * a structure element (P, Figure, Link...) in the structure tree, which
 * assistive technology reads in order, or marked as an Artifact: content such
 * as backgrounds, borders and repeated page chrome that is not part of the
 * text of the document. See ISO 32000-1, 14.7 and 14.8, and PDF/UA (ISO
 * 14289-1).
 *
 * pdfkit writes the structure tree; this module decides which structure
 * element each node belongs to and wraps the drawing of the node in marked
 * content. The state lives outside the render options so that primitives can
 * reach it without changing their signatures.
 */

type StructElement = any;

/**
 * Annotation options for pdfkit. pdfkit (0.21) accepts `structParent`, which
 * makes the annotation part of a structure element, but its type definitions
 * do not list it.
 */
type AnnotationOptions = any;

/**
 * pdfkit writes a JavaScript string as a PDF name, and a String object as a
 * PDF text string, which is what the Contents of an annotation must be (as in
 * pdfkit's own note()).
 */
// eslint-disable-next-line no-new-wrappers
const textString = (text: string) => new String(text);

interface TaggingState {
  /** The Document element at the root of the structure tree */
  root: StructElement;
  /** Structure element that new elements are added to */
  parent: StructElement;
  /** Element that the glyphs of the Text node being drawn belong to */
  text: StructElement | null;
  /** Texts of the links of the Text node being drawn, in order */
  linkTexts: string[];
  /** Text of the Text node being drawn */
  textContents: string;
  /** Element and description of the link of the last drawn text run */
  link: { value: string; struct: StructElement; contents: string } | null;
  /** Whether a marked-content sequence is open */
  open: boolean;
  /** Whether drawing happens inside an Artifact */
  artifactDepth: number;
  /** Depth of the node being drawn below the page */
  depth: number;
  /** Whether drawing happens inside the content of a page with a layout */
  contentDepth: number;
  /** Elements of Text nodes, by props, so that fragments of a Text node that breaks across pages stay one element */
  fragments: WeakMap<object, StructElement>;
  /** Props of fixed nodes inside the page content that were drawn once */
  fixedDrawn: WeakSet<object>;
  /** Nodes of a page layout that contain page content */
  containsContent: WeakMap<SafeNode, boolean>;
  /** Warnings that were printed */
  warned: Set<string>;
  /** The page being drawn */
  page: SafeNode | null;
}

const states = new WeakMap<Context, TaggingState>();

const isTaggedDocument = (ctx: Context) =>
  typeof ctx.struct === 'function' && !!ctx._root?.data?.StructTreeRoot;

/**
 * Starts the structure tree of a tagged document. Does nothing for documents
 * that are not tagged, or for drawing contexts without structure support
 * (such as the SVG backend).
 */
export const beginStructure = (ctx: Context) => {
  if (!isTaggedDocument(ctx)) return;

  const root = ctx.struct('Document');
  ctx.addStructure(root);

  states.set(ctx, {
    root,
    parent: root,
    text: null,
    linkTexts: [],
    textContents: '',
    link: null,
    open: false,
    artifactDepth: 0,
    depth: 0,
    contentDepth: 0,
    fragments: new WeakMap(),
    fixedDrawn: new WeakSet(),
    containsContent: new WeakMap(),
    warned: new Set(),
    page: null,
  });
};

const warnOnce = (state: TaggingState, key: string, message: string) => {
  if (state.warned.has(key)) return;

  state.warned.add(key);
  console.warn(`react-pdf: ${message}`);
};

const endContent = (ctx: Context, state: TaggingState) => {
  if (!state.open) return;

  ctx.endMarkedContent();
  state.open = false;
};

/**
 * Marks what `draw` draws as content of the given structure element.
 */
export const asContent = <T>(
  ctx: Context,
  struct: StructElement | null,
  draw: () => T,
): T => {
  const state = states.get(ctx);
  if (!state || !struct || state.artifactDepth || state.open) return draw();

  struct.add(ctx.markStructureContent(struct.dictionary.data.S));
  state.open = true;

  try {
    return draw();
  } finally {
    endContent(ctx, state);
  }
};

/**
 * Marks what `draw` draws as an Artifact, i.e. not part of the document's
 * content (ISO 32000-1, 14.8.2.2). Artifacts never nest inside content.
 */
export const asArtifact = <T>(
  ctx: Context,
  draw: () => T,
  type: 'Layout' | 'Pagination' | 'Page' = 'Layout',
): T => {
  const state = states.get(ctx);
  if (!state || state.artifactDepth) return draw();

  endContent(ctx, state);
  state.artifactDepth += 1;
  ctx.markContent('Artifact', { type });

  try {
    return draw();
  } finally {
    ctx.endMarkedContent();
    state.artifactDepth -= 1;
  }
};

const addElement = (
  state: TaggingState,
  ctx: Context,
  type: string,
  options?: any,
) => {
  const struct = ctx.struct(type, options);
  state.parent.add(struct);
  return struct;
};

const altOf = (node: SafeNode): string | undefined => {
  const alt =
    node.props && 'alt' in node.props ? (node.props as any).alt : undefined;
  return typeof alt === 'string' ? alt : undefined;
};

const isFigureType = (node: SafeNode) =>
  node.type === P.Image || node.type === P.Svg || node.type === P.Canvas;

const FORM_TYPES: string[] = [
  P.TextInput,
  P.Select,
  P.Checkbox,
  P.List,
  P.FieldSet,
];

const figure = (ctx: Context, state: TaggingState, node: SafeNode) => {
  const alt = altOf(node);
  if (alt) return addElement(state, ctx, 'Figure', { alt });

  warnOnce(
    state,
    'alt',
    'an image or drawing in a tagged document has no `alt` text. Add `alt` to describe it, or `alt=""` if it is decorative.',
  );

  return addElement(state, ctx, 'Figure');
};

// The object replacement character stands in for inline images in text
const cleanText = (text: string) =>
  text.replace(/￼/g, '').replace(/\s+/g, ' ').trim();

/** The texts of the consecutive runs of each link of a Text node, in order */
const linkTextsOf = (node: any): string[] => {
  const texts: string[] = [];
  let current: string | null = null;

  (node.lines || []).forEach((line: any) => {
    (line.runs || []).forEach((run: any) => {
      const link = run.attributes?.link;
      const text = (line.string || '').slice(run.start, run.end);

      if (!link) {
        current = null;
      } else if (link === current) {
        texts[texts.length - 1] += text;
      } else {
        current = link;
        texts.push(text);
      }
    });
  });

  return texts.map(cleanText);
};

const textElement = (ctx: Context, state: TaggingState, node: SafeNode) => {
  // Text inside a Link is the content of the link
  if (state.parent?.dictionary.data.S === 'Link') return state.parent;

  // The fragments of a Text node that breaks across pages share their props
  const key = node.props;
  const existing = key && state.fragments.get(key);
  if (existing) return existing;

  const struct = addElement(state, ctx, 'P');
  if (key) state.fragments.set(key, struct);
  return struct;
};

const isPageContent = (node: SafeNode) =>
  !!node.props && '__content' in node.props;

const containsPageContent = (state: TaggingState, node: SafeNode): boolean => {
  const cached = state.containsContent.get(node);
  if (cached !== undefined) return cached;

  const result =
    isPageContent(node) ||
    (node.children || []).some((child: any) =>
      containsPageContent(state, child),
    );

  state.containsContent.set(node, result);
  return result;
};

/**
 * Repeated page chrome: the parts of a page layout that are not page
 * content, and fixed elements. Fixed elements at the top of the page or
 * absolutely positioned (running headers and footers, page numbers) are
 * chrome on every page. Fixed elements inside the content, like the header
 * row of a table, are content where they are first drawn.
 */
const isPageChrome = (state: TaggingState, node: SafeNode) => {
  const { page } = state;
  const hasLayout = !!(
    page?.props &&
    'layout' in page.props &&
    page.props.layout
  );

  if (hasLayout && !state.contentDepth && !containsPageContent(state, node)) {
    return true;
  }

  if (!node.props || !('fixed' in node.props) || !node.props.fixed) {
    return false;
  }

  const topLevel = state.depth === 1 || isPageContent(node);
  if (topLevel || node.style?.position === 'absolute') return true;

  if (state.fixedDrawn.has(node.props)) return true;

  state.fixedDrawn.add(node.props);
  return false;
};

/**
 * Draws a node with its structure: as an Artifact, as the content of a new
 * structure element, or unchanged for nodes that only group other nodes.
 */
export const withStructure = (
  ctx: Context,
  node: SafeNode,
  draw: (struct: StructElement | null) => void,
) => {
  const state = states.get(ctx);
  if (!state) return draw(null);

  if (node.type === P.Page) {
    state.page = node;
    state.depth = 0;
    state.contentDepth = 0;
    return draw(null);
  }

  const { parent, text, link, linkTexts, textContents } = state;
  const content = isPageContent(node);

  state.depth += 1;
  if (content) state.contentDepth += 1;

  try {
    if (state.artifactDepth) return draw(null);

    if (FORM_TYPES.includes(node.type)) {
      warnOnce(
        state,
        'form',
        'form fields are not tagged yet, so a tagged document with form fields does not meet PDF/UA.',
      );
    }

    if (isPageChrome(state, node)) {
      return asArtifact(ctx, () => draw(null), 'Pagination');
    }

    if (isFigureType(node) && altOf(node)?.trim() === '') {
      return asArtifact(ctx, () => draw(null));
    }

    let struct: StructElement | null = null;

    if (node.type === P.Text) struct = textElement(ctx, state, node);
    else if (isFigureType(node)) struct = figure(ctx, state, node);
    else if (node.type === P.Link) struct = addElement(state, ctx, 'Link');

    if (!struct) return draw(null);

    state.parent = struct;
    if (node.type === P.Text) {
      state.text = struct;
      state.link = null;
      state.linkTexts = linkTextsOf(node);
      state.textContents = cleanText(
        ((node as any).lines || []).map((line: any) => line.string).join(' '),
      );
    }

    return draw(struct);
  } finally {
    state.depth -= 1;
    if (content) state.contentDepth -= 1;
    state.parent = parent;
    state.text = text;
    state.link = link;
    state.linkTexts = linkTexts;
    state.textContents = textContents;
  }
};

/**
 * Draws the image of an ImageBackground: as a Figure if it has an `alt`
 * text, otherwise as an Artifact. Its children are drawn separately.
 */
export const asBackgroundImage = <T>(
  ctx: Context,
  node: SafeNode,
  draw: () => T,
): T => {
  const state = states.get(ctx);
  if (!state || state.artifactDepth) return draw();

  const alt = altOf(node)?.trim();
  if (!alt) return asArtifact(ctx, draw);

  return asContent(ctx, addElement(state, ctx, 'Figure', { alt }), draw);
};

/**
 * A Link element for an annotation whose text is an Artifact, such as a link
 * in a running footer. Annotations are never artifacts, so PDF/UA still
 * needs them in the structure tree.
 */
const artifactLink = (
  ctx: Context,
  state: TaggingState,
  type: string,
  contents: string,
) => {
  const struct = ctx.struct(type);
  state.root.add(struct);
  return { structParent: struct, Contents: textString(contents) };
};

/**
 * Returns the structure element of a text run and the options for the
 * annotation of its link, if it has one. Consecutive runs with the same link
 * belong to one Link element, whose annotations are described by its text.
 */
export const textRunStructure = (
  ctx: Context,
  link: string | undefined,
  text: string,
): { struct: StructElement | null; annotation: AnnotationOptions } => {
  const state = states.get(ctx);
  if (!state) return { struct: null, annotation: undefined };

  if (state.artifactDepth) {
    const annotation = link
      ? artifactLink(ctx, state, 'Link', cleanText(text) || link)
      : undefined;
    return { struct: null, annotation };
  }

  if (!state.text) return { struct: null, annotation: undefined };

  if (!link) {
    state.link = null;
    return { struct: state.text, annotation: undefined };
  }

  // Text inside a Link node belongs to that Link element
  if (state.text.dictionary.data.S === 'Link') {
    const contents = state.textContents || cleanText(text) || link;
    return {
      struct: state.text,
      annotation: { structParent: state.text, Contents: textString(contents) },
    };
  }

  if (!state.link || state.link.value !== link) {
    const struct = ctx.struct('Link');
    state.text.add(struct);
    const contents = state.linkTexts.shift() || cleanText(text) || link;
    state.link = { value: link, struct, contents };
  }

  return {
    struct: state.link.struct,
    annotation: {
      structParent: state.link.struct,
      Contents: textString(state.link.contents),
    },
  };
};

const nodeText = (node: any): string => {
  if (node.type === P.TextInstance) return node.value || '';
  if (isFigureType(node)) return altOf(node) || '';
  if (node.lines) return node.lines.map((line: any) => line.string).join(' ');
  return (node.children || []).map(nodeText).join(' ');
};

/**
 * Options for the annotation of a Link node: the annotation belongs to the
 * node's Link element, and is described by its text.
 */
export const linkAnnotationOptions = (
  ctx: Context,
  node: SafeNode,
  url: string,
): AnnotationOptions => {
  const state = states.get(ctx);
  if (!state) return undefined;

  const description = altOf(node) || cleanText(nodeText(node)) || url;

  if (state.artifactDepth) {
    return artifactLink(ctx, state, 'Link', description);
  }

  if (state.parent?.dictionary.data.S !== 'Link') return undefined;

  return { structParent: state.parent, Contents: textString(description) };
};

/**
 * The structure element that an annotation without content of its own (such
 * as a note) belongs to.
 */
export const annotationStructure = (ctx: Context) => {
  const state = states.get(ctx);
  if (!state) return undefined;

  const struct = ctx.struct('Annot');
  (state.artifactDepth ? state.root : state.parent).add(struct);
  return struct;
};
