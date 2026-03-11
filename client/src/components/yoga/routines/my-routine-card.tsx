import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Grid,
  IconButton,
  Tooltip,
  Typography,
} from '@mui/material';
import ColoredChipList from '../../colored-chip-list';
import ImageCarousel from '../../image-carousel';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import Link from 'next/link';
import { RoutineDifficulties } from '@/src/constants/yoga.constants';
import { RoutineCardData, RoutineStatus } from './routine-card';
import { useMutation } from '@apollo/client/react';
import { MUTATION_UPDATE_ROUTINE_STATUS, QUERY_MY_ROUTINES } from '@/src/graphql/requests';
import { toast } from 'sonner';
import { useState } from 'react';

interface MyRoutineCardProps {
  routine: RoutineCardData;
  columnsPerCard?: number;
}

export default function MyRoutineCard(props: Readonly<MyRoutineCardProps>) {
  const { routine, columnsPerCard } = props;
  const level = RoutineDifficulties.find((x) => x.id === routine.level) ?? RoutineDifficulties[0];
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const [updateStatus, { loading: updatingStatus }] = useMutation(MUTATION_UPDATE_ROUTINE_STATUS, {
    refetchQueries: [QUERY_MY_ROUTINES],
    onError: (error) => {
      toast.error(`Failed to delete routine: ${error.message}`);
    },
  });

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    setDeleteDialogOpen(false);
    updateStatus({
      variables: { id: routine.id, status: RoutineStatus.DISABLED },
    }).then(() => {
      toast.success('Routine deleted');
    });
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
  };

  return (
    <Grid key={`card-${routine.id}`} size={columnsPerCard ?? 3} p={1} sx={{ display: 'flex' }} container>
      <Box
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
          position: 'relative',
          '&:hover': {
            bgcolor: `${routine.cardColor}99`,
          },
        }}
      >
        {/* Action Buttons */}
        <Box sx={{ position: 'absolute', top: 8, right: 8, zIndex: 10, display: 'flex', gap: 0.5 }}>
          <Tooltip title="Edit Routine">
            <IconButton
              component={Link}
              href={`/yoga/routines/edit?id=${routine.id}`}
              onClick={(e) => e.stopPropagation()}
              size="small"
              sx={{
                bgcolor: 'background.paper',
                boxShadow: 1,
                '&:hover': {
                  bgcolor: '#4a7c59',
                  color: 'white',
                },
              }}
            >
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete">
            <IconButton
              onClick={handleDeleteClick}
              disabled={updatingStatus}
              size="small"
              sx={{
                bgcolor: 'error.main',
                color: 'white',
                boxShadow: 1,
                '&:hover': {
                  bgcolor: 'error.dark',
                },
              }}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>

        {/* Delete Confirmation Dialog */}
        <Dialog
          open={deleteDialogOpen}
          onClose={handleDeleteCancel}
          aria-labelledby="delete-dialog-title"
          aria-describedby="delete-dialog-description"
        >
          <DialogTitle id="delete-dialog-title">Delete Routine</DialogTitle>
          <DialogContent>
            <DialogContentText id="delete-dialog-description">
              Are you sure you want to delete "{routine.name || 'this routine'}"? This action cannot be undone.
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleDeleteCancel} color="inherit">
              Cancel
            </Button>
            <Button onClick={handleDeleteConfirm} color="error" variant="contained" autoFocus>
              Delete
            </Button>
          </DialogActions>
        </Dialog>

        {/* Link wrapper for the rest of the card */}
        <Box
          component={Link}
          href={`/yoga/routines/view?id=${routine.id}&from=my-routines`}
          sx={{
            display: 'contents',
            textDecoration: 'none',
            color: 'inherit',
          }}
        >
          {/* Left column - Image */}
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
            <ImageCarousel
              images={routine.poses.map((x) => x.pose.images[0]?.imageUrl)}
              showIndex
              width={200}
              height={200}
              autoplay={false}
            />
          </Box>

          {/* Right column - Content */}
          <Box sx={{ display: 'flex', flexDirection: 'column', minWidth: 0, pr: 1 }}>
            <Typography
              variant="h6"
              sx={{
                mb: 0.5,
                pt: 3, // Push title down below buttons
                wordBreak: 'break-word',
              }}
            >
              {routine.emojis}
              {routine.name || 'Untitled routine'}
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                mb: 1,
                display: '-webkit-box',
                WebkitLineClamp: 3,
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
      </Box>
    </Grid>
  );
}
