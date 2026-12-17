import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import path from 'path';
import authRoutes from './routes/auth';
import meRoutes from './routes/me';
import notifyRoutes from './routes/notify';
import commentRoutes from './routes/comments';
import postRoutes from './routes/posts';
import tagRoutes from './routes/tags';
import categoryRoutes from './routes/categories';

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());

// ảnh bài: media/<slug>/<file> trên server, ngoài bản build frontend
app.use('/media', express.static(process.env.MEDIA_DIR || path.resolve(process.cwd(), '../media'), { maxAge: '30d' }));

app.get('/api/health', (req: Request, res: Response) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/me', meRoutes);
app.use('/api/notify', notifyRoutes);
app.use('/api', commentRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/tags', tagRoutes);
app.use('/api/categories', categoryRoutes);

app.use((req: Request, res: Response) => res.status(404).json({ error: 'Not found' }));
app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

export default app;
