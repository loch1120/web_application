// src/pages/LoginForm.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../api/auth';

export default function LoginForm({ expectedRole, title, successTo, children }) {
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault(); setErr('');
    try {
      const { token, user } = await login(email.trim(), pw, expectedRole);
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      navigate(typeof successTo === 'function' ? successTo(user) : successTo);
    } catch (e) {
      const msg = e?.response?.data?.message
        || Object.values(e?.response?.data?.errors || {})?.[0]?.[0]
        || 'Login failed';
      setErr(msg);
    }
  };

  return (
    <div style={{ maxWidth: 420, margin: '60px auto' }}>
      <h2 style={{ marginBottom: 16 }}>{title}</h2>
      <form onSubmit={submit}>
        <div style={{ marginBottom: 10 }}>
          <input style={{ width:'100%', padding:10 }} type="email" placeholder="Email"
                 value={email} onChange={e=>setEmail(e.target.value)} required />
        </div>
        <div style={{ marginBottom: 10 }}>
          <input style={{ width:'100%', padding:10 }} type="password" placeholder="Password"
                 value={pw} onChange={e=>setPw(e.target.value)} required />
        </div>
        <button style={{ padding:'10px 16px' }} type="submit">Sign in</button>
      </form>
      {err && <p style={{ color:'crimson', marginTop:12 }}>{err}</p>}

      {/* Footer slot */}
      {children}
    </div>
  );
}
