'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Fragment, useState, type ReactNode } from 'react';
import { bulkContent, contentPaths, saveContent, type BulkAction, type ContentKind } from '@/api-requests/admin';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { useAdminAction, useAdminData } from '@/hooks/useAdmin';
import { categoryLabel, fmtDate } from '@/lib/format';
import type { AdminPost, PostStatus } from '@/lib/types';
import { button, danger, DataState, ghost, input, link, Notice, PageTitle, SearchBox, Tabs } from './ui';

type Tab = PostStatus | 'all';
type Column = 'author' | 'category' | 'tags' | 'comments' | 'date';
type SortKey = 'title' | 'date';
type Row = { id: string; slug: string; title: string; status: PostStatus } & Partial<AdminPost>;

const PER_PAGE_DEFAULT = 20;

const FILTERS = ['category', 'tags', 'author'] as const;
const FILTER_LABEL = { category: 'Chuyên mục', tags: 'Thẻ', author: 'Tác giả' };

const TEXT = {
  post: { title: 'Bài viết', add: 'Viết bài mới', search: 'Tìm các bài viết', noun: 'bài viết' },
  page: { title: 'Trang', add: 'Thêm trang mới', search: 'Tìm trang', noun: 'trang' },
};

const COLUMNS: Record<ContentKind, [Column, string][]> = {
  post: [
    ['author', 'Tác giả'],
    ['category', 'Chuyên mục'],
    ['tags', 'Thẻ'],
    ['comments', 'Bình luận'],
    ['date', 'Thời gian'],
  ],
  page: [['date', 'Thời gian']],
};

const DONE: Record<BulkAction, string> = {
  trash: 'đã được chuyển vào Thùng rác.',
  restore: 'đã được khôi phục về bản nháp.',
  delete: 'đã bị xóa vĩnh viễn.',
  draft: 'đã chuyển về bản nháp.',
};

const rowDate = (row: Row) => row.created_at ?? row.updated_at ?? '';

function loadPrefs(key: string): { hidden: Column[]; perPage: number } {
  const fallback = { hidden: [] as Column[], perPage: PER_PAGE_DEFAULT };
  if (typeof window === 'undefined') return fallback;
  try {
    return { ...fallback, ...JSON.parse(localStorage.getItem(key) ?? '{}') };
  } catch {
    return fallback;
  }
}

function QuickEdit({ kind, id, onClose }: { kind: ContentKind; id: string; onClose: () => void }) {
  const query = useAdminData<AdminPost>(contentPaths(kind).one(id));
  return (
    <DataState query={query} empty="">
      {(item) => <QuickForm kind={kind} item={item} onClose={onClose} />}
    </DataState>
  );
}

function QuickForm({ kind, item, onClose }: { kind: ContentKind; item: AdminPost; onClose: () => void }) {
  const [form, setForm] = useState(item);
  const [tags, setTags] = useState((item.tags ?? []).join(', '));
  const save = useAdminAction(saveContent, 'Đã cập nhật');
  const set = (patch: Partial<AdminPost>) => setForm((current) => ({ ...current, ...patch }));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const list = tags.split(',').filter((tag) => tag.trim());
        save.mutate({ ...form, tags: list, kind, id: item.id }, { onSuccess: onClose });
      }}
    >
      <p className="mb-3 font-semibold uppercase">Chỉnh sửa nhanh</p>
      <div className="inline-edit">
        <div>
          <label>
            <span>Tiêu đề</span>
            <input className={input} required value={form.title} onChange={(e) => set({ title: e.target.value })} />
          </label>
          <label>
            <span>Đường dẫn</span>
            <input className={input} disabled value={form.slug} />
          </label>
          {kind === 'post' && (
            <label>
              <span>Thời gian</span>
              <input
                type="datetime-local"
                className={input}
                value={(form.created_at ?? '').replace(' ', 'T').slice(0, 16)}
                onChange={(e) => set({ created_at: e.target.value })}
              />
            </label>
          )}
        </div>
        <div>
          {kind === 'post' && (
            <>
              <label>
                <span>Chuyên mục</span>
                <input className={input} value={form.category} onChange={(e) => set({ category: e.target.value })} />
              </label>
              <label>
                <span>Thẻ</span>
                <input className={input} value={tags} onChange={(e) => setTags(e.target.value)} />
              </label>
            </>
          )}
          <label>
            <span>Trạng thái</span>
            <select
              className={input}
              value={form.status}
              onChange={(e) => set({ status: e.target.value as PostStatus })}
            >
              <option value="published">Đã xuất bản</option>
              <option value="draft">Bản nháp</option>
            </select>
          </label>
        </div>
      </div>
      {item.status === 'published' && form.status === 'draft' && (
        <p className="mb-2 text-[#b32d2e]">Người đọc sẽ không mở được mục này sau khi cập nhật.</p>
      )}
      <div className="mt-2 flex gap-2">
        <button className={button} disabled={save.isPending}>
          {save.isPending ? 'Đang lưu…' : 'Cập nhật'}
        </button>
        <button type="button" className={ghost} onClick={onClose}>
          Hủy
        </button>
      </div>
    </form>
  );
}

