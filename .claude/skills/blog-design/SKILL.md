---
name: blog-design
description: Quy tắc thiết kế giao diện của blog tuanitz.com, rút từ góp ý của chủ blog. Đọc TRƯỚC khi tạo hoặc sửa bất kỳ trang, component, style nào trong frontend/ (làm đẹp, redesign, thêm trang, thẻ, nút, ô nhập, icon, màu, chữ).
---

# Thiết kế giao diện tuanitz.com

**Tự động cập nhật kiến thức vào rule, không cần chờ chủ blog phải nhắc.** Chủ góp ý, chốt quy ước hoặc mình tự phát hiện lỗi giao diện: ghi vào file này ngay trong lượt đó, sửa quy tắc cũ bị mâu thuẫn, báo một dòng đã ghi gì.

Đọc kèm mục “Giao diện và trải nghiệm” trong `owner-standards` (popup xác nhận, con trỏ, focus, sáng/tối, lightbox).

## Trang phụ mới: mặc định đơn giản
- **Cô đọng, theo đúng phong cách đang có của web, không màu mè** (chủ chê 23/12/2026 bản trang mời cà phê có khối nền đậm, biểu tượng vàng, emoji, thẻ to): h1 canh trái, chữ xám, một khung viền mảnh, nút nhỏ; không emoji, không đổ bóng lớn, không chia bước đánh số.

## Trước khi vẽ
- **Trang mới dùng cùng khung với trang đang có.** Mở trang gần nhất cùng loại (chi tiết thì xem `app/[slug]/page.tsx`: breadcrumb, h1, câu dẫn, tác giả, nút chia sẻ, thân bài + cột phải, mục liên quan) và dùng lại component của nó. Không tự dựng phong cách riêng (khối hero tối, khung cửa sổ giả).
- **“Tinh gọn” là bớt khối, không phải đổi bố cục của site.** Vẫn đủ thông tin và phải cuốn hút.
- Có web mẫu thì mở xem và so ảnh chụp, không được thua mẫu. “Giống X” là lấy tài nguyên và thông số thật của X (đúng giấy phép), không làm bản phỏng theo.
- Trang để chia sẻ cho cộng đồng phải đẹp ngay từ bản đầu: ảnh bìa thật, `og:image`, nút chia sẻ.

- **Trang kho/thư viện phải nói ngay đầu trang nó là gì và giúp người đọc được gì** bằng lời cho người mới, mỗi loại mục có một câu giải thích kèm ví dụ (chủ chốt 20/12/2026).

- Đầu trang kho/thư viện: một câu giới thiệu ngắn và nút “Đây là gì? Cách dùng” mở popup hướng dẫn (`GuideButton`): là gì, giúp gì, các bước dùng, lưu ý an toàn (theo mẫu chủ gửi 20/12/2026).

- AI Templates không viết như chỉ dành cho Claude Code; tách rõ **model** (Claude, GPT, Gemini), **công cụ** (Claude Code, Codex, Antigravity, Cursor, Copilot, Gemini CLI) và **IDE**; chỉ nói “dùng được” khi đã đối chiếu tài liệu chính thức. Nút đóng popup dùng icon to, có viền (chủ chốt 20/12/2026).

- Trang chi tiết skill có nút chọn công cụ, mỗi công cụ một lệnh cài (`InstallTabs`; công cụ ngoài Claude Code dùng `npx skills add <thư mục GitHub> -a <tên>`) (chủ yêu cầu 20/12/2026).

- **Mọi lệnh và code dùng một kiểu khối như trang docs** (`.code` + `.code-head`): tab gạch chân hoặc nhãn ở hàng đầu, nút chép là icon ở cuối hàng; không dùng nút viên tròn to, khối nền đậm riêng. Sửa một chỗ thì rà và sửa mọi chỗ cùng loại (chủ chốt 20/12/2026).

- Trang chi tiết AI Templates **được index** và có trong sitemap (chủ chốt 20/12/2026, đã báo rủi ro nội dung còn là của kho nguồn).

- Mô tả mục AI Templates viết theo lợi ích (“giúp bạn làm gì”), trang chi tiết có “Giúp được gì? / Nên dùng khi / Cần chuẩn bị / Thử nói với AI / Lưu ý”. Đọc nội dung và script thật trước khi viết; mục rỗng hay sơ sài thì nói thẳng ở mô tả và lưu ý (20/12/2026).

