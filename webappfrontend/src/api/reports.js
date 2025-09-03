import api from './axios';


export const studentTranscript = (studentId) =>
  api.get(`/reports/student/${studentId}`).then(r => r.data);