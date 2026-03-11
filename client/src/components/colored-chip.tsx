import { Chip } from '@mui/material';
import { Icon } from './dynamic-icon';

interface ColoredChipProps {
  displayName: string;
  color?: string | null;
  icon?: string | null;
}

export function ColoredChip(props: ColoredChipProps) {
  const { displayName, color, icon } = props;

  return (
    <Chip
      label={displayName}
      color="primary"
      icon={icon ? <Icon label={icon} /> : undefined}
      sx={{
        backgroundColor: color ?? 'grey',
        color: 'white',
      }}
    />
  );
}
