import { closingBrace, isEscaped, mathSource, splitMath } from "./scan.js";
import { normalizeAIOutput, type MathOptions } from "./math.js";

function unwrapTextCommands(text: string, depth = 0): string {
  if (depth >= 64) return text;
  const commands = /\\(textbf|textit|textnormal|textrm|textsf|texttt|textup|emph|underline|mbox|text|section|subsection|subsubsection|chapter|paragraph|loigiai)\*?\s*\{/g;
  let output = "";
  let cursor = 0;
  for (let match = commands.exec(text); match; match = commands.exec(text)) {
    if (isEscaped(text, match.index)) continue;
    const open = commands.lastIndex - 1;
    const close = closingBrace(text, open);
    if (close < 0) continue;
    const inner = unwrapTextCommands(text.slice(open + 1, close), depth + 1);
    const isHeading = /^(?:section|subsection|subsubsection|chapter|paragraph)$/.test(match[1]);
    output += text.slice(cursor, match.index) + (isHeading ? `\n\n${inner}\n\n` : inner);
    cursor = close + 1;
    commands.lastIndex = cursor;
  }
  return output + text.slice(cursor);
}

function decodeEntities(text: string) {
  const entities: Record<string, string> = {
    amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
    dollar: "$", bsol: "\\", ndash: "–", mdash: "—", hellip: "…",
  };
  return text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, name: string) => {
    if (!name.startsWith("#")) return Object.hasOwn(entities, name.toLowerCase()) ? entities[name.toLowerCase()] : entity;
    const code = name[1].toLowerCase() === "x"
      ? parseInt(name.slice(2), 16)
      : Number(name.slice(1));
    return code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff)
      ? String.fromCodePoint(code)
      : entity;
  });
}

function cleanHtml(text: string) {
  // Only known presentation tags; never treat arbitrary <...> as HTML.
  return text
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<\/?(u|b|strong|i|em|s|strike|span|font|p|div|br|h[1-6]|ol|ul|li|table|thead|tbody|tfoot|tr|td|th|pre|code|a)\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi,
      (tag, name: string) => {
        if (/^(?:td|th)$/i.test(name)) return tag.startsWith("</") ? "\t" : "";
        if (/^(?:p|div|br|h[1-6]|ol|ul|li|table|thead|tbody|tfoot|tr|pre)$/i.test(name)) return "\n";
        return "";
      });
}

function cleanMarkdown(text: string) {
  return text
    .replace(/^\s{0,3}#{1,6}[ \t]+(.+?)(?:[ \t]+#+)?[ \t]*$/gm, "$1")
    .replace(/^[ \t]*>[ \t]?/gm, "")
    .replace(/^[ \t]*(?:(?:\*[ \t]*){3,}|(?:-[ \t]*){3,}|(?:_[ \t]*){3,})$/gm, "")
    .replace(/(?<![\\\w])([*_]{1,3})(?=\S)([^\r\n]*?\S)\1(?!\w)/g, "$2")
    .replace(/(?<!\\)`([^`\r\n]+)`/g, "$1")
    .replace(/!?\[([^\]\r\n]+)\]\([^\r\n)]+\)/g, "$1")
    .replace(/^[ \t]*[-*+][ \t]+/gm, "• ")
    .replace(/^[ \t]*\|?[ \t]*:?-{3,}:?[ \t]*(?:\|[ \t]*:?-{3,}:?[ \t]*)+\|?[ \t]*$/gm, "")
    .replace(/^[ \t]*\|(.+)\|[ \t]*$/gm, (_row, cells: string) =>
      cells.split("|").map((cell) => cell.trim()).join("\t"));
}

function cleanProse(text: string) {
  let output = cleanMarkdown(cleanHtml(text));
  // These are document layout commands, not mathematical commands.
  output = output
    .replace(/\\(?:documentclass|usepackage|geometry)\s*(?:\[[^\]\r\n]*\]\s*)?\{[^{}]*\}(?:\[[^\]\r\n]*\])?/g, "")
    .replace(/\\(?:begin|end)\{(?:document|center|flushleft|flushright|itemize|enumerate|ex|bt)\}(?:\[[^\]\r\n]*\])?/g, "\n")
    .replace(/\\item\b(?:[ \t]*\[([^\]\r\n]*)\])?[ \t]*/g,
      (_match, label?: string) => `\n${label ?? "•"} `)
    .replace(/\\(?:noindent|centering|raggedright|raggedleft|smallskip|medskip|bigskip|newpage|clearpage)\b/g, "")
    .replace(/\\(?:par|newline|linebreak)\b(?:\[[^\]]*\])?/g, "\n")
    .replace(/\\[hv]space\*?\s*\{[^{}]*\}/g, " ")
    .replace(/\\\\(?:\[[^\]\r\n]*\])?[ \t]*\n?/g, "\n")
    .replace(/\\([%&#_])/g, "$1")
    .replace(/~/g, " ");
  return unwrapTextCommands(output);
}

/** Plain prose with single-dollar TeX for a downstream equation importer. */
export function toWordText(input: string, options: MathOptions = {}): string {
  const text = normalizeAIOutput(input, options);
  let prefix = "\uE000";
  const decoded = decodeEntities(text);
  while (text.includes(prefix) || decoded.includes(prefix)) prefix += "\uE000";
  const protectedSpans: string[] = [];
  const masked = splitMath(text).map(span => {
    if (span.kind === "text") return decodeEntities(span.raw.replace(/\r\n?/g, "\n"));
    const token = prefix + protectedSpans.length + "\uE001";
    let replacement = span.raw;
    if (span.kind === "math") {
      const body = mathSource(span).trim();
      if (body) replacement = "$" + body + "$";
    }
    protectedSpans.push(replacement);
    return token;
  }).join("");
  const plain = cleanProse(masked).replace(/[ \t]+\n/g, "\n")
    .replace(/\n[ \t]+/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  let next = 0;
  const restored = plain.replace(new RegExp(prefix + "(\\d+)\uE001", "g"), (token, index) =>
    Number(index) === next && next < protectedSpans.length ? protectedSpans[next++] : token);
  // A formatting rule can erase a formula inside a link target or attribute.
  return next === protectedSpans.length && !restored.includes(prefix) ? restored : input;
}
