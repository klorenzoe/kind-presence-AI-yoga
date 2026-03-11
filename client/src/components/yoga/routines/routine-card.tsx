import { Box, Chip, Grid, Typography } from '@mui/material';
import ColoredChipList from '../../colored-chip-list';
import ImageCarousel from '../../image-carousel';
import { RoutineDifficulties } from '@/src/constants/yoga.constants';
import { useRouter } from 'next/navigation';

// Routine status enum values (lowercase to match backend)
export enum RoutineStatus {
  ENABLED = 'enabled',
  DISABLED = 'disabled',
}

// Minimal routine type for card display - works with both full routines and AI search results
export interface RoutineCardData {
  id: string;
  name: string;
  description?: string | null;
  cardColor?: string | null;
  tags?: string[] | null;
  level?: string | null;
  emojis?: string | null;
  isPublic?: boolean | null;
  status?: string | null;
  ownerId: string;
  poses: Array<{
    pose: {
      images: Array<{
        imageUrl: string;
      }>;
    };
  }>;
}

interface RoutineCardProps {
  routine: RoutineCardData;
  columnsPerCard?: number;
}
export default function RoutineCard(props: Readonly<RoutineCardProps>) {
  const { routine, columnsPerCard } = props;
  const router = useRouter();
  const level = RoutineDifficulties.find((x) => x.id === routine.level) ?? RoutineDifficulties[0];

  const handleCardClick = () => {
    router.push(`/yoga/routines/view?id=${routine.id}&from=routines`);
  };

  return (
    <Grid key={`card-${routine.id}`} size={columnsPerCard ?? 3} p={1} sx={{ display: 'flex' }} container>
      <Box
        onClick={handleCardClick}
        sx={{
          mt: 1.5,
          p: 2,
          borderRadius: 2,
          border: '1px dashed rgba(0,0,0,0.12)',
          background: routine.cardColor?.startsWith('#') ? `${routine.cardColor}80` : 'transparent',
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '200px 1fr' },
          columnGap: 2,
          rowGap: 1.5,
          width: '100%',
          cursor: 'pointer',
          '&:hover': {
            bgcolor: `${routine.cardColor}99`,
          },
        }}
      >
        {/* Columna izquierda - carousel */}
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }} onClick={(e) => e.stopPropagation()}>
          <ImageCarousel
            images={routine.poses.map((x) => x.pose.images[0]?.imageUrl)}
            showIndex
            width={200}
            height={200}
            autoplay={false}
          />
        </Box>

        {/* Columna derecha */}
        <Box sx={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <Typography
            variant="h6"
            sx={{
              mb: 0.5,
              wordBreak: 'break-word',
            }}
          >
            {routine.emojis}
            {routine.name || 'Untitled routine'}
          </Typography>

          <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5 }}>
            by {routine.ownerId}
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              mb: 1,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {routine.description || 'No description'}
          </Typography>

          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 1 }}>
            <ColoredChipList type="obj" values={[{ label: level.displayName, color: level.color }]} />
          </Box>

          <Box sx={{ flexGrow: 1 }} />

          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', overflow: 'hidden', maxHeight: 52 }}>
            {(routine.tags ?? []).map((t) => (
              <Chip key={t} size="small" label={t} sx={{ borderRadius: 999 }} />
            ))}
          </Box>
        </Box>
      </Box>
    </Grid>
  );
}
