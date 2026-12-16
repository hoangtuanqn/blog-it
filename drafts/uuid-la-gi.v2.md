# UUID là gì? Phân biệt các version và vì sao nên chọn v7

**Meta description:** UUID là gì? Cách nhận biết v1, v3, v4, v5, v7 qua một chữ số và vì sao nên chọn UUID v7 thay vì v1 làm khóa chính database, kèm số đo insert.

Giả sử shop của bạn chạy hai server nhận đơn, mỗi server một database và đánh số đơn tự tăng. Cả hai cùng cấp "đơn số 1001" cho hai khách khác nhau, và khi gộp dữ liệu bạn phải gỡ từng đơn trùng. Cần một loại ID mà mỗi nơi tự sinh được, không phải hỏi ai, mà vẫn không trùng. (Kịch bản giả định để minh họa.)

![So sánh hai server dùng số tự tăng, cùng cấp đơn 1001 nên trùng khi gộp, với hai server dùng UUID không trùng](assets/uuid-van-de.png "Hình 1. Số tự tăng cần một nơi phát số duy nhất, còn UUID thì mỗi server tự sinh. (Tình huống giả định để minh họa.)")

**UUID (Universally Unique Identifier) là** một dãy 128 bit (128 chữ số nhị phân 0 hoặc 1), dùng làm mã định danh gần như duy nhất trên toàn cầu mà không cần nơi cấp phát trung tâm. Để dễ đọc, 128 bit này được viết thành 32 chữ số hex chia làm 5 cụm theo dạng `8-4-4-4-12`, mỗi chữ số hex thay cho 4 bit.

Nếu chỉ cần đáp án: **v7** cho khóa chính của bảng lớn, **v4** cho ID lộ ra ngoài mà không muốn lộ thời gian tạo, **v5** khi cùng một tên phải ra cùng một ID.

Bài dành cho dev đã quen database và khóa chính, đi từ cấu trúc UUID, cách nhận biết version, cách sinh bằng code, đến việc chọn version bằng số đo. Phần "Đào sâu" về v1, v3, v5 bỏ qua được. Nội dung dựa trên RFC 9562 của IETF và bài giải thích các version của Soham Kamani; số đo do mình chạy.

## UUID trông như thế nào?

Một UUID có 5 cụm. Với UUID v1, RFC 9562 đặt tên từng cụm như hình dưới, ví dụ UUID v1 thật mình sinh ra:

![UUID v1 chia thành 5 cụm có tên: time_low, time_mid, time_hi_and_version, clock_seq_hi_and_reserved và node](assets/uuid-cau-truc.png "Hình 2. Năm cụm của một UUID v1 (RFC 9562, mục 5.1). Cụm màu cam chứa version, cụm đầu tiên là phần thấp của thời gian.")

- `time_low`, `time_mid`, `time_hi`: ba mảnh của timestamp (thời gian). Cụm cam `time_hi_and_version` còn mang theo version ở chữ số đầu tiên.
- `clock_seq`: số thứ tự đồng hồ, chữ số đầu của cụm này mang theo variant.
- `node`: định danh máy sinh ra UUID, ban đầu là địa chỉ MAC.

Các version khác giữ nguyên khuôn 8-4-4-4-12, chỉ đổi dữ liệu bên trong. Hai chỗ cố định ở mọi version: chữ số đầu cụm thứ ba là **version**, chữ số đầu cụm thứ tư là **variant** (với UUID chuẩn RFC thì luôn là một trong `8`, `9`, `a`, `b`).

Chuẩn hiện hành là RFC 9562, công bố tháng 5/2024 và thay thế RFC 4122. Văn bản mới thêm v6, v7 và v8.

## Làm sao nhận biết version của UUID trong 5 giây?

Nhìn chữ số đầu của cụm thứ ba. Hình dưới là các UUID thật mình vừa sinh ra, mỗi version hai ví dụ:

![Ví dụ UUID v1, v3, v4, v5 và v7, mỗi version hai chuỗi, chữ số version tô cam và chữ số variant tô xanh](assets/uuid-nhan-biet.png "Hình 3. Mỗi version hai UUID thật. Ngoài chữ số version, mỗi loại còn có dấu hiệu riêng.")

Ý nghĩa từng version:

