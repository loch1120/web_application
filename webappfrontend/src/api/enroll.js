import api from './axios';


export const enroll = (student_reg_no, course_code) =>
  api.post('/enroll', { student_reg_no, course_code })
     .then(r => r.data);