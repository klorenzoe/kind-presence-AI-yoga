import { FormControl, TextField } from '@mui/material';
import { ChangeEvent, useEffect, useState } from 'react';

interface InputFreeTextProps {
  onChange: (text: string) => void;
  label: string;
  clean?: boolean;
}

export default function InputFreeText(params: InputFreeTextProps) {
  const { onChange, label, clean } = params;
  const [value, setValue] = useState('');

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const val = event.target.value;
    setValue(val);
    onChange(val);
  };

  useEffect(() => {
    if (clean) {
      setValue('');
    }
  }, [clean]);

  return (
    <FormControl
      sx={{
        width: '100%',
      }}
      variant="outlined"
    >
      <TextField label={label} variant="outlined" value={value} onChange={handleChange} autoComplete="off" />
    </FormControl>
  );
}
