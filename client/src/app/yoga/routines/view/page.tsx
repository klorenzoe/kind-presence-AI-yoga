'use client';

import LoadingGreenSpin from '@/src/components/spinners/loading-green-spin';
import { Box, Button, Chip, CircularProgress, Grid, IconButton, Paper, Tooltip, Typography } from '@mui/material';
import { useSearchParams, useRouter } from 'next/navigation';
import PauseIcon from '@mui/icons-material/Pause';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import { useState, Suspense } from 'react';
import RoutineCarousel from '@/src/components/yoga/routines/routine-carousel';
import DescriptionIcon from '@mui/icons-material/Description';
import InfoIcon from '@mui/icons-material/Info';
import RoutineDetailsModal from '@/src/components/yoga/routines/routine-details-modal';
import RoutineDescriptionModal from '@/src/components/yoga/routines/routine-description-modal';
import { QUERY_ROUTINE } from '@/src/graphql/requests';
import { useQuery } from '@apollo/client/react';
import { RoutineDifficulties } from '@/src/constants/yoga.constants';
import { ColoredChip } from '@/src/components/colored-chip';
import { generateRoutinePdf } from '@/src/utils/yoga/routine-pdf-generator';

function RoutineViewContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const id = searchParams.get('id');
  const from = searchParams.get('from');

  // Determine back URL based on where user came from
  const backUrl = from === 'my-routines' ? '/yoga/my-routines' : '/yoga/routines';

  const [isPlaying, setIsPlaying] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [openModals, setOpenModals] = useState({
    description: false,
    details: false,
  });

  const {
    data,
    loading: isLoading,
    error,
  } = useQuery(QUERY_ROUTINE, {
    variables: {
      routineId: `${id}`,
    },
    skip: !id,
    fetchPolicy: 'cache-and-network',
    nextFetchPolicy: 'cache-first',
    notifyOnNetworkStatusChange: true,
  });

  if (!id) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: 2 }}>
        <Typography variant="h5" color="error">
          No routine ID provided
        </Typography>
        <Button variant="contained" startIcon={<ArrowBackIcon />} onClick={() => router.push(backUrl)}>
          Back to Routines
        </Button>
      </Box>
    );
  }

  if (isLoading) {
    return <LoadingGreenSpin size={'10rem'} center={true} />;
  }

  if (error || !data?.routine) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: 2 }}>
        <Typography variant="h5" color="error">
          Routine not found
        </Typography>
        <Button variant="contained" startIcon={<ArrowBackIcon />} onClick={() => router.push(backUrl)}>
          Back to Routines
        </Button>
      </Box>
    );
  }

  const routine = data.routine;
  const level = RoutineDifficulties.find((x) => x.id === routine.level) ?? RoutineDifficulties[0];

  return (
    <Grid container sx={{ px: 2, pt: 11, pb: 2, height: 'calc(100vh - 80px)' }}>
      {/* Header Row - Back | Title + Play/Pause (center) | Action Buttons */}
      <Grid size={12} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        {/* Left - Back button */}
        <Box sx={{ flex: 1, display: 'flex', justifyContent: 'flex-start' }}>
          <IconButton
            onClick={() => router.push(backUrl)}
            sx={{
              backgroundColor: 'primary.main',
              color: 'white',
              borderRadius: 1,
              '&:hover': {
                backgroundColor: 'warning.main',
              },
            }}
          >
            <ArrowBackIcon />
          </IconButton>
        </Box>

        {/* Center - Title + Play/Pause */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant="h4" color="primary.main" sx={{ fontWeight: 500 }}>
            {`${routine.emojis || ''} ${routine.name}`}
          </Typography>
          <IconButton
            onClick={() => setIsPlaying((x) => !x)}
            sx={{
              backgroundColor: isPlaying ? 'warning.main' : 'primary.main',
              color: 'white',
              borderRadius: 1,
              p: 1,
              transition: 'all 0.2s ease',
              '&:hover': {
                backgroundColor: isPlaying ? 'warning.dark' : 'primary.dark',
                transform: 'scale(1.05)',
              },
            }}
          >
            {isPlaying ? <PauseIcon /> : <PlayArrowIcon />}
          </IconButton>
        </Box>

        {/* Right - Action buttons */}
        <Box sx={{ flex: 1, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
          <Tooltip title={'Download PDF'}>
            <IconButton
              onClick={async () => {
                if (!data?.routine) return;
                setIsGeneratingPdf(true);
                try {
                  await generateRoutinePdf({
                    routine: {
                      ...data.routine,
                      ownerNickname: (data.routine as { ownerNickname?: string }).ownerNickname,
                    },
                  });
                } catch (error) {
                  console.error('Failed to generate PDF:', error);
                } finally {
                  setIsGeneratingPdf(false);
                }
              }}
              disabled={isGeneratingPdf}
              sx={{
                backgroundColor: 'primary.main',
                color: 'white',
                borderRadius: 1,
                '&:hover': {
                  backgroundColor: 'primary.dark',
                },
                '&.Mui-disabled': {
                  backgroundColor: 'action.disabledBackground',
                  color: 'action.disabled',
                },
              }}
            >
              {isGeneratingPdf ? <CircularProgress size={24} color="inherit" /> : <PictureAsPdfIcon />}
            </IconButton>
          </Tooltip>
          <Tooltip title={'Description'}>
            <IconButton
              onClick={() => setOpenModals((x) => ({ ...x, description: true }))}
              sx={{
                backgroundColor: 'primary.main',
                color: 'white',
                borderRadius: 1,
                '&:hover': {
                  backgroundColor: 'primary.dark',
                },
              }}
            >
              <DescriptionIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title={'Details'}>
            <IconButton
              onClick={() => setOpenModals((x) => ({ ...x, details: true }))}
              sx={{
                backgroundColor: 'primary.main',
                color: 'white',
                borderRadius: 1,
                '&:hover': {
                  backgroundColor: 'primary.dark',
                },
              }}
            >
              <InfoIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Grid>

      {/* Main Content - Carousel (larger) + Info Sidebar (smaller) */}
      <Grid size={9} sx={{ height: 'calc(100% - 50px)' }}>
        <Paper
          elevation={3}
          sx={{
            borderRadius: 2,
            overflow: 'hidden',
            height: '100%',
          }}
        >
          <RoutineCarousel
            images={routine.poses.map((x, index) => ({ url: x.pose.images[0].imageUrl, index })) || []}
            width={'100%'}
            height={'100%'}
            isPlaying={isPlaying}
          />
        </Paper>
      </Grid>

      <Grid size={3} sx={{ pl: 2, height: 'calc(100% - 50px)' }}>
        <Paper elevation={2} sx={{ p: 2, borderRadius: 2, height: '100%', overflow: 'auto' }}>
          {/* Author */}
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            Created by
          </Typography>
          <Typography variant="body2" sx={{ mb: 2, fontWeight: 500 }}>
            {(routine as { ownerNickname?: string }).ownerNickname || routine.ownerId?.split('@')[0] || 'Anonymous'}
          </Typography>

          {/* Difficulty */}
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            Difficulty
          </Typography>
          <Box sx={{ mb: 2 }}>
            <ColoredChip color={level.color} displayName={level.displayName} />
          </Box>

          {/* Description */}
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            Description
          </Typography>
          <Typography variant="body2" sx={{ mb: 2 }}>
            {routine.description || 'No description'}
          </Typography>

          {/* Tags */}
          {routine.tags && routine.tags.length > 0 && (
            <>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Tags
              </Typography>
              <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 2 }}>
                {routine.tags.map((tag, idx) => (
                  <Chip key={idx} label={tag} size="small" variant="outlined" />
                ))}
              </Box>
            </>
          )}

          {/* Poses List */}
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            Poses ({routine.poses.length})
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {routine.poses.map((p, idx) => (
              <Box
                key={idx}
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 0.5,
                  p: 1,
                  borderRadius: 1,
                  backgroundColor: '#f5f5f5',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography variant="caption" sx={{ fontWeight: 600, color: 'primary.main', minWidth: 20 }}>
                    {idx + 1}.
                  </Typography>
                  <Typography variant="body2" noWrap>
                    {p.pose.englishName}
                  </Typography>
                </Box>
                {p.notes && (
                  <Typography
                    variant="caption"
                    sx={{
                      color: 'text.secondary',
                      fontStyle: 'italic',
                      pl: 3.5,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {p.notes}
                  </Typography>
                )}
              </Box>
            ))}
          </Box>
        </Paper>
      </Grid>

      {/* Modals definition */}
      <RoutineDescriptionModal
        onClose={() => setOpenModals((x) => ({ ...x, description: false }))}
        open={openModals.description}
        description={routine.description || ''}
      />
      <RoutineDetailsModal onClose={() => setOpenModals((x) => ({ ...x, details: false }))} open={openModals.details} routine={routine} />
    </Grid>
  );
}

export default function RoutineViewPage() {
  return (
    <Suspense fallback={<LoadingGreenSpin size={'10rem'} center={true} />}>
      <RoutineViewContent />
    </Suspense>
  );
}
