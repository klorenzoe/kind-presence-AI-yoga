import { Icon } from '@mui/material';
import Box from '@mui/material/Box';

export default function ImageIcon() {
  return (
    <Icon>
      <Box component="img" src="https://img.icons8.com/pulsar-color/48/full-image.png" sx={{ width: 25, height: 25 }} alt="image" />
    </Icon>
  );
}
