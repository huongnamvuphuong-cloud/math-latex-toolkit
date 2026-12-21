import test from "node:test";
import assert from "node:assert/strict";
import { normalizeMath, normalizeAIOutput, splitMath } from "../dist/index.js";

const pairs = [
  ["\\overarc{AB", "\\overarc{AB"],
  ["(x+y&=z)", "(x+y&=z)"],
  ["(x+y\\\\z)", "(x+y\\\\z)"],
  ["(x+y)", "\\left(x+y\\right)"],
  ["(-3)", "(-3)"],
  ["(x)^2", "\\left(x\\right)^2"],
  ["[\\frac{1}{x}]", "\\left[\\frac{1}{x}\\right]"],
  ["\\{a+b\\}", "\\left\\{a+b\\right\\}"],
  ["(x+[a^2])", "\\left(x+\\left[a^2\\right]\\right)"],
  ["\\sqrt[3]{x}", "\\sqrt[3]{x}"],
  ["(\\text{nếu }x+y)", "\\left(\\text{nếu }x+y\\right)"],
  ["\\text{(x+y)}", "\\text{(x+y)}"],
  ["\\left(x+y\\right)", "\\left(x+y\\right)"],
  ["\\bigl[a+b\\bigr]", "\\bigl[a+b\\bigr]"],
  ["(x+y\\right)", "(x+y\\right)"],
  ["(x+y]", "(x+y]"],
  ["\\hat x", "\\hat x"],
  ["\\hat\\alpha", "\\hat\\alpha"],
  ["\\overarc{AB}", "\\wideparen{AB}"],
  ["\\overparen MT", "\\wideparen{MT}"],
  ["\\text{\\overarc{AB}}", "\\text{\\overarc{AB}}"],
  ["\\text{sđ}\\overarc{AB}", "\\text{sđ}\\wideparen{AB}"],
  ["a\\implies b\\iff c", "a\\Rightarrow b\\Leftrightarrow c"],
  ["X\\sim N(0,1)", "X\\sim N(0,1)"],
  ["\\widehat{ABC}\\wideparen{}", "\\widehat{ABC}\\wideparen{}"],
];
for (const [input, expected] of pairs) {
  test("notation " + input, () => {
    const output = normalizeMath(input);
    assert.equal(output, expected);
    assert.equal(normalizeMath(output), output);
  });
}

test("explicit geometry convention preserves text", () => {
  assert.equal(normalizeMath("A\\sim B\\text{\\sim}", { geometrySimilarity: true }),
    "A\\backsim B\\text{\\sim}");
});
test("optional resizing", () => {
  assert.equal(normalizeMath("(a+b)", { resizeDelimiters: false }), "(a+b)");
});

const repair = { removeEmptyAccents: true };
for (const [raw, expected] of [
  ["\\sqrt\\hat{}x", "\\sqrt\\hat{}x"],
  ["\\frac\\hat{}{2}", "\\frac\\hat{}{2}"],
  ["\\widehat{PQR}\\wideparen{}", "\\widehat{PQR}"],
  ["\\Rightarrow\\hat{}DEF", "\\Rightarrow DEF"],
  ["\\wideparen{}\\widehat{A}=\\hat{}\\wideparen{PQ}", "\\widehat{A}=\\wideparen{PQ}"],
  ["\\overparen{□}x\\hat{\\,}y\\overarc{\\placeholder{}}", "xy"],
  ["\\hat{}\\wideparen{}", ""],
  ["x=\\widehat{}", "x=\\widehat{}"],
  ["x\\hat{}_1", "x\\hat{}_1"],
  ["\\frac{\\hat{}}{2}", "\\frac{\\hat{}}{2}"],
  ["\\text{\\hat{}}", "\\text{\\hat{}}"],
  ["\\hat{A\\hat{}B}", "\\hat{AB}"],
]) {
  test("opt-in repair " + raw, () => assert.equal(normalizeMath(raw, repair), expected));
}
test("keep empty inline math visible", () => {
  assert.equal(normalizeAIOutput("a $\\hat{}$ b", repair), "a $\\hat{}$ b");
});
test("code, drawing and prose stay unchanged", () => {
  const source = "Cost \\$4, (a+b). \x60$(a+b)$\x60 \\begin{tikzpicture}$(a+b)$\\end{tikzpicture}";
  assert.equal(normalizeAIOutput(source), source);
});
test("remove one outer response fence and process only the math", () => {
  assert.equal(normalizeAIOutput("\x60\x60\x60latex\nA (x+y) $[x+y]$\n\x60\x60\x60"),
    "A (x+y) $\\left[x+y\\right]$");
});
test("round-trip all spans, including incomplete math", () => {
  const original = "Đề \\$5 $a$ $$b$$ \\(c\\) \\[d\\] \\begin{cases}x&=a\\\\y&=b\\end{cases} $u";
  const spans = splitMath(original);
  assert.equal(spans.filter(s => s.kind === "math").length, 5);
  assert.equal(spans.at(-1).kind, "incomplete");
  assert.equal(spans.map(s => s.raw).join(""), original);
});
