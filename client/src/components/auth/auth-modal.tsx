'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  Typography,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  IconButton,
  InputAdornment,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import { useAuth } from '@/src/contexts/auth-context';
import { useLazyQuery, useMutation } from '@apollo/client/react';
import { QUERY_CHECK_NICKNAME, CheckNicknameResponse, CheckNicknameVariables } from '@/src/graphql/requests/query.checkNickname';
import {
  MUTATION_REGISTER_NICKNAME,
  RegisterNicknameResponse,
  RegisterNicknameVariables,
} from '@/src/graphql/requests/mutation.registerNickname';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
}

type AuthStep = 'login' | 'signup' | 'confirm';

export default function AuthModal({ open, onClose }: AuthModalProps) {
  const { login, signup, confirmSignup, resendCode } = useAuth();
  const [step, setStep] = useState<AuthStep>('login');
  const [tab, setTab] = useState(0);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [confirmationCode, setConfirmationCode] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isNewSignup, setIsNewSignup] = useState(false);

  // Nickname availability state
  const [nicknameAvailable, setNicknameAvailable] = useState<boolean | null>(null);
  const [isCheckingNickname, setIsCheckingNickname] = useState(false);
  const [nicknameCheckError, setNicknameCheckError] = useState(false);

  const [checkNickname] = useLazyQuery<CheckNicknameResponse, CheckNicknameVariables>(QUERY_CHECK_NICKNAME, {
    fetchPolicy: 'network-only',
  });

  const [registerNickname] = useMutation<RegisterNicknameResponse, RegisterNicknameVariables>(MUTATION_REGISTER_NICKNAME);

  // Debounced nickname check
  useEffect(() => {
    const trimmedNickname = nickname.trim().toLowerCase();

    if (!trimmedNickname || trimmedNickname.length < 3 || trimmedNickname.length > 20) {
      setNicknameAvailable(null);
      setIsCheckingNickname(false);
      setNicknameCheckError(false);
      return;
    }

    setIsCheckingNickname(true);
    setNicknameAvailable(null);
    setNicknameCheckError(false);

    const timer = setTimeout(async () => {
      try {
        const result = await checkNickname({
          variables: {
            nickname: trimmedNickname,
          },
        });

        if (result.data?.isNicknameUnique !== undefined) {
          setNicknameAvailable(result.data.isNicknameUnique);
          setNicknameCheckError(false);
        } else if (result.error) {
          console.error('Error checking nickname:', result.error);
          setNicknameAvailable(null);
          setNicknameCheckError(true);
        } else {
          // No data and no error - unexpected state
          console.warn('Unexpected result state:', result);
          setNicknameCheckError(true);
        }
      } catch (err) {
        console.error('Exception checking nickname:', err);
        setNicknameAvailable(null);
        setNicknameCheckError(true);
      } finally {
        setIsCheckingNickname(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [nickname, checkNickname]);

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setConfirmationCode('');
    setFirstName('');
    setLastName('');
    setNickname('');
    setError('');
    setSuccess('');
    setNicknameAvailable(null);
    setIsCheckingNickname(false);
    setNicknameCheckError(false);
    setIsNewSignup(false);
  };

  const getNicknameHelperText = () => {
    if (nickname.length > 0 && nickname.length < 3) {
      return 'Nickname must be at least 3 characters';
    }
    if (nickname.length > 20) {
      return 'Nickname must be less than 20 characters';
    }
    if (nicknameCheckError) {
      return 'Could not verify nickname availability';
    }
    if (nicknameAvailable === false) {
      return 'This nickname is already taken';
    }
    if (nicknameAvailable === true) {
      return 'This nickname is available';
    }
    return 'Must be unique, lowercase (3-20 characters)';
  };

  const getNicknameEndAdornment = () => {
    if (!nickname.trim() || nickname.length < 3 || nickname.length > 20) {
      return undefined;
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
    if (nicknameCheckError) {
      return (
        <InputAdornment position="end">
          <CancelIcon color="warning" />
        </InputAdornment>
      );
    }
    return undefined;
  };

  const handleClose = () => {
    resetForm();
    setStep('login');
    setTab(0);
    onClose();
  };

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setTab(newValue);
    setStep(newValue === 0 ? 'login' : 'signup');
    setError('');
    setSuccess('');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await login(email, password);
      handleClose();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Login failed';
      if (errorMessage === 'CONFIRM_SIGN_UP_REQUIRED') {
        setStep('confirm');
        setError('Please confirm your email first');
      } else if (errorMessage.includes('UserNotConfirmedException')) {
        setStep('confirm');
        setError('Please confirm your email first');
      } else {
        setError(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    if (!firstName.trim() || !lastName.trim()) {
      setError('First name and last name are required');
      return;
    }

    // Validate nickname - required field
    if (!nickname.trim()) {
      setError('Nickname is required');
      return;
    }

    if (nickname.length < 3 || nickname.length > 20) {
      setError('Nickname must be between 3 and 20 characters');
      return;
    }

    if (nicknameAvailable === false) {
      setError('This nickname is already taken. Please choose a different one.');
      return;
    }

    if (isCheckingNickname) {
      setError('Please wait for nickname availability check');
      return;
    }

    // If nickname check failed due to API error, allow signup to proceed
    // The backend will do the final validation
    if (!nicknameCheckError && nicknameAvailable !== true) {
      setError('Please wait for nickname validation to complete');
      return;
    }

    setIsLoading(true);

    try {
      const result = await signup(email, password, {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        nickname: nickname.trim(),
      });
      if (!result.isSignUpComplete) {
        setStep('confirm');
        setSuccess('Please check your email for the confirmation code');
        setIsNewSignup(true);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Signup failed';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await confirmSignup(email, confirmationCode);

      // For new signups, auto-login and register nickname
      if (isNewSignup && password) {
        try {
          await login(email, password);
          // Register nickname after successful login
          const trimmedNickname = nickname.trim().toLowerCase();
          if (trimmedNickname) {
            await registerNickname({ variables: { nickname: trimmedNickname } });
          }
          handleClose();
          return;
        } catch (loginErr) {
          // If auto-login fails, fall back to manual login
          console.error('Auto-login after confirmation failed:', loginErr);
        }
      }

      setSuccess('Email confirmed! You can now log in.');
      setStep('login');
      setTab(0);
      setPassword('');
      setConfirmationCode('');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Confirmation failed';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    setError('');
    setIsLoading(true);

    try {
      await resendCode(email);
      setSuccess('Confirmation code resent to your email');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to resend code';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6">{step === 'confirm' ? 'Confirm Email' : 'Welcome'}</Typography>
        <IconButton onClick={handleClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent>
        {step !== 'confirm' && (
          <Tabs value={tab} onChange={handleTabChange} variant="fullWidth" sx={{ mb: 2 }}>
            <Tab label="Login" />
            <Tab label="Sign Up" />
          </Tabs>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}

        {step === 'login' && (
          <Box component="form" onSubmit={handleLogin}>
            <TextField
              fullWidth
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              margin="normal"
              required
              autoComplete="email"
            />
            <TextField
              fullWidth
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              margin="normal"
              required
              autoComplete="current-password"
            />
            <Button type="submit" fullWidth variant="contained" sx={{ mt: 2 }} disabled={isLoading}>
              {isLoading ? <CircularProgress size={24} /> : 'Login'}
            </Button>
          </Box>
        )}

        {step === 'signup' && (
          <Box component="form" onSubmit={handleSignup}>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <TextField
                fullWidth
                label="First Name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                margin="normal"
                required
                autoComplete="given-name"
              />
              <TextField
                fullWidth
                label="Last Name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                margin="normal"
                required
                autoComplete="family-name"
              />
            </Box>
            <TextField
              fullWidth
              label="Nickname"
              value={nickname}
              onChange={(e) => setNickname(e.target.value.toLowerCase())}
              margin="normal"
              autoComplete="nickname"
              required
              helperText={getNicknameHelperText()}
              error={(nickname.length > 0 && nickname.length < 3) || nickname.length > 20 || nicknameAvailable === false}
              slotProps={{
                htmlInput: {
                  maxLength: 20,
                },
                input: {
                  endAdornment: getNicknameEndAdornment(),
                },
              }}
            />
            <TextField
              fullWidth
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              margin="normal"
              required
              autoComplete="email"
            />
            <TextField
              fullWidth
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              margin="normal"
              required
              autoComplete="new-password"
              helperText="At least 8 characters"
            />
            <TextField
              fullWidth
              label="Confirm Password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              margin="normal"
              required
              autoComplete="new-password"
            />
            <Button type="submit" fullWidth variant="contained" sx={{ mt: 2 }} disabled={isLoading}>
              {isLoading ? <CircularProgress size={24} /> : 'Sign Up'}
            </Button>
          </Box>
        )}

        {step === 'confirm' && (
          <Box component="form" onSubmit={handleConfirm}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              We sent a confirmation code to <strong>{email}</strong>
            </Typography>
            <TextField
              fullWidth
              label="Confirmation Code"
              value={confirmationCode}
              onChange={(e) => setConfirmationCode(e.target.value)}
              margin="normal"
              required
              autoComplete="one-time-code"
            />
            <Button type="submit" fullWidth variant="contained" sx={{ mt: 2 }} disabled={isLoading}>
              {isLoading ? <CircularProgress size={24} /> : 'Confirm'}
            </Button>
            <Button fullWidth variant="text" sx={{ mt: 1 }} onClick={handleResendCode} disabled={isLoading}>
              Resend Code
            </Button>
            <Button
              fullWidth
              variant="text"
              sx={{ mt: 1 }}
              onClick={() => {
                setStep('login');
                setTab(0);
              }}
            >
              Back to Login
            </Button>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Typography variant="caption" color="text.secondary">
          {step === 'login'
            ? "Don't have an account? Switch to Sign Up"
            : step === 'signup'
              ? 'Already have an account? Switch to Login'
              : ''}
        </Typography>
      </DialogActions>
    </Dialog>
  );
}
