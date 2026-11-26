import { Router } from 'express';
import * as ticketController from '../controllers/ticketController.js';
import * as commentController from '../controllers/commentController.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createTicketSchema,
  listTicketsQuerySchema,
  updateTicketSchema,
} from '../validators/ticketValidator.js';
import { createCommentSchema } from '../validators/commentValidator.js';

const router = Router();

router.use(authenticate);

router.get('/stats', ticketController.getStats);
router.get('/', validate(listTicketsQuerySchema, 'query'), ticketController.listTickets);
router.post('/', validate(createTicketSchema), ticketController.createTicket);
router.get('/:id', ticketController.getTicketById);
router.patch('/:id', validate(updateTicketSchema), ticketController.updateTicket);
router.delete('/:id', ticketController.deleteTicket);
router.get('/:id/activity', ticketController.getActivity);
router.post('/:id/comments', validate(createCommentSchema), commentController.addComment);

export default router;
