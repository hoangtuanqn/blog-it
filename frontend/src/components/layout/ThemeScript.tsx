import Script from "next/script";

// Chạy trước khi paint để không bị nháy sáng/tối (giống legacy). Chuỗi cố định, không có dữ liệu người dùng.
const code = `document.documentElement.classList.toggle("dark",localStorage.theme?localStorage.theme==="dark":matchMedia("(prefers-color-scheme: dark)").matches)`;

// next/script thay cho <script> thô trong React tree (tránh cảnh báo "script tag" của React 19)
export function ThemeScript() {
  return <Script id="theme-init" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: code }} />;
}
