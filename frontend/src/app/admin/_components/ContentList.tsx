'use client';

import Link from 'next/link';
import { useTabParam } from '@/hooks/useTabParam';
import { useRouter, useSearchParams } from 'next/navigation';
import { Fragment, useState, type ReactNode } from 'react';
import { bulkContent, contentPaths, saveContent, type BulkAction, type ContentKind } from '@/api-requests/admin';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { ADMIN_OPTIONS_SIZE, ADMIN_PAGE_SIZE, API_ROUTES } from '@/config/constants';
import { useAdminAction, useAdminData, useAdminList } from '@/hooks/useAdmin';
import { categoryLabel, fmtDateTime } from '@/lib/format';
import type { AdminPost, ContentPage, NameCount, Paged, PostStatus } from '@/lib/types';
import {
  StatusBadge,
  button,
  danger,
  DataState,
  ghost,
  input,
  link,
  Notice,
  PageTitle,
  Pager,
  ReloadArea,
  SearchBox,
  Tabs,
} from './ui';

type Tab = PostStatus | 'all';
type Column = 'category' | 'tags' | 'comments' | 'date';
type SortKey = 'title' | 'date';
type Row = { id: string; slug: string; title: string; status: PostStatus } & Partial<AdminPost>;

const FILTERS = ['category', 'tags'] as const;
const FILTER_LABEL = { category: 'Chuyên mục', tags: 'Thẻ' };

const TEXT = {
  post: { title: 'Bài viết', add: 'Viết bài mới', search: 'Tìm các bài viết', noun: 'bài viết' },
  page: { title: 'Trang', add: 'Thêm trang mới', search: 'Tìm trang', noun: 'trang' },
};

const COLUMNS: Record<ContentKind, [Column, string][]> = {
  post: [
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
  const fallback = { hidden: [] as Column[], perPage: ADMIN_PAGE_SIZE };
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
  const bulk = useAdminAction(bulkContent, '');
  const [tab, setTab] = useTabParam<Tab>(['all', 'published', 'draft', 'trash']);
  const [month, setMonth] = useState('');
  // bộ lọc nằm trên đường dẫn: trang Chuyên mục, Thẻ liên kết thẳng tới được
  const router = useRouter();
  const params = useSearchParams();
  const key = FILTERS.find((name) => params.get(name));
  const filter = key ? { key, value: params.get(key)! } : null;
  const setFilter = (next: typeof filter) => {
    const query = new URLSearchParams(tab === 'all' ? {} : { tab });
    if (next) query.set(next.key, next.value);
    router.push(query.size ? `${base}?${query}` : base, { scroll: false });
  };
  const [sort, setSort] = useState<{ key: SortKey; asc: boolean }>({
    key: kind === 'post' ? 'date' : 'title',
    asc: kind === 'page',
  });
  const [selected, setSelected] = useState<string[]>([]);
  const [action, setAction] = useState('');
  const [editing, setEditing] = useState('');
  const [prefs, setPrefs] = useState(() => loadPrefs(prefsKey));
  const [screenOpen, setScreenOpen] = useState(false);
  const [notice, setNotice] = useState<{ text: string; undo?: string[] } | null>(null);

  const list = useAdminList<ContentPage<Row>>(
    contentPaths(kind).list,
    {
      status: tab,
      month,
      sort: sort.key,
      dir: sort.asc ? 'asc' : 'desc',
      ...(filter && { [filter.key]: filter.value }),
    },
    prefs.perPage,
  );
  const { query, search, setSearch, page } = list;
  const counts = query.data?.counts;
  const months = query.data?.months ?? [];
  const categoryList = useAdminData<Paged<NameCount>>(API_ROUTES.admin.categories, { perPage: ADMIN_OPTIONS_SIZE });
  const categories = categoryList.data?.items.map((item) => item.name) ?? [];
  const visible = query.data?.items ?? [];
  // chỉ thao tác trên mục đang nhìn thấy: mục bị bộ lọc giấu đi không được xóa lây
  const chosen = visible.filter((row) => selected.includes(row.id)).map((row) => row.id);
  const columns = COLUMNS[kind].filter(([key]) => !prefs.hidden.includes(key));
  const live = (ids: string[]) => visible.filter((row) => ids.includes(row.id) && row.status === 'published').length;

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

  const pager = <Pager {...list} />;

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

  const pick = (key: 'category' | 'tags', raw: string, label = raw) => (
    <button type="button" className={link} onClick={() => setFilter({ key, value: raw })}>
      {label}
    </button>
  );

  const cell: Record<Column, (row: Row) => ReactNode> = {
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
        {row.status === 'published' && <StatusBadge tone="ok">Đã xuất bản</StatusBadge>}
        {row.status === 'draft' && <StatusBadge tone="wait">Bản nháp</StatusBadge>}
        {row.status === 'trash' && <StatusBadge tone="bad">Trong thùng rác</StatusBadge>}
        <br />
        {fmtDateTime(row.status === 'published' ? rowDate(row) : (row.updated_at ?? rowDate(row)))}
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
                  savePrefs({ ...prefs, perPage: Math.max(1, Number(e.target.value) || ADMIN_PAGE_SIZE) })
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
            setTab(next);
            setSelected([]);
            setAction('');
            setEditing('');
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
              count: counts?.[value] ?? 0,
            }))
            .filter((item) => item.value === 'all' || item.count || item.value === tab)}
        />
        <SearchBox label={text.search} value={search} onChange={setSearch} />
      </div>

      <div className="tablenav">
        {bulkControls}
        <select aria-label="Lọc theo tháng" className={input} value={month} onChange={(e) => setMonth(e.target.value)}>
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

      <ReloadArea at={`${tab}-${page}-${month}`}>
        <DataState
          query={query}
          empty={
            list.q || filter || month || tab !== 'all'
              ? `Không tìm thấy ${text.noun} nào.`
              : `Chưa có ${text.noun} nào.`
          }
        >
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
              </tbody>
              <tfoot>{header}</tfoot>
            </table>
          )}
        </DataState>
      </ReloadArea>

      <div className="tablenav">
        {bulkControls}
        {pager}
      </div>
    </>
  );
}
