import { renderToString } from "katex";
import { mathSource, outsideText, splitMath } from "./scan.js";
import { normalizeAIOutput, type MathOptions } from "./math.js";

function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Preview only. Keep the original arc in the TeX used for export. */
function forKatex(source: string): string {
  return outsideText(source, math => math.replace(/\\wideparen\s*(?=\{)/g, "\\overset{\\frown}"));
}

/** Render marked math. Text and failed formulas remain escaped and readable. */
export function renderPreview(input: string, options: MathOptions = {}): string {
  const source = normalizeAIOutput(input, options);
  return splitMath(source).map(span => {
    if (span.kind !== "math") return escapeHtml(span.raw).replace(/\r?\n/g, "<br>");
    try {
      return renderToString(forKatex(mathSource(span)), {
        displayMode: span.display, throwOnError: true, trust: false,
        maxExpand: 500, maxSize: 20, strict: "ignore",
      });
    } catch {
      return '<code class="tex-error">' + escapeHtml(span.raw) + "</code>";
    }
  }).join("");
}
