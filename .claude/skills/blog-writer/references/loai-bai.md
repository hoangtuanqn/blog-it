# Quy tắc theo từng loại bài

Đọc mục đúng loại bài ở bước 1 của `SKILL.md`. Tên mục khác được nhắc ở đây ("Câu dưới tiêu đề", "Đoạn tóm tắt đầu bài") nằm trong `SKILL.md`.

## Bài giải thích khái niệm, kiến trúc: sai lầm đã mắc và cách làm đúng

Trước khi viết “X là gì”: đọc 2 bài đang đứng đầu để học cấu trúc (không chép). Phủ lý thuyết của chủ đề trước (định nghĩa, phân loại, chuẩn và các mức, từng nguyên tắc, công cụ, luật nếu có); chuyện làm trên blog này chỉ là ví dụ ngắn.

| Sai lầm | Cách làm đúng |
|---|---|
| Vào code khi chưa định nghĩa khái niệm | Định nghĩa + hình quen thuộc của khái niệm → không dùng thì sao (ví dụ trước khi áp dụng) → triết lý (vì sao) → từng phần → đổi yêu cầu thì sửa ở đâu → test → cái giá |
| Triết lý nói quá ít, người đọc không hiểu | Một mục riêng: câu cốt lõi, một ví dụ đời thường, bảng tính chất gắn với ví dụ của bài |
| “Cô đọng” hiểu thành ngắn, thiếu ví dụ | Dài và chi tiết ngang bài 200lab (bài kiến trúc khoảng 1.700-2.000 từ); mỗi phần có định nghĩa, code, điều không được đặt vào; chỉ cắt đoạn lạc ý |
| Dùng tên package, interface, struct trước khi giới thiệu | Đặt bản đồ “phần của khái niệm → thư mục → được import gì” trước code; khai báo trước khi dùng |
| Nói về test hay CLI mà không có code đủ nghĩa | Code người đọc làm theo được; ví dụ phải có ý nghĩa thật (CLI lưu vào bộ nhớ là vô nghĩa) |
| Tin code trong bài nguồn | Chạy thật, thử trường hợp biên (chuỗi rỗng, ký tự có dấu, giới hạn độ dài của thư viện, request đồng thời) |
| Title hứa quá demo (“đổi database” khi mới đổi sang `map`) | Title chỉ hứa điều bài chứng minh được |
| Khái niệm khó mà mục giải thích các phần chỉ có chữ và code | Thêm hình đi một ví dụ cụ thể qua từng phần (một request qua bốn vòng), dùng cùng màu với sơ đồ kinh điển; không đợi chủ blog nhắc |
| Tự vẽ sơ đồ kinh điển đã có trên mạng | Tìm ảnh có sẵn trước; chỉ tự vẽ khi không có ảnh dùng được |

## Chế độ "cô đọng cho người mới"

Dùng khi người viết yêu cầu bài ngắn, đi vào trọng tâm cho người mới (hoặc khái niệm nền tảng như ID, hash, cache):

- **Một bài trả lời ba câu hỏi:** nó là gì, nhận biết/phân biệt thế nào, dùng ra sao trong một tình huống thực tế. Phần khác đưa vào "Đọc thêm" hoặc bỏ.
- **Hình trước chữ cho phần nhận biết:** 2-3 ví dụ thật cho mỗi loại (UUID, token, header...) trong một hình, chữ số/dấu hiệu quyết định được tô màu. Lấy mẫu từ code đã chạy, không bịa.
- **Một ví dụ thực tế xuyên suốt** (bảng đơn hàng, giỏ hàng...) với lời khuyên rõ ràng: nên dùng gì, tránh gì, vì sao. Số đo phải do mình chạy; nếu lời khuyên phụ thuộc điều kiện (ví dụ chỉ chậm khi dữ liệu rải theo thời gian) thì nêu điều kiện đó.
- **Code:** chỉ viết lại thuật toán cho phần đáng học nhất (1-2 thứ), ghép tab đa ngôn ngữ; phần còn lại nói bằng 1-2 câu và chỉ hàm có sẵn.
- **Đoạn 2-3 câu, câu ngắn** (mục 13 của `voice-and-patterns.md`), mỗi H2 một ý, bảng tóm tắt thay cho đoạn dài.
- Heading chỉ dùng `##`; tiêu đề nhỏ trong mục dùng chữ **đậm** ở đầu dòng.

