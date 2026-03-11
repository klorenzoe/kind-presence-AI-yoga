import * as Icons from '@mui/icons-material';

interface IconProps {
  label: string;
  size?: number;
  color?: string;
}

export const Icon = ({ label, size = 24, color = 'inherit' }: IconProps) => {
  const iconLabel = label as keyof typeof Icons;
  const Component = Icons[iconLabel];
  if (!Component) return null;
  return <Component sx={{ fontSize: size, color }} />;
};
