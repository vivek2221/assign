import { eventBus } from './eventBus.js';
import { EVENT_TYPES } from './eventTypes.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';

let handlersRegistered = false;

async function createAdminNotifications({ ticketId, eventType, message, excludeUserId }) {
  const admins = await User.find({ role: 'admin' }).select('_id').lean();
  const recipients = admins.filter(
    (admin) => !excludeUserId || admin._id.toString() !== excludeUserId.toString()
  );

  if (recipients.length === 0) return;

  await Notification.insertMany(
    recipients.map((admin) => ({
      recipientId: admin._id,
      ticketId,
      eventType,
      message,
    }))
  );
}

export function registerTicketEventHandlers() {
  if (handlersRegistered) return;
  handlersRegistered = true;

  eventBus.on(EVENT_TYPES.TICKET_CREATED, async ({ ticket, actor }) => {
    await ActivityLog.create({
      ticketId: ticket._id,
      actorId: actor._id,
      eventType: EVENT_TYPES.TICKET_CREATED,
      summary: `Ticket "${ticket.title}" created with ${ticket.priority} priority`,
      metadata: {
        category: ticket.category,
        priority: ticket.priority,
        status: ticket.status,
      },
    });

    await createAdminNotifications({
      ticketId: ticket._id,
      eventType: EVENT_TYPES.TICKET_CREATED,
      message: `New ticket "${ticket.title}" (${ticket.priority}) submitted by ${actor.name}`,
      excludeUserId: actor._id,
    });
  });

  eventBus.on(EVENT_TYPES.TICKET_UPDATED, async ({ ticket, actor, changes }) => {
    const changedKeys = Object.keys(changes);
    await ActivityLog.create({
      ticketId: ticket._id,
      actorId: actor._id,
      eventType: EVENT_TYPES.TICKET_UPDATED,
      summary: `${actor.name} updated ${changedKeys.join(', ')}`,
      metadata: { changes },
    });

    if (actor.role === 'admin' && ticket.createdBy.toString() !== actor._id.toString()) {
      await Notification.create({
        recipientId: ticket.createdBy,
        ticketId: ticket._id,
        eventType: EVENT_TYPES.TICKET_UPDATED,
        message: `Admin ${actor.name} updated details on your ticket "${ticket.title}"`,
      });
    }
  });

  eventBus.on(EVENT_TYPES.STATUS_CHANGED, async ({ ticket, actor, fromStatus, toStatus }) => {
    await ActivityLog.create({
      ticketId: ticket._id,
      actorId: actor._id,
      eventType: EVENT_TYPES.STATUS_CHANGED,
      summary: `Status changed from "${fromStatus}" to "${toStatus}" by ${actor.name}`,
      metadata: { fromStatus, toStatus },
    });

    if (ticket.createdBy.toString() !== actor._id.toString()) {
      await Notification.create({
        recipientId: ticket.createdBy,
        ticketId: ticket._id,
        eventType: EVENT_TYPES.STATUS_CHANGED,
        message: `Ticket "${ticket.title}" status changed from ${fromStatus} to ${toStatus}`,
      });
    }
  });

  eventBus.on(EVENT_TYPES.TICKET_RESOLVED, async ({ ticket, actor }) => {
    await ActivityLog.create({
      ticketId: ticket._id,
      actorId: actor._id,
      eventType: EVENT_TYPES.TICKET_RESOLVED,
      summary: `Ticket marked as resolved by ${actor.name}`,
      metadata: { resolvedAt: ticket.resolvedAt || new Date() },
    });

    if (ticket.createdBy.toString() !== actor._id.toString()) {
      await Notification.create({
        recipientId: ticket.createdBy,
        ticketId: ticket._id,
        eventType: EVENT_TYPES.TICKET_RESOLVED,
        message: `Your ticket "${ticket.title}" has been resolved`,
      });
    }
  });

  eventBus.on(EVENT_TYPES.COMMENT_ADDED, async ({ ticket, actor, comment }) => {
    await ActivityLog.create({
      ticketId: ticket._id,
      actorId: actor._id,
      eventType: EVENT_TYPES.COMMENT_ADDED,
      summary: `${actor.name} (${actor.role}) added a comment`,
      metadata: { commentId: comment._id },
    });

    if (actor.role === 'admin') {
      if (ticket.createdBy.toString() !== actor._id.toString()) {
        await Notification.create({
          recipientId: ticket.createdBy,
          ticketId: ticket._id,
          eventType: EVENT_TYPES.COMMENT_ADDED,
          message: `Support admin ${actor.name} replied to "${ticket.title}"`,
        });
      }
    } else {
      await createAdminNotifications({
        ticketId: ticket._id,
        eventType: EVENT_TYPES.COMMENT_ADDED,
        message: `${actor.name} commented on ticket "${ticket.title}"`,
        excludeUserId: actor._id,
      });
    }
  });
}