## Bài hướng dẫn: viết cho người mới học, đi từ dễ tới khó (chủ blog chốt 21/12/2026)

Bản đầu bài Pay2S thiên về dân server (mở tunnel, HMAC, IPN, cron ngay từ đầu), chủ blog nhận xét “khó quá, sợ người mới không nhận ra”. Cách đúng:
- **Giả định người đọc mới học:** mỗi thuật ngữ (webhook, cron, endpoint, HMAC) có một câu giải thích bằng đời thường ở lần đầu; việc không cần ngay thì không đặt ở phần chuẩn bị.
- **Đi theo bậc:** thử không cần code → code ngắn nhất chạy được → phần bền hơn (cron) → phần nâng cao ở cuối, gọn, có nhãn. Công cụ thử có sẵn của nhà cung cấp (không cần dựng server) ưu tiên hơn bắt người đọc cài tunnel.
- **Phần nâng cao** (chữ ký, cổng thanh toán) viết ngắn, không dồn code; bài vẫn đọc hiểu được nếu bỏ qua nó.
- **Lỗi dịch vụ báo có thể không đúng nguyên nhân** (Spaceship báo “phát hiện VPN hoặc Proxy” dù chủ blog không bật VPN, 23/12/2026): đừng viết như thể người đọc đang bật; nói cách chủ blog đã hết lỗi trước (đổi sang 4G), rồi mới tới cách khác.

## Bài hướng dẫn tích hợp: code phải dựng lại được từ con số không (bài Pay2S, 20/12/2026)

Bản chạy thật của chủ blog dùng làm ví dụ là của riêng họ: không mời người đọc bấm vào; lệnh thử trong bài dùng địa chỉ của người đọc (23/12/2026).

Bản đầu trích từng khúc code bị chấm 7,5: thiếu `express.json()`, hàm cron không ai gọi. Bài hướng dẫn phải có: điều kiện cần, lệnh cài, mẫu `.env`, file đầy đủ (trích nguyên từ file đã chạy đầu cuối, kể cả dòng gọi hàm) và lệnh thử ở máy.

## Bài hướng dẫn thủ tục, đăng ký, dùng dịch vụ

- **Bài hướng dẫn thủ tục, đăng ký, dùng dịch vụ: người đọc thường không biết code (chủ blog chốt 21/12/2026, bài đăng ký Bộ Công Thương).** Dùng thao tác bằng chuột và phím tắt quen thuộc (Ctrl+P, menu có sẵn, từng bước đánh số), không đưa dòng lệnh hay code dù mình làm bằng lệnh. Cách bằng lệnh chỉ nhắc một dòng nếu thật sự có ích.

## Bài giới thiệu luật, dịch vụ hoặc công cụ (rút từ bài DMCA, 19/12/2026)

- **Giới thiệu đầy đủ trước, hướng dẫn sau.** Phần đầu trả lời: nó là gì, ra đời khi nào, hoạt động thế nào (kèm sơ đồ), cung cấp những gì (bảng dịch vụ và giá), bản miễn phí khác trả phí ra sao, làm được và không làm được gì. Xong mới tới các bước làm, gỡ lỗi và câu hỏi thường gặp.
- **Chi tiết ngay từ bản đầu**, ngang các bài nguồn chủ blog gửi: hướng dẫn chia từng bước có ảnh chụp, nêu chỗ dán mã theo từng nền tảng, mẫu nội dung cần gửi. Đừng nén thành bài tóm tắt rồi đợi bị yêu cầu viết thêm.
- **Ý chính nói ngay câu đầu**, các H2 bám theo nó. Phần chủ blog gọi là phụ thì gộp một mục “Gợi ý thêm” ngắn, không chia heading riêng.
- **Title chủ blog không chê thì giữ nguyên** khi viết lại thân bài.
- **Nguồn chủ blog gửi mà không đọc được** (403, tường đăng nhập) thì mở bằng Chrome của chủ blog (`claude-in-chrome`) để đọc; Chrome cũng không đọc được mới báo và xin họ dán nội dung.
- **Ảnh chụp trang web** chụp bằng Playwright `deviceScaleFactor: 2`, cắt đúng vùng cần xem, bỏ thông tin cá nhân, lưu AVIF chất lượng khoảng 80.
- **Tóm tắt đầu bài:** một đoạn văn thường ngay đầu bài (xem mục “Đoạn tóm tắt đầu bài và đánh số mục”).
- **Lede và meta description:** viết theo mục “Câu dưới tiêu đề” (bắt buộc đọc).
- **Dàn mục theo câu người ta gõ, đánh số:** là gì, hoạt động thế nào, áp dụng cho cái gì, miễn phí hay mất phí, vi phạm bị gì, đăng ký từng bước, báo cáo vi phạm (cách trả phí và cách miễn phí), tự kiểm tra, có nên dùng, hỏi đáp.

