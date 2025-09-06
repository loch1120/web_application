// src/pages/LoginAdmin.jsx
import { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  Container, Paper, Box, Stack, Typography, TextField, Button, Alert,
  InputAdornment, IconButton, Divider, Avatar
} from '@mui/material';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import LoginIcon from '@mui/icons-material/Login';
import { login } from '../api/auth';

export default function LoginAdmin() {
  const [email, setEmail] = useState('admin@example.com');   // helpful defaults
  const [password, setPassword] = useState('password');
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setLoading(true);
    try {
      const { token, user } = await login(email.trim(), password, 'admin');
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      navigate('/courses', { replace: true });
    } catch (ex) {
      const msg =
        ex?.response?.data?.message ||
        Object.values(ex?.response?.data?.errors || {})?.[0]?.[0] ||
        'Login failed';
      setErr(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Paper variant="outlined" sx={{ p: { xs: 3, sm: 4 } }}>
        <Stack spacing={3} alignItems="center">
          <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56 }}>
            <AdminPanelSettingsIcon />
          </Avatar>
          <Box textAlign="center">
            <Typography variant="h5" fontWeight={700}>Admin Sign in</Typography>
            <Typography variant="body2" color="text.secondary">
              Use your administrator account to continue
            </Typography>
          </Box>

          <Box component="form" onSubmit={submit} noValidate sx={{ width: '100%' }}>
            <Stack spacing={2}>
              <TextField
                label="Email"
                fullWidth
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
              />

              <TextField
                label="Password"
                type={showPw ? 'text' : 'password'}
                fullWidth
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPw((s) => !s)}
                        edge="end"
                        aria-label="toggle password visibility"
                      >
                        {showPw ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              {err && <Alert severity="error">{err}</Alert>}

              <Button
                type="submit"
                variant="contained"
                size="large"
                startIcon={<LoginIcon />}
                disabled={loading}
              >
                {loading ? 'Signing in...' : 'Sign in'}
              </Button>
            </Stack>
          </Box>

          <Divider flexItem />

          {/* Links to student sign-in / role picker if you added them */}
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            alignItems="center"
            justifyContent="center"
          >
            <Typography variant="body2" color="text.secondary">
              Not an admin?
            </Typography>
            <Button component={RouterLink} to="/login-student" size="small">
              Student sign in
            </Button>
            <Typography variant="body2" color="text.secondary">•</Typography>
            <Button component={RouterLink} to="/sign-in" size="small" color="inherit">
              Choose role
            </Button>
          </Stack>
        </Stack>
      </Paper>
    </Container>
  );
}
