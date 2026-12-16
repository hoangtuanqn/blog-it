/** Đẩy sự kiện vào Google Tag Manager (dataLayer đã có sẵn ở layout). Không có GTM thì bỏ qua. */
export function track(event: string, params: Record<string, string | number> = {}) {
  const w = window as unknown as { dataLayer?: unknown[] };
  w.dataLayer?.push({ event, ...params });
}