## Case study phải là chuyện có thật (chủ blog chốt 20/12/2026)

Khi đề bài đòi case study, hoặc bài giải thích một loại lỗi hay kiến trúc, demo tự dựng **không thay được** sự cố thật (bị chê “chỉ giả lập”). Làm ngay từ bản đầu:

- Tìm bài mổ xẻ từ chính đơn vị gặp sự cố (engineering blog, security advisory); đọc được bản gốc mới dùng, không kể theo trí nhớ.
- Kể: chuyện gì xảy ra, khi nào, phạm vi, cơ chế, cách sửa, bài học. Rút gọn hay đặt tên nhân vật thì nói rõ.
- Dựng lại phần lõi bằng code chạy được. Demo tự dựng giữ lại làm phần “tự dựng lại”, không gọi là case study.

## Phong cách giải thích đã duyệt: cách cũ rồi mới tới giải pháp (chủ blog chốt 20/12/2026)

Bài mẫu: `race-condition-la-gi` (chủ blog khen “hay rồi” sau nhiều vòng). Dùng cho mọi bài có đưa giải pháp.

**Trục bài**
- **Một ví dụ xuyên suốt** từ mở bài tới kết (10 chiếc tai nghe, 100 người mua), nhân vật có tên (An, Bình). Tình huống khác chỉ thêm một mục ngắn “cùng lỗi này ở ...”.
- **Chủ đề phụ thì bỏ hoặc để bài khác.** Đề bài liệt kê nhiều thứ mà gom hết sẽ mất trọng tâm: nói trước cho chủ blog chọn.

**Mỗi giải pháp đi đúng thứ tự, không nhảy thẳng vào giải pháp**
1. Tình huống đời thường.
2. **Sơ đồ luồng của cách cũ**, có ô chỉ đúng chỗ hỏng (“KẼ HỞ”).
3. **Code cách cũ**, viết tử tế như người ta hay viết, không dựng cho dở.
4. Nó hỏng ở đâu, vì sao test một mình không thấy, kết quả chạy thật.
5. Cách sửa nửa vời mà người đọc dễ nghĩ tới (ví dụ mutex khi có hai server) và vì sao chưa đủ, nếu có.
6. **Sơ đồ luồng của cách mới** cùng kiểu, rồi code đầy đủ thành hàm có tên.
7. Giải thích từng khúc code, chỉ đúng dòng khác với cách cũ, kết quả chạy.

**Chi tiết và giọng văn**
- Văn nói, như đang kể cho đồng nghiệp: câu hỏi ngắn (“đúng không?”, “vậy lúc đó thì sao?”), ví dụ đời thường. Vẫn chính xác.
- Đủ chi tiết: “gọn” là bỏ chủ đề phụ, **không** phải bỏ lời giải thích.
- Code ví dụ chỉ giữ thứ cần để thấy lỗi, không dùng kỹ thuật làm người đọc phải giải mã. Đoạn test phải gọi đúng hàm đang bị kiểm và đưa dữ liệu về ban đầu trước mỗi lượt.
- Mỗi vấn đề nêu ra phải kèm cách giải.

**Sơ đồ:** theo mục “sơ đồ luồng” của `blog-visuals`; không dùng bảng theo thời gian hay hai cột chữ.

## Demo chạy đồng thời (rút từ bài race condition, 20/12/2026)

- **Giải thích vì sao một bản sửa có tác dụng thì phải thử đúng kịch bản đó.** Đã viết “request xếp hàng ở dòng của lớp” trong khi phép thử dùng mã lớp không tồn tại, nên sai nguyên nhân.
- **`go run -race` trên Windows máy này hay lỗi** `ThreadSanitizer failed to allocate`: chạy trong WSL Ubuntu (tải Go vào `/tmp`).
- **Demo database** dùng instance MySQL tạm (mysqld của Laragon, datadir trong scratchpad, cổng riêng), không đụng DB của blog; xong thì tắt.

