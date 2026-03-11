import { useEffect, useRef, useState } from 'react';
import { Select, MenuItem, Chip, Box, InputLabel, FormControl } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

interface SelectChipsProps {
  onChange(selected: string[]): void;
  label: string;
  optionsProps: {
    id: string;
    displayName: string;
    color?: string | null;
    icon?: string | null;
  }[];
  multi?: boolean;
  clean?: boolean;
}

export default function SelectChips(props: SelectChipsProps) {
  const { optionsProps, onChange, label, multi, clean } = props;
  const [selected, setSelected] = useState<string[]>([]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleChange = (event: any) => {
    const { value } = event.target;
    const valParsed = typeof value === 'string' ? value.split(',') : value;
    setSelected(valParsed);
    onChange(valParsed);
  };

  useEffect(() => {
    if (clean) {
      setSelected([]);
    }
  }, [clean]);

  return (
    <FormControl
      sx={{
        width: '100%',
      }}
      variant="outlined"
    >
      <InputLabel id={`multi-select-chip-label-${label}`}>{label}</InputLabel>
      <Select
        labelId={`multi-select-chip-${label}`}
        label={label}
        multiple={multi}
        value={selected}
        onChange={handleChange}
        onMouseDown={(e) => e.stopPropagation()}
        renderValue={(selected) => (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
            {selected.map((value) => (
              <Chip
                key={value}
                label={optionsProps.find((x) => x.id === value)?.displayName}
                color="primary"
                onMouseDown={(e) => e.stopPropagation()}
                onDelete={(e) => {
                  e.stopPropagation();
                  setSelected((prev) => {
                    const newValues = prev.filter((v) => v !== value);
                    onChange(newValues);
                    return newValues;
                  });
                }}
                deleteIcon={<CloseIcon onMouseDown={(e) => e.stopPropagation()} />}
                sx={{
                  backgroundColor: optionsProps.find((x) => x.id === value)?.color ?? undefined,
                  color: 'white',
                }}
              />
            ))}
          </Box>
        )}
      >
        {optionsProps.map((props) => (
          <MenuItem key={props.id} value={props.id}>
            {props.displayName}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
