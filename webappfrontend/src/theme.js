import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: [
      'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial'
    ].join(','),
  },
  palette: {
    primary: { main: '#1e88e5' },      // friendly blue
    secondary: { main: '#6b7280' },    // muted gray
  },
  components: {
    MuiButton: { defaultProps: { variant: 'contained' } },
    MuiTextField: { defaultProps: { size: 'medium' } },
    MuiCard: { defaultProps: { variant: 'outlined' } },
  },
});

export default theme;
