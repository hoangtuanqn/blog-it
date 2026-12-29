import { Router } from 'express';
import { get, list } from '~/controllers/series';

const router = Router();

router.get('/', list);
router.get('/:slug', get);

export default router;