## Chữ
- Tiêu đề bài xuống dòng bình thường (`text-pretty`, không `text-balance`).
- Cỡ chữ trên PC vừa phải (thẻ: mô tả 13px, chữ thường). Không tự tăng cỡ khi chưa được yêu cầu.
- **Mô tả chữ xám (`text-muted`)**, tên và tiêu đề đậm màu, để phân biệt.
- Trong mô tả dài, **in đậm thông tin cần thiết** (tính năng, con số, giới hạn); không in đậm cả câu.
- Tóm tắt trên thẻ: hiện 2-3 dòng (khoảng 90-115 ký tự), mở bằng việc làm được, đúng trọng tâm. Dài quá làm chìm ý chính, ngắn quá bị chê cụt.
- Trang chi tiết repo phân tích rõ: là gì, **dành cho ai**, **dùng khi nào**, điểm nổi bật, lưu ý trước khi dùng; kèm badge của repo. **Khung “Thông tin repo” chỉ giữ vài dòng có ích cho người chọn dùng** (giấy phép, bản phát hành, issue đang mở, ngày tạo), không lặp số đã hiện ở đầu trang.
- Tên repo viết `tác-giả/tên-repo` trên một dòng.
- Nhãn nhóm dùng “&” thay cho “và”.

## Bố cục và thành phần
- **Kho repo dành cho nhiều ngành nghề, không chỉ dân IT**: câu chữ và chủ đề nêu cả marketing, kế toán, văn phòng, video, học tập. Bìa tránh kiểu “thẻ tròn nhiều màu, căn giữa” (bị chê giống AI); theo kiểu vẽ tay của `blog-visuals`.
- **Ảnh chia sẻ (`og:image`) của Kho repo vẽ tay theo `blog-visuals`** (theme ocean), mọi trang chi tiết đều có; không ghi số dễ thay đổi (sao, fork), không dùng ảnh chụp màn hình; **làm một ảnh mẫu cho chủ duyệt trước** khi sửa code. Nguồn vẽ: `repo-add/covers/`. Định dạng WebP (xem `repo-add`).
- **Ngày lấy từ GitHub ghi là “Commit lần cuối …”**, không ghi “Cập nhật …” vì người đọc tưởng blog cập nhật.
- **Breadcrumb trang chi tiết repo giống trang bài viết:** chỉ tên chủ đề (điện thoại thêm icon nhà về Kho repo), không lặp tên repo.
- **Trang chi tiết có khối “Tóm tắt”** (`.callout[data-variant=summary]` như bài viết) ngay đầu nội dung. Trên mobile, nội dung đứng trước bảng số liệu; chỉ nút thao tác ở phía trên.
- **Mọi menu (desktop, thanh đáy, menu ☰) dùng chung mảng `NAV_ITEMS`** trong `config/constants.ts`; không khai báo danh sách riêng. Thêm trang mới thì thêm một dòng ở đó rồi xem cả mobile lẫn PC.
- Lưới thẻ tối đa 3 cột trên PC; thẻ repo luôn hiện ảnh bìa tỉ lệ 2:1 (đúng cỡ ảnh GitHub, không cắt).
- **Lưới bài không để hở ô ở hàng cuối trên PC** (chủ chê 20/12/2026): trang chủ lấy 13 bài (`PAGE_SIZE.home`; thẻ rộng chiếm 2 ô), mỗi lần tải thêm 12 (`homeMore`, chia hết cho 3).
- Danh sách cột bên: nhãn ngắn để không xuống dòng, có icon, hàng cách nhau thoáng.
- Danh sách dài: nút “Tải thêm” (tải sẵn trang sau), không hiện phân trang. Nút là **link thật** `?page=n` (`LoadMoreButton` với `href`, JS chặn chuyển trang), không giấu link riêng cho bot; mọi mục phải có đường link crawl được (ví dụ `/kho-repo/tat-ca`). Bấm phải **thấy hiệu ứng tải** (khung chờ + vòng xoay, khoảng 0,7 giây), không hiện cái bụp.
- Danh sách có tìm kiếm trực tiếp và sắp xếp.
- **Trên điện thoại phần đầu trang danh sách phải gọn** (chủ chê to quá): ô tìm và sắp xếp chung một thanh (sắp xếp chỉ còn icon), chip gợi ý một hàng cuộn ngang, chữ ô nhập 16px để iOS không tự phóng to.
- **Không dùng `input`, `select` trần của trình duyệt**: ô tìm có icon và nút xóa, dropdown tự dựng.