| Version | Lấy 128 bit từ đâu | Dấu hiệu dễ thấy |
|---|---|---|
| v1 | thời gian + địa chỉ máy | cụm cuối giống nhau khi cùng máy sinh |
| v3 | MD5(namespace + tên) | cùng tên luôn ra cùng chuỗi |
| v4 | 122 bit ngẫu nhiên | không có quy luật |
| v5 | SHA-1(namespace + tên) | như v3 nhưng dùng SHA-1 |
| v7 | thời gian (mili giây) + ngẫu nhiên | phần đầu giống nhau và tăng dần theo thời gian |

Bảng bỏ qua v2 (dành cho DCE Security, RFC không định nghĩa), v6 (v1 sắp lại byte) và v8 (định dạng tự đặt).

## Mỗi version sinh ra như thế nào?

Mọi UUID đều qua 3 bước giống nhau: lấy 128 bit từ một nguồn, ghi đè 6 bit version và variant vào đúng chỗ cố định, rồi in ra hex theo dạng 8-4-4-4-12. Version chỉ khác nhau ở bước 1: lấy 128 bit từ đâu.

**UUID v4** lấy 16 byte ngẫu nhiên. Sau khi ghi đè version và variant, còn 122 bit ngẫu nhiên thật sự.

```js
import { randomBytes } from "node:crypto";

function uuid4() {
  const b = randomBytes(16);           // step 1: 128 random bits
  b[6] = (b[6] & 0x0f) | 0x40;         // step 2: version = 4
  b[8] = (b[8] & 0x3f) | 0x80;         // step 2: variant = 10
  const h = b.toString("hex");         // step 3: format 8-4-4-4-12
  return h.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
}

console.log(uuid4());
```

```ts
import { randomBytes } from "node:crypto";

function uuid4(): string {
  const b: Buffer = randomBytes(16);   // step 1: 128 random bits
  b[6] = (b[6] & 0x0f) | 0x40;         // step 2: version = 4
  b[8] = (b[8] & 0x3f) | 0x80;         // step 2: variant = 10
  const h: string = b.toString("hex"); // step 3: format 8-4-4-4-12
  return h.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
}

console.log(uuid4());
```

```python
import secrets

def uuid4() -> str:
    b = bytearray(secrets.token_bytes(16))   # step 1: 128 random bits
    b[6] = (b[6] & 0x0F) | 0x40              # step 2: version = 4
    b[8] = (b[8] & 0x3F) | 0x80              # step 2: variant = 10
    h = b.hex()                              # step 3: format 8-4-4-4-12
    return f"{h[:8]}-{h[8:12]}-{h[12:16]}-{h[16:20]}-{h[20:]}"

print(uuid4())
```

```php
<?php
function uuid4(): string {
    $b = random_bytes(16);                      // step 1: 128 random bits
    $b[6] = chr((ord($b[6]) & 0x0f) | 0x40);    // step 2: version = 4
    $b[8] = chr((ord($b[8]) & 0x3f) | 0x80);    // step 2: variant = 10
    $h = bin2hex($b);                           // step 3: format 8-4-4-4-12
    return sprintf('%s-%s-%s-%s-%s', substr($h, 0, 8), substr($h, 8, 4),
                   substr($h, 12, 4), substr($h, 16, 4), substr($h, 20));
}

echo uuid4(), PHP_EOL;
```

Chạy ra: `9ba4bab1-f73a-4ad1-a4da-a2035dbb2796`. Hãy dùng nguồn ngẫu nhiên của hệ điều hành (`randomBytes`, `secrets`, `random_bytes`) thay vì `Math.random()` hay `rand()`. Trong thực tế bạn không cần tự viết: trình duyệt có `crypto.randomUUID()` (chỉ trên HTTPS, theo MDN) và Python có `uuid.uuid4()`.

**UUID v7** đặt 48 bit thời gian Unix (mili giây) ở đầu, theo sau là số ngẫu nhiên, nên còn 74 bit ngẫu nhiên sau khi ghi đè hai chỗ. Thời gian nằm ở các byte quan trọng nhất, vì vậy v7 sinh sau luôn lớn hơn v7 sinh trước khi so sánh theo byte.

