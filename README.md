# Math LaTeX Toolkit

[Tiếng Việt](README.vi.md) · [Download v0.1.1](https://github.com/huongnamvuphuong-cloud/math-latex-toolkit/releases/tag/v0.1.1) · [Changelog](https://github.com/huongnamvuphuong-cloud/math-latex-toolkit/blob/v0.1.1/CHANGELOG.md) · [Runnable example](https://github.com/huongnamvuphuong-cloud/math-latex-toolkit/blob/v0.1.1/examples/worksheet.mjs) · [MIT](LICENSE)

TypeScript utilities for preparing math worksheets. Remove formatting from prose, keep equations editable as TeX, and preview the result with KaTeX. All processing runs locally.

| Step | Worksheet text |
| --- | --- |
| Copied from Markdown | `**Góc** \(\widehat{ABC}\) và cung $\overarc{AB}$.` |
| Ready for a TeX importer | `Góc $\widehat{ABC}$ và cung $\wideparen{AB}$.` |

## Which library fits my worksheet?

- **Math LaTeX Toolkit** can change notation. Given `\((x+1)^2\)`, `toWordText` returns `$\left(x+1\right)^2$` by default. Use it for TeX import or a KaTeX preview.
- **[TeX Markup Cleaner](https://github.com/huongnamvuphuong-cloud/tex-markup-cleaner)** is an independent .NET 8 library and UTF-8 CLI. It removes markup from prose and keeps `\((x+1)^2\)` exactly as written. Choose it when the source delimiters must survive.

## Try it locally

Use Git, Node.js 22.12 or later, and npm.

```sh
git clone --branch v0.1.1 --depth 1 https://github.com/huongnamvuphuong-cloud/math-latex-toolkit.git
cd math-latex-toolkit
npm ci
npm test
npm run example
```

## Use in an ESM project

Choose one installation method. Both use Node.js 22.12 or later.

**Prebuilt package** · Download `math-latex-toolkit-0.1.1.tgz` from [GitHub Releases](https://github.com/huongnamvuphuong-cloud/math-latex-toolkit/releases/tag/v0.1.1) into your project directory. The archive includes JavaScript and TypeScript declarations. npm resolves KaTeX as a dependency.

```sh
npm install ./math-latex-toolkit-0.1.1.tgz
```

**From Git** · Allow npm to run the `prepare` script to compile TypeScript from the tag.

```sh
npm install "git+https://github.com/huongnamvuphuong-cloud/math-latex-toolkit.git#v0.1.1"
```

Save the example as `worksheet.mjs` and run `node worksheet.mjs`.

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

### Flag an unfinished formula

Check for `incomplete` before exporting to a document. This identifies an unmatched opening delimiter or literal block. It does not validate the math inside a complete pair.

```js
import { splitMath } from "@huongnamvuphuong-cloud/math-latex-toolkit";

const source = String.raw`Đã biết $x=4$. Tìm \(y`;
const incomplete = splitMath(source).filter(span => span.kind === "incomplete");
console.log(incomplete.map(span => span.raw).join("\n"));
// \(y
```

### Scope and limits

The scanner understands `$…$`, `$$…$$`, `\(…\)`, `\[…\]` and common math environments including `align` and `cases`. Escape a currency dollar as `\$`. Backtick code, `verbatim` and `tikzpicture` blocks are treated as literals. Custom macros and nested environments of the same name may need manual review.

The preview approximates `\wideparen` with `\overset{\frown}`. Export keeps the arc command. The renderer uses `trust: false` and expansion limits. Use `toWordText` output as plain text. Creating DOCX files or Word equation objects requires a separate integration.

## Contributing

[Open an issue](https://github.com/huongnamvuphuong-cloud/math-latex-toolkit/issues) in English or Vietnamese with a small invented example, the expected result and the actual result. Leave student names and private worksheets out of reports. For a change, add a regression case in [tests](https://github.com/huongnamvuphuong-cloud/math-latex-toolkit/tree/v0.1.1/tests) and run `npm test`.

[MIT license](LICENSE)
