# Math LaTeX Toolkit

[English](README.md) · [Ví dụ chạy thử](examples/worksheet.mjs) · [Giấy phép MIT](LICENSE)

Thư viện TypeScript giúp soạn đề toán từ văn bản có lẫn công thức. Bạn có thể dọn định dạng trong lời văn, giữ công thức ở dạng TeX để chỉnh sửa và xem trước bằng KaTeX. Các hàm xử lý ngay trên máy.

| Bước | Văn bản |
| --- | --- |
| Sao chép từ Markdown | `**Góc** \(\widehat{ABC}\) và cung $\overarc{AB}$.` |
| Chuẩn bị cho công cụ nhập TeX | `Góc $\widehat{ABC}$ và cung $\wideparen{AB}$.` |

## Chạy thử

Cần Git, Node.js từ 22.12 và npm.

```sh
git clone https://github.com/huongnamvuphuong-cloud/math-latex-toolkit.git
cd math-latex-toolkit
npm ci
npm test
npm run example
```

## Dùng trong dự án ESM

Cài trực tiếp từ phiên bản đã đánh dấu trên GitHub. Cho phép npm chạy lệnh `prepare` để biên dịch TypeScript.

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

Trang hiển thị bản xem trước cần nạp `katex/dist/katex.min.css` và các phông chữ đi kèm. Nếu chỉ dùng các hàm xử lý văn bản, bạn có thể bỏ dòng nhập `/preview`.

## Các hàm

| Hàm | Công dụng |
| --- | --- |
| `splitMath(text)` | Chia chuỗi thành lời văn, công thức, đoạn giữ nguyên và phần chưa có dấu đóng. Ghép các trường `raw` theo thứ tự sẽ thu lại văn bản gốc. |
| `normalizeMath(tex, options?)` | Nhận một biểu thức **không kèm dấu phân cách**. Chuẩn hóa ký hiệu cung, dấu suy ra, dấu tương đương và kích thước ngoặc. |
| `normalizeAIOutput(text, options?)` | Gỡ một khối Markdown bao ngoài câu trả lời và chuẩn hóa các công thức đã đánh dấu. Hàm xử lý chuỗi, không cần tài khoản AI. |
| `toWordText(text, options?)` | Dọn Markdown, thẻ HTML định dạng và một số lệnh trình bày LaTeX. Trả về văn bản thuần với công thức trong `$…$` cho công cụ nhập công thức vào Word. |
| `renderPreview(text, options?)` | Nhập từ `/preview`. Trả về HTML có công thức KaTeX. Khi không dựng được công thức, hàm hiển thị mã TeX để bạn kiểm tra. |

### Chọn quy ước phù hợp

- `resizeDelimiters` mặc định là `true`. Hàm thêm `\left` và `\right` vào các cặp ngoặc bao quanh phân số, lũy thừa và tổng. Chọn `false` nếu muốn tự chỉnh kích thước ngoặc.
- `removeEmptyAccents` mặc định là `false`. Bật tùy chọn này để bỏ dấu mũ hoặc dấu cung rỗng thừa cạnh ký hiệu có nội dung. Nếu cả công thức chỉ có `$\hat{}$`, hàm xử lý đoạn văn giữ nguyên để bạn xem lại.
- `geometrySimilarity` mặc định là `false`. Chỉ bật khi cần đổi `\sim` thành `\backsim` trong bài hình học. Với bài xác suất, mặc định sẽ giữ `X \sim N(0,1)`.

### Phạm vi xử lý

Thư viện nhận biết `$…$`, `$$…$$`, `\(…\)`, `\[…\]` và các môi trường toán thường gặp như `align` và `cases`. Dùng `\$` khi ghi đơn vị tiền tệ. Các đoạn mã đặt trong dấu nháy ngược, khối `verbatim` và `tikzpicture` được giữ nguyên. Hãy xem lại kết quả nếu có lệnh tự định nghĩa hoặc môi trường cùng tên lồng nhau.

Bản xem trước dùng `\overset{\frown}` để mô phỏng dấu cung. Văn bản xuất ra vẫn giữ `\wideparen`. KaTeX chạy với `trust: false` và giới hạn số lần khai triển. Kết quả của `toWordText` là văn bản thuần. Để tạo tệp DOCX hoặc đối tượng công thức trong Word, bạn cần thêm công cụ nhập tương ứng.

## Đóng góp

Bạn có thể [báo lỗi](https://github.com/huongnamvuphuong-cloud/math-latex-toolkit/issues) bằng tiếng Việt hoặc tiếng Anh. Hãy dùng một ví dụ tự tạo, ghi kết quả mong đợi và kết quả thực tế. Tránh đưa tên học sinh hoặc đề riêng lên GitHub. Khi sửa mã, thêm trường hợp kiểm thử trong [tests](tests/) rồi chạy `npm test`.

[Giấy phép MIT](LICENSE)
