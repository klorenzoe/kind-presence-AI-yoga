'use client';

import React, { useState } from 'react';
import { Button, Menu, MenuItem, Avatar, Typography, Box, Divider } from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import SettingsIcon from '@mui/icons-material/Settings';
import LogoutIcon from '@mui/icons-material/Logout';
import LoginIcon from '@mui/icons-material/Login';
import { useAuth } from '@/src/contexts/auth-context';
import AuthModal from './auth-modal';
import Link from 'next/link';

export default function UserMenu() {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    await logout();
    handleMenuClose();
  };

  const handleLoginClick = () => {
    setAuthModalOpen(true);
  };

  if (isLoading) {
    return null;
  }

  if (!isAuthenticated) {
    return (
      <>
        <Button
          variant="outlined"
          startIcon={<LoginIcon />}
          onClick={handleLoginClick}
          sx={{
            borderColor: 'primary.main',
            color: 'primary.main',
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            '&:hover': {
              borderColor: 'primary.dark',
              backgroundColor: 'rgba(255, 255, 255, 1)',
            },
          }}
        >
          Sign In
        </Button>
        <AuthModal open={authModalOpen} onClose={() => setAuthModalOpen(false)} />
      </>
    );
  }

  return (
    <>
      <Button
        onClick={handleMenuOpen}
        sx={{
          textTransform: 'none',
          color: '#4a7c59',
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          borderRadius: 2,
          px: 2,
          py: 0.5,
          '&:hover': {
            backgroundColor: 'rgba(255, 255, 255, 1)',
          },
        }}
      >
        <Avatar
          sx={{
            width: 28,
            height: 28,
            bgcolor: '#4a7c59',
            mr: 1,
            fontSize: '0.875rem',
          }}
        >
          {(user?.nickname || user?.email || 'U').charAt(0).toUpperCase()}
        </Avatar>
        <Typography variant="body2" noWrap sx={{ maxWidth: 120, fontWeight: 500 }}>
          {user?.nickname || user?.email || user?.username}
        </Typography>
      </Button>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        <Box sx={{ px: 2, py: 1 }}>
          <Typography variant="body2" fontWeight="bold">
            {user?.email}
          </Typography>
        </Box>
        <Divider />
        <MenuItem component={Link} href="/account" onClick={handleMenuClose}>
          <SettingsIcon fontSize="small" sx={{ mr: 1 }} />
          Account Settings
        </MenuItem>
        <MenuItem onClick={handleLogout}>
          <LogoutIcon fontSize="small" sx={{ mr: 1 }} />
          Sign Out
        </MenuItem>
      </Menu>

      <AuthModal open={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </>
  );
}
