'use client';
import { Box, Grid, Typography, IconButton } from '@mui/material';
import { useQuery } from '@apollo/client/react';
import LoadingGreenSpin from '@/src/components/spinners/loading-green-spin';
import { ColoredChip } from '@/src/components/colored-chip';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { QUERY_POSE } from '@/src/graphql/requests';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const style = {
  position: 'absolute' as const,
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 1300,
  bgcolor: 'background.paper',
  borderRadius: 4,
  boxShadow: '0 16px 48px rgba(0, 0, 0, 0.12)',
  p: 4,
  outline: 'none',
};

export default function PoseDetails() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;

  const { data, loading, error } = useQuery(QUERY_POSE, {
    variables: {
      slug,
    },
  });

  if (loading) {
    return <LoadingGreenSpin />;
  }

  if (error || !data?.pose) {
    return <Typography> Something went wrong... </Typography>;
  }

  return (
    <Box sx={style}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton
          onClick={() => router.back()}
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
          {data.pose.englishName}
        </Typography>
      </Box>

      <Grid container spacing={3} alignItems="flex-start">
        <Grid size={6}>
          <Box
            sx={{
              backgroundColor: '#f5f5f5',
              borderRadius: 3,
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              p: 3,
              minHeight: 450,
            }}
          >
            <Box
              component="img"
              src={data.pose.images[0]?.imageUrl}
              alt={data.pose.englishName ?? 'pose image'}
              sx={{
                width: '100%',
                height: 'auto',
                maxHeight: 600,
                objectFit: 'contain',
              }}
            />
          </Box>
        </Grid>
        <Grid size={6}>
          {/* English Name */}
          <Grid container spacing={1} alignItems="center" sx={{ mt: 1 }}>
            <Grid size={3}>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold', textAlign: 'right' }}>
                English Name:
              </Typography>
            </Grid>
            <Grid size={9}>
              <Typography variant="body2">{data.pose.englishName}</Typography>
            </Grid>
          </Grid>

          {/* Spanish Name */}
          <Grid container spacing={1} alignItems="center" sx={{ mt: 1 }}>
            <Grid size={3}>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold', textAlign: 'right' }}>
                Spanish Name:
              </Typography>
            </Grid>
            <Grid size={9}>
              <Typography variant="body2">{data.pose.spanishName}</Typography>
            </Grid>
          </Grid>

          {/* Sanskrit Name */}
          <Grid container spacing={1} alignItems="center">
            <Grid size={3}>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold', textAlign: 'right' }}>
                Sanskrit Name:
              </Typography>
            </Grid>
            <Grid size={9}>
              <Typography variant="body2">{data.pose.sanskritUtf8}</Typography>
            </Grid>
          </Grid>

          {/* Description */}
          <Grid container spacing={1} sx={{ mt: 1 }}>
            <Grid
              size={3}
              sx={{
                alignItems: 'flex-start',
              }}
            >
              <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold', textAlign: 'right' }}>
                Description:
              </Typography>
            </Grid>
            <Grid size={9}>
              <Typography variant="body2">{data.pose.description}</Typography>
            </Grid>
          </Grid>

          {/* Breath Pattern */}
          <Grid container spacing={1} sx={{ mt: 1 }}>
            <Grid
              size={3}
              sx={{
                alignItems: 'flex-start',
              }}
            >
              <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold', textAlign: 'right' }}>
                Breath Pattern:
              </Typography>
            </Grid>
            <Grid size={9}>
              <Typography variant="body2">{data.pose.breathPattern}</Typography>
            </Grid>
          </Grid>

          {/* Benefits */}
          <Grid container spacing={1} sx={{ mt: 1 }}>
            <Grid
              size={3}
              sx={{
                alignItems: 'flex-start',
              }}
            >
              <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold', textAlign: 'right' }}>
                Benefits:
              </Typography>
            </Grid>
            <Grid size={9}>
              <Typography variant="body2">{data.pose.benefits}</Typography>
            </Grid>
          </Grid>

          {/* Plane */}
          <Grid container spacing={1} alignItems="center" sx={{ mt: 1 }}>
            <Grid size={3}>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold', textAlign: 'right' }}>
                Plane:
              </Typography>
            </Grid>
            <Grid size={9}>
              <Typography variant="body2">{data.pose.plane}</Typography>
            </Grid>
          </Grid>

          {/* Difficulty */}
          <Grid container spacing={1} alignItems="center" sx={{ mt: 3 }}>
            <Grid size={3}>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold', textAlign: 'right' }}>
                Difficulty:
              </Typography>
            </Grid>
            <Grid size={9}>
              {data.pose.difficulty ? (
                <ColoredChip
                  color={data.pose.difficulty.color}
                  icon={data.pose.difficulty.icon}
                  displayName={data.pose.difficulty.displayName}
                />
              ) : (
                <></>
              )}
            </Grid>
          </Grid>

          {/* Categories */}
          <Grid container spacing={1} alignItems="center" sx={{ mt: 3 }}>
            <Grid size={3}>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold', textAlign: 'right' }}>
                Categories:
              </Typography>
            </Grid>
            <Grid size={9} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {data.pose.categories.map((cat, idx) => (
                <ColoredChip key={`${data.pose?.slug}-cat${idx}`} color={cat.color} icon={cat.icon} displayName={cat.displayName} />
              ))}
            </Grid>
          </Grid>

          {/* Chakras */}
          <Grid container spacing={1} alignItems="center" sx={{ mt: 3 }}>
            <Grid size={3}>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold', textAlign: 'right' }}>
                Chakras:
              </Typography>
            </Grid>
            <Grid size={9} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {data.pose.chakras.map((c, idx) => (
                <ColoredChip key={`${data.pose?.slug}-chakras${idx}`} color={c.color} displayName={c.displayName} />
              ))}
            </Grid>
          </Grid>

          {/* Props */}
          <Grid container spacing={1} alignItems="center" sx={{ mt: 3 }}>
            <Grid size={3}>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold', textAlign: 'right' }}>
                Props:
              </Typography>
            </Grid>
            <Grid size={9} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {data.pose.props.map((p, idx) => (
                <ColoredChip key={`${data.pose?.slug}-prop${idx}`} color={'#ed4b82'} displayName={p.prop.displayName} />
              ))}
            </Grid>
          </Grid>

          {/* Contraindications */}
          <Grid container spacing={1} alignItems="center" sx={{ mt: 3 }}>
            <Grid size={3}>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold', textAlign: 'right' }}>
                Contraindications:
              </Typography>
            </Grid>
            <Grid size={9} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {data.pose.contraindications.map((c, idx) => (
                <ColoredChip key={`${data.pose?.slug}-contrai${idx}`} displayName={c.displayName} />
              ))}
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Box>
  );
}
