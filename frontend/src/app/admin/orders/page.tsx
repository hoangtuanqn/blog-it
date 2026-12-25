'use client';

import { useTabParam } from '@/hooks/useTabParam';
import { activateOrder } from '@/api-requests/admin';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { API_ROUTES } from '@/config/constants';
import { useAdminAction, useAdminList } from '@/hooks/useAdmin';
import { fmtDateTime } from '@/lib/format';
import type { AdminOrder, Paged } from '@/lib/types';
import { StatusBadge, DataState, link, PageTitle, Pager, ReloadArea, SearchBox, Tabs } from '../_components/ui';

type Status = 'all' | 'pending' | 'paid';
type Orders = Paged<AdminOrder> & { counts: Record<Status, number> };

function OrderStatus({ order }: { order: AdminOrder }) {
  if (order.status === 'pending') {
    return order.overdue ? (
      <StatusBadge tone="bad">Quá hạn</StatusBadge>
    ) : (
      <StatusBadge tone="wait">Chờ tiền</StatusBadge>
    );
  }
  return (
    <>
      <StatusBadge tone={order.ended ? 'off' : 'ok'}>{order.ended ? 'Đã hết hạn' : 'Đã trả'}</StatusBadge>
      {!order.sepayId && <span className="ml-1 text-xs">bật tay</span>}
      <br />
      Hạn {fmtDateTime(order.expiresAt!)}
    </>
  );
}

export default function OrdersPage() {
  const [status, setStatus] = useTabParam<Status>(['all', 'pending', 'paid']);
  const list = useAdminList<Orders>(API_ROUTES.admin.orders, { status });
  const { query, search, setSearch } = list;
  const activate = useAdminAction(activateOrder, 'Đã bật VIP cho đơn');
  const counts = query.data?.counts;

  return (
    <>
      <PageTitle title="Đơn VIP" />
      <Tabs<Status>
        value={status}
        onChange={setStatus}
        items={[
          { value: 'all', label: 'Tất cả', count: counts?.all ?? 0 },
          { value: 'pending', label: 'Chờ tiền', count: counts?.pending ?? 0 },
          { value: 'paid', label: 'Đã trả', count: counts?.paid ?? 0 },
        ]}
      />
      <div className="mb-2 flex justify-end">
        <SearchBox label="Tìm theo mã, email, tên" value={search} onChange={setSearch} />
      </div>
      <ReloadArea at={list.page}>
        <DataState query={query} empty={list.q ? 'Không tìm thấy đơn nào.' : 'Chưa có đơn nào.'}>
          {({ items }) => (
            <table className="wp-list-table">
              <thead>
                <tr>
                  <th className="w-40">Mã đơn</th>
                  <th>Người mua</th>
                  <th className="w-32">Gói</th>
                  <th className="w-40">Trạng thái</th>
                  <th className="w-28">Ngày tạo</th>
                </tr>
              </thead>
              <tbody>
                {items.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <strong>{order.code}</strong>
                      {order.status === 'pending' && (
                        <div className="row-actions">
                          <ConfirmButton
                            label="Bật VIP"
                            title="Bật VIP thủ công"
                            question={`Chỉ bật khi đã thấy ${order.amount.toLocaleString('vi-VN')}đ của ${order.email} trong tài khoản. Không hoàn tác được ở đây.`}
                            confirmLabel="Đã nhận tiền, bật VIP"
                            danger={false}
                            className={link}
                            onConfirm={() => activate.mutate(order.code)}
                          />
                        </div>
                      )}
                    </td>
                    <td className="break-all">
                      {order.name}
                      <br />
                      <a href={`mailto:${order.email}`}>{order.email}</a>
                    </td>
                    <td>
                      {order.months} tháng
                      <br />
                      {order.amount.toLocaleString('vi-VN')}đ
                    </td>
                    <td>
                      <OrderStatus order={order} />
                    </td>
                    <td>{fmtDateTime(order.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </DataState>
        <div className="tablenav">
          <Pager {...list} />
        </div>
      </ReloadArea>
    </>
  );
}
