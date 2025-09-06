import { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  Container, Paper, Box, Stack, Typography, TextField, Button, Alert,
  InputAdornment, IconButton, Divider, Avatar
} from '@mui/material';
import SchoolIcon from '@mui/icons-material/School';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import LoginIcon from '@mui/icons-material/Login';
import { login } from '../api/auth';

export default function LoginStudent() {
  const [email, setEmail] = useState('alice@example.com');   // demo default
  const [password, setPassword] = useState('password123');   // demo default
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setErr(''); setLoading(true);
    try {
      const { token, user } = await login(email.trim(), password, 'student');
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      navigate('/transcript', { replace: true }); // or '/transcript?me=1'
    } catch (ex) {
      const msg = ex?.response?.data?.message
        || Object.values(ex?.response?.data?.errors || {})?.[0]?.[0]
        || 'Login failed';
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
            <SchoolIcon />
          </Avatar>
          <Box textAlign="center">
            <Typography variant="h5" fontWeight={700}>Student Sign in</Typography>
            <Typography variant="body2" color="text.secondary">
              Use your student account to continue
            </Typography>
          </Box>

          <Box component="form" onSubmit={submit} noValidate sx={{ width: '100%' }}>
            <Stack spacing={2}>
              <TextField
                label="Email" fullWidth autoComplete="username"
                value={email} onChange={(e) => setEmail(e.target.value)}
              />
              <TextField
                label="Password" fullWidth
                type={showPw ? 'text' : 'password'}
                autoComplete="current-password"
                value={password} onChange={(e) => setPassword(e.target.value)}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPw(s => !s)} edge="end">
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
                {loading ? 'Signing in…' : 'Sign in'}
              </Button>
            </Stack>
          </Box>

          <Divider flexItem />

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            alignItems="center"
            justifyContent="center"
          >
            <Typography variant="body2" color="text.secondary">
              Are you an admin?
            </Typography>
            <Button component={RouterLink} to="/login-admin" size="small">
              Admin sign in
            </Button>
            <Typography variant="body2" color="text.secondary">•</Typography>
            <Button component={RouterLink} to="/sign-in" size="small" color="inherit">
              Choose a different role
            </Button>
          </Stack>
        </Stack>
      </Paper>
    </Container>
  );
}
