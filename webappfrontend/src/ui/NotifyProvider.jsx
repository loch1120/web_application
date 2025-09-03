import { createContext, useCallback, useContext, useState } from 'react';
import { Snackbar, Alert } from '@mui/material';

const Ctx = createContext(null);

export function NotifyProvider({ children }) {
  const [open, setOpen] = useState(false);
  const [opts, setOpts] = useState({ message: '', severity: 'info' });

  const notify = useCallback((message, severity = 'info') => {
    setOpts({ message, severity });
    setOpen(true);
  }, []);

  const value = {
    info: (m) => notify(m, 'info'),
    success: (m) => notify(m, 'success'),
    error: (m) => notify(m, 'error'),
    warn: (m) => notify(m, 'warning'),
  };

  return (
    <Ctx.Provider value={value}>
      {children}
      <Snackbar open={open} autoHideDuration={2600} onClose={() => setOpen(false)}>
        <Alert onClose={() => setOpen(false)} severity={opts.severity} variant="filled">
          {opts.message}
        </Alert>
      </Snackbar>
    </Ctx.Provider>
  );
}

export const useNotify = () => useContext(Ctx);
