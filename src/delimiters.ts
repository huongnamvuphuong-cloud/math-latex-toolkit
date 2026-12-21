function hasBinaryPlusOrMinus(text: string) {
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];

    if ((character !== "+" && character !== "-") || text[index - 1] === "\\") {
      continue;
    }

    let previousIndex = index - 1;
    let nextIndex = index + 1;

    while (previousIndex >= 0 && /\s/.test(text[previousIndex])) {
      previousIndex -= 1;
    }

    while (nextIndex < text.length && /\s/.test(text[nextIndex])) {
      nextIndex += 1;
    }

    if (previousIndex < 0 || nextIndex >= text.length) {
      continue;
    }

    if ("([{=,:;+-*/^_".includes(text[previousIndex])) {
      continue;
    }

    return true;
  }

  return false;
}

function shouldUseResizableDelimiter(inner: string, suffix = "") {
  const trimmedInner = inner.trim();

  if (!trimmedInner) return false;

  if (/^\s*[\^_]/.test(suffix)) {
    return true;
  }

  if (
    /\\(?:[dt]?frac|sqrt|sum|prod|int|lim|begin|binom|substack)\b/.test(
      trimmedInner
    )
  ) {
    return true;
  }

  return (
    /[\^_]/.test(trimmedInner) ||
    /\\(?:pm|mp)\b/.test(trimmedInner) ||
    hasBinaryPlusOrMinus(trimmedInner)
  );
}

function isCommandOptionalBracket(text: string, index: number) {
  const prefix = text.slice(0, index);

  return (
    /\\[A-Za-z@]+\s*$/.test(prefix) ||
    /\\begin\{[^{}]+\}\s*$/.test(prefix) ||
    /\\[A-Za-z@]+(?:\s*\{[^{}]*\})+\s*$/.test(prefix)
  );
}

const pairs: Record<string, string> = { "(": ")", "[": "]", "\\{": "\\}", "{": "}" };
const sized = /\\(?:left|right|(?:big|Big)g?[lr]?)\s*$/;

// Only insert commands for complete pairs. Any mismatch leaves the expression
// untouched rather than guessing a missing mate or duplicating a sizing command.
export function resize(math: string): string {
  const stack: { index: number; open: string; fixed: boolean }[] = [];
  const additions = new Map<number, string>();
  const tokens = /\\[{}]|\\(?:[A-Za-z]+|.)|[()[\]{}]/g;
  for (const match of math.matchAll(tokens)) {
    const i = match.index;
    const t = match[0];
    if (t in pairs) {
      const fixed = t === "{" || sized.test(math.slice(0, i)) ||
        (t === "[" && isCommandOptionalBracket(math, i));
      stack.push({ index: i, open: t, fixed });
    } else if (t === ")" || t === "]" || t === "\\}" || t === "}") {
      const left = stack.pop();
      if (!left || pairs[left.open] !== t) return math;
      if (left.fixed || sized.test(math.slice(0, i))) continue;
      const inner = math.slice(left.index + left.open.length, i);
      // A sizing pair must stay in one alignment cell and on one row.
      if (/&|\\\\/.test(inner)) continue;
      if (shouldUseResizableDelimiter(inner, math.slice(i + t.length))) {
        additions.set(left.index, "\\left");
        additions.set(i, "\\right");
      }
    }
  }
  if (stack.length || !additions.size) return math;
  let out = "", cursor = 0;
  for (const pos of [...additions.keys()].sort((a, b) => a - b)) {
    out += math.slice(cursor, pos) + additions.get(pos);
    cursor = pos;
  }
  return out + math.slice(cursor);
}
