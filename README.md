# Math LaTeX Toolkit

[Tiếng Việt](README.vi.md) · [Runnable example](examples/worksheet.mjs) · [MIT](LICENSE)

TypeScript utilities for preparing math worksheets. Remove formatting from prose, keep equations editable as TeX, and preview the result with KaTeX. All processing runs locally.

| Step | Worksheet text |
| --- | --- |
| Copied from Markdown | `**Góc** \(\widehat{ABC}\) và cung $\overarc{AB}$.` |
| Ready for a TeX importer | `Góc $\widehat{ABC}$ và cung $\wideparen{AB}$.` |

## Try it locally

Use Git, Node.js 22.12 or later, and npm.

```sh
git clone https://github.com/huongnamvuphuong-cloud/math-latex-toolkit.git
cd math-latex-toolkit
npm ci
npm test
npm run example
```

## Use in an ESM project

Install the tagged source directly from GitHub. Allow npm to run the `prepare` script to compile TypeScript.

```sh
npm install "git+https://github.com/huongnamvuphuong-cloud/math-latex-toolkit.git#v0.1.0"
```

```js
import { normalizeMath, toWordText } from "@huongnamvuphuong-cloud/math-latex-toolkit";
import { renderPreview } from "@huongnamvuphuong-cloud/math-latex-toolkit/preview";

const question = String.raw`**Tính** \((\frac{x}{2}+1)^2\) khi $x=4$.`;
console.log(toWordText(question));
// Tính $\left(\frac{x}{2}+1\right)^2$ khi $x=4$.

const angle = String.raw`\widehat{ABC}\wideparen{}`;
console.log(normalizeMath(angle, { removeEmptyAccents: true }));
// \widehat{ABC}

const html = renderPreview(String.raw`Góc $\widehat{ABC}$ và cung $\overarc{AB}$.`);
```

Load `katex/dist/katex.min.css` and its fonts in the page displaying the preview. Importing the main module alone leaves the renderer unloaded.

## API

| Function | Input and result |
| --- | --- |
| `splitMath(text)` | Returns ordered spans of type `text`, `math`, `literal` or `incomplete`. Join their `raw` values to recover the source. |
| `normalizeMath(tex, options?)` | Accepts one expression **without** math delimiters. Normalizes arc aliases, implication arrows and bracket sizing. |
| `normalizeAIOutput(text, options?)` | Unwraps a single outer Markdown response fence and normalizes marked equations. Works on a string, with no model or API key. |
| `toWordText(text, options?)` | Cleans common Markdown, presentation HTML and LaTeX layout commands. Returns plain text with single-dollar TeX for a separate equation importer. |
| `renderPreview(text, options?)` | From `/preview`. Returns HTML with KaTeX output, escaped prose and a readable fallback for failed formulas. |

### Picking a convention

- `resizeDelimiters` defaults to `true`. It adds `\left` and `\right` to matched pairs around fractions, powers and sums. Set it to `false` to retain manual spacing.
- `removeEmptyAccents` defaults to `false`. Enable it for stray empty hats or arcs next to meaningful symbols. A lone `$\hat{}$` in a paragraph stays visible for review.
- `geometrySimilarity` defaults to `false`. Use it only for geometry material that needs `\backsim`. The default keeps probability notation such as `X \sim N(0,1)` intact.

### Scope and limits

The scanner understands `$…$`, `$$…$$`, `\(…\)`, `\[…\]` and common math environments including `align` and `cases`. Escape a currency dollar as `\$`. Backtick code, `verbatim` and `tikzpicture` blocks are treated as literals. Custom macros and nested environments of the same name may need manual review.

The preview approximates `\wideparen` with `\overset{\frown}`. Export keeps the arc command. The renderer uses `trust: false` and expansion limits. Use `toWordText` output as plain text. Creating DOCX files or Word equation objects requires a separate integration.

## Contributing

[Open an issue](https://github.com/huongnamvuphuong-cloud/math-latex-toolkit/issues) in English or Vietnamese with a small invented example, the expected result and the actual result. Leave student names and private worksheets out of reports. For a change, add a regression case in [tests](tests/) and run `npm test`.

[MIT license](LICENSE)
