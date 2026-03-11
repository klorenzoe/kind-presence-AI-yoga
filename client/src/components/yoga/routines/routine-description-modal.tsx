import { Box, Grid, IconButton, Modal, Rating, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

const style = {
  position: 'absolute' as const,
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 900,
  bgcolor: 'background.paper',
  borderRadius: 3,
  boxShadow: 24,
  p: 4,
  outline: 'none',
};

interface RoutineDescriptionModalProps {
  open: boolean;
  onClose: () => void;
  description: string;
}

export default function RoutineDescriptionModal(props: RoutineDescriptionModalProps) {
  const { open, onClose, description } = props;
  const handleClose = onClose || (() => {});

  return (
    <Modal
      open={open}
      onClose={handleClose}
      aria-labelledby="modal-modal-title"
      aria-describedby="modal-modal-description"
      BackdropProps={{
        sx: {
          backgroundColor: 'rgba(0,0,0,0.2)', // 🔹 más transparente
          backdropFilter: 'blur(4px)', // 🔹 desenfoque opcional
        },
      }}
    >
      <Box sx={style}>
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <CloseIcon />
        </IconButton>

        <Grid container>
          <Grid size={12}>
            <Typography variant="h6">Description:</Typography>
          </Grid>
          <Grid size={12}>
            <Typography variant="body2">{description}</Typography>
          </Grid>
        </Grid>
      </Box>
    </Modal>
  );
}
