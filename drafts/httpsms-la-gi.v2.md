# httpSMS là gì? Biến điện thoại Android thành SMS gateway qua HTTP API

**Meta description:** httpSMS là gì? Repo mã nguồn mở viết bằng Go biến điện thoại Android thành SMS gateway qua HTTP API và webhook. Cách tích hợp vào website và giới hạn cần biết.

Bạn cần gửi mã OTP hoặc nhắc lịch hẹn qua SMS, nhưng SMS gateway tính phí theo từng tin, còn ở quốc gia của bạn có thể không mua được số ảo. Chiếc điện thoại Android có SIM nằm trong ngăn kéo lại làm được đúng việc đó, và [NdoleStudio/httpsms](https://github.com/NdoleStudio/httpsms) là repo biến nó thành gateway. Tại thời điểm viết (15/12/2026), repo có khoảng 7,3 nghìn sao, giấy phép AGPL-3.0, commit mới nhất ngày 13/12/2026.

**httpSMS là** một dịch vụ cho bạn dùng điện thoại Android làm SMS gateway: bạn gọi một HTTP API, server đẩy thông báo xuống điện thoại, và app trên máy gửi SMS bằng SIM của nó. SMS đến điện thoại cũng được chuyển tiếp về webhook của bạn.

Bài viết cho dev đã biết gọi REST API từ backend, và đi từ kiến trúc đến cách gắn vào website. Phần "Đào sâu" ở giữa bài dành cho ai muốn biết bên trong chạy bằng gì; bỏ qua cũng không ảnh hưởng phần còn lại. Mình chưa tự chạy demo nên bài không có số đo; thông tin lấy từ README của repo, và chỗ nào mình chưa kiểm chứng sẽ ghi rõ.

## httpSMS giải quyết vấn đề gì?

Nó cho bạn gửi và nhận SMS bằng API khi không có, hoặc không muốn trả tiền cho, SMS gateway truyền thống. Theo README, tác giả đến từ Cameroon, nơi nhiều nhà cung cấp không bán số ảo, và không tìm được giải pháp dùng điện thoại làm gateway với API dễ dùng.

Hình dung chiếc điện thoại như một nhân viên bưu điện chờ lệnh: website chỉ gửi yêu cầu, còn việc gửi tin là của điện thoại.

## Một request gửi SMS đi qua những bước nào?

Qua bốn bước, và website chỉ chờ bước đầu. Theo sơ đồ luồng trong README:

- **API:** nhận `POST /v1/messages/send`, đưa việc vào hàng đợi và trả ngay mã 202 (Accepted), tức "đã nhận, chưa gửi xong".
- **Push:** server dùng Firebase Cloud Messaging để đánh thức app Android.
- **Android app:** tải nội dung tin và gửi bằng API SMS của Android.
- **Báo cáo:** app gửi kết quả và delivery report về server.

![Sơ đồ tuần tự gửi một SMS: website gọi API, API trả 202 rồi đẩy thông báo qua FCM tới app Android, app tải tin, gửi SMS và báo kết quả](assets/httpsms-luong-gui.png "Hình 1. Luồng gửi một SMS theo README của httpSMS. Mũi tên cam là các bước bất đồng bộ, website không chờ chúng.")

Vì mọi bước sau 202 đều bất đồng bộ, website không biết tin đã tới hay chưa ngay lúc gọi API. Muốn biết, bạn đọc lại trạng thái hoặc nhận kết quả qua webhook.

**Đào sâu: bên trong chạy bằng gì?** Theo README: API viết bằng Go với Fiber, dữ liệu trên CockroachDB, chạy serverless trên Google Cloud Run; web UI dùng Nuxt và Vuetify; app Android viết bằng Kotlin. Có sẵn client cho Go ([httpsms-go](https://github.com/NdoleStudio/httpsms-go)) và JavaScript/TypeScript ([httpsms-node](https://github.com/NdoleStudio/httpsms-node)).

## Bốn tính năng nào đáng quan tâm?

End-to-end encryption, webhook, back pressure và message expiration là bốn tính năng liên quan nhất tới người làm website:

| Tính năng | Tác dụng | Lưu ý |
|---|---|---|
| End-to-end encryption | Mã hóa nội dung bằng AES-256, khóa chỉ nằm trên điện thoại | Theo README, server không đọc được nội dung |
| Webhook | Chuyển tiếp SMS nhận được về URL của bạn | Dùng cho OTP trả lời, xác nhận lịch hẹn |
| Back pressure | Giới hạn tốc độ gửi, ví dụ 3 tin/phút | Tránh bị nhà mạng hoặc Android chặn vì gửi dồn |
| Message expiration | Đặt thời hạn cho tin, quá hạn thì báo | Hữu ích khi điện thoại không nhận được push kịp |

Mình chưa kiểm chứng phần mã hóa. Đó là mô tả của tác giả, không phải kết quả kiểm toán độc lập.

## Gắn httpSMS vào website như thế nào?

Gọi API từ backend, không bao giờ từ trình duyệt, vì API key phải được giữ bí mật. Ba bước:

1. Cài app Android (APK ở [apk.httpsms.com](https://apk.httpsms.com/HttpSms.apk) hoặc trang releases), đăng nhập và lấy API key tại httpsms.com/settings.
2. Backend gọi API gửi tin khi có sự kiện: đăng ký, đặt hàng, nhắc lịch.
3. Đăng ký webhook để nhận tin trả lời hoặc trạng thái.

![Sơ đồ tích hợp: trình duyệt gọi backend, backend giữ API key và gọi httpSMS API, API đẩy xuống điện thoại, webhook trả về backend](assets/httpsms-tich-hop.png "Hình 2. API key chỉ nằm ở backend; trình duyệt không bao giờ chạm vào nó. (Sơ đồ minh họa, không phải số đo.)")

Ví dụ Node.js dưới đây dùng `fetch` có sẵn. Tham số `content`, `from`, `to` lấy từ ví dụ Go trong README. Tên header `x-api-key` mình viết theo trí nhớ về tài liệu API, chưa kiểm chứng, nên hãy đối chiếu với [api.httpsms.com](https://api.httpsms.com/index.html) trước khi dùng. Code chưa chạy thử:

```js
// Server-side only: never expose the API key in browser code
async function sendSms(to, content) {
  const res = await fetch("https://api.httpsms.com/v1/messages/send", {
    method: "POST",
    headers: {
      "x-api-key": process.env.HTTPSMS_API_KEY, // verify header name in the API docs
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: "+18005550199", to, content }),
  });
  if (!res.ok) throw new Error(`httpSMS error ${res.status}`); // 202 counts as ok
  return res.json();
}

await sendSms("+18005550100", "Ma OTP cua ban la 482913");
```

Mã 2xx chỉ có nghĩa server đã nhận yêu cầu, chưa phải tin đã tới. Với OTP, hãy thêm nút "gửi lại" và đặt message expiration ngắn, vì OTP đến muộn chỉ làm người dùng bối rối.

Những chỗ hợp lý để gắn vào website:

- **OTP/xác thực hai bước:** cho dự án nhỏ, lưu lượng thấp.
- **Nhắc lịch, thông báo đơn hàng:** cho cửa hàng nhỏ.
- **Form liên hệ:** có lead mới là SMS về điện thoại chủ shop.
- **Tin trả lời qua webhook:** ví dụ khách nhắn "XAC NHAN" để chốt lịch.

## Đánh đổi và giới hạn là gì?

Cái giá chính là độ tin cậy: dịch vụ phụ thuộc vào một chiếc điện thoại thật, đang bật, có sóng, có pin, và app không bị hệ điều hành tắt. Theo README, nếu điện thoại không nhận được push kịp thì tin có thể trễ, và đó là lý do có tính năng expiration.

Bốn điểm sau là suy luận của mình, README không nêu số liệu:

- **Giới hạn gói cước:** nhiều gói SIM giới hạn số tin mỗi ngày, và gửi hàng loạt có thể bị nhà mạng khóa SIM.
- **Giấy phép AGPL-3.0:** sửa mã rồi cung cấp dịch vụ qua mạng thì phải công khai bản sửa. Dùng dịch vụ có sẵn qua API thì không bị ảnh hưởng; tự host thì đọc kỹ giấy phép.
- **Tự host phức tạp:** README yêu cầu Firebase, SMTP, Cloudflare Turnstile, Docker và tự build app Android. Quá nhiều bước nếu bạn chỉ cần gửi vài tin.
- **Chưa thấy SLA:** mình không tìm thấy cam kết nào trong README.

## Khi nào nên dùng, khi nào không?

Mình chọn httpSMS khi dự án nhỏ, lượng SMS thấp, cần chạy nhanh và chấp nhận phụ thuộc vào một chiếc điện thoại. Với luồng quan trọng như OTP đăng nhập cho hàng nghìn người dùng, thanh toán hay chiến dịch gửi lớn, mình giữ nhà cung cấp SMS gateway chính thức có SLA, và chỉ dùng httpSMS làm kênh dự phòng. Nếu chỉ muốn thử, hãy bắt đầu bằng dịch vụ có sẵn tại httpsms.com trước khi đầu tư vào tự host.

## Đọc thêm

- [Tài liệu Quick Start](https://docs.httpsms.com): các bước cài app và gọi API đầu tiên.
- [API reference](https://api.httpsms.com/index.html): xác nhận header và schema thật trước khi tích hợp.

## Nguồn tham khảo

- [NdoleStudio/httpsms (README)](https://github.com/NdoleStudio/httpsms): mô tả, tính năng, kiến trúc, giấy phép; số sao và ngày commit lấy từ GitHub API ngày 15/12/2026.
- [httpsms-go](https://github.com/NdoleStudio/httpsms-go) và [httpsms-node](https://github.com/NdoleStudio/httpsms-node): các client chính thức.
