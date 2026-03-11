import { Grid, Typography } from '@mui/material';

interface AlignedKeyValueProps {
  label: string;
  children: React.ReactNode;
}

export default function AlignedKeyValue(props: AlignedKeyValueProps) {
  const { label, children } = props;
  return (
    <Grid container>
      <Grid size={12}>
        <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold' }}>
          {`${label}:`}
        </Typography>
      </Grid>
      <Grid container size={12} spacing={0.2}>
        {children}
      </Grid>
    </Grid>
  );
}
