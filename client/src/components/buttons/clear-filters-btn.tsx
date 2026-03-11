'use client';

import { Button, IconButton, Tooltip } from '@mui/material';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import FilterAltOffIcon from '@mui/icons-material/FilterAltOff';

type Props = {
  onClear: () => void;
  variant?: 'text' | 'outlined' | 'contained';
  size?: 'small' | 'medium' | 'large';
  iconOnly?: boolean;
  disabled?: boolean;
  title?: string;
};

export default function ClearFiltersButton({
  onClear,
  variant = 'outlined',
  size = 'small',
  iconOnly = false,
  disabled = false,
  title = 'Clear filters',
}: Props) {
  if (iconOnly) {
    return (
      <Tooltip title={title}>
        <span>
          <IconButton aria-label={title} onClick={onClear} size={size} disabled={disabled}>
            <FilterAltOffIcon />
          </IconButton>
        </span>
      </Tooltip>
    );
  }

  return (
    <Button
      onClick={onClear}
      variant={variant}
      size={size}
      startIcon={<RestartAltIcon />} // o <FilterAltOffIcon />
      disabled={disabled}
      sx={{ textTransform: 'none', borderRadius: 9999 }}
    >
      Clear filters
    </Button>
  );
}
