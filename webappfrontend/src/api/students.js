import api from './axios';

export const listStudents = (q='', page=1, perPage=20) =>
  api.get('/students', { params: { q, page, per_page: perPage } }).then(r => r.data);

export const createStudent = (student_reg_no, name, email) =>
  api.post('/students', { student_reg_no, name, email }).then(r => r.data);

// NEW:
export const updateStudent = (id, payload) =>
  api.put(`/students/${id}`, payload).then(r => r.data);

export const deleteStudent = (id) =>
  api.delete(`/students/${id}`).then(r => r.data);
