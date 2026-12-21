import { closingBrace, isEscaped, outsideText, splitMath } from "./scan.js";
import { resize } from "./delimiters.js";

export interface MathOptions {
  /** Convert \sim to the reversed symbol used by some geometry textbooks. */
  geometrySimilarity?: boolean;
  /** Add \left and \right where needed. Defaults to true. */
  resizeDelimiters?: boolean;
  /** Drop stray, explicitly empty hats and arcs. Defaults to false. */
  removeEmptyAccents?: boolean;
}

const blank = /^(?:[\s{}□\u200B\u2060\uFEFF~]|\\(?:[,;! :]|(?:quad|qquad|placeholder|thinspace)\b))*$/u;

function withoutStrays(math: string): string {
  const accent = /\\(?:widehat|hat|wideparen|overarc|overparen)\s*\{/g;
  let out = "", cursor = 0;
  for (let m = accent.exec(math); m; m = accent.exec(math)) {
    if (isEscaped(math, m.index)) continue;
    const end = closingBrace(math, accent.lastIndex - 1);
    if (end < 0) return math;
    if (!blank.test(math.slice(accent.lastIndex, end))) continue;
    out += math.slice(cursor, m.index);
    cursor = accent.lastIndex = end + 1;
    const before = out.trimEnd();
    const after = math.slice(cursor).trimStart();
    // Never detach a script or erase the only term in a group or operand.
    if (/[\^_]$/.test(before) || /^[\^_]/.test(after)) return math;
    if (/\\(?:[dt]?frac|sqrt|binom|overline|underline|widehat|hat|vec)$/.test(before)) return math;
    if ((!before || /[({[=<>+*/&−-]$/.test(before)) &&
        (!after || /^[)}\]=<>+*/&−-]/.test(after)) && (before || after)) return math;
    if (/\\[A-Za-z]+$/.test(out) && /^[A-Za-z]/.test(math.slice(cursor))) out += " ";
  }
  return out + math.slice(cursor);
}

/** Convert complete arc aliases, keeping annotations and text opaque. */
function normalizeArcs(math: string): string {
  return math.replace(/\\(?:overarc|overparen|wideparen)\b\s*(?:\{([A-Za-z]+)\}|([A-Za-z]{1,4})(?![A-Za-z])|(?=\{))/g,
    (whole, group, short, index: number) => {
      if (isEscaped(math, index)) return whole;
      if (!group && !short && closingBrace(math, index + whole.length) < 0) return whole;
      return group || short ? "\\wideparen{" + (group || short) + "}" : "\\wideparen";
    });
}

export function normalizeMath(math: string, options: MathOptions = {}): string {
  return outsideText(math, source => {
    let result = normalizeArcs(options.removeEmptyAccents ? withoutStrays(source) : source);
    result = result.replace(/\\(implies|iff|sim)\b/g, (whole, name, at: number) => {
      if (isEscaped(result, at)) return whole;
      if (name === "sim") return options.geometrySimilarity ? "\\backsim" : whole;
      return name === "implies" ? "\\Rightarrow" : "\\Leftrightarrow";
    });
    return options.resizeDelimiters === false ? result : resize(result);
  });
}

/** Remove one outer AI response fence, then normalize only marked math. */
export function normalizeAIOutput(text: string, options: MathOptions = {}): string {
  const fence = /^\s*\x60{3}(?:latex|tex|markdown|md|text)?[ \t]*\r?\n([\s\S]*?)\r?\n\x60{3}\s*$/i.exec(text);
  const source = fence && !fence[1].includes("\x60\x60\x60") ? fence[1] : text;
  return splitMath(source).map(span => {
    if (span.kind !== "math") return span.raw;
    const clean = normalizeMath(span.body, options);
    // An empty pair of dollar signs would change inline math to display math.
    return clean.trim() ? span.open + clean + span.close : span.raw;
  }).join("");
}
