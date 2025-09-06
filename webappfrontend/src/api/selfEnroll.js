// src/api/selfEnroll.js
import api from './axios';

export const getMyCourses = async () => {
  const { data } = await api.get('/my/courses');
  return data; // { student, records:[{course, result, ...}] }
};

export const enrollSelf = async (course_code) => {
  const { data } = await api.post('/my/enroll', { course_code });
  return data;
};

export const unenrollSelf = async (course_code) => {
  const { data } = await api.delete(`/my/enroll/${course_code}`);
  return data;
};
