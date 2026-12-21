import { normalizeMath, toWordText } from "@huongnamvuphuong-cloud/math-latex-toolkit";
import { renderPreview } from "@huongnamvuphuong-cloud/math-latex-toolkit/preview";

const question = String.raw`**Tính** \((\frac{x}{2}+1)^2\) khi $x=4$.`;
console.log(toWordText(question));
// Tính $\left(\frac{x}{2}+1\right)^2$ khi $x=4$.

const angle = String.raw`\widehat{ABC}\wideparen{}`;
console.log(normalizeMath(angle, { removeEmptyAccents: true }));
// \widehat{ABC}

const html = renderPreview(String.raw`Góc $\widehat{ABC}$ và cung $\overarc{AB}$.`);
console.log("KaTeX preview rendered", html.includes('class="katex"') && !html.includes("tex-error"));
