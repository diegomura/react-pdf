const ZERO_TOP_STYLE = {
  marginTop: 0,
  paddingTop: 0,
  borderTopWidth: 0,
  borderTopLeftRadius: 0,
  borderTopRightRadius: 0,
};

const ZERO_BOTTOM_STYLE = {
  marginBottom: 0,
  paddingBottom: 0,
  borderBottomWidth: 0,
  borderBottomLeftRadius: 0,
  borderBottomRightRadius: 0,
};

const ZERO_TOP_BOX = {
  marginTop: 0,
  paddingTop: 0,
  borderTopWidth: 0,
};

const ZERO_BOTTOM_BOX = {
  marginBottom: 0,
  paddingBottom: 0,
  borderBottomWidth: 0,
};

const NO_MARGIN_TOP = { marginTop: 0 };

const NO_MARGIN_BOTTOM = { marginBottom: 0 };

// Edges that fall inside a page break aren't drawn on either part, unless they
// are cloned. Margins never are.
export const getTopCut = (cloned: boolean) =>
  cloned
    ? { style: NO_MARGIN_TOP, box: NO_MARGIN_TOP }
    : { style: ZERO_TOP_STYLE, box: ZERO_TOP_BOX };

export const getBottomCut = (cloned: boolean) =>
  cloned
    ? { style: NO_MARGIN_BOTTOM, box: NO_MARGIN_BOTTOM }
    : { style: ZERO_BOTTOM_STYLE, box: ZERO_BOTTOM_BOX };
