/** Hiện toast nhỏ ở cuối màn hình (xem components/ui/Toast.tsx). Chỉ gọi ở client. */
export const toast = (message: string) => window.dispatchEvent(new CustomEvent("toast", { detail: message }));
