import api from './axios';


export const saveResult = (enrollment_id, marks, grade) =>
  api.post('/results', { enrollment_id, marks, grade })
     .then(r => r.data);