## Icon và màu
- Thao tác quen thuộc (sao chép, mở GitHub, tải ZIP, trang chủ dự án ở trang chi tiết) dùng **icon** (có `aria-label`, `title`), không dùng chữ.
- Link ra ngoài (GitHub) phải **có icon và viền như nút** để người ta biết bấm được, không để chữ trơn.
- Số sao trên thẻ repo nằm ở **góc trên bên phải ảnh bìa**.
- Ngôi sao: hình đặc, bo góc, **màu vàng** (`StarIcon`), không dùng ký tự “★”.
- **Không dùng nền be/nâu/ô liu ở bất kỳ đâu (chủ chê 20/12/2026):** nền sáng toàn site là trắng, thẻ xám xanh rất nhạt (`--bg`, `--card` trong `globals.css`); không phủ quầng vàng lên nền xanh (ra màu nâu).

- **Nút sao chép luôn là icon, không ghi chữ “Chép” (chủ chốt 20/12/2026):** icon hai tờ giấy, có `aria-label`, `title`, vùng bấm 44px; chép xong báo bằng toast.

## Không thêm thứ không cần
- Không thêm dòng ghi nguồn danh sách ở Kho repo (chủ đã chốt, đã báo rủi ro).

## Nội dung hàng loạt
- **Làm mẫu một nhóm, chủ duyệt rồi mới làm toàn bộ.** Đọc README thật khi viết, không suy từ tên repo.
- **Thư viện AI Templates:** mục rỗng (script khung, báo thành công mà không làm gì) và file lẻ trùng nhau thì ẩn qua `backend/src/config/libraryHidden.ts`. Skill nằm ở kho ngoài (chỉ có `source.json`) thì link nguồn trỏ thẳng tới kho của tác giả.

## Trang bài viết và điều hướng
- **Đầu trang kiểu vietnamnet.vn:** hàng logo cuộn đi, chỉ ghim hàng chuyên mục; trang bài gạch chân chuyên mục. Điện thoại ở trang bài ẩn hàng chuyên mục và menu đáy; cuộn xuống hiện thanh công cụ đọc (☰, bình luận, chia sẻ, lưu, Aa). Không trộn mục của site (Chủ đề, Series, Phỏng vấn, Về mình) với chuyên mục bài viết trong cùng một hàng hay danh sách.
- **Menu trượt:** nút X đúng chỗ nút ☰ (góc trên trái), có hiệu ứng mở và đóng, chia nhóm rõ, danh sách dòng phẳng, không ô nền.
- **Cỡ chữ:** bấm Aa hiện thanh trượt (không bấm để xoay vòng mức); không lưu, tải lại trang thì về mặc định.
- **Nút lên đầu trang:** một nút tròn góc dưới phải, mọi trang trừ admin, trượt mượt khoảng 0,9 giây về đúng `scrollY = 0` (`requestAnimationFrame`; giảm chuyển động thì nhảy thẳng). Không đặt thanh “Chia sẻ” cố định ở đáy màn hình.
- **Chia sẻ và lưu:** một hàng nút tròn ngay dưới dòng tác giả, ngăn bằng một đường kẻ; không ghim nút nổi cạnh thân bài. Nút 36px với chuột (44px cảm ứng), tooltip phía trên khi rê chuột hoặc focus; giữ đủ Facebook, Zalo, LinkedIn, X, sao chép link, lưu. Dưới `lg` ẩn hàng này và khối “Gửi cho đồng đội” (đã có ở thanh công cụ đọc). Desktop: cách thân bài 24px.
- **Đầu bài:** chuyên mục kèm ngày, tiêu đề, câu dẫn, tác giả, đường kẻ, nút chia sẻ; không lặp tiêu đề trong breadcrumb. Điện thoại có nút sổ để đổi chuyên mục. PC ít icon: chuyên mục in hoa bên trái, ngày bên phải, không phút đọc, không dòng “Xem thêm về tác giả”.
- **Logo:** PNG có viền trong suốt nên `Logo` bù `-ml-2`; căn lề theo nét nhìn thấy, không theo khung ảnh.
- **Thanh cuộn:** một kiểu duy nhất ở `globals.css` cho mọi vùng cuộn; không đặt `scrollbar-*` riêng (chỉ được ẩn hẳn).
- **Popup đăng nhập:** các chế độ giữ nguyên kích thước; ảnh giữ tỉ lệ, không bị form kéo giãn.

