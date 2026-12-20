'use client';

import { API_ROUTES } from '@/config/constants';
import { useAdminData } from '@/hooks/useAdmin';
import { fmtDateTime } from '@/lib/format';
import { toast } from '@/lib/toast';
import { DataState, link, PageTitle } from '../_components/ui';

type NewRepo = { name: string; stars: number; description: string; createdAt: string };

async function copy(name: string) {
  try {
    await navigator.clipboard.writeText(`thêm repo ${name}`);
    toast('Đã chép câu lệnh thêm repo');
  } catch {
    toast('Không chép được, hãy bôi đen rồi copy');
  }
}

export default function NewReposPage() {
  const query = useAdminData<{ items: NewRepo[] }>(API_ROUTES.admin.newRepos);

  return (
    <>
      <PageTitle title="Repo mới nổi" />
      <p className="mb-2">Repo mới trên GitHub, nhiều sao và chưa có trong Kho repo. Cập nhật mỗi giờ.</p>
      <DataState query={query} empty="Chưa thấy repo mới nào.">
        {({ items }) => (
          <table className="wp-list-table">
            <thead>
              <tr>
                <th>Repo</th>
                <th className="w-24">Số sao</th>
                <th className="w-28">Ngày tạo</th>
              </tr>
            </thead>
            <tbody>
              {items.map((repo) => (
                <tr key={repo.name}>
                  <td className="break-words">
                    <a href={`https://github.com/${repo.name}`} target="_blank" rel="noopener noreferrer">
                      <strong>{repo.name}</strong>
                    </a>
                    <br />
                    {repo.description}
                    <div className="row-actions">
                      <button type="button" className={link} onClick={() => copy(repo.name)}>
                        Chép lệnh thêm
                      </button>
                    </div>
                  </td>
                  <td>{repo.stars.toLocaleString('vi-VN')}</td>
                  <td>{fmtDateTime(repo.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </DataState>
    </>
  );
}
