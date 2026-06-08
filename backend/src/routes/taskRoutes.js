import express from 'express';
import { body, param } from 'express-validator';
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from '../controllers/taskController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validationMiddleware.js';

const router = express.Router();

// Apply auth protection to all routes in this router
router.use(protect);

/**
 * @swagger
 * /api/v1/tasks:
 *   get:
 *     summary: Retrieve all tasks (Admin gets all, User gets own only)
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: A list of tasks
 *       401:
 *         description: Unauthorized
 *   post:
 *     summary: Create a new task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *             properties:
 *               title:
 *                 type: string
 *                 example: Learn Swagger
 *               description:
 *                 type: string
 *                 example: Implement Swagger docs in the Express backend
 *               status:
 *                 type: string
 *                 enum: [pending, in-progress, done]
 *                 example: pending
 *     responses:
 *       201:
 *         description: Task created successfully
 *       400:
 *         description: Validation error
 */
router
  .route('/')
  .get(getTasks)
  .post(
    [
      body('title').trim().notEmpty().withMessage('Task title is required'),
      body('description').optional().trim().isString(),
      body('status')
        .optional()
        .isIn(['pending', 'in-progress', 'done'])
        .withMessage('Status must be pending, in-progress, or done'),
      validateRequest,
    ],
    createTask
  );

/**
 * @swagger
 * /api/v1/tasks/{id}:
 *   put:
 *     summary: Update a task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The task ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: Updated Title
 *               description:
 *                 type: string
 *                 example: Updated Description
 *               status:
 *                 type: string
 *                 enum: [pending, in-progress, done]
 *                 example: in-progress
 *     responses:
 *       200:
 *         description: Task updated successfully
 *       403:
 *         description: Access forbidden (not owner/admin)
 *       404:
 *         description: Task not found
 *   delete:
 *     summary: Delete a task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The task ID
 *     responses:
 *       200:
 *         description: Task deleted successfully
 *       403:
 *         description: Access forbidden (not owner/admin)
 *       404:
 *         description: Task not found
 */
router
  .route('/:id')
  .put(
    [
      param('id').isMongoId().withMessage('Invalid task ID format'),
      body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
      body('description').optional().trim().isString(),
      body('status')
        .optional()
        .isIn(['pending', 'in-progress', 'done'])
        .withMessage('Status must be pending, in-progress, or done'),
      validateRequest,
    ],
    updateTask
  )
  .delete(
    [param('id').isMongoId().withMessage('Invalid task ID format'), validateRequest],
    deleteTask
  );

export default router;
