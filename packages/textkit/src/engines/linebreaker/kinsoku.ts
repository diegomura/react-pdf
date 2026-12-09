// Line breaking prohibitions for CJK text (kinsoku shori), following JIS X 4051
// and the W3C "Requirements for Japanese Text Layout" (JLREQ) section 3.1.7.
// In UAX #14 terms: no break after OP, no break before CL, CP, EX, IS, NS, CJ.

const IDEOGRAPH_REGEX =
  /[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}\p{sc=Bopomofo}]/u;

// Opening brackets and quotes: a line can't end with them, whatever follows
const NO_LINE_END = new Set([...'「『（【〔〈《［｛｟〖〘〚([{“‘']);

// Closing brackets and punctuation, the prolonged sound mark, iteration marks
// and small kana: a line can't start with them
const NO_LINE_START = new Set([
  ...'」』）】〕〉》］｝｠〗〙〛、。，．・：；！？',
  ...'ー々〻ゝゞヽヾ',
  ...'ぁぃぅぇぉっゃゅょゎゕゖァィゥェォッャュョヮヵヶ',
]);

// Closing marks shared with Latin text, so they are only restricted after an
// ideograph
const AMBIGUOUS_NO_LINE_START = new Set([...')]},.:;!?”’']);

/**
 * Whether a line may break between two adjacent syllables of the same word
 *
 * @param before - Syllable before the break
 * @param after - Syllable after the break
 * @returns False when the break would break a kinsoku rule
 */
const canBreakBetween = (before: string, after: string) => {
  if (!before || !after) return true;

  const last = Array.from(before).pop()!;
  const first = String.fromCodePoint(after.codePointAt(0)!);

  if (NO_LINE_END.has(last) || NO_LINE_START.has(first)) return false;

  return !(AMBIGUOUS_NO_LINE_START.has(first) && IDEOGRAPH_REGEX.test(last));
};

export default canBreakBetween;
