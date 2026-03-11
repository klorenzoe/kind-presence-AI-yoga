'use client';
import { Box, Dialog, DialogContent, Grid, Typography, IconButton, CircularProgress } from '@mui/material';
import { useQuery } from '@apollo/client/react';
import { ColoredChip } from '@/src/components/colored-chip';
import { QUERY_POSE } from '@/src/graphql/requests';
import CloseIcon from '@mui/icons-material/Close';

interface PoseDetailModalProps {
  slug: string | null;
  open: boolean;
  onClose: () => void;
}

function DetailRow({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;

  return (
    <Grid container spacing={1} sx={{ mt: 1 }}>
      <Grid size={{ xs: 12, sm: 3 }}>
        <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold', textAlign: { xs: 'left', sm: 'right' } }}>
          {label}:
        </Typography>
      </Grid>
      <Grid size={{ xs: 12, sm: 9 }}>
        <Typography variant="body2">{value}</Typography>
      </Grid>
    </Grid>
  );
}

export default function PoseDetailModal({ slug, open, onClose }: Readonly<PoseDetailModalProps>) {
  const { data, loading, error } = useQuery(QUERY_POSE, {
    variables: {
      slug: slug ?? '',
    },
    skip: !slug || !open,
    fetchPolicy: 'cache-and-network',
    nextFetchPolicy: 'cache-first',
  });

  const pose = data?.pose;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 4,
          backgroundColor: 'rgba(255,255,255,0.95)',
          maxHeight: '90vh',
        },
      }}
    >
      <IconButton
        onClick={onClose}
        sx={{
          position: 'absolute',
          right: 8,
          top: 8,
          color: 'grey.500',
          zIndex: 1,
          '&:hover': {
            backgroundColor: 'rgba(0,0,0,0.04)',
          },
        }}
      >
        <CloseIcon />
      </IconButton>

      <DialogContent sx={{ p: 4 }}>
        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 300 }}>
            <CircularProgress color="primary" />
          </Box>
        )}

        {error && (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 300 }}>
            <Typography color="error">Error loading pose details</Typography>
          </Box>
        )}

        {pose && (
          <>
            {/* Header */}
            <Typography
              variant="h4"
              color="primary.main"
              sx={{
                fontWeight: 400,
                letterSpacing: '-0.01em',
                mb: 3,
                pr: 4,
              }}
            >
              {pose.englishName}
            </Typography>

            <Grid container spacing={4} alignItems="flex-start">
              {/* Image Section */}
              <Grid size={{ xs: 12, md: 5 }}>
                <Box
                  sx={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: 3,
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    p: 3,
                    minHeight: 300,
                  }}
                >
                  <Box
                    component="img"
                    src={pose.images[0]?.imageUrl}
                    alt={pose.englishName ?? 'pose image'}
                    sx={{
                      width: '100%',
                      height: 'auto',
                      maxHeight: 400,
                      objectFit: 'contain',
                    }}
                  />
                </Box>
              </Grid>

              {/* Details Section */}
              <Grid size={{ xs: 12, md: 7 }}>
                <DetailRow label="English Name" value={pose.englishName} />
                <DetailRow label="Spanish Name" value={pose.spanishName} />
                <DetailRow label="Sanskrit Name" value={pose.sanskritUtf8} />
                <DetailRow label="Description" value={pose.description} />
                <DetailRow label="Breath Pattern" value={pose.breathPattern} />
                <DetailRow label="Benefits" value={pose.benefits} />
                <DetailRow label="Plane" value={pose.plane} />

                {/* Difficulty */}
                <Grid container spacing={1} alignItems="center" sx={{ mt: 2 }}>
                  <Grid size={{ xs: 12, sm: 3 }}>
                    <Typography
                      variant="body2"
                      sx={{ color: 'text.secondary', fontWeight: 'bold', textAlign: { xs: 'left', sm: 'right' } }}
                    >
                      Difficulty:
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 9 }}>
                    {pose.difficulty ? (
                      <ColoredChip color={pose.difficulty.color} icon={pose.difficulty.icon} displayName={pose.difficulty.displayName} />
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        —
                      </Typography>
                    )}
                  </Grid>
                </Grid>

                {/* Categories */}
                {pose.categories.length > 0 && (
                  <Grid container spacing={1} alignItems="center" sx={{ mt: 2 }}>
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <Typography
                        variant="body2"
                        sx={{ color: 'text.secondary', fontWeight: 'bold', textAlign: { xs: 'left', sm: 'right' } }}
                      >
                        Categories:
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 9 }} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {pose.categories.map((cat, idx) => (
                        <ColoredChip key={`${pose.slug}-cat${idx}`} color={cat.color} icon={cat.icon} displayName={cat.displayName} />
                      ))}
                    </Grid>
                  </Grid>
                )}

                {/* Chakras */}
                {pose.chakras.length > 0 && (
                  <Grid container spacing={1} alignItems="center" sx={{ mt: 2 }}>
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <Typography
                        variant="body2"
                        sx={{ color: 'text.secondary', fontWeight: 'bold', textAlign: { xs: 'left', sm: 'right' } }}
                      >
                        Chakras:
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 9 }} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {pose.chakras.map((c, idx) => (
                        <ColoredChip key={`${pose.slug}-chakras${idx}`} color={c.color} displayName={c.displayName} />
                      ))}
                    </Grid>
                  </Grid>
                )}

                {/* Props */}
                {pose.props.length > 0 && (
                  <Grid container spacing={1} alignItems="center" sx={{ mt: 2 }}>
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <Typography
                        variant="body2"
                        sx={{ color: 'text.secondary', fontWeight: 'bold', textAlign: { xs: 'left', sm: 'right' } }}
                      >
                        Props:
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 9 }} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {pose.props.map((p, idx) => (
                        <ColoredChip key={`${pose.slug}-prop${idx}`} color={'#ed4b82'} displayName={p.prop.displayName} />
                      ))}
                    </Grid>
                  </Grid>
                )}

                {/* Contraindications */}
                {pose.contraindications.length > 0 && (
                  <Grid container spacing={1} alignItems="center" sx={{ mt: 2 }}>
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <Typography
                        variant="body2"
                        sx={{ color: 'text.secondary', fontWeight: 'bold', textAlign: { xs: 'left', sm: 'right' } }}
                      >
                        Contraindications:
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 9 }} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {pose.contraindications.map((c, idx) => (
                        <ColoredChip key={`${pose.slug}-contrai${idx}`} displayName={c.displayName} />
                      ))}
                    </Grid>
                  </Grid>
                )}
              </Grid>
            </Grid>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
