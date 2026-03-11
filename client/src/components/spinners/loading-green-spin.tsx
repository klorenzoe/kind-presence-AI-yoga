import { Box, CircularProgress, Grid, Typography } from '@mui/material';

interface LoadingGreenSpinProps {
  size?: string;
  center?: boolean;
  message?: string;
}

export default function LoadingGreenSpin(props: LoadingGreenSpinProps) {
  const { size = '5rem', message } = props;

  return (
    <Grid
      container
      sx={{
        minHeight: '85vh',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'column',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 3,
        }}
      >
        <CircularProgress 
          size={size} 
          sx={{
            color: 'primary.main',
            '& .MuiCircularProgress-circle': {
              strokeLinecap: 'round',
            },
          }}
        />
        {message && (
          <Typography 
            variant="body1" 
            color="text.secondary"
            sx={{ fontWeight: 300, letterSpacing: '0.02em' }}
          >
            {message}
          </Typography>
        )}
      </Box>
    </Grid>
  );
}
