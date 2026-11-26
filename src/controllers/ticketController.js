import { asyncHandler } from '../utils/asyncHandler.js';
import * as ticketService from '../services/ticketService.js';

export const createTicket = asyncHandler(async (req, res) => {
  const ticket = await ticketService.createTicket(req.body, req.user);
  res.status(201).json({
    success: true,
    message: 'Support ticket created successfully.',
    data: { ticket },
  });
});

export const listTickets = asyncHandler(async (req, res) => {
  const result = await ticketService.listTickets(req.query, req.user);
  res.status(200).json({
    success: true,
    data: result,
  });
});

export const getStats = asyncHandler(async (req, res) => {
  const stats = await ticketService.getTicketStats(req.user);
  res.status(200).json({
    success: true,
    data: { stats },
  });
});

export const getTicketById = asyncHandler(async (req, res) => {
  const result = await ticketService.getTicketDetails(req.params.id, req.user);
  res.status(200).json({
    success: true,
    data: result,
  });
});

export const updateTicket = asyncHandler(async (req, res) => {
  const ticket = await ticketService.updateTicket(req.params.id, req.body, req.user);
  res.status(200).json({
    success: true,
    message: 'Ticket updated successfully.',
    data: { ticket },
  });
});

export const deleteTicket = asyncHandler(async (req, res) => {
  await ticketService.deleteTicket(req.params.id, req.user);
  res.status(200).json({
    success: true,
    message: 'Ticket deleted successfully.',
  });
});

export const getActivity = asyncHandler(async (req, res) => {
  const activityLogs = await ticketService.getTicketActivity(req.params.id, req.user);
  res.status(200).json({
    success: true,
    data: { activityLogs },
  });
});
