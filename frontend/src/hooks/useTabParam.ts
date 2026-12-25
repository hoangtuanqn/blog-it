import { useSearchParams } from 'next/navigation';

/** Tab nằm trên đường dẫn (?tab=) để tải lại trang vẫn đứng đúng chỗ. Giá trị đầu là mặc định, không ghi lên URL. */
export function useTabParam<T extends string>(values: readonly T[]) {
  const params = useSearchParams();
  const tab = values.find((value) => value === params.get('tab')) ?? values[0];
  const setTab = (next: T) => {
    const query = new URLSearchParams(params);
    if (next === values[0]) query.delete('tab');
    else query.set('tab', next);
    // replaceState thay vì router: đổi tab không tải lại trang, không làm mất phần đang sửa
    window.history.replaceState(null, '', query.size ? `?${query}` : window.location.pathname);
  };
  return [tab, setTab] as const;
}
