import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import App from './App.jsx';
import theme from './theme';
import { NotifyProvider } from './ui/NotifyProvider.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <NotifyProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </NotifyProvider>
  </ThemeProvider>
);
