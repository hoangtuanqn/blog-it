import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import adminRoutes from '~/routes/admin';
import adRoutes from '~/routes/ads';
import agentIdentityRoutes from '~/routes/agentIdentity';
import agentRoutes from '~/routes/agent';
import agentOauthRoutes from '~/routes/agentOauth';
import authRoutes from '~/routes/auth';
import meRoutes from '~/routes/me';
import notifyRoutes from '~/routes/notify';
import contactRoutes from '~/routes/contact';
import commentRoutes from '~/routes/comments';
import interviewRoutes from '~/routes/interview';
import pageRoutes from '~/routes/pages';
import repoRoutes from '~/routes/repos';
import skillRoutes from '~/routes/skills';
import libraryRoutes from '~/routes/library';
import coffeeRoutes from '~/routes/coffee';
import paymentRoutes from '~/routes/payment';
import postRoutes from '~/routes/posts';
import glossaryRoutes from '~/routes/glossary';
import seriesRoutes from '~/routes/series';
import tagRoutes from '~/routes/tags';
import categoryRoutes from '~/routes/categories';
import { env } from '~/config/env';
import { DEFAULT_SERVER_ERROR, MEDIA_MAX_AGE, POST_BODY_LIMIT } from '~/config/constants';

const app = express();

app.use(cors({ origin: env.corsOrigin }));
// bài viết dài hơn giới hạn 100kb mặc định
app.use(['/api/admin/posts', '/api/admin/pages'], express.json({ limit: POST_BODY_LIMIT }));
// chữ ký webhook tính trên đúng byte nhận được
app.use(
  '/api/interview/sepay',
  express.json({
    verify: (req, res, body) => {
      (req as Request).rawBody = body;
    },
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use('/media', express.static(env.mediaDir, { maxAge: MEDIA_MAX_AGE }));

app.get('/api/health', (req: Request, res: Response) => {
  res.json({ ok: true });
});
app.use('/api/auth', authRoutes);
app.use('/api/oauth', agentOauthRoutes);
app.use('/api/agent', agentIdentityRoutes);
app.use('/api/agent', agentRoutes);
app.use('/api/me', meRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/ads', adRoutes);
app.use('/api/notify', notifyRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', commentRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/interview', paymentRoutes);
app.use('/api/interview', interviewRoutes);
app.use('/api/pages', pageRoutes);
app.use('/api/repos', repoRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/library', libraryRoutes);
app.use('/api/glossary', glossaryRoutes);
app.use('/api/series', seriesRoutes);
app.use('/api/coffee', coffeeRoutes);
app.use('/api/tags', tagRoutes);
app.use('/api/categories', categoryRoutes);

app.use((req: Request, res: Response) => {
  res.status(404).json({ error: 'Not found' });
});

app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: DEFAULT_SERVER_ERROR });
});

export default app;
