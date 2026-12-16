# httpSMS là gì? Biến điện thoại Android thành SMS gateway qua HTTP API

Giả sử website của bạn cần gửi mã OTP hoặc nhắc lịch hẹn qua SMS, nhưng các nhà cung cấp SMS gateway tính phí theo tin, còn tại quốc gia của bạn có thể không mua được số ảo. Một cách khác là dùng chính chiếc điện thoại Android có SIM trong ngăn kéo. Repo [NdoleStudio/httpsms](https://github.com/NdoleStudio/httpsms) sinh ra để làm việc đó. Tại thời điểm viết (15/12/2026), repo có khoảng 7,3 nghìn sao trên GitHub, giấy phép AGPL-3.0, commit mới nhất ngày 13/12/2026.

**httpSMS là** một dịch vụ cho phép dùng điện thoại Android làm SMS gateway: bạn gọi một HTTP API đơn giản, server đẩy thông báo xuống điện thoại, và app trên điện thoại gửi SMS bằng SIM của nó. Tin nhắn đến điện thoại cũng có thể được chuyển tiếp về webhook của bạn.

Trong bài này, mình giải thích httpSMS giải quyết vấn đề gì, kiến trúc bên trong ra sao, rồi đi qua cách gắn nó vào một website. Mình chưa tự chạy demo nên bài không có số đo; mọi thông tin lấy từ README của repo, và chỗ nào mình chưa kiểm chứng sẽ ghi rõ.

## httpSMS giải quyết vấn đề gì?

Nó giải quyết việc gửi/nhận SMS bằng API khi bạn không có (hoặc không muốn trả tiền cho) dịch vụ SMS gateway truyền thống. Theo README, tác giả đến từ Cameroon, nơi nhiều nhà cung cấp không bán số ảo, và không tìm được giải pháp có sẵn dùng điện thoại làm gateway với API dễ dùng.

Bạn có thể hình dung nó giống như biến chiếc điện thoại thành một "nhân viên bưu điện" chờ lệnh: website chỉ cần gửi yêu cầu, còn việc trực tiếp gửi tin là của điện thoại.

## Nó hoạt động thế nào bên trong?

Một request gửi SMS đi qua bốn bước, theo sơ đồ luồng trong README:

- **API:** nhận `POST /v1/messages/send`, đưa việc vào hàng đợi và trả ngay mã 202 (Accepted), tức "đã nhận, chưa gửi xong".
- **Push:** server dùng Firebase Cloud Messaging để đánh thức app Android.
- **Android app:** tải nội dung tin về và gửi bằng API SMS của Android.
- **Báo cáo:** app gửi lại kết quả gửi và delivery report cho server.

![Sơ đồ tuần tự gửi một SMS: website gọi API, API trả 202 rồi đẩy thông báo qua FCM tới app Android, app tải tin, gửi SMS và báo kết quả](assets/httpsms-luong-gui.png "Hình 1. Luồng gửi một SMS theo README của httpSMS. Mũi tên cam là các bước bất đồng bộ, website không chờ chúng.")

Phần lớn bước sau 202 là bất đồng bộ. Vì vậy website của bạn không biết tin đã tới hay chưa ngay lúc gọi API; muốn biết phải đọc lại trạng thái hoặc nhận kết quả qua webhook.

Về công nghệ, theo README: API viết bằng Go với Fiber, dữ liệu trên CockroachDB, chạy dạng serverless trên Google Cloud Run; web UI dùng Nuxt và Vuetify; app Android viết bằng Kotlin. Có sẵn client cho Go ([httpsms-go](https://github.com/NdoleStudio/httpsms-go)) và JavaScript/TypeScript ([httpsms-node](https://github.com/NdoleStudio/httpsms-node)).

## Những tính năng nào đáng chú ý?

Có bốn tính năng đáng quan tâm với người làm website:

| Tính năng | Tác dụng | Lưu ý |
|---|---|---|
| End-to-end encryption | Mã hóa nội dung bằng AES-256, khóa chỉ nằm trên điện thoại | Theo README, server không đọc được nội dung |
| Webhook | Chuyển tiếp SMS nhận được về URL của bạn | Dùng cho OTP trả lời, xác nhận lịch hẹn |
| Back pressure | Giới hạn tốc độ gửi, ví dụ 3 tin/phút | Tránh bị nhà mạng hoặc Android chặn vì gửi dồn |
| Message expiration | Đặt thời hạn cho tin, quá hạn thì báo | Hữu ích khi điện thoại không nhận được push kịp |

Gom lại thành bảng cho dễ nhìn. Mình chưa kiểm chứng độ an toàn của phần mã hóa; đây là mô tả của tác giả, không phải kết quả kiểm toán độc lập.

## Ứng dụng vào website như thế nào?

Cách đơn giản nhất là gọi API từ backend của bạn, không bao giờ từ trình duyệt, vì API key phải được giữ bí mật. Các bước:

- Cài app Android (APK ở [apk.httpsms.com](https://apk.httpsms.com/HttpSms.apk) hoặc trang releases), đăng nhập và lấy API key tại httpsms.com/settings.
- Backend gọi API gửi tin khi có sự kiện (đăng ký, đặt hàng, nhắc lịch).
- Đăng ký webhook để nhận tin trả lời hoặc trạng thái.

![Sơ đồ tích hợp: trình duyệt gọi backend, backend giữ API key và gọi httpSMS API, API đẩy xuống điện thoại, webhook trả về backend](assets/httpsms-tich-hop.png "Hình 2. API key chỉ nằm ở backend; trình duyệt không bao giờ chạm vào nó. (Sơ đồ minh họa, không phải số đo.)")

Ví dụ bằng Node.js, dùng `fetch` có sẵn. Mình dựa vào tham số `content`, `from`, `to` trong ví dụ Go của README; tên header `x-api-key` mình lấy theo trí nhớ về tài liệu API, nên bạn hãy đối chiếu với [api.httpsms.com](https://api.httpsms.com/index.html) trước khi dùng. Chưa chạy thử:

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
  if (res.status !== 202 && !res.ok) throw new Error(`httpSMS error ${res.status}`);
  return res.json();
}

await sendSms("+18005550100", "Ma OTP cua ban la 482913");
```

Sau khi gọi, trả lời 2xx chỉ có nghĩa là server đã nhận yêu cầu. Với OTP, bạn nên cho người dùng nút "gửi lại" và đặt thời hạn tin (message expiration) ngắn, vì tin quá hạn gửi đi chỉ làm người dùng bối rối.

Những chỗ hợp lý để gắn vào website:

- **OTP/xác thực hai bước** cho dự án nhỏ, lưu lượng thấp.
- **Nhắc lịch, thông báo đơn hàng** cho cửa hàng nhỏ.
- **Form liên hệ:** nhận lead mới là có SMS về điện thoại chủ shop.
- **Nhận tin trả lời qua webhook**, ví dụ khách nhắn "XAC NHAN" để chốt lịch.

## Đánh đổi và giới hạn là gì?

Cái giá chính là độ tin cậy và quy mô: dịch vụ phụ thuộc vào một chiếc điện thoại thật, đang bật, có sóng, có pin, và app không bị hệ điều hành tắt. Theo README, nếu điện thoại không nhận được push kịp thì tin có thể trễ, đó là lý do có tính năng expiration.

Một số điểm khác bạn nên cân nhắc, đây là suy luận của mình chứ README không nêu số liệu:

- **Giới hạn gói cước:** nhiều gói SIM giới hạn số tin mỗi ngày; gửi hàng loạt có thể bị nhà mạng khóa SIM.
- **Giấy phép AGPL-3.0:** nếu bạn sửa mã và cung cấp dịch vụ qua mạng, bạn có nghĩa vụ công khai bản sửa. Dùng dịch vụ có sẵn qua API thì không bị ảnh hưởng, nhưng hãy đọc kỹ nếu tự host.
- **Tự host phức tạp:** README yêu cầu Firebase, SMTP, Cloudflare Turnstile, Docker và tự build app Android, tức khá nhiều bước cho người chỉ cần gửi vài tin.
- **Không phải sản phẩm doanh nghiệp:** không có SLA mà mình biết; mình không tìm thấy cam kết nào trong README.

## Khi nào nên dùng, khi nào không?

Mình chọn httpSMS khi dự án nhỏ, lượng SMS thấp, cần chạy nhanh và chấp nhận phụ thuộc vào một chiếc điện thoại. Còn với luồng quan trọng như OTP đăng nhập cho hàng nghìn người dùng, thanh toán hay gửi theo chiến dịch lớn, mình giữ một nhà cung cấp SMS gateway chính thức có SLA, và có thể dùng httpSMS làm kênh dự phòng. Nếu bạn chỉ cần thử, hãy bắt đầu bằng dịch vụ có sẵn tại httpsms.com trước khi đầu tư vào tự host.

## Đọc thêm

- [Tài liệu Quick Start](https://docs.httpsms.com): các bước cài app và gọi API đầu tiên.
- [API reference](https://api.httpsms.com/index.html): xác nhận header và schema thật trước khi tích hợp.

## Nguồn tham khảo

- [NdoleStudio/httpsms (README)](https://github.com/NdoleStudio/httpsms): mô tả, tính năng, kiến trúc, giấy phép; số sao và ngày commit lấy từ GitHub API ngày 15/12/2026.
- [httpsms-go](https://github.com/NdoleStudio/httpsms-go) và [httpsms-node](https://github.com/NdoleStudio/httpsms-node): các client chính thức.
