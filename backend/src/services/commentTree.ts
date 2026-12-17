import type { RowDataPacket } from 'mysql2';

export function buildCommentTree(rows: RowDataPacket[], viewerId?: number) {
  const items = rows.map((row) => ({
    id: row.id,
    parentId: row.parentId,
    body: row.body,
    createdAt: row.createdAt,
    author: { name: row.name, picture: row.picture, vip: Boolean(row.vip) },
    mine: viewerId === row.userId,
  }));
  const topLevel = items.filter((item) => !item.parentId).reverse();
  const tree = topLevel.map((item) => ({
    ...item,
    replies: items.filter((reply) => reply.parentId === item.id),
  }));
  const total = tree.reduce((count, item) => count + 1 + item.replies.length, 0);
  return { tree, total };
}
