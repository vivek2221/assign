import mongoose from 'mongoose';
import { Ticket } from '../models/Ticket.js';
import { Comment } from '../models/Comment.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { Notification } from '../models/Notification.js';
import { ApiError } from '../utils/ApiError.js';
import { eventBus } from '../events/eventBus.js';
import { EVENT_TYPES } from '../events/eventTypes.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function assertValidObjectId(id, label = 'ticket id') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${label}.`);
  }
}

export function assertTicketAccess(ticket, user) {
  if (user.role === 'admin') return;
  const ownerId = ticket.createdBy?._id
    ? ticket.createdBy._id.toString()
    : ticket.createdBy.toString();

  if (ownerId !== user._id.toString()) {
    throw new ApiError(403, 'You do not have permission to access this ticket.');
  }
}

export async function createTicket(payload, actor) {
  const ticket = await Ticket.create({
    title: payload.title,
    description: payload.description,
    category: payload.category,
    priority: payload.priority,
    createdBy: actor._id,
  });

  await eventBus.dispatch(EVENT_TYPES.TICKET_CREATED, { ticket, actor });

  return Ticket.findById(ticket._id)
    .populate('createdBy', 'name email role')
    .lean();
}

export async function listTickets(query, user) {
  const filter = {};

  if (user.role !== 'admin') {
    filter.createdBy = user._id;
  } else if (query.createdBy) {
    assertValidObjectId(query.createdBy, 'createdBy user id');
    filter.createdBy = query.createdBy;
  }

  if (query.status) filter.status = query.status;
  if (query.priority) filter.priority = query.priority;
  if (query.category) filter.category = query.category;

  if (query.search) {
    const pattern = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [{ title: pattern }, { description: pattern }];
  }

  const sortDirection = query.sortOrder === 'asc' ? 1 : -1;
  const skip = (query.page - 1) * query.limit;

  const [tickets, total] = await Promise.all([
    Ticket.find(filter)
      .populate('createdBy', 'name email role')
      .sort({ [query.sortBy]: sortDirection })
      .skip(skip)
      .limit(query.limit)
      .lean(),
    Ticket.countDocuments(filter),
  ]);

  return {
    tickets,
    pagination: {
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    },
  };
}

export async function getTicketDetails(ticketId, user) {
  assertValidObjectId(ticketId);

  const ticket = await Ticket.findById(ticketId)
    .populate('createdBy', 'name email role')
    .populate('assignedTo', 'name email role')
    .lean();

  if (!ticket) {
    throw new ApiError(404, 'Ticket not found.');
  }

  assertTicketAccess(ticket, user);

  const [comments, activityLogs] = await Promise.all([
    Comment.find({ ticketId })
      .populate('authorId', 'name email role')
      .sort({ createdAt: 1 })
      .lean(),
    ActivityLog.find({ ticketId })
      .populate('actorId', 'name email role')
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  return { ticket, comments, activityLogs };
}

export async function updateTicket(ticketId, updates, actor) {
  assertValidObjectId(ticketId);

  const ticket = await Ticket.findById(ticketId);
  if (!ticket) {
    throw new ApiError(404, 'Ticket not found.');
  }

  assertTicketAccess(ticket, actor);

  if (actor.role !== 'admin') {
    if (updates.status !== undefined) {
      throw new ApiError(403, 'Only administrators can change ticket status.');
    }
    if (ticket.status === 'resolved' || ticket.status === 'closed') {
      throw new ApiError(400, 'Resolved or closed tickets cannot be edited.');
    }
  }

  const previousStatus = ticket.status;
  const fieldChanges = {};

  for (const field of ['title', 'description', 'category', 'priority']) {
    if (updates[field] !== undefined && updates[field] !== ticket[field]) {
      fieldChanges[field] = { from: ticket[field], to: updates[field] };
      ticket[field] = updates[field];
    }
  }

  let statusChanged = false;
  if (actor.role === 'admin' && updates.status !== undefined && updates.status !== ticket.status) {
    statusChanged = true;
    ticket.status = updates.status;
    ticket.resolvedAt = updates.status === 'resolved' ? new Date() : null;
  }

  if (Object.keys(fieldChanges).length === 0 && !statusChanged) {
    return Ticket.findById(ticket._id)
      .populate('createdBy', 'name email role')
      .lean();
  }

  await ticket.save();

  if (Object.keys(fieldChanges).length > 0) {
    await eventBus.dispatch(EVENT_TYPES.TICKET_UPDATED, {
      ticket,
      actor,
      changes: fieldChanges,
    });
  }

  if (statusChanged) {
    await eventBus.dispatch(EVENT_TYPES.STATUS_CHANGED, {
      ticket,
      actor,
      fromStatus: previousStatus,
      toStatus: ticket.status,
    });

    if (ticket.status === 'resolved') {
      await eventBus.dispatch(EVENT_TYPES.TICKET_RESOLVED, {
        ticket,
        actor,
      });
    }
  }

  return Ticket.findById(ticket._id)
    .populate('createdBy', 'name email role')
    .lean();
}

export async function deleteTicket(ticketId, actor) {
  assertValidObjectId(ticketId);

  const ticket = await Ticket.findById(ticketId);
  if (!ticket) {
    throw new ApiError(404, 'Ticket not found.');
  }

  assertTicketAccess(ticket, actor);

  if (actor.role !== 'admin' && ticket.status !== 'open') {
    throw new ApiError(400, 'Only open tickets can be deleted by the requester.');
  }

  await Promise.all([
    Comment.deleteMany({ ticketId: ticket._id }),
    ActivityLog.deleteMany({ ticketId: ticket._id }),
    Notification.deleteMany({ ticketId: ticket._id }),
    ticket.deleteOne(),
  ]);
}

export async function getTicketStats(user) {
  const matchStage = user.role === 'admin' ? {} : { createdBy: user._id };

  const [statusRows, priorityRows, total] = await Promise.all([
    Ticket.aggregate([
      { $match: matchStage },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Ticket.aggregate([
      { $match: matchStage },
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]),
    Ticket.countDocuments(matchStage),
  ]);

  const byStatus = { open: 0, in_progress: 0, resolved: 0, closed: 0 };
  for (const row of statusRows) {
    byStatus[row._id] = row.count;
  }

  const byPriority = { low: 0, medium: 0, high: 0, urgent: 0 };
  for (const row of priorityRows) {
    byPriority[row._id] = row.count;
  }

  return { total, byStatus, byPriority };
}

export async function getTicketActivity(ticketId, user) {
  assertValidObjectId(ticketId);

  const ticket = await Ticket.findById(ticketId).select('createdBy').lean();
  if (!ticket) {
    throw new ApiError(404, 'Ticket not found.');
  }

  assertTicketAccess(ticket, user);

  return ActivityLog.find({ ticketId })
    .populate('actorId', 'name email role')
    .sort({ createdAt: -1 })
    .lean();
}
