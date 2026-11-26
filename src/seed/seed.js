import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Ticket } from '../models/Ticket.js';
import { Comment } from '../models/Comment.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { Notification } from '../models/Notification.js';
import { EVENT_TYPES } from '../events/eventTypes.js';

async function seed() {
  await connectDB();

  await Promise.all([
    Notification.deleteMany({}),
    ActivityLog.deleteMany({}),
    Comment.deleteMany({}),
    Ticket.deleteMany({}),
    User.deleteMany({}),
  ]);

  const [adminPasswordHash, userPasswordHash] = await Promise.all([
    bcrypt.hash('Admin@123', 10),
    bcrypt.hash('User@123', 10),
  ]);

  const [admin, alice, bob] = await User.create([
    {
      name: 'Support Admin',
      email: 'admin@helpdesk.local',
      passwordHash: adminPasswordHash,
      role: 'admin',
    },
    {
      name: 'Alice Johnson',
      email: 'alice@helpdesk.local',
      passwordHash: userPasswordHash,
      role: 'user',
    },
    {
      name: 'Bob Patel',
      email: 'bob@helpdesk.local',
      passwordHash: userPasswordHash,
      role: 'user',
    },
  ]);

  const [t1, t2, t3] = await Ticket.create([
    {
      title: 'Cannot sign in after password reset',
      description: 'After resetting my password, the login page rejects my new credentials.',
      category: 'account',
      priority: 'high',
      status: 'in_progress',
      createdBy: alice._id,
    },
    {
      title: 'Invoice PDF download returns blank page',
      description: 'Clicking Download PDF on the March billing statement opens an empty tab.',
      category: 'billing',
      priority: 'medium',
      status: 'open',
      createdBy: bob._id,
    },
    {
      title: 'Export CSV button misaligned on mobile',
      description: 'On smaller viewports, the CSV export button overlaps the filter bar.',
      category: 'bug',
      priority: 'low',
      status: 'resolved',
      createdBy: alice._id,
      resolvedAt: new Date(),
    },
  ]);

  const comment1 = await Comment.create({
    ticketId: t1._id,
    authorId: admin._id,
    body: 'We are checking the auth token cache for your account and will update shortly.',
  });

  await ActivityLog.create([
    {
      ticketId: t1._id,
      actorId: alice._id,
      eventType: EVENT_TYPES.TICKET_CREATED,
      summary: `Ticket "${t1.title}" created with high priority`,
    },
    {
      ticketId: t1._id,
      actorId: admin._id,
      eventType: EVENT_TYPES.STATUS_CHANGED,
      summary: `Status changed from "open" to "in_progress" by ${admin.name}`,
      metadata: { fromStatus: 'open', toStatus: 'in_progress' },
    },
    {
      ticketId: t1._id,
      actorId: admin._id,
      eventType: EVENT_TYPES.COMMENT_ADDED,
      summary: `${admin.name} (admin) added a comment`,
      metadata: { commentId: comment1._id },
    },
    {
      ticketId: t2._id,
      actorId: bob._id,
      eventType: EVENT_TYPES.TICKET_CREATED,
      summary: `Ticket "${t2.title}" created with medium priority`,
    },
    {
      ticketId: t3._id,
      actorId: alice._id,
      eventType: EVENT_TYPES.TICKET_CREATED,
      summary: `Ticket "${t3.title}" created with low priority`,
    },
    {
      ticketId: t3._id,
      actorId: admin._id,
      eventType: EVENT_TYPES.TICKET_RESOLVED,
      summary: `Ticket marked as resolved by ${admin.name}`,
    },
  ]);

  await Notification.create([
    {
      recipientId: alice._id,
      ticketId: t1._id,
      eventType: EVENT_TYPES.COMMENT_ADDED,
      message: `Support admin ${admin.name} replied to "${t1.title}"`,
    },
    {
      recipientId: admin._id,
      ticketId: t2._id,
      eventType: EVENT_TYPES.TICKET_CREATED,
      message: `New ticket "${t2.title}" (medium) submitted by ${bob.name}`,
    },
  ]);

  console.log('Database seeded successfully:');
  console.log('  Admin -> admin@helpdesk.local / Admin@123');
  console.log('  User1 -> alice@helpdesk.local / User@123');
  console.log('  User2 -> bob@helpdesk.local / User@123');

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
