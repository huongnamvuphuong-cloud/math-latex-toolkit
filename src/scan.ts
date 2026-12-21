export function isEscaped(text: string, index: number) {
  let slashes = 0;
  while (index > 0 && text[--index] === "\\") slashes += 1;
  return slashes % 2 === 1;
}

export function closingBrace(text: string, open: number) {
  let depth = 0;
  for (let index = open; index < text.length; index += 1) {
    if (isEscaped(text, index)) continue;
    if (text[index] === "{") depth += 1;
    if (text[index] === "}" && --depth === 0) return index;
  }
  return -1;
}

export type Span =
  | { kind: "text" | "literal" | "incomplete"; raw: string }
  | { kind: "math"; raw: string; body: string; open: string; close: string; display: boolean };

const startPattern = /~~~|\x60{3}|\x60|\$\$|\$|\\[([]|\\begin\{(equation\*?|displaymath|math|align\*?|gather\*?|multline\*?|aligned|gathered|cases|array|[bpvVB]?matrix|tikzpicture|verbatim)\}/g;

/** Segment a worksheet without changing the original source. */
export function splitMath(text: string): Span[] {
  const spans: Span[] = [];
  const next = new RegExp(startPattern);
  let cursor = 0;
  for (let match = next.exec(text); match; match = next.exec(text)) {
    if (isEscaped(text, match.index)) continue;
    const [open, env] = match;
    const literal = /^[~\x60]/.test(open) || env === "tikzpicture" || env === "verbatim";
    const close = env ? "\\end{" + env + "}" :
      open === "\\(" ? "\\)" : open === "\\[" ? "\\]" : open;
    let end = text.indexOf(close, next.lastIndex);
    while (end !== -1 && (isEscaped(text, end) ||
      (close === "$" && (text[end - 1] === "$" || text[end + 1] === "$")))) {
      end = text.indexOf(close, end + close.length);
    }
    if (match.index > cursor) spans.push({ kind: "text", raw: text.slice(cursor, match.index) });
    if (end < 0) {
      spans.push({ kind: "incomplete", raw: text.slice(match.index) });
      return spans;
    }
    cursor = end + close.length;
    const raw = text.slice(match.index, cursor);
    if (literal) spans.push({ kind: "literal", raw });
    else spans.push({
      kind: "math", raw, open, close, body: text.slice(next.lastIndex, end),
      display: open !== "$" && open !== "\\(" && env !== "math"
    });
    next.lastIndex = cursor;
  }
  if (cursor < text.length) spans.push({ kind: "text", raw: text.slice(cursor) });
  return spans;
}

export function mathSource(span: Extract<Span, {kind: "math"}>): string {
  if (!span.open.startsWith("\\begin{")) return span.body;
  const env = span.open.slice(7, -1);
  if (/^(?:equation\*?|math|displaymath)$/.test(env)) return span.body;
  const inner = /^align\*?$/.test(env) ? "aligned" :
    /^(?:gather|multline)\*?$/.test(env) ? "gathered" : env;
  return "\\begin{" + inner + "}" + span.body + "\\end{" + inner + "}";
}

// Preserve text and operator arguments as opaque atoms, even inside a pair
// of brackets. Replacing one at a time would split a bracket across chunks.
export function outsideText(math: string, transform: (s: string) => string): string {
  const commands = /\\(?:text|textrm|textnormal|textup|textit|textbf|texttt|textsf|mbox|operatorname)\*?\s*\{/g;
  let marker = "\uE100";
  while (math.includes(marker)) marker += "\uE100";
  const pieces: string[] = [];
  let out = "", cursor = 0;
  for (let m = commands.exec(math); m; m = commands.exec(math)) {
    if (isEscaped(math, m.index)) continue;
    const end = closingBrace(math, commands.lastIndex - 1);
    if (end < 0) return math;
    out += math.slice(cursor, m.index) + marker + pieces.length + "\uE101";
    pieces.push(math.slice(m.index, end + 1));
    cursor = commands.lastIndex = end + 1;
  }
  if (!pieces.length) return transform(math);
  const result = transform(out + math.slice(cursor));
  return result.replace(new RegExp(marker + "(\\d+)\uE101", "g"), (_, id) => pieces[Number(id)]);
}
