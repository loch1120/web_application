import { Container, Card, CardContent, Stack, Typography, Button } from '@mui/material';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import SchoolIcon from '@mui/icons-material/School';
import { useNavigate } from 'react-router-dom';

export default function ChooseRole() {
  const navigate = useNavigate();

  return (
    <Container maxWidth="sm" sx={{ py: 10 }}>
      <Card variant="outlined">
        <CardContent>
          <Stack spacing={3} alignItems="stretch">
            <Typography variant="h5" textAlign="center">Sign in as…</Typography>

            <Button
              size="large"
              variant="contained"
              startIcon={<AdminPanelSettingsIcon />}
              onClick={() => navigate('/login-admin')}
            >
              Admin
            </Button>

            <Button
              size="large"
              variant="outlined"
              startIcon={<SchoolIcon />}
              onClick={() => navigate('/login-student')}
            >
              Student
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </Container>
  );
}
