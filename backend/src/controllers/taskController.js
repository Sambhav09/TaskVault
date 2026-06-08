import Task from '../models/Task.js';

/**
 * @desc    Get all tasks
 * @route   GET /api/v1/tasks/
 * @access  Private
 */
export const getTasks = async (req, res, next) => {
  try {
    let tasks;

    // Admin sees all tasks with user information populated
    if (req.user.role === 'admin') {
      tasks = await Task.find({}).populate('user', 'name email');
    } else {
      // Standard user sees only their own tasks
      tasks = await Task.find({ user: req.user._id }).populate('user', 'name email');
    }

    res.json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new task
 * @route   POST /api/v1/tasks/
 * @access  Private
 */
export const createTask = async (req, res, next) => {
  const { title, description, status } = req.body;

  try {
    const task = await Task.create({
      title,
      description: description || '',
      status: status || 'pending',
      user: req.user._id,
    });

    // Populate user info for returning the created task
    const populatedTask = await Task.findById(task._id).populate('user', 'name email');

    res.status(201).json({
      success: true,
      task: populatedTask,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a task
 * @route   PUT /api/v1/tasks/:id
 * @access  Private (Owner or Admin only)
 */
export const updateTask = async (req, res, next) => {
  const { title, description, status } = req.body;
  const taskId = req.params.id;

  try {
    const task = await Task.findById(taskId);

    if (!task) {
      res.statusCode = 404;
      throw new Error('Task not found');
    }

    // Authorization: only the owner or an admin can update
    if (task.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.statusCode = 403;
      throw new Error('Not authorized to update this task');
    }

    // Update fields if provided
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;

    const updatedTask = await task.save();
    const populatedTask = await Task.findById(updatedTask._id).populate('user', 'name email');

    res.json({
      success: true,
      task: populatedTask,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a task
 * @route   DELETE /api/v1/tasks/:id
 * @access  Private (Owner or Admin only)
 */
export const deleteTask = async (req, res, next) => {
  const taskId = req.params.id;

  try {
    const task = await Task.findById(taskId);

    if (!task) {
      res.statusCode = 404;
      throw new Error('Task not found');
    }

    // Authorization: only the owner or an admin can delete
    if (task.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.statusCode = 403;
      throw new Error('Not authorized to delete this task');
    }

    await Task.findByIdAndDelete(taskId);

    res.json({
      success: true,
      message: 'Task successfully deleted',
      taskId: taskId,
    });
  } catch (error) {
    next(error);
  }
};
