const Task = require('../models/Task');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

// @desc    Get all tasks for user
// @route   GET /tasks
// @access  Private
exports.getTasks = catchAsync(async (req, res, next) => {
  const tasks = await Task.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({ status: 'success', data: { tasks } });
});

// @desc    Get single task
// @route   GET /tasks/:id
// @access  Private
exports.getTaskById = catchAsync(async (req, res, next) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    return next(new AppError('Task not found', 404));
  }
  // Check if task belongs to user
  if (task.user.toString() !== req.user._id.toString()) {
    return next(new AppError('Not authorized to access this task', 403));
  }
  
  res.status(200).json({ status: 'success', data: { task } });
});

// @desc    Create a task
// @route   POST /tasks
// @access  Private
exports.createTask = catchAsync(async (req, res, next) => {
  const { title, description } = req.body;

  const task = await Task.create({
    user: req.user._id,
    title,
    description,
  });

  res.status(201).json({ status: 'success', data: { task } });
});

// @desc    Update a task
// @route   PUT /tasks/:id
// @access  Private
exports.updateTask = catchAsync(async (req, res, next) => {
  const { title, description, completed } = req.body;

  const task = await Task.findById(req.params.id);

  if (!task) {
    return next(new AppError('Task not found', 404));
  }
  
  if (task.user.toString() !== req.user._id.toString()) {
    return next(new AppError('Not authorized to update this task', 403));
  }

  task.title = title || task.title;
  task.description = description !== undefined ? description : task.description;
  task.completed = completed !== undefined ? completed : task.completed;

  const updatedTask = await task.save();
  res.status(200).json({ status: 'success', data: { task: updatedTask } });
});

// @desc    Delete a task
// @route   DELETE /tasks/:id
// @access  Private
exports.deleteTask = catchAsync(async (req, res, next) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    return next(new AppError('Task not found', 404));
  }

  if (task.user.toString() !== req.user._id.toString()) {
    return next(new AppError('Not authorized to delete this task', 403));
  }

  await task.deleteOne();
  res.status(204).json({ status: 'success', data: null });
});
