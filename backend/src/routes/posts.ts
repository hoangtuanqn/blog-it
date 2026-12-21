import { Router } from 'express';
import * as c from '~/controllers/posts';

const router = Router();

router.get('/', c.list);
router.get('/find', c.find);
router.get('/:slug', c.get);

export default router;
