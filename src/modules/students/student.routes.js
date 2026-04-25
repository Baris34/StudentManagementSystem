const express = require('express');
const asyncHandler = require('../../utils/asyncHandler');
const { requireRole } = require('../../middleware/auth');
const controller = require('./student.controller');

const router = express.Router();

router.get('/', asyncHandler(controller.listStudents));
router.get('/me', asyncHandler(controller.getStudentMe));
router.get('/:id', asyncHandler(controller.getStudent));
router.post('/', requireRole('admin', 'teacher'), asyncHandler(controller.createStudent));
router.put('/:id', requireRole('admin', 'teacher'), asyncHandler(controller.updateStudent));
router.delete('/:id', requireRole('admin'), asyncHandler(controller.deleteStudent));

module.exports = router;
