import { Box, Chip, Divider, Grid, IconButton, Modal, Paper, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import PersonIcon from '@mui/icons-material/Person';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import DescriptionIcon from '@mui/icons-material/Description';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import SpeedIcon from '@mui/icons-material/Speed';
import { QueryQuery } from '@/src/graphql/__generated__/graphql';
import { RoutineDifficulties } from '@/src/constants/yoga.constants';
import { ColoredChip } from '../../colored-chip';

const style = {
  position: 'absolute' as const,
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 600,
  maxWidth: '90vw',
  bgcolor: 'background.paper',
  borderRadius: 3,
  boxShadow: 24,
  outline: 'none',
  overflow: 'hidden',
};

interface RoutineDetailsModalProps {
  open: boolean;
  onClose: () => void;
  routine?: QueryQuery['routine'];
}

export default function RoutineDetailsModal(props: RoutineDetailsModalProps) {
  const { open, onClose, routine } = props;
  const handleClose = onClose || (() => {});
  const level = RoutineDifficulties.find((x) => x.id === routine?.level) ?? RoutineDifficulties[0];

  return routine ? (
    <Modal
      open={open}
      onClose={handleClose}
      aria-labelledby="modal-modal-title"
      aria-describedby="modal-modal-description"
      BackdropProps={{
        sx: {
          backgroundColor: 'rgba(0,0,0,0.2)',
          backdropFilter: 'blur(4px)',
        },
      }}
    >
      <Box sx={style}>
        {/* Header */}
        <Box
          sx={{
            background: 'linear-gradient(135deg, #4A7C59 0%, #2D5A3D 100%)',
            color: 'white',
            p: 2.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Typography variant="h5" sx={{ fontWeight: 500 }}>
            {routine.emojis} {routine.name}
          </Typography>
          <IconButton
            aria-label="close"
            onClick={onClose}
            sx={{
              color: 'white',
              '&:hover': {
                backgroundColor: 'rgba(255,255,255,0.1)',
              },
            }}
          >
            <CloseIcon />
          </IconButton>
        </Box>

        {/* Content */}
        <Box sx={{ p: 3 }}>
          <Grid container spacing={3}>
            {/* Creator & Poses Count */}
            <Grid size={6}>
              <Paper elevation={0} sx={{ p: 2, backgroundColor: '#f8f9fa', borderRadius: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <PersonIcon sx={{ color: 'primary.main', fontSize: 20 }} />
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase' }}>
                    Creator
                  </Typography>
                </Box>
                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                  {routine.ownerId || 'Unknown'}
                </Typography>
              </Paper>
            </Grid>

            <Grid size={6}>
              <Paper elevation={0} sx={{ p: 2, backgroundColor: '#f8f9fa', borderRadius: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <FitnessCenterIcon sx={{ color: 'primary.main', fontSize: 20 }} />
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase' }}>
                    Poses
                  </Typography>
                </Box>
                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                  {routine.poses.length} poses
                </Typography>
              </Paper>
            </Grid>

            {/* Difficulty */}
            <Grid size={12}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <SpeedIcon sx={{ color: 'primary.main', fontSize: 20 }} />
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase' }}>
                  Difficulty Level
                </Typography>
              </Box>
              <ColoredChip color={level.color} displayName={level.displayName} />
            </Grid>

            <Grid size={12}>
              <Divider />
            </Grid>

            {/* Description */}
            <Grid size={12}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <DescriptionIcon sx={{ color: 'primary.main', fontSize: 20 }} />
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase' }}>
                  Description
                </Typography>
              </Box>
              <Typography variant="body2" sx={{ lineHeight: 1.7 }}>
                {routine.description || 'No description available'}
              </Typography>
            </Grid>

            {/* Tags */}
            {routine.tags && routine.tags.length > 0 && (
              <Grid size={12}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <LocalOfferIcon sx={{ color: 'primary.main', fontSize: 20 }} />
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase' }}>
                    Tags
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {routine.tags.map((tag, idx) => (
                    <Chip
                      key={idx}
                      label={tag}
                      size="small"
                      sx={{
                        backgroundColor: 'primary.main',
                        color: 'white',
                        fontWeight: 500,
                      }}
                    />
                  ))}
                </Box>
              </Grid>
            )}
          </Grid>
        </Box>
      </Box>
    </Modal>
  ) : (
    <></>
  );
}
