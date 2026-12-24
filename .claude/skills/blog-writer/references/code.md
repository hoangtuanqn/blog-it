# Ví dụ code đa ngôn ngữ

**Hai khối code đặt liền nhau bị trang gộp thành tab**, khối sau bị giấu. Lệnh và kết quả chạy phải cách nhau bằng một dòng chữ (“Kết quả:”).

**Chỉ đưa code khi người đọc sẽ chép hoặc làm theo nó** (chủ blog chốt 19/12/2026). Code chỉ để tính hoặc chứng minh một con số (công thức tương phản, script đo) thì thay bằng công cụ dán giá trị vào là ra, kèm hình kết quả; quy tắc đa ngôn ngữ dưới đây không áp dụng cho loại đó.

Khái niệm không gắn với một ngôn ngữ (UUID, hashing, phân trang, idempotency, rate limit, JWT...) thì cho người đọc thấy cùng một ý bằng nhiều ngôn ngữ, để ai cũng tìm được đoạn mình dùng. Bài về một công cụ hoặc framework riêng của một ngôn ngữ thì chỉ dùng ngôn ngữ đó.

**Bộ mặc định (chủ blog chốt 25/12/2026):** JavaScript, TypeScript, Python, PHP, Go, Java. Thêm C#, Rust hoặc SQL khi chủ đề hay đối tượng đọc cần. Các khối nằm trong tab nên nhiều ngôn ngữ không làm bài dài ra.

**Đủ cho mọi phần code chính,** không chỉ một hàm phụ: người đọc chọn một ngôn ngữ là ghép được chương trình chạy được từ đầu đến cuối (bài webhook từng chỉ đa ngôn ngữ ở hàm kiểm chữ ký, server chỉ có JavaScript, bị chê).

**Quy tắc cho mỗi bộ ví dụ:**
1. **Cùng một logic, cùng thứ tự bước, cùng tên biến chính, cùng kết quả.** Chỉ khác cú pháp và thư viện. Viết theo thói quen của từng ngôn ngữ (camelCase, snake_case, kiểu dữ liệu của TS), không dịch máy từng dòng.
2. **Ưu tiên thư viện chuẩn.** Cần gói ngoài thì ghi tên gói và lệnh cài ngay trên khối code (comment), vì đó là khác biệt người đọc hay vấp nhất.
3. **Mỗi khối ≤ 25 dòng, một ngôn ngữ một khối,** gắn tên ngôn ngữ ở fence (```js, ```ts, ```php, ```python) và đặt theo thứ tự cố định: JavaScript, TypeScript, Python, PHP, Go, Java, rồi các ngôn ngữ thêm.
4. **Ngôn ngữ dùng cho demo đo số đặt đầu tiên.** Số đo chỉ gắn với ngôn ngữ đó; nói rõ "các đoạn còn lại cho cùng logic, mình không đo".
5. **Kết quả chạy ghi một lần** dưới cả bộ nếu các ngôn ngữ ra cùng kết quả; khác nhau thì ghi riêng dưới khối tương ứng.
6. **Chạy thật từng khối.** Khối không chạy được (máy thiếu runtime) thì bỏ, không đăng code chưa chạy và không ghi "chưa chạy thử" trong bài.
7. **Nêu khác biệt đáng kể giữa các ngôn ngữ trong một dòng** dưới bộ ví dụ (thiếu hàm có sẵn, cần gói ngoài, khác kiểu số, khác độ chính xác).
8. **Ghi phiên bản runtime** đã dùng (Node, Python, PHP...) một dòng trước bộ ví dụ.

**Ví dụ (sinh UUID v4, mỗi ngôn ngữ một cách làm đúng thói quen):**

```js
// Node 14.17+ and modern browsers, no install
const id = crypto.randomUUID();
```

```ts
// Node, standard library
import { randomUUID } from "node:crypto";
const id: string = randomUUID();
```

```python
# standard library
import uuid
id = str(uuid.uuid4())
```

```php
// no built-in generator: composer require ramsey/uuid
use Ramsey\Uuid\Uuid;
$id = Uuid::uuid4()->toString();
```

Dòng khác biệt kèm theo: "PHP không có hàm sinh UUID trong thư viện chuẩn nên cần gói `ramsey/uuid`; ba ngôn ngữ còn lại có sẵn."
