import { Routes, Route, NavLink, Navigate, Outlet } from 'react-router-dom';
import { AppBar, Toolbar, Button, Container, Box } from '@mui/material';

import Course from './course.jsx';
import Students from './pages/Students.jsx';
import Enroll from './pages/Enroll.jsx';
import Transcript from './pages/Transcript.jsx';
import MyCourses from './pages/MyCourses.jsx';
import LoginAdmin from './pages/LoginAdmin.jsx';
import LoginStudent from './pages/LoginStudent.jsx';
import ChooseRole from './pages/ChooseRole.jsx';

// ---------- helpers ----------
function getUser() {
  try { return JSON.parse(localStorage.getItem('user') || 'null'); }
  catch { return null; }
}

// Guard: if no token, send to the role picker
function AuthWall() {
  return localStorage.getItem('token') ? <Outlet /> : <Navigate to="/sign-in" replace />;
}

// Redirect "/" to an appropriate landing per role
function HomeRedirect() {
  const user = getUser();
  const to = user?.role === 'student' ? '/transcript' : '/courses';
  return <Navigate to={to} replace />;
}

function NavButton({ to, children }) {
  return (
    <Button
      component={NavLink}
      to={to}
      sx={{ color: 'text.primary', '&.active': { color: 'primary.main', backgroundColor: 'action.hover' } }}
    >
      {children}
    </Button>
  );
}

function Layout() {
  const user = getUser();
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.assign('/sign-in');
  };

  return (
    <>
      <AppBar position="sticky" color="default" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Toolbar sx={{ gap: 1 }}>
          {/* Admin menu */}
          {user?.role === 'admin' && (
            <>
              <NavButton to="/courses">Courses</NavButton>
              <NavButton to="/students">Students</NavButton>
              <NavButton to="/enroll">Enroll</NavButton>
              <NavButton to="/transcript">Transcript</NavButton>
            </>
          )}
          {/* Student menu */}
          {user?.role === 'student' && (
            <>
              <NavButton to="/courses">Courses</NavButton>
              <NavButton to="/transcript">My Transcript</NavButton>
              <NavButton to="/my-courses">My Courses</NavButton>
            </>
          )}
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

export default function App() {
  return (
    <Routes>
      {/* Role selection (public) */}
      <Route path="/sign-in" element={<ChooseRole />} />

      {/* Two distinct login pages (public) */}
      <Route path="/login-admin" element={<LoginAdmin />} />
      <Route path="/login-student" element={<LoginStudent />} />

      {/* Protected app */}
      <Route element={<AuthWall />}>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomeRedirect />} />
          <Route path="courses" element={<Course />} />
          <Route path="students" element={<Students />} />
          <Route path="enroll" element={<Enroll />} />
          <Route path="transcript" element={<Transcript />} />
          <Route path="my-courses" element={<MyCourses />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/sign-in" />} />
    </Routes>
  );
}
