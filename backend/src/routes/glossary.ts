import { Router } from 'express';
import { detail, list } from '~/controllers/glossary';

const router = Router();
router.get('/', list);
router.get('/:slug', detail);
export default router;
