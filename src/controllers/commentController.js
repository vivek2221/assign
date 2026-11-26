import { asyncHandler } from '../utils/asyncHandler.js';
import * as commentService from '../services/commentService.js';

export const addComment = asyncHandler(async (req, res) => {
  const comment = await commentService.addComment(req.params.id, req.body, req.user);
  res.status(201).json({
    success: true,
    message: 'Comment added successfully.',
    data: { comment },
  });
});