```js
import { randomBytes } from "node:crypto";

function uuid7() {
  const b = Buffer.concat([Buffer.alloc(6), randomBytes(10)]);
  b.writeUIntBE(Date.now(), 0, 6);     // step 1: 48-bit Unix ms, then 80 random bits
  b[6] = (b[6] & 0x0f) | 0x70;         // step 2: version = 7
  b[8] = (b[8] & 0x3f) | 0x80;         // step 2: variant = 10
  const h = b.toString("hex");         // step 3: format 8-4-4-4-12
  return h.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
}

const id = uuid7();
const ms = parseInt(id.replaceAll("-", "").slice(0, 12), 16);
console.log(id, new Date(ms).toISOString());   // read the timestamp back
```

```ts
import { randomBytes } from "node:crypto";

function uuid7(): string {
  const b: Buffer = Buffer.concat([Buffer.alloc(6), randomBytes(10)]);
  b.writeUIntBE(Date.now(), 0, 6);     // step 1: 48-bit Unix ms, then 80 random bits
  b[6] = (b[6] & 0x0f) | 0x70;         // step 2: version = 7
  b[8] = (b[8] & 0x3f) | 0x80;         // step 2: variant = 10
  const h: string = b.toString("hex"); // step 3: format 8-4-4-4-12
  return h.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
}

const id: string = uuid7();
const ms: number = parseInt(id.replaceAll("-", "").slice(0, 12), 16);
console.log(id, new Date(ms).toISOString());   // read the timestamp back
```

```python
import secrets, time
from datetime import datetime, timezone

def uuid7() -> str:
    ms = time.time_ns() // 1_000_000                # step 1: 48-bit Unix ms
    rand = secrets.token_bytes(10)                  # step 1: 80 random bits
    b = bytearray(ms.to_bytes(6, "big") + rand)
    b[6] = (b[6] & 0x0F) | 0x70                     # step 2: version = 7
    b[8] = (b[8] & 0x3F) | 0x80                     # step 2: variant = 10
    h = b.hex()                                     # step 3: format 8-4-4-4-12
    return f"{h[:8]}-{h[8:12]}-{h[12:16]}-{h[16:20]}-{h[20:]}"

uid = uuid7()
ms = int(uid.replace("-", "")[:12], 16)             # read the timestamp back
print(uid, datetime.fromtimestamp(ms / 1000, timezone.utc).isoformat())
```

```php
<?php
function uuid7(): string {
    $ms = (int) (microtime(true) * 1000);           // step 1: 48-bit Unix ms
    $b = substr(pack('J', $ms), 2) . random_bytes(10);  // + 80 random bits
    $b[6] = chr((ord($b[6]) & 0x0f) | 0x70);        // step 2: version = 7
    $b[8] = chr((ord($b[8]) & 0x3f) | 0x80);        // step 2: variant = 10
    $h = bin2hex($b);                               // step 3: format 8-4-4-4-12
    return sprintf('%s-%s-%s-%s-%s', substr($h, 0, 8), substr($h, 8, 4),
                   substr($h, 12, 4), substr($h, 16, 4), substr($h, 20));
}

$id = uuid7();
$ms = hexdec(substr(str_replace('-', '', $id), 0, 12));   // read the timestamp back
echo $id, ' ', gmdate('c', intdiv($ms, 1000)), PHP_EOL;
```

Chạy ra: `01a265cc-d920-7a24-ab0e-466428770566`. Hàm có sẵn: PostgreSQL có `uuidv7()`, Python có `uuid.uuid7()` từ phiên bản 3.14 (bản 3.13.9 mình dùng chưa có).

**Đào sâu: v1, v3 và v5 sinh ra thế nào?** Nói gọn:

- **v1**: ghép timestamp 60 bit (đếm mỗi 100 ns kể từ 15/10/1582), số thứ tự đồng hồ 14 bit và 48 bit định danh máy, rồi cắt timestamp thành ba mảnh đặt vào ba cụm đầu.
- **v3 và v5**: nối namespace với tên rồi băm (MD5 cho v3, SHA-1 cho v5), giữ 128 bit đầu. RFC khuyên dùng v5 thay v3 nếu được. Với tên `tuanitz.com` trong namespace DNS, v5 luôn ra `dfc3dd67-1091-5adb-9844-3cc6da4a3196`, mình đã kiểm tra khớp với hàm `uuid.uuid5` của Python.

## Ví dụ thực tế: chọn UUID nào làm khóa chính bảng đơn hàng?

