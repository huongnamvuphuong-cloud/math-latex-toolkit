import test from "node:test";
import assert from "node:assert/strict";
import { toWordText } from "../dist/index.js";
import { renderPreview } from "../dist/preview.js";

for (const [input, expected] of [
  ["**Tính** $x_1 * x_2$ với <b>x</b> &gt; 0.", "Tính $x_1 * x_2$ với x > 0."],
  ["# Title\n- **A**\n- *B*", "Title\n• A\n• B"],
  ["<b>Lời giải</b><br>\\(x_i\\)", "Lời giải\n$x_i$"],
  ["$$a$$ \\[b\\] \\(c\\) $d$", "$a$ $b$ $c$ $d$"],
  ["$x < y$ và $y > z$", "$x < y$ và $y > z$"],
  ["| $a|b$ | **B** |", "$a|b$\tB"],
  ["\\begin{align}x&=1\\\\y&=2\\end{align}", "$\\begin{aligned}x&=1\\\\y&=2\\end{aligned}$"],
  ["\\textbf{Giải \\emph{hệ}}", "Giải hệ"],
  ["$\\text{x} + 10\\,\\mathrm{cm}$", "$\\text{x} + 10\\,\\mathrm{cm}$"],
  ["**Tìm** $x_i * **x**", "Tìm $x_i * **x**"],
  ["[link](path/$x$)", "[link](path/$x$)"],
  ["&#57344;42&#57345; $x$", "\uE00042\uE001 $x$"],
  ["$a &amp; b$ &amp; c", "$a &amp; b$ & c"],
  ["", ""],
]) test("plain text " + input, () => assert.equal(toWordText(input), expected));

test("preserve hats and arcs in the exported TeX", () => {
  const source = "Góc $\\widehat{ABC}$ và cung $\\overarc{AB}$.";
  assert.equal(toWordText(source), "Góc $\\widehat{ABC}$ và cung $\\wideparen{AB}$.");
  const html = renderPreview(source);
  assert.match(html, /class="katex"/);
  assert.doesNotMatch(html, /tex-error/);
  assert.match(html, /\\overset/);
});
test("display math and Vietnamese", () => {
  const html = renderPreview("Đặt \\[\\frac{x}{2}\\]");
  assert.match(html, /^Đặt /);
  assert.match(html, /katex-display/);
});
test("unknown command and pasted markup stay readable", () => {
  const html = renderPreview("<b>A & B</b> $\\notARealCommand{x<y}$");
  assert.match(html, /&lt;b&gt;A &amp; B&lt;\/b&gt;/);
  assert.match(html, /tex-error/);
  assert.match(html, /x&lt;y/);
  assert.doesNotMatch(html, /<b>/);
});
test("TeX commands cannot opt into trusted HTML", () => {
  assert.doesNotMatch(renderPreview("$\\href{https://example.org}{link}$"), /<a\s/);
});
