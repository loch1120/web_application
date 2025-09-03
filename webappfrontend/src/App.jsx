import { useState } from 'react';
import { Routes, Route, NavLink, Navigate, Outlet } from 'react-router-dom';
import {
  AppBar, Toolbar, Button, Container, Box, Stack, Typography,
  Card, CardContent, TextField, Alert
} from '@mui/material';
import LoginIcon from '@mui/icons-material/Login';

import Course from './course.jsx';
import Students from './pages/Students.jsx';
import Enroll from './pages/Enroll.jsx';
import Transcript from './pages/Transcript.jsx';
import { login } from './api/auth';

function AuthWall({ children }) {
  return localStorage.getItem('token') ? children : <Navigate to="/login" replace />;
}

function NavButton({ to, children }) {
  return (
    <Button
      component={NavLink}
      to={to}
      sx={{
        color: 'text.primary',
        '&.active': { color: 'primary.main', backgroundColor: 'action.hover' }
      }}
    >
      {children}
    </Button>
  );
}

function Layout(){
  const logout = () => { localStorage.removeItem('token'); location.href='/login'; };
  return (
    <>
      <AppBar position="sticky" color="default" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Toolbar sx={{ gap: 1 }}>
          <NavButton to="/courses">Courses</NavButton>
          <NavButton to="/students">Students</NavButton>
          <NavButton to="/enroll">Enroll</NavButton>
          <NavButton to="/transcript">Transcript</NavButton>
          <Box sx={{ flex: 1 }} />
          <Button variant="outlined" onClick={logout}>Logout</Button>
        </Toolbar>
      </AppBar>
      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Outlet />
      </Container>
    </>
  );
}

function LoginPage(){
  const [email,setEmail] = useState('admin@example.com');
  const [password,setPassword] = useState('password');
  const [err,setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault(); setErr('');
    try { await login(email, password); location.href = '/'; }
    catch (ex) { setErr(ex?.response?.data?.message || 'Login failed'); }
  };

  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Card variant="outlined">
        <CardContent>
          <Stack spacing={2}>
            <Stack direction="row" spacing={1} alignItems="center">
              <LoginIcon color="primary" />
              <Typography variant="h5">Sign in</Typography>
            </Stack>
            <Box component="form" onSubmit={submit}>
              <Stack spacing={2}>
                <TextField label="Email" value={email} onChange={e=>setEmail(e.target.value)} fullWidth />
                <TextField label="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} fullWidth />
                <Button type="submit" variant="contained">Sign in</Button>
              </Stack>
            </Box>
            {err && <Alert severity="error">{err}</Alert>}
          </Stack>
        </CardContent>
      </Card>
    </Container>
  );
}

export default function App(){
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<AuthWall><Layout /></AuthWall>}>
        <Route index element={<Navigate to="courses" />} />
        <Route path="courses" element={<Course />} />
        <Route path="students" element={<Students />} />
        <Route path="enroll" element={<Enroll />} />
        <Route path="transcript" element={<Transcript />} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
