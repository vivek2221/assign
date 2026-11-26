import mongoose from 'mongoose';
import { Ticket } from '../models/Ticket.js';
import { Comment } from '../models/Comment.js';
import { ApiError } from '../utils/ApiError.js';
import { assertTicketAccess } from './ticketService.js';
import { eventBus } from '../events/eventBus.js';
import { EVENT_TYPES } from '../events/eventTypes.js';

export async function addComment(ticketId, { body }, actor) {
  if (!mongoose.Types.ObjectId.isValid(ticketId)) {
    throw new ApiError(400, 'Invalid ticket id.');
  }

  const ticket = await Ticket.findById(ticketId);
  if (!ticket) {
    throw new ApiError(404, 'Ticket not found.');
  }

  assertTicketAccess(ticket, actor);

  const comment = await Comment.create({
    ticketId: ticket._id,
    authorId: actor._id,
    body,
  });

  await eventBus.dispatch(EVENT_TYPES.COMMENT_ADDED, {
    ticket,
    actor,
    comment,
  });

  return Comment.findById(comment._id)
    .populate('authorId', 'name email role')
    .lean();
}