export function ContentList({ kind }: { kind: ContentKind }) {
  const text = TEXT[kind];
  const base = `/admin/${kind}s`;
  const prefsKey = `wp-screen-${kind}`;
  const query = useAdminData<{ items: Row[] }>(contentPaths(kind).list);
  const bulk = useAdminAction(bulkContent, '');
  const [tab, setTab] = useState<Tab>('all');
  const [search, setSearch] = useState('');
  const [month, setMonth] = useState('');
  // bộ lọc nằm trên đường dẫn: trang Chuyên mục, Thẻ liên kết thẳng tới được
  const router = useRouter();
  const params = useSearchParams();
  const key = FILTERS.find((name) => params.get(name));
  const filter = key ? { key, value: params.get(key)! } : null;
  const setFilter = (next: typeof filter) => {
    setPage(1);
    router.push(next ? `${base}?${next.key}=${encodeURIComponent(next.value)}` : base, { scroll: false });
  };
  const [sort, setSort] = useState<{ key: SortKey; asc: boolean }>({
    key: kind === 'post' ? 'date' : 'title',
    asc: kind === 'page',
  });
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [action, setAction] = useState('');
  const [editing, setEditing] = useState('');
  const [prefs, setPrefs] = useState(() => loadPrefs(prefsKey));
  const [screenOpen, setScreenOpen] = useState(false);
  // lần mở đầu đã có hiệu ứng của cả trang; bảng chỉ chạy lại sau khi đổi tab, trang hoặc tháng
  const [reloaded, setReloaded] = useState(false);
  const [notice, setNotice] = useState<{ text: string; undo?: string[] } | null>(null);

  const all = query.data?.items ?? [];
  const inTab = (row: Row, value: Tab) => (value === 'all' ? row.status !== 'trash' : row.status === value);
  const months = [...new Set(all.map((row) => rowDate(row).slice(0, 7)))].sort().reverse();
  const categories = [...new Set(all.map((row) => row.category).filter(Boolean))] as string[];
  const matches = (row: Row) =>
    inTab(row, tab) &&
    row.title.toLowerCase().includes(search.toLowerCase()) &&
    (!month || rowDate(row).startsWith(month)) &&
    (!filter || (filter.key === 'tags' ? row.tags?.includes(filter.value) : row[filter.key] === filter.value));
  const sortValue = (row: Row) => (sort.key === 'title' ? row.title : rowDate(row));
  const shown = all
    .filter(matches)
    .sort((a, b) => sortValue(a).localeCompare(sortValue(b), 'vi') * (sort.asc ? 1 : -1));
  const pages = Math.max(1, Math.ceil(shown.length / prefs.perPage));
  const current = Math.min(page, pages);
  const visible = shown.slice((current - 1) * prefs.perPage, current * prefs.perPage);
  // chỉ thao tác trên mục đang nhìn thấy: mục bị bộ lọc giấu đi không được xóa lây
  const chosen = visible.filter((row) => selected.includes(row.id)).map((row) => row.id);
  const columns = COLUMNS[kind].filter(([key]) => !prefs.hidden.includes(key));
  const live = (ids: string[]) => all.filter((row) => ids.includes(row.id) && row.status === 'published').length;

  function run(next: BulkAction, ids: string[]) {
    bulk.mutate(
      { kind, ids, action: next },
      {
        onSuccess: () => {
          setSelected([]);
          setNotice({ text: `${ids.length} ${text.noun} ${DONE[next]}`, undo: next === 'trash' ? ids : undefined });
        },
      },
    );
  }

  function savePrefs(next: typeof prefs) {
    setPrefs(next);
    localStorage.setItem(prefsKey, JSON.stringify(next));
  }

  /** Bỏ vào thùng rác hoàn tác được; chỉ hỏi khi việc đó làm mất trang đang công khai. */
  const confirmTrash = (ids: string[], label: string, className: string) =>
    live(ids) ? (
      <ConfirmButton
        label={label}
        title="Bỏ vào thùng rác"
        question={`${live(ids)} ${text.noun} đang công khai sẽ bị ẩn khỏi blog. Bạn khôi phục lại được từ Thùng rác.`}
        confirmLabel="Bỏ vào thùng rác"
        className={className}
        onConfirm={() => run('trash', ids)}
      />
    ) : (
      <button type="button" className={className} disabled={!ids.length} onClick={() => run('trash', ids)}>
        {label}
      </button>
    );

  const confirmDelete = (ids: string[], label: string, className: string) => (
    <ConfirmButton
      label={label}
      title="Xóa vĩnh viễn"
      question={`${ids.length} ${text.noun} sẽ bị xóa vĩnh viễn, không khôi phục được.`}
      className={className}
      onConfirm={() => run('delete', ids)}
    />
  );

  function applyButton() {
    if (action === 'trash' && chosen.length) return confirmTrash(chosen, 'Áp dụng', ghost);
    if (action === 'delete' && chosen.length) return confirmDelete(chosen, 'Áp dụng', ghost);
    return (
      <button
        type="button"
        className={ghost}
        disabled={action !== 'restore' || !chosen.length}
        onClick={() => run('restore', chosen)}
      >
        Áp dụng
      </button>
    );
  }

  const bulkControls = (
    <>
      <select
        aria-label="Hành động hàng loạt"
        className={input}
        value={action}
        onChange={(e) => setAction(e.target.value)}
      >
        <option value="">Hành động hàng loạt</option>
        {tab === 'trash' ? (
          <>
            <option value="restore">Khôi phục</option>
            <option value="delete">Xóa vĩnh viễn</option>
          </>
        ) : (
          <option value="trash">Bỏ vào thùng rác</option>
        )}
      </select>
      {applyButton()}
    </>
  );

  const step = (label: string, symbol: string, to: number) => (
    <button
      type="button"
      className={ghost}
      aria-label={label}
      disabled={to < 1 || to > pages}
      onClick={() => {
        setReloaded(true);
        setPage(to);
      }}
    >
      {symbol}
    </button>
  );
  const pager = (
    <div className="tablenav-pages">
      <span>{shown.length} mục</span>
      {pages > 1 && (
        <>
          {step('Trang trước', '‹', current - 1)}
          <span>
            {current} trên {pages}
          </span>
          {step('Trang sau', '›', current + 1)}
        </>
      )}
    </div>
  );

  const sortHead = (key: SortKey, label: string) => (
    <button type="button" onClick={() => setSort({ key, asc: sort.key === key ? !sort.asc : key === 'title' })}>
      {label} <span aria-hidden="true">{sort.key === key ? (sort.asc ? '▲' : '▼') : '⇅'}</span>
    </button>
  );

  const header = (
    <tr>
      <th className="check-column">
        <input
          type="checkbox"
          aria-label="Chọn tất cả"
          checked={!!visible.length && chosen.length === visible.length}
          onChange={(e) => setSelected(e.target.checked ? visible.map((row) => row.id) : [])}
        />
      </th>
      <th>{sortHead('title', 'Tiêu đề')}</th>
      {columns.map(([key, label]) => (
        <th key={key} className={key === 'date' ? 'w-36' : 'hidden lg:table-cell'}>
          {key === 'date' ? sortHead('date', label) : label}
        </th>
      ))}
    </tr>
  );

  const pick = (key: 'category' | 'author' | 'tags', raw: string, label = raw) => (
    <button type="button" className={link} onClick={() => setFilter({ key, value: raw })}>
      {label}
    </button>
  );

  const cell: Record<Column, (row: Row) => ReactNode> = {
    author: (row) => (row.author ? pick('author', row.author) : '—'),
    category: (row) => (row.category ? pick('category', row.category, categoryLabel(row.category)) : '—'),
    tags: (row) =>
      row.tags?.length
        ? row.tags.map((tag, i) => (
            <Fragment key={tag}>
              {i > 0 && ', '}
              {pick('tags', tag)}
            </Fragment>
          ))
        : '—',
    comments: (row) => (row.comments ? <Link href="/admin/comments">{row.comments}</Link> : '—'),
    date: (row) => (
      <>
        {row.status === 'published' ? 'Đã xuất bản' : 'Sửa lần cuối'}
        <br />
        {fmtDate(row.status === 'published' ? rowDate(row) : (row.updated_at ?? rowDate(row)))}
      </>
    ),
  };

  const rowLinks = (row: Row) =>
    row.status === 'trash' ? (
      <>
        <button type="button" className={link} onClick={() => run('restore', [row.id])}>
          Khôi phục
        </button>
        {confirmDelete([row.id], 'Xóa vĩnh viễn', danger)}
      </>
    ) : (
      <>
        <Link href={`${base}/${row.id}`} className={link}>
          Chỉnh sửa
        </Link>
        <button type="button" className={link} onClick={() => setEditing(row.id)}>
          Sửa nhanh
        </button>
        {confirmTrash([row.id], 'Thùng rác', danger)}
        {row.status === 'published' && (
          <Link href={`/${row.slug}`} className={link}>
            Xem
          </Link>
        )}
      </>
    );

  return (
    <>
      <button
        type="button"
        className="screen-meta-toggle"
        aria-expanded={screenOpen}
        onClick={() => setScreenOpen(!screenOpen)}
      >
        Tùy chọn màn hình {screenOpen ? '▴' : '▾'}
      </button>
      {screenOpen && (
        <div className="screen-meta">
          <strong>Cột</strong>
          <div>
            {COLUMNS[kind].map(([key, label]) => (
              <label key={key}>
                <input
                  type="checkbox"
                  checked={!prefs.hidden.includes(key)}
                  onChange={(e) => {
                    const hidden = e.target.checked ? prefs.hidden.filter((h) => h !== key) : [...prefs.hidden, key];
                    savePrefs({ ...prefs, hidden });
                  }}
                />
                {label}
              </label>
            ))}
            <label>
              Số mục mỗi trang
              <input
                type="number"
                min={1}
                max={200}
                className={`${input} !w-20`}
                value={prefs.perPage}
                onChange={(e) =>
                  savePrefs({ ...prefs, perPage: Math.max(1, Number(e.target.value) || PER_PAGE_DEFAULT) })
                }
              />
            </label>
          </div>
        </div>
      )}

      <PageTitle title={text.title}>
        <Link href={`${base}/new`} className={ghost}>
          {text.add}
        </Link>
      </PageTitle>

      {filter && (
        <p className="filter-heading">
          {FILTER_LABEL[filter.key]}:{' '}
          <strong>{filter.key === 'category' ? categoryLabel(filter.value) : filter.value}</strong>
          <button type="button" className={link} onClick={() => setFilter(null)}>
            Bỏ lọc ×
          </button>
        </p>
      )}

      {notice && (
        <Notice onClose={() => setNotice(null)}>
          {notice.text}
          {notice.undo && (
            <button type="button" className={link} onClick={() => run('restore', notice.undo!)}>
              Hoàn tác
            </button>
          )}
        </Notice>
      )}

      <div className="flex flex-wrap items-end justify-between gap-2">
        <Tabs<Tab>
          value={tab}
          onChange={(next) => {
            setReloaded(true);
            setTab(next);
            setSelected([]);
            setAction('');
            setEditing('');
            setPage(1);
          }}
          items={(
            [
              ['all', 'Tất cả'],
              ['published', 'Đã xuất bản'],
              ['draft', 'Bản nháp'],
              ['trash', 'Thùng rác'],
            ] as const
          )
            .map(([value, label]) => ({
              value: value as Tab,
              label,
              count: all.filter((row) => inTab(row, value)).length,
            }))
            .filter((item) => item.value === 'all' || item.count || item.value === tab)}
        />
        <SearchBox label={text.search} value={search} onChange={setSearch} />
      </div>

      <div className="tablenav">
        {bulkControls}
        <select
          aria-label="Lọc theo tháng"
          className={input}
          value={month}
          onChange={(e) => {
            setReloaded(true);
            setMonth(e.target.value);
          }}
        >
          <option value="">Tất cả các ngày</option>
          {months.map((m) => (
            <option key={m} value={m}>
              Tháng {Number(m.slice(5))} {m.slice(0, 4)}
            </option>
          ))}
        </select>
        {kind === 'post' && (
          <select
            aria-label="Lọc theo chuyên mục"
            className={input}
            value={filter?.key === 'category' ? filter.value : ''}
            onChange={(e) => setFilter(e.target.value ? { key: 'category', value: e.target.value } : null)}
          >
            <option value="">Tất cả chuyên mục</option>
            {categories.map((name) => (
              <option key={name} value={name}>
                {categoryLabel(name)}
              </option>
            ))}
          </select>
        )}
        {pager}
      </div>

      <div className="relative">
        {reloaded && <div key={`${tab}-${current}-${month}`} className="wp-loading" aria-hidden="true" />}
        <DataState query={query} empty={`Chưa có ${text.noun} nào.`}>
          {() => (
            <table className="wp-list-table">
              <thead>{header}</thead>
              <tbody>
                {visible.map((row) =>
                  editing === row.id ? (
                    <tr key={row.id}>
                      <td colSpan={columns.length + 2}>
                        <QuickEdit kind={kind} id={row.id} onClose={() => setEditing('')} />
                      </td>
                    </tr>
                  ) : (
                    <tr key={row.id}>
                      <td className="check-column">
                        <input
                          type="checkbox"
                          aria-label={`Chọn ${row.title}`}
                          checked={selected.includes(row.id)}
                          onChange={(e) =>
                            setSelected(
                              e.target.checked ? [...selected, row.id] : selected.filter((id) => id !== row.id),
                            )
                          }
                        />
                      </td>
                      <td>
                        {row.status === 'trash' ? (
                          <strong>{row.title}</strong>
                        ) : (
                          <Link href={`${base}/${row.id}`} className="row-title">
                            {row.title}
                          </Link>
                        )}
                        {row.status === 'draft' && tab !== 'draft' && <strong> — Bản nháp</strong>}
                        <div className="row-actions">{rowLinks(row)}</div>
                      </td>
                      {columns.map(([key]) => (
                        <td key={key} className={key === 'date' ? undefined : 'hidden lg:table-cell'}>
                          {cell[key](row)}
                        </td>
                      ))}
                    </tr>
                  ),
                )}
                {!visible.length && (
                  <tr>
                    <td colSpan={columns.length + 2}>Không tìm thấy {text.noun} nào.</td>
                  </tr>
                )}
              </tbody>
              <tfoot>{header}</tfoot>
            </table>
          )}
        </DataState>
      </div>

      <div className="tablenav">
        {bulkControls}
        {pager}
      </div>
    </>
  );
}
