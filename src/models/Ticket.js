import mongoose from 'mongoose';

export const TICKET_CATEGORIES = Object.freeze([
  'bug',
  'account',
  'billing',
  'feature_request',
  'technical',
  'other',
]);

export const TICKET_PRIORITIES = Object.freeze([
  'low',
  'medium',
  'high',
  'urgent',
]);

export const TICKET_STATUSES = Object.freeze([
  'open',
  'in_progress',
  'resolved',
  'closed',
]);

const ticketSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 150,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 5000,
    },
    category: {
      type: String,
      enum: TICKET_CATEGORIES,
      default: 'technical',
    },
    priority: {
      type: String,
      enum: TICKET_PRIORITIES,
      default: 'medium',
      index: true,
    },
    status: {
      type: String,
      enum: TICKET_STATUSES,
      default: 'open',
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

ticketSchema.index({ status: 1, priority: 1, createdAt: -1 });
ticketSchema.index({ createdBy: 1, createdAt: -1 });

export const Ticket = mongoose.model('Ticket', ticketSchema);
