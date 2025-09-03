import api from './axios';

export const listCourses = (q='', page=1, perPage=10) =>
  api.get('/courses', { params: { q, page, per_page: perPage } }).then(r => r.data);

export const createCourse = (course_code, title, credits=3) =>
  api.post('/courses', { course_code, title, credits }).then(r => r.data);

// NEW:
export const updateCourse = (id, payload) =>
  api.put(`/courses/${id}`, payload).then(r => r.data);

export const deleteCourse = (id) =>
  api.delete(`/courses/${id}`).then(r => r.data);