## Bình luận
- Khách chưa đăng nhập vẫn thấy ô soạn như người đã đăng nhập (dùng lại `CommentForm`); focus thì hiện lớp phủ “Đăng nhập”, “Đăng ký”, nút đóng. Chưa có bình luận: icon bong bóng thoại cạnh câu mời, canh giữa.
- Lọc từ bằng danh sách, không dùng AI, áp cả cho admin. `backend/src/config/bannedWords.ts` chặn hẳn (tô nền đỏ đúng từng từ trong ô nhập, bắt cả viết tắt Gen Z); `suspiciousWords.ts` và `moreSuspiciousWords.ts` cảnh báo: nút “Gửi” đổi thành “Vẫn gửi”, bình luận chờ admin duyệt. Thêm từ thì thêm ca kiểm ở `backend/scripts/wordFilter.test.ts`.
- Nhãn “Chờ duyệt, chỉ bạn thấy”. Bị từ chối hoặc ẩn thì vẫn hiện mờ cho chính người viết: “Không được duyệt, chỉ bạn thấy”.

## Khu quản trị (`/admin`)
- **Giống WordPress bản cổ điển** (menu tối, xanh `#2271b1`, Dashicons, Classic Editor, menu con, chọn nhiều, thu gọn menu), không phải trình soạn khối, không tự chế kiểu riêng.
- Trang tĩnh (chính sách, điều khoản) sửa được trong admin ở mục “Trang”.
- Danh sách phân trang và tìm kiếm **ở DB** (không lọc ở trình duyệt), ô tìm có debounce: `useAdminList` và `Pager`.
- Tên chuyên mục, thẻ, số bài trông bấm được thì dẫn tới danh sách đã lọc, tiêu đề ghi rõ đang lọc gì. Chuyển trang hoặc đổi bộ lọc có hiệu ứng tải đủ lâu để thấy.
- Nút có icon nhớ `gap`. Lối vào admin ở menu tài khoản ghi đúng tên (“Trang quản trị”): đổi phạm vi tính năng thì sửa cả nhãn dẫn tới nó.

## Trước khi báo xong
- Được báo một lỗi giao diện thì quét mọi trang tìm lỗi cùng loại.
- Chụp trang thật và **đọc ảnh**: PC và 375px, sáng và tối, không tràn ngang.
- Component đặt trong `.article` bị CSS của thân bài đè (từng làm khối lệnh thành chữ trắng nền trắng): đặt ngoài `.article` hoặc kiểm bằng ảnh.
- Trên mobile, hành động chính (mở GitHub, chia sẻ) không được nằm tận cuối trang.

## Thư viện nội dung (skill, công cụ)
- **Bảng xếp hạng chữ trơn bị chê xấu và vô dụng (20/12/2026).** Mục kiểu thư viện phải có: ô tìm, nhóm, lưới thẻ có mô tả tiếng Việt, và **trang chi tiết** với prompt mẫu, cách cài theo công cụ, nội dung gốc, lưu ý an toàn. Xem trang mẫu chủ gửi trước khi thiết kế.
- **Mục mới phải dùng đúng khung của mục tương tự (chủ chê 20/12/2026):** thư viện nội dung dựng theo Kho repo (đầu trang `bg-stage`, menu nhóm trái, `RepoToolbar`, thẻ có bìa; chi tiết theo trang repo). Trong thẻ tối đa một nhãn một hàng, không để chữ trong ô nhãn bị bẻ dòng. Trước khi đưa duyệt: cho một agent khác soát ảnh chụp ở 320, 768, 1280px và sáng/tối.
- **Trang AI Templates (`/ai-templates`) (chủ chốt 20/12/2026):** làm đúng tính năng như phandonggiang.com/ai-templates (nhiều loại, danh mục, tên loại và nội dung file giữ tiếng Anh (nhóm chủ đề của Skills thì tiếng Việt), không dịch README; **mô tả (description) viết tiếng Việt** để người Việt tìm được, làm từng loại, chủ duyệt rồi mới làm tiếp (`_workspace/library-vi/*.json` + `backend/scripts/import-library-vi.ts`); dữ liệu từ kho MIT `davila7/claude-code-templates`, `backend/scripts/import-library.ts`). Không tô màu theo nhóm.
- Trang chi tiết mục là thư mục có ô “File trong thư mục (n)” (dropdown tự dựng) để xem từng file, lấy thẳng từ GitHub (chủ yêu cầu 20/12/2026).
- **Trang AI Templates (`/ai-templates`) không dùng ảnh bìa (chủ chốt 20/12/2026):** thẻ chữ gọn (nhãn danh mục, lượt tải, tên, mô tả), đầu trang không có tường bìa; dùng “Tải thêm”, không phân trang.

