import { Chip } from '@mui/material';

interface ColoredChipListProps {
  type: string;
  values: {
    label: string;
    color?: string;
  }[];
}

export default function ColoredChipList(props: ColoredChipListProps) {
  const { type, values } = props;

  return values.map((x) => (
    <Chip
      key={`${type}-${x.label}`}
      label={x.label}
      color="primary"
      sx={{
        backgroundColor: x.color || 'grey',
        color: 'white',
      }}
    />
  ));
}