## Dùng Chrome của chủ blog làm bằng chứng

Khi bài nói về một công cụ hoặc trang web (kiểm tra SSL, Agent Readiness...), mở công cụ trong Chrome của chủ blog (`claude-in-chrome`), chạy trên một ví dụ **bị ảnh hưởng** và một ví dụ **không bị**, chụp màn hình phần có kết quả (cuộn tới bảng chính, không chụp quảng cáo) rồi chèn làm hình có chú thích “Hình n.”. Đây là dấu vết trải nghiệm thật (câu 18). Chạy thêm một lệnh đối chứng độc lập (ví dụ `openssl`) để không dựa vào mỗi một công cụ. Chỉ dán tên miền công khai vào công cụ ngoài; không đưa dữ liệu riêng tư.

## Viết bài dựa trên tài liệu của người khác (ebook, sách, khóa học, bài blog)

Mục tiêu: không vi phạm bản quyền, không bị người đọc bắt bẻ, và vẫn đáng xếp hạng. Ghi nguồn không biến việc chép thành hợp lệ.

**Bản quyền** (Luật Sở hữu trí tuệ, [văn bản hợp nhất](https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/10/160-vbhn-vpqh.signed.pdf); đây không phải tư vấn pháp lý):
- Điều 25 khoản 1 điểm đ cho trích dẫn hợp lý để bình luận, giới thiệu, minh họa, không làm sai ý tác giả, và **phải nêu tên tác giả, nguồn gốc**. Điều 15 khoản 3 không bảo hộ quy trình, phương pháp, khái niệm, số liệu: được dùng ý và công thức, không được dùng lời văn, ảnh, mẫu thư, checklist nguyên bộ.
- Tự viết lại mẫu, ví dụ, sơ đồ. Không dùng ảnh trong tài liệu, không dịch hay đổi từ đồng nghĩa từng câu, không đi theo dàn ý từng mục.
- "Tải miễn phí" không có nghĩa là được đăng lại. Không đăng file, không dẫn link tải lậu; link về trang chính thức của tác giả.
- **Ngoại lệ (chủ blog chốt 23/12/2026):** link chủ đưa chỉ để làm ngữ cảnh, bài viết mới hoàn toàn (code, số đo, hình, cấu trúc đều của mình, không chép hay dịch câu nào) thì không nhắc bài hay tác giả đó, cả ở mở bài lẫn Nguồn tham khảo. Claim nào chỉ dựa vào bài đó thì bỏ hoặc tìm nguồn chính thức.
- Nêu tên tài liệu (hyperlink), tác giả và đơn vị phát hành ở đoạn mở bài và trong `## Nguồn tham khảo`; chỗ nào lấy ý thì nói rõ là ý của tác giả.
- Sau lần giới thiệu đó, thân bài gọi là “tác giả” (“Tác giả khuyên ...”), không lặp “ebook khuyên ...” (chủ blog chốt 19/12/2026).
- Slug ngắn, là từ khóa cộng chủ đề (`freelance-lap-trinh-bao-gia`): không cụt đến mức không biết bài nói gì, không chép nguyên title.

**Chủ blog nói “mình đọc được ở đâu đó” (bắt buộc, chốt 19/12/2026):**
- Đoạn ngay sau khung Tóm tắt phải nói rõ là đọc được bài nào, của ai, ở đâu (link), rồi mình chia sẻ lại theo cách hiểu; nêu ý và ví dụ nào là của bài đó, phần nào mình thêm. Mẫu: bài `synchronous-va-asynchronous-la-gi` (đoạn “Mình cũng mới học Golang thôi. Hôm lướt một group...”).
- `## Nguồn tham khảo` có dòng cho bài đó.
- Chưa có tên tác giả hoặc link thì không bịa: ghi tên bài gốc và hỏi chủ blog trước khi đăng.
- Title tự đặt, không chép hay đảo chữ title nguồn: chốt trước một câu “đọc xong người đọc làm được gì”, rồi mới suy ra title.
- Một bài một ý: viết ra câu hỏi duy nhất bài trả lời; mục nào của nguồn không phục vụ câu đó thì bỏ hoặc gộp còn vài câu.

