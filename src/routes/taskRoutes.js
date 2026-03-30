const express = require('express');
const { check, validationResult } = require('express-validator');
const { verifyToken } = require('../middlewares/authMiddleware');
const { getTasks, getTaskById, createTask, updateTask, deleteTask } = require('../controllers/taskController');

const router = express.Router();

// Middleware to check validation results
const runValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

router.route('/')
  .get(verifyToken, getTasks)
  .post(
    verifyToken,
    [
      check('title', 'Title is required').notEmpty().trim().escape(),
      check('title', 'Title cannot be more than 100 characters').isLength({ max: 100 }),
      check('description', 'Description cannot be more than 500 characters').optional().isLength({ max: 500 }).trim().escape(),
    ],
    runValidation,
    createTask
  );

router.route('/:id')
  .get(verifyToken, getTaskById)
  .put(
    verifyToken,
    [
      check('title', 'Title cannot be more than 100 characters').optional().isLength({ max: 100 }).trim().escape(),
      check('description', 'Description cannot be more than 500 characters').optional().isLength({ max: 500 }).trim().escape(),
      check('completed', 'Completed must be a boolean').optional().isBoolean(),
    ],
    runValidation,
    updateTask
  )
  .delete(verifyToken, deleteTask);

module.exports = router;
