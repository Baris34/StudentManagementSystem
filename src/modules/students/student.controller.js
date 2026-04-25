const studentService = require('./student.service');
const { parsePositiveInt } = require('../../utils/parse');

async function listStudents(req, res) {
  const students = studentService.listStudents();
  res.json({ success: true, data: students });
}

async function getStudent(req, res) {
  const student = studentService.getStudentById(parsePositiveInt(req.params.id, 'student id'));
  res.json({ success: true, data: student });
}

async function getStudentMe(req, res) {
  const student = studentService.getStudentByEmail(req.user.email);
  res.json({ success: true, data: student });
}

async function createStudent(req, res) {
  const student = studentService.createStudent(req.body);
  res.status(201).json({ success: true, data: student });
}

async function updateStudent(req, res) {
  const student = studentService.updateStudent(parsePositiveInt(req.params.id, 'student id'), req.body);
  res.json({ success: true, data: student });
}

async function deleteStudent(req, res) {
  studentService.deleteStudent(parsePositiveInt(req.params.id, 'student id'));
  res.status(204).send();
}

module.exports = {
  listStudents,
  getStudent,
  getStudentMe,
  createStudent,
  updateStudent,
  deleteStudent
};