Quay lại shop ở đầu bài. Bảng `orders` có `id` là khóa chính, nhiều server cùng ghi và dữ liệu sẽ lớn dần. Database lưu khóa chính trong một index sắp theo giá trị khóa, nên giá trị mới rơi vào đâu trong index ảnh hưởng trực tiếp tới tốc độ insert. Câu hỏi là nên chọn version nào.

**Không nên dùng v1: thời gian bị xếp ngược**

Ở v1, phần thấp của thời gian (`time_low`) đứng đầu, phần cao đứng sau, nên đọc từ trái sang phải thì chuỗi không tăng theo thời gian.

![Timestamp 60 bit của UUID v1 được cắt làm ba mảnh rồi in theo thứ tự thấp trước, cao sau](assets/uuid-v1-cat-timestamp.png "Hình 4. Ba mảnh timestamp đổi chỗ khi in ra: mảnh thấp nhất (time_low) đứng đầu chuỗi.")

`time_low` dài 32 bit nên cứ khoảng 429,5 giây (gần 7 phút) nó lại quay về 0. Còn v7 đặt thời gian lên đầu, luôn tăng.

![Hai đồ thị: giá trị các byte đầu của UUID v1 quay vòng mỗi 429,5 giây, của UUID v7 luôn tăng](assets/uuid-sort-v1-v7.png "Hình 5. Giá trị các byte đầu theo thời gian: v1 quay vòng nên sort sai, v7 luôn tăng nên sort đúng.")

Hậu quả với bảng đơn hàng: index sắp theo id, nên đơn mới sinh sau lúc `time_low` quay vòng sẽ chen lên trước đơn cũ thay vì nằm cuối.

![Sáu đơn hàng cách nhau 80 giây sắp theo id: với v1 đơn 4, 5, 6 đứng trước đơn 1, 2, 3, với v7 thứ tự đúng](assets/uuid-v1-sai-thu-tu.png "Hình 6. Sắp theo id: v1 xếp đơn mới chen lên trước đơn cũ, v7 giữ đúng thứ tự tạo.")

Mình đo thử bằng SQLite (bảng `WITHOUT ROWID`, khóa chính 16 byte, 300.000 dòng, mỗi loại chạy 3 lần). Các id được gán thời gian trải đều trong 24 giờ, giống bảng đơn hàng sinh dần theo ngày:

| Version | Insert 300.000 dòng, 3 lần chạy (giây) | Trung bình |
|---|---|---|
| v4 | 1,36 / 1,61 / 1,29 | 1,42 |
| v1 | 1,44 / 1,45 / 1,40 | 1,43 |
| v7 | 0,30 / 0,47 / 0,47 | 0,41 |

![Biểu đồ thanh thời gian insert 300.000 dòng: v4 và v1 khoảng 1,4 giây, v7 khoảng 0,4 giây](assets/uuid-ket-qua-insert.png "Hình 7. Thời gian insert 300.000 dòng vào SQLite, id trải đều trong 24 giờ.")

v1 chậm gần bằng v4 và chậm hơn v7 khoảng 3,5 lần. Một chi tiết quan trọng: khi 300.000 id v1 nằm gọn trong 0,3 giây (chưa kịp quay vòng `time_low`), v1 insert chỉ mất 0,29 đến 0,47 giây, nhanh ngang v7. Nghĩa là v1 chỉ ổn khi chạy một loạt ngắn; ngoài thực tế, đơn hàng đến rải rác theo giờ theo ngày nên nó sẽ gặp đúng trường hợp chậm ở bảng trên.

**Nên dùng v7**

v7 luôn tăng nên bản ghi mới đều rơi vào cuối index, như hình minh họa dưới. Buildkite (bài ngày 25/9/2023) mô tả đúng cơ chế này: UUID không theo thời gian như v4 làm mỗi lần insert rơi vào một chỗ ngẫu nhiên trong index kiểu B-tree, gây kém index locality, và họ chọn UUIDv7 làm khóa chính để tránh. Theo mình, đó cũng là lý do hợp lý cho chênh lệch ở bảng đo trên; mình chưa đo trực tiếp số trang bị chạm nên đây là suy luận từ cơ chế.

![Minh họa vị trí chèn vào index: khóa v4 rải khắp các trang, khóa v7 luôn rơi vào trang cuối](assets/uuid-chen-index.png "Hình 8. Cơ chế khiến v7 nhanh hơn: các lần chèn dồn vào một trang thay vì rải khắp index (minh họa, không phải số đo).")

