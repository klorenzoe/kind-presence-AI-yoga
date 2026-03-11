'use client';
import { Box, Grid, Typography, IconButton, Button, Paper } from '@mui/material';
import { useQuery } from '@apollo/client/react';
import LoadingGreenSpin from '@/src/components/spinners/loading-green-spin';
import { ColoredChip } from '@/src/components/colored-chip';
import { useSearchParams, useRouter } from 'next/navigation';
import { QUERY_POSE } from '@/src/graphql/requests';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Suspense } from 'react';

function PoseDetailsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const slug = searchParams.get('slug');

  const { data, loading, error } = useQuery(QUERY_POSE, {
    variables: {
      slug: slug ?? '',
    },
    skip: !slug,
    fetchPolicy: 'cache-and-network',
    nextFetchPolicy: 'cache-first',
    notifyOnNetworkStatusChange: true,
  });

  if (!slug) {
    return (
      <Box
        sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: 2, pt: 11 }}
      >
        <Typography variant="h5" color="error">
          No pose specified
        </Typography>
        <Button variant="contained" startIcon={<ArrowBackIcon />} onClick={() => router.push('/yoga/poses')}>
          Back to Poses
        </Button>
      </Box>
    );
  }

  if (loading) {
    return <LoadingGreenSpin size={'10rem'} center={true} />;
  }

  if (error || !data?.pose) {
    return (
      <Box
        sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: 2, pt: 11 }}
      >
        <Typography variant="h5" color="error">
          Pose not found
        </Typography>
        <Button variant="contained" startIcon={<ArrowBackIcon />} onClick={() => router.push('/yoga/poses')}>
          Back to Poses
        </Button>
      </Box>
    );
  }

  const pose = data.pose;

  return (
    <Box sx={{ px: 3, pt: 11, pb: 4, minHeight: '100vh' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton
          onClick={() => router.push('/yoga/poses')}
          sx={{
            mr: 2,
            backgroundColor: 'primary.main',
            color: 'white',
            '&:hover': {
              backgroundColor: 'primary.dark',
            },
          }}
        >
          <ArrowBackIcon />
        </IconButton>
        <Typography
          variant="h4"
          color="primary.main"
          sx={{
            fontWeight: 400,
            letterSpacing: '-0.01em',
          }}
        >
          {pose.englishName}
        </Typography>
      </Box>

      <Paper elevation={0} sx={{ p: 4, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.8)' }}>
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
                minHeight: 400,
              }}
            >
              <Box
                component="img"
                src={pose.images[0]?.imageUrl}
                alt={pose.englishName ?? 'pose image'}
                sx={{
                  width: '100%',
                  height: 'auto',
                  maxHeight: 500,
                  objectFit: 'contain',
                }}
              />
            </Box>
          </Grid>

          {/* Details Section */}
          <Grid size={{ xs: 12, md: 7 }}>
            {/* English Name */}
            <DetailRow label="English Name" value={pose.englishName} />

            {/* Spanish Name */}
            <DetailRow label="Spanish Name" value={pose.spanishName} />

            {/* Sanskrit Name */}
            <DetailRow label="Sanskrit Name" value={pose.sanskritUtf8} />

            {/* Description */}
            <DetailRow label="Description" value={pose.description} />

            {/* Breath Pattern */}
            <DetailRow label="Breath Pattern" value={pose.breathPattern} />

            {/* Benefits */}
            <DetailRow label="Benefits" value={pose.benefits} />

            {/* Plane */}
            <DetailRow label="Plane" value={pose.plane} />

            {/* Difficulty */}
            <Grid container spacing={1} alignItems="center" sx={{ mt: 2 }}>
              <Grid size={{ xs: 12, sm: 3 }}>
                <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold', textAlign: { xs: 'left', sm: 'right' } }}>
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
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold', textAlign: { xs: 'left', sm: 'right' } }}>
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
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold', textAlign: { xs: 'left', sm: 'right' } }}>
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
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold', textAlign: { xs: 'left', sm: 'right' } }}>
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
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold', textAlign: { xs: 'left', sm: 'right' } }}>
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
      </Paper>
    </Box>
  );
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

export default function PoseDetails() {
  return (
    <Suspense fallback={<LoadingGreenSpin size={'10rem'} center={true} />}>
      <PoseDetailsContent />
    </Suspense>
  );
}