**Để không bị chửi:**
- Kiểm từng con số và lời khuyên như một khẳng định chưa được chứng minh. Số không nguồn ("90% dev", "70% tỷ lệ chốt") và lời hứa thu nhập thì bỏ.
- Đối chiếu lời khuyên với điều khoản của nền tảng (ví dụ Upwork cấm đưa liên lạc ra ngoài trước hợp đồng) và với tài liệu kỹ thuật chính thức.
- Không xui nói khống kinh nghiệm, số liệu. Thuế, pháp lý: dẫn văn bản chính thức, bảo người đọc hỏi cơ quan có thẩm quyền.
- Khác tài liệu gốc thì nói lý do, không chê tác giả.
- Không viết như thể mình đã làm điều chỉ đọc trong tài liệu.

**SEO:** theo [chính sách spam của Google](https://developers.google.com/search/docs/essentials/spam-policies), đăng lại nội dung không thêm giá trị là "scraping" kể cả khi có ghi nguồn. Mỗi bài phải có phần riêng kiểm chứng được (bảng tính đã chạy, đối chiếu tài liệu gốc, hình tự vẽ), title và H2 theo câu người đọc gõ chứ không lấy tên ebook làm title.

## Bài hướng dẫn self-host: đi lại các bước theo đúng thứ tự (bài who-dat, 23/12/2026)

Reviewer bắt được ba chỗ làm theo là kẹt: container thử ở bước đầu còn giữ cổng mà bước sau dùng lại; file compose không truyền biến môi trường mà mục sau bảo bật; số đo một lần chạy viết như luôn đúng. Trước khi giao: chạy các khối lệnh nối tiếp trên cùng máy, mọi biến bài nhắc phải có chỗ đặt trong file cấu hình, số đo một lần thì ghi “lần thử” kèm lệnh để tái lập.

## Bài tổng hợp câu hỏi từ Kho phỏng vấn để giới thiệu tính năng (24/12/2026)

- Tên câu hỏi lấy từ kho, đáp án ngắn viết mới; không chép đáp án VIP.
- Báo trước đoạn đầu bao nhiêu câu trong bài mở miễn phí ở trang chi tiết; không mời "xem đáp án chi tiết" rồi để người đọc đụng tường phí.
- Không có thống kê phỏng vấn thì không gọi là "hay gặp nhất" (cả trên bìa), ghi là mình chọn.
- Chạy mọi khối code và khẳng định về kết quả trước khi chấm.
- **Tiêu đề kiểu trang lớn** (chủ blog chốt 24/12/2026): “Top 50+ câu hỏi phỏng vấn X kèm đáp án (năm)”; dùng “50+”, không ghi số lẻ như 58, kể cả trên bìa và sapo.
- **Trình bày:** bảng nhóm câu ở đầu bài; mỗi câu một `###` đánh số, đáp án bên dưới, cuối câu ghi cấp độ và link đáp án chi tiết (đánh dấu câu miễn phí). Không gộp câu hỏi và đáp án thành một đoạn đậm.
- **Giới thiệu trước** (chủ blog chốt 24/12/2026): bài có giới thiệu tính năng của blog thì đặt mục đó ngay sau đoạn mở, trước nội dung, vì người đọc có nhu cầu mới xem. Nói thẳng câu người ta thắc mắc (“có phỏng vấn với AI không?”: có), kèm phần nào VIP, giá, điều kiện.

## Bài tổng hợp 50+ repo, skill theo chủ đề (bài tạo video AI, 26/12/2026)

- Chủ blog muốn dạng này khi hỏi “tìm chủ đề” kèm Kho repo: đề xuất danh sách 50+ theo một chủ đề, lấy từ `/api/repos` và `/api/library`, không đề xuất bài giải thích một khái niệm.
- **Giấy phép của mã khác giấy phép của model.** Trường license trên GitHub không đủ (bản đầu bị 4,0 điểm): đọc README và file giấy phép model của mọi repo được gợi ý, chú ý cấm thương mại, giới hạn lãnh thổ, ngưỡng doanh thu.
- “Mã miễn phí” không phải “chạy miễn phí”: nói rõ repo gọi API trả phí.
- Bảng tối đa 2 cột (tên có link, mô tả kèm sao và giấy phép): 5 cột thì điện thoại mất cột cuối.
- Giữa các bảng cần một đoạn chạy thử ngắn, lệnh lấy đúng từ README.
