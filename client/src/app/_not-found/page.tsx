import { Box, Typography, Button } from '@mui/material';
import Link from 'next/link';

export default function NotFound() {
  return (
    <Box
      sx={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        textAlign: 'center',
      }}
    >
      <Typography variant="h2" fontWeight="bold" color="primary">
        404
      </Typography>
      <Typography variant="h5">Page was not found</Typography>
      <Typography variant="body1" sx={{ maxWidth: 400 }}>
        Routine was removed or not exist.
      </Typography>

      <Button component={Link} href="/" variant="contained" color="primary" sx={{ mt: 2 }}>
        Return to home
      </Button>
    </Box>
  );
}