Với PostgreSQL, bảng `orders` có thể để database tự sinh id:

```sql
CREATE TABLE orders (
  id          uuid PRIMARY KEY DEFAULT uuidv7(),  -- PostgreSQL 18
  customer_id uuid NOT NULL,
  total       numeric(12, 2) NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);
```

Nếu server ứng dụng tự sinh id (để biết id trước khi ghi), dùng hàm `uuid7()` ở phần trên. Hãy lưu bằng kiểu `uuid` hoặc 16 byte nhị phân, không lưu chuỗi 36 ký tự, vì tốn gấp hơn đôi chỗ.

Hai giới hạn của v7 cần biết. Thứ nhất, trong cùng một mili giây phần còn lại là số ngẫu nhiên, nên thứ tự chỉ chính xác tới mili giây (mục 6.2 của RFC 9562 mô tả cách thêm bộ đếm). Thứ hai, ai cũng đọc được thời điểm tạo từ chính id. Số đo ở trên chỉ từ một máy, một database và dữ liệu giả lập, bạn nên chạy lại với dữ liệu của mình.

## Tóm lại: chọn version nào?

Mình chọn v7 làm khóa chính khi bảng lớn dần và nhiều nơi cùng sinh ID, còn ID lộ ra ngoài thì mình giữ v4 để không lộ thời gian tạo. Chọn theo nhu cầu như hình dưới, đọc từ trên xuống:

![Sơ đồ chọn version UUID theo ba câu hỏi: cần ID theo tên thì v5, làm khóa chính bảng lớn thì v7, cần ngẫu nhiên thì v4](assets/uuid-chon-version.png "Hình 9. Chọn version theo nhu cầu, đọc từ trên xuống.")

- **Khóa chính của bảng lớn, nhiều nơi cùng sinh ID: v7** (khuyến khích).
- **ID ra API công khai và không muốn lộ thời gian tạo: v4.**
- **Cùng một tên phải ra cùng một ID: v5.**
- **Tránh v1 làm khóa chính**: lộ thời gian cùng địa chỉ máy, và sắp xếp sai thứ tự như phần trên.

Soham Kamani (bài năm 2021, chỉ bàn v1, v4, v5) khuyên nếu không biết chọn gì thì chọn v4, còn RFC 9562 khuyên hệ thống mới nên dùng v7 thay vì v1. Hai lời khuyên không mâu thuẫn: v4 an toàn khi chỉ cần ID khó đoán, v7 hợp khi ID làm khóa chính.

Hai lưu ý cuối. Nếu chỉ có một database tự cấp số tự tăng thì số nguyên thường là đủ, vì nhỏ hơn (4 hoặc 8 byte so với 16 byte). Và đừng coi UUID là bí mật: RFC 9562 viết rằng không nên giả định UUID khó đoán hay dùng chúng làm security capability. Cần token đăng nhập hay link riêng tư thì dùng bộ sinh số ngẫu nhiên an toàn.

## Nguồn tham khảo

- [RFC 9562: Universally Unique IDentifiers (UUIDs)](https://www.rfc-editor.org/rfc/rfc9562.html), IETF, tháng 5/2024: thuật toán và bố cục v1 đến v8, mục Security Considerations.
- [Soham Kamani, A Complete Guide to UUID Versions (v1, v4, v5)](https://www.sohamkamani.com/uuid-versions-explained/), cập nhật ngày 5/1/2021: cách hiểu v1, v4, v5 và lời khuyên chọn version.
- [Buildkite, Goodbye integers. Hello UUIDv7!](https://buildkite.com/resources/blog/goodbye-integers-hello-uuids/), 25/9/2023: index locality của UUID v4 và lý do chuyển sang v7.
- [Brandur, Identity Crisis: Sequence v. UUID as Primary Key](https://brandur.org/nanoglyphs/026-ids): so sánh số nguyên và UUID làm khóa chính trong Postgres.
- [MDN, Crypto: randomUUID()](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID): hàm sinh UUID v4 trong trình duyệt và yêu cầu secure context.
- [Python, module uuid](https://docs.python.org/3/library/uuid.html): `uuid.uuid4()`, `uuid.uuid5()` và `uuid.uuid7()` (từ 3.14).
- [PostgreSQL, UUID Functions](https://www.postgresql.org/docs/current/functions-uuid.html): hàm `uuidv7()` và `uuidv4()`.
