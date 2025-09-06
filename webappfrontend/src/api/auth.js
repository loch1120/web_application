import api from './axios';

// export async function login(email, password) {
//   try {
//     const { data } = await api.post('/auth/login', { email, password });
//     localStorage.setItem('token', data.token);
//     return data.user;
//   } catch (e) {
//     console.error('LOGIN ERROR:', e?.message, e?.response?.status, e?.response?.data);
//     throw e;
//   }

// }

export const login = (email, password, role) =>
  api.post('/auth/login', { email, password, role }).then(r => r.data);
