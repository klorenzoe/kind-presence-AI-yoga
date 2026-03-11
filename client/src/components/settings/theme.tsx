'use client';
import { createTheme } from '@mui/material/styles';

// Kind Presence - A yoga & mindfulness app
// Color palette inspired by nature, breath, and inner peace
// 
// Primary: Sage Forest - grounding, natural, peaceful
// Secondary: Warm Sand - earthy, calming, supportive  
// Accents: Soft lavender & rose - gentle, compassionate

const theme = createTheme({
  typography: {
    fontFamily: `'Rubik', sans-serif`,
    h1: {
      fontWeight: 300,
      letterSpacing: '-0.02em',
      lineHeight: 1.2,
    },
    h2: {
      fontWeight: 300,
      letterSpacing: '-0.01em',
      lineHeight: 1.3,
    },
    h3: {
      fontWeight: 400,
      letterSpacing: '0',
      lineHeight: 1.4,
    },
    h4: {
      fontWeight: 400,
      letterSpacing: '0.01em',
    },
    h5: {
      fontWeight: 500,
      letterSpacing: '0.01em',
    },
    h6: {
      fontWeight: 500,
      letterSpacing: '0.02em',
    },
    body1: {
      fontWeight: 400,
      lineHeight: 1.7,
      letterSpacing: '0.01em',
    },
    body2: {
      fontWeight: 400,
      lineHeight: 1.6,
      letterSpacing: '0.01em',
    },
    button: {
      fontWeight: 500,
      letterSpacing: '0.04em',
      textTransform: 'none' as const,
    },
    caption: {
      fontWeight: 400,
      letterSpacing: '0.03em',
      lineHeight: 1.5,
    },
  },
  shape: {
    borderRadius: 12,
  },
  palette: {
    mode: 'light',
    background: {
      // Soft sage mint - calming and grounded
      default: '#E8F0E8',
      // Warm cream with sage tint - harmonious with background
      paper: '#F5F8F3',
    },
    primary: {
      // Sage forest green - grounding and peaceful
      light: '#7BA17C',
      main: '#4A7C59',
      dark: '#2D5A3D',
      contrastText: '#FFFFFF',
    },
    secondary: {
      // Warm terracotta sand - earthy and calming
      light: '#E8D5C4',
      main: '#C9A882',
      dark: '#A68B5B',
      contrastText: '#2D3B2D',
    },
    error: {
      // Soft coral - gentle warning
      light: '#F5A9A9',
      main: '#E07A7A',
      dark: '#C45454',
    },
    warning: {
      // Warm amber - like candlelight
      light: '#FFE0B2',
      main: '#FFB74D',
      dark: '#F57C00',
    },
    info: {
      // Soft sky blue - like clear morning sky
      light: '#B3D9E6',
      main: '#64B5C6',
      dark: '#4A9AAF',
    },
    success: {
      // Fresh green - like new growth
      light: '#A8D5BA',
      main: '#66BB6A',
      dark: '#4CAF50',
    },
    text: {
      // Deep forest - easy on the eyes
      primary: '#2D3B2D',
      // Muted sage - softer secondary text
      secondary: '#5A6F5A',
      disabled: '#9CAF9C',
    },
    divider: 'rgba(74, 124, 89, 0.12)',
    action: {
      hover: 'rgba(74, 124, 89, 0.08)',
      selected: 'rgba(74, 124, 89, 0.14)',
      disabled: 'rgba(74, 124, 89, 0.26)',
      disabledBackground: 'rgba(74, 124, 89, 0.12)',
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 24,
          padding: '10px 24px',
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0 4px 12px rgba(74, 124, 89, 0.2)',
          },
        },
        contained: {
          '&:hover': {
            boxShadow: '0 6px 16px rgba(74, 124, 89, 0.25)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0 2px 12px rgba(45, 59, 45, 0.08)',
          border: '1px solid rgba(74, 124, 89, 0.12)',
          backgroundColor: '#F9FBF8',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
        elevation1: {
          boxShadow: '0 2px 8px rgba(45, 59, 45, 0.06)',
        },
        elevation2: {
          boxShadow: '0 4px 16px rgba(45, 59, 45, 0.08)',
        },
        elevation3: {
          boxShadow: '0 6px 24px rgba(45, 59, 45, 0.1)',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          fontWeight: 500,
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: '#7BA17C',
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: '#4A7C59',
              borderWidth: 2,
            },
          },
        },
      },
    },
    MuiModal: {
      styleOverrides: {
        root: {
          '& .MuiBackdrop-root': {
            backgroundColor: 'rgba(45, 59, 45, 0.4)',
            backdropFilter: 'blur(4px)',
          },
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: '#2D3B2D',
          borderRadius: 8,
          fontSize: '0.875rem',
          padding: '8px 12px',
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            backgroundColor: 'rgba(74, 124, 89, 0.1)',
          },
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          margin: '2px 8px',
          '&:hover': {
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
          },
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: '#3D5A4C',
          backgroundImage: 'linear-gradient(180deg, #4A7C59 0%, #2D5A3D 100%)',
        },
      },
    },
  },
});

export default theme;
