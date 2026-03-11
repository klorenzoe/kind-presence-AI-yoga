'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Divider,
  Avatar,
  InputAdornment,
  IconButton,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import SaveIcon from '@mui/icons-material/Save';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useAuth } from '@/src/contexts/auth-context';
import RequireAuth from '@/src/components/auth/require-auth';
import { useLazyQuery, useMutation } from '@apollo/client/react';
import { QUERY_CHECK_NICKNAME, CheckNicknameResponse, CheckNicknameVariables } from '@/src/graphql/requests/query.checkNickname';
import {
  MUTATION_UPDATE_OWNER_NICKNAME,
  UpdateOwnerNicknameResponse,
  UpdateOwnerNicknameVariables,
} from '@/src/graphql/requests/mutation.updateOwnerNickname';
import Link from 'next/link';

function AccountContent() {
  const { user, updateUserAttributes, refreshUser } = useAuth();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [nickname, setNickname] = useState('');
  const [originalNickname, setOriginalNickname] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [nicknameAvailable, setNicknameAvailable] = useState<boolean | null>(null);
  const [isCheckingNickname, setIsCheckingNickname] = useState(false);

  const [checkNickname, { data: nicknameData, loading: nicknameLoading }] = useLazyQuery<CheckNicknameResponse, CheckNicknameVariables>(
    QUERY_CHECK_NICKNAME,
    {
      fetchPolicy: 'network-only',
    }
  );

  const [updateOwnerNickname] = useMutation<UpdateOwnerNicknameResponse, UpdateOwnerNicknameVariables>(MUTATION_UPDATE_OWNER_NICKNAME);

  // Update nickname availability when query completes
  useEffect(() => {
    if (nicknameData !== undefined) {
      setNicknameAvailable(nicknameData.isNicknameUnique);
      setIsCheckingNickname(false);
    }
  }, [nicknameData]);

  useEffect(() => {
    if (!nicknameLoading && isCheckingNickname && !nicknameData) {
      setIsCheckingNickname(false);
    }
  }, [nicknameLoading, isCheckingNickname, nicknameData]);

  // Load user data on mount
  useEffect(() => {
    if (user) {
      setFirstName(user.firstName || '');
      setLastName(user.lastName || '');
      setNickname(user.nickname || '');
      setOriginalNickname(user.nickname || '');
    }
  }, [user]);

  // Debounced nickname check
  useEffect(() => {
    if (!nickname.trim() || nickname === originalNickname) {
      setNicknameAvailable(null);
      setIsCheckingNickname(false);
      return;
    }

    // Validate nickname format
    if (nickname.length < 3 || nickname.length > 20) {
      setNicknameAvailable(null);
      return;
    }

    setIsCheckingNickname(true);
    const timer = setTimeout(() => {
      checkNickname({
        variables: {
          nickname: nickname.trim(),
        },
      });
    }, 500);

    return () => clearTimeout(timer);
  }, [nickname, originalNickname, checkNickname]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError('');
      setSuccess('');

      // Validation
      if (!firstName.trim() || !lastName.trim()) {
        setError('First name and last name are required');
        return;
      }

      if (!nickname.trim()) {
        setError('Nickname is required');
        return;
      }

      if (nickname.length < 3 || nickname.length > 20) {
        setError('Nickname must be between 3 and 20 characters');
        return;
      }

      // Check if nickname changed and is not available
      if (nickname !== originalNickname && nicknameAvailable === false) {
        setError('This nickname is already taken');
        return;
      }

      // If nickname changed and we haven't checked availability yet
      if (nickname !== originalNickname && nicknameAvailable === null && !isCheckingNickname) {
        setError('Please wait for nickname availability check');
        return;
      }

      setIsLoading(true);

      try {
        const nicknameChanged = nickname.trim() !== originalNickname;

        await updateUserAttributes({
          given_name: firstName.trim(),
          family_name: lastName.trim(),
          nickname: nickname.trim(),
        });

        // If nickname changed, update owner_id in all user's routines
        if (nicknameChanged && originalNickname) {
          try {
            await updateOwnerNickname({
              variables: {
                input: {
                  oldNickname: originalNickname,
                  newNickname: nickname.trim(),
                },
              },
            });
          } catch (routineErr) {
            // Log but don't fail the entire operation if routine update fails
            console.warn('Failed to update routines with new nickname:', routineErr);
          }
        }

        await refreshUser();
        setOriginalNickname(nickname.trim());
        setNicknameAvailable(null);
        setSuccess('Profile updated successfully!');
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to update profile';
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    },
    [
      firstName,
      lastName,
      nickname,
      originalNickname,
      nicknameAvailable,
      isCheckingNickname,
      updateUserAttributes,
      refreshUser,
      updateOwnerNickname,
    ]
  );

  const getNicknameEndAdornment = () => {
    if (nickname === originalNickname || !nickname.trim()) {
      return null;
    }

    if (isCheckingNickname) {
      return (
        <InputAdornment position="end">
          <CircularProgress size={20} />
        </InputAdornment>
      );
    }

    if (nicknameAvailable === true) {
      return (
        <InputAdornment position="end">
          <CheckCircleIcon color="success" />
        </InputAdornment>
      );
    }

    if (nicknameAvailable === false) {
      return (
        <InputAdornment position="end">
          <CancelIcon color="error" />
        </InputAdornment>
      );
    }

    return null;
  };

  const getNicknameHelperText = () => {
    if (nickname.length > 0 && nickname.length < 3) {
      return 'Nickname must be at least 3 characters';
    }
    if (nickname.length > 20) {
      return 'Nickname must be less than 20 characters';
    }
    if (nickname !== originalNickname && nicknameAvailable === false) {
      return 'This nickname is already taken';
    }
    if (nickname !== originalNickname && nicknameAvailable === true) {
      return 'This nickname is available';
    }
    return 'Your public display name (3-20 lowercase characters, must be unique)';
  };

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <Box sx={{ mb: 3 }}>
        <IconButton component={Link} href="/" sx={{ mr: 1 }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4" component="span" fontWeight="bold">
          Account Settings
        </Typography>
      </Box>

      <Paper elevation={3} sx={{ p: 4, borderRadius: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
          <Avatar
            sx={{
              width: 80,
              height: 80,
              bgcolor: 'primary.main',
              fontSize: '2rem',
              mr: 3,
            }}
          >
            {(nickname || user?.email || 'U').charAt(0).toUpperCase()}
          </Avatar>
          <Box>
            <Typography variant="h6">{nickname || 'Set your nickname'}</Typography>
            <Typography variant="body2" color="text.secondary">
              {user?.email}
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ mb: 3 }} />

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 3 }}>
            {success}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
            Personal Information
          </Typography>

          <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
            <TextField
              fullWidth
              label="First Name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
              autoComplete="given-name"
            />
            <TextField
              fullWidth
              label="Last Name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              required
              autoComplete="family-name"
            />
          </Box>

          <TextField
            fullWidth
            label="Nickname"
            value={nickname}
            disabled
            autoComplete="nickname"
            helperText="Nickname cannot be changed"
            sx={{ mb: 3 }}
          />

          <TextField fullWidth label="Email" value={user?.email || ''} disabled helperText="Email cannot be changed" sx={{ mb: 4 }} />

          <Button
            type="submit"
            variant="contained"
            size="large"
            fullWidth
            disabled={isLoading}
            startIcon={isLoading ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
          >
            {isLoading ? 'Saving...' : 'Save Changes'}
          </Button>
        </Box>
      </Paper>
    </Container>
  );
}

export default function AccountPage() {
  return (
    <RequireAuth>
      <AccountContent />
    </RequireAuth>
  );
}