- **Trang kết quả tìm kiếm** (chủ chê bản đầu chưa đẹp): khung AI đứng trên kết quả từ khóa, mỗi bài là một hàng có ảnh bìa và lý do; tiêu đề chứa câu tìm dùng cỡ nhỏ; không chen danh sách chủ đề rỗng vào.
- Khung tính năng AI phải **gọn** (một thanh, không phải khối to) và tính năng mới có nhãn “Mới” (`NewBadge`) ở cả chỗ dùng lẫn lối vào trong ô tìm.
- **Trang AI Templates (`/ai-templates`) không dùng ảnh bìa (chủ chốt 20/12/2026):** thẻ chữ gọn (nhãn danh mục, lượt tải, tên, mô tả), đầu trang không có tường bìa; dùng “Tải thêm”, không phân trang. **Ảnh bìa chỉ dùng làm `og:image`** (chủ duyệt 20/12/2026): trang chính `public/ai-templates-cover.webp`, từng mục tự vẽ ở `ai-templates/og/[...slug]` bằng khung bìa Kho repo, hình theo loại; đổi dữ liệu thư viện thì vẽ sẵn ở máy local rồi chép vào `web/.og-cache` trên VPS.
- **AI Templates bố cục theo phandonggiang.com/ai-templates (chủ chốt 20/12/2026, đã chê tab loại và menu lồng):** sidebar chỉ có loại công cụ; danh mục là ô chọn cạnh ô tìm, không nằm ở sidebar. **Chỉ đổi phần danh mục, giữ nguyên hero** (chủ chê khi đổi cả hero): “làm giống trang mẫu” là giống đúng chỗ đang bàn. Danh mục Skills gộp ít nhóm, tên tiếng Việt (`backend/src/config/skillGroups.ts`). Trang mẫu chặn truy cập tự động: không dùng Playwright, muốn xem thì mở bằng Chrome của chủ rồi chụp màn hình.

- **Tính năng AI mới thì gọn: một nút icon ✨ có chấm “Mới” và tooltip, đặt ngay trong thanh tìm hoặc cạnh tiêu đề; khung kết quả chỉ hiện sau khi bấm và có nút đóng (chủ chê khung to có chữ và nút “rườm rà”, 21/12/2026).** Dùng chung `SmartIconButton` và `SmartFrame` (`components/ui/SmartSearchUI.tsx`). Tooltip chỉ hiện với chuột thật hoặc focus bàn phím, không dính lại sau khi chạm trên điện thoại. Lỗi hiện cho người dùng lấy `error.message` (bộ chặn của axios đã đổi lỗi thành `Error`, `isAxiosError` luôn sai). Cột có `grid` mà thiếu `min-w-0` sẽ làm trang tràn ngang trên 320px.

- **Footer (chủ chê “một đống ở dưới” 21/12/2026):** thông tin công ty nằm gọn trong cột thương hiệu (`CompanyInfo`), mọi trang pháp lý gom một cột “Chính sách”, hàng cuối chỉ bản quyền và huy hiệu DMCA; không dồn link thành một hàng dài, không giữ cột chỉ có một link. Thêm trang pháp lý thì thêm vào `LEGAL_LINKS`. Logo “Đã thông báo” của Bộ Công Thương nằm nổi bật ngay dưới `CompanyInfo` (`MoitBadge`, 30/12/2026); `title`, `alt` theo mã nhúng của Bộ, ảnh dùng file của mình, rộng 150px (chủ chê 200px to quá, cao 44px thì nhỏ quá); PNG này trong suốt ở dấu tích nên nền tối phải lót nền trắng.
- **Nút đóng của nút nổi là dấu ✕ nhỏ (18px) nằm ngay trên mép đầu nút, dính sát, vùng bấm nới bằng `after:`; không chèn vào trong viên nút, không để lơ lửng tách rời** (chủ chốt 23/12/2026).
- **Hộp thoại phải vừa màn hình thấp (cao khoảng 640px) mà không cuộn**, nút chính luôn thấy được; kiểm bằng ảnh.
