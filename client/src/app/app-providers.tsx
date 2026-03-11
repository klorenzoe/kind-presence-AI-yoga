'use client';

import { ThemeProvider } from '@mui/material/styles';
import { Box } from '@mui/material';
import theme from '../components/settings/theme';
import SideMenu from '../components/side-menu';
import { Toaster } from 'sonner';
import { AuthProvider } from '../contexts/auth-context';
import UserMenu from '../components/auth/user-menu';
import RouteHandler from '../components/route-handler';

export default function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <ThemeProvider theme={theme}>
        <RouteHandler />
        <Box
          sx={{
            bgcolor: 'background.default',
            color: 'text.primary',
            minHeight: '100vh',
          }}
        >
          {/* Top right user menu */}
          <Box
            sx={{
              position: 'fixed',
              top: 16,
              right: 16,
              zIndex: 1100,
            }}
          >
            <UserMenu />
          </Box>
          <SideMenu />
          {children}
          <Toaster position="top-right" richColors closeButton duration={3500} />
        </Box>
      </ThemeProvider>
    </AuthProvider>
  );
}
