import type { RowDataPacket } from 'mysql2';

export function buildCommentTree(rows: RowDataPacket[], viewerId?: number) {
  const items = rows.map((row) => ({
    id: row.id,
    parentId: row.parentId,
    body: row.body,
    createdAt: row.createdAt,
    author: { name: row.name, picture: row.picture, vip: Boolean(row.vip) },
    mine: viewerId === row.userId,
    pending: row.status === 'pending',
    rejected: row.status === 'hidden',
  }));
  const topLevel = items.filter((item) => !item.parentId).reverse();
  const tree = topLevel.map((item) => ({
    ...item,
    replies: items.filter((reply) => reply.parentId === item.id),
  }));
  const total = items.filter((item) => !item.pending && !item.rejected).length;
  return { tree, total };
}
